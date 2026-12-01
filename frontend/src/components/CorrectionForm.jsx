
import { useState } from "react";
import api from "../services/api";

const options = {
  language: ["en", "hi", "bn"],
  script: ["Latin", "Devanagari", "Bengali"],
  category: [
    "billing",
    "technical",
    "security_incident",
    "account",
    "other",
  ],
  urgency: ["low", "medium", "high", "critical"],
};

export default function CorrectionForm({
  ticket,
  queues,
  onSaved,
  onCancel,
}) {
  const [form, setForm] = useState({
    language: ticket.language || "",
    script: ticket.script || "",
    category: ticket.category || "",
    urgency: ticket.urgency || "",
    queueId: ticket.queueId,
    reason: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function changeField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await api.patch(
        `/tickets/${ticket.id}/correction`,
        {
          ...form,
          queueId: Number(form.queueId),
        }
      );

      onSaved();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save correction."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputStyle =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4"
    >
      <h3 className="mb-4 font-semibold">
        Correct Classification
      </h3>

      {error && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <fieldset
        disabled={saving}
        className="grid gap-4 sm:grid-cols-2"
      >
        {Object.entries(options).map(([field, values]) => (
          <label key={field}>
            <span className="mb-1 block text-sm font-medium capitalize">
              {field}
            </span>

            <select
              required
              className={inputStyle}
              value={form[field]}
              onChange={(e) =>
                changeField(field, e.target.value)
              }
            >
              <option value="">Select {field}</option>

              {values.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        ))}

        <label className="sm:col-span-2">
          <span className="mb-1 block text-sm font-medium">
            Destination queue
          </span>

          <select
            className={inputStyle}
            value={form.queueId}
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

        <label className="sm:col-span-2">
          <span className="mb-1 block text-sm font-medium">
            Reason for correction
          </span>

          <textarea
            required
            maxLength={500}
            rows={3}
            className={inputStyle}
            value={form.reason}
            onChange={(e) =>
              changeField("reason", e.target.value)
            }
            placeholder="Explain why this ticket needs correction."
          />
        </label>
      </fieldset>

      <div className="mt-4 flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Correction"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
