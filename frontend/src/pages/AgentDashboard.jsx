
import { useEffect, useState } from "react";
import {
  Inbox,
  Ticket,
  CheckCircle,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api";
import CorrectionForm from "../components/CorrectionForm";
import TicketWorkspace from "../components/TicketWorkspace";
import SlaTimer from "../components/SlaTimer";

export default function AgentDashboard() {
  const [queues, setQueues] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [selectedQueue, setSelectedQueue] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingTicket, setEditingTicket] = useState(null);
  const [activeTicketId, setActiveTicketId] = useState(null);

  async function fetchData() {
    setLoading(true);
    setError("");

    try {
      const [queueResponse, ticketResponse] =
        await Promise.all([
          api.get("/queues"),
          api.get("/tickets"),
        ]);

      setQueues(queueResponse.data.queues);
      setTickets(ticketResponse.data.tickets);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const filteredTickets =
    selectedQueue === "all"
      ? tickets
      : tickets.filter(
          (ticket) => ticket.queueId === selectedQueue
        );

  const openTickets = tickets.filter(
    (ticket) => ticket.status === "OPEN"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "RESOLVED"
  ).length;

  const selectedQueueName =
    selectedQueue === "all"
      ? "All tickets"
      : queues.find(
          (queue) => queue.id === selectedQueue
        )?.name || "Queue";

  const stats = [
    {
      label: "Total tickets",
      value: tickets.length,
      icon: Ticket,
    },
    {
      label: "Open tickets",
      value: openTickets,
      icon: Inbox,
    },
    {
      label: "Resolved",
      value: resolvedTickets,
      icon: CheckCircle,
    },
  ];

  // Open the individual ticket workspace
  if (activeTicketId !== null) {
    return (
      <TicketWorkspace
        key={activeTicketId}
        ticketId={activeTicketId}
        onClose={() => {
          setActiveTicketId(null);
          fetchData();
        }}
      />
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">

      {/* Dashboard header */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Agent Workspace
          </h1>

          <p className="mt-2 text-slate-500">
            View and manage incoming support tickets.
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-700"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {stat.label}
                </p>

                <Icon
                  size={22}
                  className="text-blue-600"
                />
              </div>

              <p className="mt-3 text-3xl font-bold">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-[220px_1fr]">

        {/* Queue sidebar */}
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-4">

          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Support queues
          </h2>

          <div className="space-y-1">

            <button
              onClick={() => setSelectedQueue("all")}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm ${
                selectedQueue === "all"
                  ? "bg-blue-50 font-medium text-blue-700"
                  : "hover:bg-slate-100"
              }`}
            >
              <span>All tickets</span>
              <span>{tickets.length}</span>
            </button>

            {queues.map((queue) => (
              <button
                key={queue.id}
                onClick={() => setSelectedQueue(queue.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm ${
                  selectedQueue === queue.id
                    ? "bg-blue-50 font-medium text-blue-700"
                    : "hover:bg-slate-100"
                }`}
              >
                <span>{queue.name}</span>
                <span>{queue._count.tickets}</span>
              </button>
            ))}

          </div>
        </aside>

        {/* Ticket list */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {selectedQueueName}
            </h2>

            <span className="text-sm text-slate-500">
              {filteredTickets.length} tickets
            </span>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <LoaderCircle
                size={32}
                className="animate-spin text-blue-600"
              />
            </div>
          ) : error ? (
            <p className="py-10 text-center text-slate-500">
              Refresh the dashboard to try again.
            </p>
          ) : filteredTickets.length === 0 ? (
            <div className="py-16 text-center">
              <Inbox
                size={48}
                className="mx-auto mb-4 text-slate-300"
              />

              <h3 className="font-semibold">
                No tickets in this queue
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Incoming tickets will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTickets.map((ticket) => (
                <article
                  key={ticket.id}
                  className="rounded-xl border border-slate-200 p-5"
                >

                  {/* Ticket subject and status */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold">
                      {ticket.subject}
                    </h3>

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                      {ticket.status}
                    </span>
                  </div>

                  <p className="mt-2 break-all text-xs text-slate-400">
                    {ticket.ticketNumber}
                  </p>

                  <p className="mt-4 whitespace-pre-wrap break-words text-sm text-slate-700">
                    {ticket.messages?.[0]?.body ||
                      "No message available."}
                  </p>

                  {/* Classification labels */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {[
                      ticket.queue.name,
                      ticket.language || "Language pending",
                      ticket.category || "Category pending",
                      ticket.urgency || "Urgency pending",
                    ].map((label, index) => (
                      <span
                        key={index}
                        className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                      >
                        {label}
                      </span>
                    ))}
                  </div>

                  {/* Customer information */}
                  <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>{ticket.customerName}</span>

                    <span>
                      {new Date(
                        ticket.createdAt
                      ).toLocaleString()}
                    </span>
                  </div>

                  {/* SLA countdown and ticket actions */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                    <div className="text-xs">
                      <p className="mb-1 text-slate-500">
                        First response SLA
                      </p>

                      <SlaTimer ticket={ticket} />
                    </div>

                    <div className="flex flex-wrap gap-2">

                      {editingTicket !== ticket.id && (
                        <button
                          onClick={() =>
                            setEditingTicket(ticket.id)
                          }
                          className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                        >
                          Correct / Reroute
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setEditingTicket(null);
                          setActiveTicketId(ticket.id);
                        }}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                      >
                        Open ticket
                      </button>

                    </div>
                  </div>

                  {/* Correction form */}
                  {editingTicket === ticket.id && (
                    <CorrectionForm
                      ticket={ticket}
                      queues={queues}
                      onCancel={() =>
                        setEditingTicket(null)
                      }
                      onSaved={() => {
                        setEditingTicket(null);
                        fetchData();
                      }}
                    />
                  )}

                </article>
              ))}
            </div>
          )}

        </section>
      </div>
    </main>
  );
}
