
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Sparkles,
  Send,
  Lock,
  LoaderCircle,
  History,
} from "lucide-react";

import api from "../services/api";
import SlaTimer from "./SlaTimer";

const buttonStyle =
  "rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50";

export default function TicketWorkspace({
  ticketId,
  onClose,
}) {
  const [ticket, setTicket] = useState(null);
  const [reply, setReply] = useState("");
  const [draftSource, setDraftSource] = useState(null);
  const [note, setNote] = useState("");
  const [mode, setMode] = useState("reply");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadTicket() {
    const response = await api.get(`/tickets/${ticketId}`);
    setTicket(response.data.ticket);
  }

  useEffect(() => {
    setLoading(true);
    setError("");
    setSuccess("");
    setReply("");
    setDraftSource(null);
    setNote("");
    setMode("reply");

    loadTicket()
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            "Unable to load ticket."
        );
      })
      .finally(() => setLoading(false));
  }, [ticketId]);

  async function performAction(action, callback) {
    setBusy(action);
    setError("");
    setSuccess("");

    try {
      await callback();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setBusy("");
    }
  }

  function generateDraft() {
    performAction("generate", async () => {
      const response = await api.post(
        `/tickets/${ticketId}/ai-reply`
      );

      setReply(response.data.draft);
      setDraftSource(response.data.source || null);
      setMode("reply");

      setSuccess(
        response.data.source === "TEMPLATE"
          ? "Template draft provided. Personalize it before sending."
          : "AI draft generated. Review it before sending."
      );
    });
  }

  function sendReply() {
    performAction("reply", async () => {
      await api.post(`/tickets/${ticketId}/messages`, {
        body: reply.trim(),
      });

      setReply("");
      setDraftSource(null);

      await loadTicket();

      setSuccess("Reply saved successfully.");
    });
  }

  function addNote() {
    performAction("note", async () => {
      await api.post(`/tickets/${ticketId}/notes`, {
        body: note.trim(),
      });

      setNote("");
      await loadTicket();
      setSuccess("Internal note added.");
    });
  }

  function changeStatus(status) {
    performAction("status", async () => {
      await api.patch(`/tickets/${ticketId}/status`, {
        status,
      });

      await loadTicket();
      setSuccess("Ticket status updated.");
    });
  }

  const disabled = Boolean(busy);
  const resolved = ticket?.status === "RESOLVED";

  const languageNames = {
    en: "English",
    hi: ticket?.script === "Latin" ? "Hinglish" : "Hindi",
    bn: ticket?.script === "Latin" ? "Banglish" : "Bangla",
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">

      {/* Back button */}
      <button
        onClick={onClose}
        disabled={disabled}
        className="mb-6 flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 disabled:opacity-50"
      >
        <ArrowLeft size={18} />
        Back to tickets
      </button>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div
          role="status"
          className="mb-4 rounded-lg bg-green-50 p-4 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <LoaderCircle className="animate-spin text-blue-600" />
        </div>
      ) : !ticket ? (
        <p className="text-slate-500">
          Ticket unavailable. Return to the dashboard and try again.
        </p>
      ) : (
        <>
          {/* Ticket header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold">
              {ticket.subject}
            </h1>

            <p className="mt-2 break-all text-xs text-slate-500">
              {ticket.ticketNumber}
            </p>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">

            {/* Conversation */}
            <section className="min-w-0 rounded-xl border border-slate-200 bg-white">

              <div className="border-b border-slate-200 p-5">
                <h2 className="font-semibold">
                  Conversation
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {ticket.messages.length}{" "}
                  {ticket.messages.length === 1
                    ? "message"
                    : "messages"}
                </p>
              </div>

              {/* Conversation messages */}
              <div className="max-h-[500px] space-y-4 overflow-y-auto p-5">

                {ticket.messages.map((message) => {
                  const isNote =
                    message.messageType === "NOTE";

                  const isAgent =
                    message.messageType === "AGENT";

                  return (
                    <div
                      key={message.id}
                      className={`flex ${
                        isAgent
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[90%] rounded-xl p-4 ${
                          isNote
                            ? "w-full border border-amber-200 bg-amber-50"
                            : isAgent
                            ? "bg-blue-50"
                            : "bg-slate-100"
                        }`}
                      >
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold">

                          {isNote && <Lock size={13} />}

                          {isNote
                            ? "Internal note"
                            : isAgent
                            ? message.sender?.name ||
                              "Support Agent"
                            : ticket.customerName}

                          <span className="font-normal text-slate-500">
                            {new Date(
                              message.createdAt
                            ).toLocaleString()}
                          </span>
                        </div>

                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                          {message.body}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply composer */}
              <div className="border-t border-slate-200 p-5">

                <div className="mb-4 flex gap-2">

                  <button
                    disabled={disabled}
                    onClick={() => setMode("reply")}
                    className={`${buttonStyle} ${
                      mode === "reply"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100"
                    }`}
                  >
                    Reply
                  </button>

                  <button
                    disabled={disabled}
                    onClick={() => setMode("note")}
                    className={`${buttonStyle} ${
                      mode === "note"
                        ? "bg-amber-500 text-white"
                        : "bg-slate-100"
                    }`}
                  >
                    Internal note
                  </button>

                </div>

                {mode === "reply" ? (
                  <>
                    {resolved && (
                      <p className="mb-3 text-sm text-amber-700">
                        Reopen this ticket to send a reply.
                      </p>
                    )}

                    {/* Generated draft source */}
                    {draftSource && reply.trim() && (
                      <div
                        role="status"
                        className={`mb-3 rounded-lg border p-3 text-sm ${
                          draftSource === "TEMPLATE"
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : "border-violet-200 bg-violet-50 text-violet-800"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Sparkles size={16} />

                          <p className="font-semibold">
                            {draftSource === "TEMPLATE"
                              ? "Template fallback draft"
                              : "AI-generated draft"}
                          </p>
                        </div>

                        <p className="mt-1 text-xs leading-relaxed">
                          {draftSource === "TEMPLATE"
                            ? "The AI could not produce a valid reply. A multilingual template has been provided. Personalize it for this customer."
                            : "Review the language, accuracy and instructions before sending."}
                        </p>
                      </div>
                    )}

                    {/* Editable reply */}
                    <textarea
                      rows={6}
                      maxLength={5000}
                      value={reply}
                      disabled={disabled || resolved}
                      onChange={(e) => {
                        const value = e.target.value;

                        setReply(value);

                        if (!value.trim()) {
                          setDraftSource(null);
                        }
                      }}
                      placeholder="Write a reply or generate an AI draft..."
                      className="w-full resize-y rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-50"
                    />

                    <div className="mt-3 flex flex-wrap justify-between gap-3">

                      {/* AI reply generation */}
                      <button
                        disabled={disabled || resolved}
                        onClick={() => {
                          if (
                            !reply.trim() ||
                            window.confirm(
                              "Replace the current reply with a new draft?"
                            )
                          ) {
                            generateDraft();
                          }
                        }}
                        className={`${buttonStyle} flex items-center gap-2 bg-violet-50 text-violet-700 hover:bg-violet-100`}
                      >
                        {busy === "generate" ? (
                          <LoaderCircle
                            size={16}
                            className="animate-spin"
                          />
                        ) : (
                          <Sparkles size={16} />
                        )}

                        {busy === "generate"
                          ? "Generating..."
                          : "Generate AI reply"}
                      </button>

                      {/* Send reply */}
                      <button
                        disabled={
                          disabled ||
                          resolved ||
                          !reply.trim()
                        }
                        onClick={sendReply}
                        className={`${buttonStyle} flex items-center gap-2 bg-blue-600 text-white`}
                      >
                        <Send size={16} />

                        {busy === "reply"
                          ? "Sending..."
                          : "Send reply"}
                      </button>

                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                      Always review and personalize generated drafts before sending.
                    </p>
                  </>
                ) : (
                  <>
                    {/* Internal note composer */}
                    <textarea
                      rows={5}
                      maxLength={5000}
                      value={note}
                      disabled={disabled}
                      onChange={(e) =>
                        setNote(e.target.value)
                      }
                      placeholder="Write a private internal note..."
                      className="w-full rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm outline-none"
                    />

                    <div className="mt-3 flex justify-end">

                      <button
                        disabled={
                          disabled || !note.trim()
                        }
                        onClick={addNote}
                        className={`${buttonStyle} flex items-center gap-2 bg-amber-500 text-white`}
                      >
                        <Lock size={16} />

                        {busy === "note"
                          ? "Saving..."
                          : "Add note"}
                      </button>

                    </div>
                  </>
                )}
              </div>
            </section>

            {/* Ticket information sidebar */}
            <aside className="space-y-4">

              {/* Ticket details */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">

                <h2 className="mb-4 font-semibold">
                  Ticket details
                </h2>

                <label className="text-xs font-medium text-slate-500">
                  Status
                </label>

                <select
                  value={ticket.status}
                  disabled={disabled}
                  onChange={(e) =>
                    changeStatus(e.target.value)
                  }
                  className="mb-5 mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                >
                  <option value="OPEN">
                    Open
                  </option>

                  <option value="IN_PROGRESS">
                    In progress
                  </option>

                  <option value="RESOLVED">
                    Resolved
                  </option>
                </select>

                <div className="space-y-4">

                  {[
                    ["Queue", ticket.queue?.name],
                    [
                      "Language",
                      languageNames[ticket.language],
                    ],
                    ["Script", ticket.script],
                    ["Category", ticket.category],
                    ["Urgency", ticket.urgency],
                    [
                      "Confidence",
                      ticket.confidence != null
                        ? `${(
                            ticket.confidence * 100
                          ).toFixed(1)}%`
                        : null,
                    ],
                    [
                      "Assigned agent",
                      ticket.assignedAgent?.name,
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>

                      <p className="text-xs text-slate-500">
                        {label}
                      </p>

                      <p className="mt-1 break-words text-sm font-medium">
                        {value ?? "Not assigned"}
                      </p>

                    </div>
                  ))}

                </div>
              </div>

              {/* SLA information */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">

                <h2 className="mb-3 font-semibold">
                  First response SLA
                </h2>

                <SlaTimer ticket={ticket} />

                <p className="mt-3 text-xs text-slate-500">
                  Deadline:{" "}
                  {ticket.slaDueAt
                    ? new Date(
                        ticket.slaDueAt
                      ).toLocaleString()
                    : "Not set"}
                </p>

                {ticket.firstResponseAt && (
                  <p className="mt-2 text-xs text-slate-500">
                    First response:{" "}
                    {new Date(
                      ticket.firstResponseAt
                    ).toLocaleString()}
                  </p>
                )}
              </div>

              {/* Customer information */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">

                <h2 className="mb-3 font-semibold">
                  Customer
                </h2>

                <p className="text-sm font-medium">
                  {ticket.customerName}
                </p>

                <p className="mt-1 break-all text-sm text-slate-500">
                  {ticket.customerEmail}
                </p>

              </div>

              {/* Ticket activity history */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">

                <div className="mb-4 flex items-center gap-2">

                  <History
                    size={18}
                    className="text-blue-600"
                  />

                  <h2 className="font-semibold">
                    Activity history
                  </h2>

                </div>

                {!ticket.auditLogs?.length ? (
                  <p className="text-sm text-slate-500">
                    No activity recorded.
                  </p>
                ) : (
                  <div className="max-h-96 space-y-4 overflow-y-auto">

                    {ticket.auditLogs.map((log) => {
                      let details = {};

                      try {
                        details =
                          JSON.parse(
                            log.details || "{}"
                          ) || {};
                      } catch {
                        details = {};
                      }

                      const actionNames = {
                        TICKET_CREATED:
                          "Ticket created",

                        TICKET_REROUTED:
                          "Ticket rerouted",

                        CLASSIFICATION_CORRECTED:
                          "Classification corrected",

                        AGENT_REPLY_SENT:
                          "Agent reply sent",

                        INTERNAL_NOTE_ADDED:
                          "Internal note added",

                        TICKET_STATUS_UPDATED:
                          "Status updated",

                        SAMPLE_SEEDED:
                          "Sample ticket created",
                      };

                      return (
                        <div
                          key={log.id}
                          className="border-l-2 border-blue-200 pl-3"
                        >

                          {/* Activity name */}
                          <p className="text-sm font-medium">
                            {actionNames[log.action] ||
                              log.action.replaceAll(
                                "_",
                                " "
                              )}
                          </p>

                          {/* Agent or system */}
                          <p className="mt-1 text-xs text-slate-500">
                            {log.actor?.name || "System"}
                          </p>

                          {/* Activity timestamp */}
                          <p className="mt-1 text-xs text-slate-500">
                            {new Date(
                              log.createdAt
                            ).toLocaleString()}
                          </p>

                          {/* Initial queue */}
                          {details.queue && (
                            <p className="mt-2 break-words text-xs text-slate-600">
                              Queue: {details.queue}
                            </p>
                          )}

                          {/* Correction reason */}
                          {details.reason && (
                            <p className="mt-2 break-words text-xs text-slate-700">
                              <span className="font-medium">
                                Reason:{" "}
                              </span>

                              {details.reason}
                            </p>
                          )}

                          {/* Status change */}
                          {details.previousStatus &&
                            details.newStatus && (
                              <p className="mt-2 break-words text-xs text-slate-600">
                                {details.previousStatus}
                                {" → "}
                                {details.newStatus}
                              </p>
                            )}

                          {/* Classification and queue corrections */}
                          {Array.isArray(details.changes) &&
                            details.changes.map(
                              (change, index) => (
                                <div
                                  key={index}
                                  className="mt-2 rounded-md bg-slate-50 p-2 text-xs text-slate-600"
                                >

                                  <p className="font-medium">
                                    {change.field === "queueId"
                                      ? "Queue"
                                      : change.field}
                                  </p>

                                  <p className="mt-1 break-words">

                                    <span className="text-red-600">
                                      {change.oldValue ??
                                        "Unknown"}
                                    </span>

                                    {" → "}

                                    <span className="text-green-600">
                                      {change.newValue ??
                                        "Unknown"}
                                    </span>

                                  </p>
                                </div>
                              )
                            )}

                        </div>
                      );
                    })}

                  </div>
                )}

              </div>

            </aside>
          </div>
        </>
      )}
    </main>
  );
}
