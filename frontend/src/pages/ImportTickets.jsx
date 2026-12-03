
import { useState } from "react";

import {
  Upload,
  LoaderCircle,
  CheckCircle,
  AlertCircle,
  FileJson,
} from "lucide-react";

import api from "../services/api";

export default function ImportTickets() {
  const [fileName, setFileName] = useState("");
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function handleFile(e) {
    const file = e.target.files?.[0];

    setError("");
    setResult(null);
    setTickets([]);
    setFileName("");

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
      setError("Please select a JSON file.");
      return;
    }

    if (file.size > 90000) {
      setError("JSON file must be smaller than 90 KB.");
      return;
    }

    try {
      const content = await file.text();
      const parsed = JSON.parse(content);

      const entries = Array.isArray(parsed)
        ? parsed
        : parsed?.tickets;

      if (
        !Array.isArray(entries) ||
        entries.length === 0 ||
        entries.length > 10
      ) {
        throw new Error(
          "The file must contain between 1 and 10 tickets."
        );
      }

      setFileName(file.name);
      setTickets(entries);
    } catch (err) {
      setError(
        err instanceof SyntaxError
          ? "Invalid JSON file."
          : err.message
      );
    }
  }

  async function handleImport() {
    if (loading || !tickets.length) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post(
        "/tickets/import",
        { tickets },
        { timeout: 0 }
      );

      setResult(response.data);
      setTickets([]);
    } catch (err) {
      if (err.response?.data?.results) {
        setResult(err.response.data);
        setTickets([]);
      } else {
        setError(
          err.response?.data?.message ||
            "Import could not be confirmed. Check existing tickets before retrying."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function downloadSample() {
    const sample = [
      {
        from: "customer@example.com",
        name: "Test Customer",
        subject: "Payment failed",
        body: "Mera payment fail ho gaya lekin paise kat gaye.",
      },
      {
        from: "user@example.com",
        name: "Test User",
        subject: "Account hacked",
        body: "Someone hacked my account.",
      },
    ];

    const blob = new Blob(
      [JSON.stringify(sample, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "sample-tickets.json";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">

      <h1 className="text-3xl font-bold">
        Import tickets
      </h1>

      <p className="mt-2 text-slate-500">
        Import email-style JSON tickets for automatic
        classification and routing.
      </p>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">

        <div className="flex items-center justify-between gap-4">

          <h2 className="font-semibold">
            Upload JSON file
          </h2>

          <button
            onClick={downloadSample}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Download sample
          </button>

        </div>

        <div className="mt-5 rounded-xl border-2 border-dashed border-slate-300 p-8 text-center">

          <FileJson
            size={40}
            className="mx-auto mb-4 text-blue-600"
          />

          <p className="mb-4 text-sm text-slate-500">
            Select a JSON file containing up to 10 tickets.
          </p>

          <input
            type="file"
            accept=".json,application/json"
            disabled={loading}
            onChange={handleFile}
            className="max-w-full text-sm"
          />

          {fileName && (
            <p className="mt-4 break-all text-sm font-medium">
              {fileName}
            </p>
          )}

        </div>

        {tickets.length > 0 && (
          <div className="mt-5 rounded-lg bg-blue-50 p-4">

            <p className="text-sm text-blue-700">
              {tickets.length} tickets ready for import.
            </p>

            <p className="mt-1 text-xs text-blue-600">
              Each ticket will be processed by the local AI model.
            </p>

          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        <button
          disabled={loading || !tickets.length}
          onClick={handleImport}
          className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <Upload size={18} />
          )}

          {loading ? "Importing tickets..." : "Import tickets"}
        </button>

        {loading && (
          <p className="mt-3 text-xs text-slate-500">
            Keep this page open until processing completes.
          </p>
        )}

      </div>

      {result && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">

          <h2 className="font-semibold">
            Import results
          </h2>

          <div className="mt-4 grid grid-cols-3 gap-4">

            {[
              ["Total", result.total, "text-slate-800"],
              ["Imported", result.imported, "text-green-600"],
              ["Failed", result.failed, "text-red-600"],
            ].map(([label, value, color]) => (
              <div
                key={label}
                className="rounded-lg bg-slate-50 p-4"
              >
                <p className="text-sm text-slate-500">
                  {label}
                </p>

                <p className={`mt-2 text-2xl font-bold ${color}`}>
                  {value}
                </p>
              </div>
            ))}

          </div>

          <div className="mt-5 space-y-3">

            {result.results.map((item) => (
              <div
                key={item.row}
                className="rounded-lg border border-slate-200 p-4"
              >

                <div className="flex items-center gap-2">

                  {item.success ? (
                    <CheckCircle
                      size={18}
                      className="text-green-600"
                    />
                  ) : (
                    <AlertCircle
                      size={18}
                      className="text-red-600"
                    />
                  )}

                  <p className="text-sm font-medium">
                    Ticket {item.row}
                  </p>

                </div>

                {item.success ? (
                  <>
                    <p className="mt-2 break-all text-xs text-slate-500">
                      {item.ticketNumber}
                    </p>

                    <p className="mt-2 text-sm">
                      Queue: {item.queue}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {item.language || "Unknown"} |{" "}
                      {item.category || "Unknown"} |{" "}
                      {item.urgency || "Unknown"}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-red-600">
                    {item.message}
                  </p>
                )}

              </div>
            ))}

          </div>

        </div>
      )}

    </main>
  );
}
