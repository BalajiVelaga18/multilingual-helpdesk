import { useState } from "react";
import {
  CheckCircle,
  AlertCircle,
  Languages,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api";

const initialForm = {
  customerName: "",
  customerEmail: "",
  subject: "",
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function SubmitTicket() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/tickets", form);

      setTicket(response.data.ticket);
      setForm(initialForm);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to confirm submission. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  }

  if (ticket) {
    return (
      <main className="mx-auto max-w-xl px-6 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <CheckCircle
            size={56}
            className="mx-auto mb-4 text-green-600"
          />

          <h1 className="text-2xl font-bold">
            Ticket submitted successfully
          </h1>

          <p className="mt-3 text-slate-500">
            Your request has been received by our
            support team.
          </p>

          <div className="my-6 rounded-lg bg-slate-100 p-4">
            <p className="text-sm text-slate-500">
              Your ticket number
            </p>

            <p className="mt-2 break-all font-semibold">
              {ticket.ticketNumber}
            </p>
          </div>

          <p className="text-sm text-slate-500">
            Please save this ticket number for future
            reference.
          </p>

          <button
            onClick={() => setTicket(null)}
            className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
          >
            Submit another ticket
          </button>

        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">

      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          How can we help you?
        </h1>

        <p className="mt-3 text-slate-500">
          Submit your issue in your preferred language.
          Our support team will assist you.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >

        <div>
          <label
            htmlFor="customerName"
            className="mb-2 block font-medium"
          >
            Your name
          </label>

          <input
            id="customerName"
            name="customerName"
            value={form.customerName}
            onChange={handleChange}
            placeholder="Enter your full name"
            className={inputStyle}
            maxLength={100}
            required
          />
        </div>

        <div>
          <label
            htmlFor="customerEmail"
            className="mb-2 block font-medium"
          >
            Email address
          </label>

          <input
            id="customerEmail"
            type="email"
            name="customerEmail"
            value={form.customerEmail}
            onChange={handleChange}
            placeholder="you@example.com"
            className={inputStyle}
            maxLength={254}
            required
          />
        </div>

        <div>
          <label
            htmlFor="subject"
            className="mb-2 block font-medium"
          >
            Subject
          </label>

          <input
            id="subject"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            placeholder="Briefly describe your issue"
            className={inputStyle}
            maxLength={200}
            required
          />
        </div>

        <div>
          <label
            htmlFor="message"
            className="mb-2 block font-medium"
          >
            Describe your issue
          </label>

          <textarea
            id="message"
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Explain your problem..."
            className={inputStyle}
            rows={6}
            maxLength={5000}
            required
          />

          <p className="mt-1 text-right text-xs text-slate-500">
            {form.message.length}/5000
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
          <Languages size={20} className="shrink-0" />

          <p>
            English, Hindi, Bangla, Hinglish and
            Banglish are supported.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle size={20} className="shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading && (
            <LoaderCircle
              size={20}
              className="animate-spin"
            />
          )}

          {loading ? "Submitting..." : "Submit ticket"}
        </button>

      </form>
    </main>
  );
}