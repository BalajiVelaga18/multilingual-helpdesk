
import { useEffect, useState } from "react";

export default function SlaTimer({ ticket }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!ticket.slaDueAt) {
    return <span className="text-gray-500">Not set</span>;
  }

  const deadline = new Date(ticket.slaDueAt).getTime();

  if (ticket.firstResponseAt) {
    const respondedAt = new Date(
      ticket.firstResponseAt
    ).getTime();

    const met = respondedAt <= deadline;

    return (
      <span
        className={`font-semibold ${
          met ? "text-green-600" : "text-red-600"
        }`}
      >
        {met ? "SLA met" : "SLA breached"}
      </span>
    );
  }

  const remaining = deadline - now;

  if (remaining <= 0) {
    return (
      <span className="font-semibold text-red-600">
        SLA breached
      </span>
    );
  }

  const seconds = Math.floor(remaining / 1000);

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const formatted = [hours, minutes, secs]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");

  return (
    <span
      className={`font-mono font-semibold ${
        remaining < 900000
          ? "text-red-600"
          : "text-green-600"
      }`}
    >
      {formatted} remaining
    </span>
  );
}
