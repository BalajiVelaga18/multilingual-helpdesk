
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");

const ROOT = __dirname;

const BACKEND = path.join(ROOT, "backend");
const FRONTEND = path.join(ROOT, "frontend");

const WINDOWS = process.platform === "win32";

function step(message) {
  console.log(`\n=== ${message} ===\n`);
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell: WINDOWS,
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(
      `Command failed: ${command} ${args.join(" ")}`
    );
  }
}

function installDependencies(directory) {
  const hasLockFile = fs.existsSync(
    path.join(directory, "package-lock.json")
  );

  run(
    "npm",
    [hasLockFile ? "ci" : "install"],
    directory
  );
}

function checkNodeVersion() {
  const [major, minor] = process.versions.node
    .split(".")
    .map(Number);

  const supported =
    (major === 22 && minor >= 12) ||
    major >= 24;

  if (!supported) {
    throw new Error(
      "Use Node.js 22.12+ or Node.js 24 LTS."
    );
  }

  console.log(`Node.js ${process.version} detected.`);
}

function createBackendEnv() {
  const envPath = path.join(BACKEND, ".env");

  if (fs.existsSync(envPath)) {
    console.log("Existing backend .env preserved.");
    return;
  }

  const template = fs.readFileSync(
    path.join(BACKEND, ".env.example"),
    "utf8"
  );

  const secret = crypto
    .randomBytes(64)
    .toString("hex");

  const adminPassword = crypto
    .randomBytes(18)
    .toString("hex");

  const agentPassword = crypto
    .randomBytes(18)
    .toString("hex");

  const content = template
    .replace(
      "JWT_SECRET=GENERATE_ON_SETUP",
      `JWT_SECRET=${secret}`
    )
    .replace(
      "ADMIN_PASSWORD=GENERATE_ON_SETUP",
      `ADMIN_PASSWORD=${adminPassword}`
    )
    .replace(
      "AGENT_PASSWORD=GENERATE_ON_SETUP",
      `AGENT_PASSWORD=${agentPassword}`
    );

  fs.writeFileSync(envPath, content, {
    flag: "wx",
    mode: 0o600,
  });

  console.log("Backend .env created.");
  console.log("Random credentials generated.");
}

function createFrontendEnv() {
  const envPath = path.join(FRONTEND, ".env");

  if (fs.existsSync(envPath)) {
    console.log("Existing frontend .env preserved.");
    return;
  }

  fs.copyFileSync(
    path.join(FRONTEND, ".env.example"),
    envPath,
    fs.constants.COPYFILE_EXCL
  );

  console.log("Frontend .env created.");
}

async function checkOllama() {
  const dotenv = require(
    path.join(BACKEND, "node_modules", "dotenv")
  );

  dotenv.config({
    path: path.join(BACKEND, ".env"),
  });

  const previousDirectory = process.cwd();

  let settings;

  try {
    process.chdir(BACKEND);

    settings = require(
      path.join(
        BACKEND,
        "src",
        "config",
        "settings.js"
      )
    );
  } finally {
    process.chdir(previousDirectory);
  }

  const url = settings.ollama.url.replace(/\/+$/, "");
  const model = settings.ollama.model;

  try {
    const response = await fetch(`${url}/api/tags`, {
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(
        `Ollama returned ${response.status}`
      );
    }

    const data = await response.json();

    const available = (data.models || []).some(
      (item) =>
        item.name === model ||
        item.model === model ||
        item.name === `${model}:latest`
    );

    if (!available) {
      console.warn(`Model not installed: ${model}`);
      console.warn(`Run: ollama pull ${model}`);
      return false;
    }

    console.log(`Ollama is running at ${url}`);
    console.log(`Model available: ${model}`);

    return true;

  } catch (error) {
    console.warn("Ollama is not reachable.");

    console.warn(
      "Start Ollama and run setup again to verify."
    );

    return false;
  }
}

async function main() {
  console.log("Multilingual Helpdesk Setup");

  const startedAt = Date.now();

  // Step 1: Verify Node.js prerequisites.
  step("1. Checking prerequisites");
  checkNodeVersion();

  // Step 2: Generate environment files and credentials.
  step("2. Creating environment files");
  createBackendEnv();
  createFrontendEnv();

  // Step 3: Install backend dependencies.
  step("3. Installing backend dependencies");
  installDependencies(BACKEND);

  // Step 4: Install frontend dependencies.
  step("4. Installing frontend dependencies");
  installDependencies(FRONTEND);

  // Step 5: Generate Prisma client.
  step("5. Generating Prisma client");

  run(
    "npx",
    ["prisma", "generate"],
    BACKEND
  );

  // Step 6: Create or migrate the database.
  step("6. Applying database migrations");

  run(
    "npx",
    ["prisma", "migrate", "deploy"],
    BACKEND
  );

  // Step 7: Create queues and staff accounts.
  step("7. Creating queues and users");

  run(
    "npm",
    ["run", "seed"],
    BACKEND
  );

  // Step 8: Create default routing rules.
  step("8. Creating default routing rules");

  run(
    "node",
    ["prisma/seedRules.js"],
    BACKEND
  );

  // Step 9: Load all 600 pre-labelled sample tickets.
  // No LLM inference is required during sample seeding.
  step("9. Loading 600 labelled sample tickets");

  run(
    "node",
    ["prisma/seedSamples.js"],
    BACKEND
  );

  // Step 10: Run automated regression tests.
  step("10. Running automated tests");

  run(
    "npm",
    ["test"],
    BACKEND
  );

  // Step 11: Verify the frontend production build.
  step("11. Checking frontend build");

  run(
    "npm",
    ["run", "build"],
    FRONTEND
  );

  // Step 12: Verify Ollama and the configured model.
  step("12. Checking Ollama");

  const aiReady = await checkOllama();

  const minutes = (
    (Date.now() - startedAt) / 60000
  ).toFixed(2);

  console.log("\n================================");
  console.log("Application setup completed.");
  console.log("================================");

  console.log(`Setup time: ${minutes} minutes`);

  console.log(
    `AI status: ${aiReady ? "Ready" : "Action required"}`
  );

  console.log("\nSample dataset:");
  console.log("600 labelled sample tickets loaded.");
  console.log("English, Hindi, Bangla, Hinglish and Banglish.");
  console.log("No LLM calls required for sample seeding.");

  console.log("\nLogin credentials:");
  console.log("See backend/.env");

  console.log("\nStart backend:");
  console.log("cd backend");
  console.log("npm run dev");

  console.log("\nStart frontend in another terminal:");
  console.log("cd frontend");
  console.log("npm run dev");

  console.log("\nOpen http://localhost:5173");

  if (!aiReady) {
    console.warn(
      "\nAI classification and replies require Ollama for model-generated results."
    );

    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("\nSetup failed:", error.message);
  process.exitCode = 1;
});
