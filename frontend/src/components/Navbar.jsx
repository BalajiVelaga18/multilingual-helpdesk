import { Headset } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function Navbar() {
  const linkStyle = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium ${
      isActive
        ? "bg-blue-50 text-blue-700"
        : "text-slate-500 hover:bg-slate-100"
    }`;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        <div className="flex items-center gap-2">
          <Headset
            className="text-blue-600"
            size={28}
          />

          <span className="text-xl font-bold">
            Helpdesk
          </span>
        </div>

        <nav className="flex gap-2">
          <NavLink
            to="/"
            end
            className={linkStyle}
          >
            Submit ticket
          </NavLink>

          <NavLink
            to="/agent"
            className={linkStyle}
          >
            Agent workspace
          </NavLink>
          <NavLink
            to="/admin/routing-rules"
            className={linkStyle}
          >
            Routing rules
          </NavLink>
          <NavLink to="/reports" className={linkStyle}>
            Reports
          </NavLink>
        </nav>

      </div>
    </header>
  );
}