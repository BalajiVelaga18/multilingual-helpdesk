
import { useEffect, useState } from "react";

import {
  getRoutingRules,
  updateRoutingRule,
  getQueues,
} from "../services/api";

const categories = [
  "billing",
  "technical",
  "security_incident",
  "account",
  "other",
];

const languages = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi / Hinglish" },
  { value: "bn", label: "Bangla / Banglish" },
];

const urgencies = [
  "low",
  "medium",
  "high",
  "critical",
];

const inputStyle =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

export default function RoutingRules() {
  const [rules, setRules] = useState([]);
  const [queues, setQueues] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [rulesResponse, queuesResponse] =
        await Promise.all([
          getRoutingRules(),
          getQueues(),
        ]);

      setRules(rulesResponse.data.rules);
      setQueues(queuesResponse.data.queues);
    } catch (err) {
      setError("Unable to load routing rules.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function startEditing(rule) {
    setError("");
    setSuccess("");

    setEditing({
      id: rule.id,
      name: rule.name,
      category: rule.category || "",
      language: rule.language || "",
      urgency: rule.urgency || "",
      queueId: rule.queueId,
      minConfidence: rule.minConfidence,
      priority: rule.priority,
      isActive: rule.isActive,
    });
  }

  function changeField(field, value) {
    setEditing((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveRule(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await updateRoutingRule(
        editing.id,
        {
          name: editing.name.trim(),
          category: editing.category || null,
          language: editing.language || null,
          urgency: editing.urgency || null,
          queueId: Number(editing.queueId),
          minConfidence: Number(editing.minConfidence),
          priority: Number(editing.priority),
          isActive: editing.isActive,
        }
      );

      const updatedRule = response.data.rule;

      setRules((previous) =>
        previous
          .map((rule) =>
            rule.id === updatedRule.id
              ? updatedRule
              : rule
          )
          .sort(
            (a, b) =>
              b.priority - a.priority || a.id - b.id
          )
      );

      setEditing(null);
      setSuccess("Routing rule updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update routing rule."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">
            Routing Rules
          </h1>

          <p className="mt-2 text-slate-500">
            Manage automatic ticket assignments.
          </p>
        </div>

        <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          Higher-priority rules are evaluated first.
          Low-confidence tickets go to Triage.
          Critical security incidents are routed to Security
          before configurable rules are evaluated.
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-4 rounded-lg bg-green-50 p-4 text-green-700"
          >
            {success}
          </div>
        )}

        {loading ? (
          <p>Loading routing rules...</p>
        ) : rules.length === 0 ? (
          <p>No routing rules available.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  {[
                    "Rule",
                    "Category",
                    "Language",
                    "Urgency",
                    "Queue",
                    "Confidence",
                    "Priority",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th key={heading} className="p-4">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {rules.map((rule) => (
                  <tr
                    key={rule.id}
                    className="border-t border-slate-200"
                  >
                    <td className="p-4 font-medium">
                      {rule.name}
                    </td>

                    <td className="p-4">
                      {rule.category || "Any"}
                    </td>

                    <td className="p-4">
                      {rule.language || "Any"}
                    </td>

                    <td className="p-4">
                      {rule.urgency || "Any"}
                    </td>

                    <td className="p-4">
                      {rule.queue.name}
                    </td>

                    <td className="p-4">
                      {Math.round(rule.minConfidence * 100)}%
                    </td>

                    <td className="p-4">
                      {rule.priority}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          rule.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {rule.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => startEditing(rule)}
                        disabled={saving}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {editing && (
          <form
            onSubmit={saveRule}
            className="mt-6 rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="mb-5 text-xl font-semibold">
              Edit Routing Rule
            </h2>

            <fieldset
              disabled={saving}
              className="grid grid-cols-1 gap-5 md:grid-cols-2"
            >
              <label>
                <span className="mb-2 block text-sm font-medium">
                  Rule name
                </span>

                <input
                  className={inputStyle}
                  value={editing.name}
                  onChange={(e) =>
                    changeField("name", e.target.value)
                  }
                  maxLength={100}
                  required
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium">
                  Category
                </span>

                <select
                  className={inputStyle}
                  value={editing.category}
                  onChange={(e) =>
                    changeField("category", e.target.value)
                  }
                >
                  <option value="">Any category</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium">
                  Language
                </span>

                <select
                  className={inputStyle}
                  value={editing.language}
                  onChange={(e) =>
                    changeField("language", e.target.value)
                  }
                >
                  <option value="">Any language</option>

                  {languages.map((language) => (
                    <option
                      key={language.value}
                      value={language.value}
                    >
                      {language.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium">
                  Urgency
                </span>

                <select
                  className={inputStyle}
                  value={editing.urgency}
                  onChange={(e) =>
                    changeField("urgency", e.target.value)
                  }
                >
                  <option value="">Any urgency</option>

                  {urgencies.map((urgency) => (
                    <option key={urgency} value={urgency}>
                      {urgency}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium">
                  Destination queue
                </span>

                <select
                  className={inputStyle}
                  value={editing.queueId}
                  onChange={(e) =>
                    changeField("queueId", e.target.value)
                  }
                >
                  {queues.map((queue) => (
                    <option key={queue.id} value={queue.id}>
                      {queue.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium">
                  Minimum confidence (0–1)
                </span>

                <input
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  required
                  className={inputStyle}
                  value={editing.minConfidence}
                  onChange={(e) =>
                    changeField("minConfidence", e.target.value)
                  }
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium">
                  Priority
                </span>

                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  className={inputStyle}
                  value={editing.priority}
                  onChange={(e) =>
                    changeField("priority", e.target.value)
                  }
                />
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) =>
                    changeField("isActive", e.target.checked)
                  }
                />

                <span className="text-sm font-medium">
                  Rule is active
                </span>
              </label>
            </fieldset>

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => setEditing(null)}
                className="rounded-lg border border-slate-300 px-5 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
