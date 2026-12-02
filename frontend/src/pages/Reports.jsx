
import { useEffect, useState } from "react";

import {
  Ticket,
  Inbox,
  CheckCircle,
  Clock,
  RefreshCw,
  LoaderCircle,
  Target,
  ShieldCheck,
} from "lucide-react";

import api from "../services/api";

function formatDuration(minutes) {
  if (minutes == null) return "N/A";

  const seconds = Math.round(minutes * 60);

  if (seconds < 60) {
    return `${seconds}s`;
  }

  if (minutes < 60) {
    return `${minutes.toFixed(1)} min`;
  }

  const hours = Math.floor(seconds / 3600);
  const remaining = Math.floor((seconds % 3600) / 60);

  return `${hours}h ${remaining}m`;
}

function formatPercentage(value) {
  return value == null ? "N/A" : `${value}%`;
}

function StatCard({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-slate-500">
          {label}
        </p>

        <Icon size={22} className="text-blue-600" />
      </div>

      <p className="mt-3 text-3xl font-bold">
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

function DistributionChart({
  title,
  data,
  color = "bg-blue-500",
}) {
  const entries = Object.entries(data || {}).sort(
    (a, b) => b[1] - a[1]
  );

  const total = entries.reduce(
    (sum, [, count]) => sum + count,
    0
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">

      <h2 className="mb-6 text-lg font-semibold">
        {title}
      </h2>

      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">
          No data available.
        </p>
      ) : (
        <div className="space-y-5">

          {entries.map(([label, count]) => {
            const percentage = total
              ? (count / total) * 100
              : 0;

            return (
              <div key={label}>

                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span className="capitalize text-slate-700">
                    {label.replaceAll("_", " ")}
                  </span>

                  <span className="font-medium">
                    {count} ({percentage.toFixed(1)}%)
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">

                  <div
                    className={`h-full rounded-full ${color}`}
                    style={{
                      width: `${percentage}%`,
                    }}
                  />

                </div>
              </div>
            );
          })}

        </div>
      )}
    </section>
  );
}

export default function Reports() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchReports() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/reports");
      setReports(response.data.reports);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold">
            Reports & Analytics
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor ticket volume, routing performance
            and support response times.
          </p>
        </div>

        <button
          onClick={fetchReports}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg bg-red-50 p-4 text-red-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <LoaderCircle
            size={32}
            className="animate-spin text-blue-600"
          />
        </div>
      ) : reports && !error ? (
        <>
          {/* Ticket statistics */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <StatCard
              label="Total tickets"
              value={reports.totalTickets}
              icon={Ticket}
            />

            <StatCard
              label="Open"
              value={reports.statusCounts.OPEN}
              icon={Inbox}
            />

            <StatCard
              label="In progress"
              value={reports.statusCounts.IN_PROGRESS}
              icon={Clock}
            />

            <StatCard
              label="Resolved"
              value={reports.statusCounts.RESOLVED}
              icon={CheckCircle}
            />

          </div>

          {/* Performance statistics */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <StatCard
              label="Routing accuracy estimate"
              value={formatPercentage(
                reports.routing.accuracy
              )}
              icon={Target}
              description={`${reports.routing.rerouted} rerouted out of ${reports.routing.totalRouted} AI-routed tickets`}
            />

            <StatCard
              label="Average first response"
              value={formatDuration(
                reports.response.averageFirstResponseMinutes
              )}
              icon={Clock}
              description={`${reports.response.respondedTickets} responded tickets`}
            />

            <StatCard
              label="Average resolution time"
              value={formatDuration(
                reports.response.averageResolutionMinutes
              )}
              icon={CheckCircle}
              description={`${reports.response.resolvedTickets} resolved tickets`}
            />

            <StatCard
              label="SLA compliance"
              value={formatPercentage(
                reports.sla.compliance
              )}
              icon={ShieldCheck}
              description="Excludes pending and unset deadlines"
            />

          </div>

          {/* Ticket distribution */}
          <div className="mb-6 grid gap-6 lg:grid-cols-2">

            <DistributionChart
              title="Tickets by language"
              data={reports.byLanguage}
              color="bg-blue-500"
            />

            <DistributionChart
              title="Tickets by category"
              data={reports.byCategory}
              color="bg-violet-500"
            />

            <DistributionChart
              title="Tickets by queue"
              data={reports.byQueue}
              color="bg-teal-500"
            />

            {/* SLA breakdown */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">

              <h2 className="mb-6 text-lg font-semibold">
                SLA performance
              </h2>

              <div className="grid grid-cols-2 gap-4">

                {[
                  [
                    "Met",
                    reports.sla.met,
                    "bg-green-50 text-green-700",
                  ],
                  [
                    "Breached",
                    reports.sla.breached,
                    "bg-red-50 text-red-700",
                  ],
                  [
                    "Pending",
                    reports.sla.pending,
                    "bg-amber-50 text-amber-700",
                  ],
                  [
                    "Not set",
                    reports.sla.notSet,
                    "bg-slate-100 text-slate-700",
                  ],
                ].map(([label, value, style]) => (
                  <div
                    key={label}
                    className={`rounded-lg p-5 ${style}`}
                  >
                    <p className="text-sm">{label}</p>

                    <p className="mt-2 text-3xl font-bold">
                      {value}
                    </p>
                  </div>
                ))}

              </div>
            </section>

          </div>

          {/* Routing feedback */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">

            <h2 className="mb-5 text-lg font-semibold">
              Routing feedback
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

              {[
                ["AI-routed tickets", reports.routing.totalRouted],
                ["Not rerouted", reports.routing.unchanged],
                ["Rerouted tickets", reports.routing.rerouted],
                ["Field corrections", reports.routing.totalCorrections],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg bg-slate-50 p-4"
                >
                  <p className="text-sm text-slate-500">
                    {label}
                  </p>

                  <p className="mt-2 text-2xl font-semibold">
                    {value}
                  </p>
                </div>
              ))}

            </div>

            <p className="mt-5 text-xs leading-relaxed text-slate-500">
              Routing accuracy is estimated from recorded
              agent reroutes. Tickets without corrections
              are not independently verified as correct.
            </p>

          </section>
        </>
      ) : (
        <p className="py-10 text-center text-slate-500">
          Refresh to load reports.
        </p>
      )}

    </main>
  );
}
