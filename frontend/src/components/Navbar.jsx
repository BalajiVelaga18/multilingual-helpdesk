
import {
  Headset,
  LogOut,
  UserCircle,
} from "lucide-react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAdmin, loading } =
    useAuth();

  const navigate = useNavigate();

  const linkStyle = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium ${
      isActive
        ? "bg-blue-50 text-blue-700"
        : "text-slate-500 hover:bg-slate-100"
    }`;

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="border-b border-slate-200 bg-white">

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        {/* Logo */}
        <div className="flex items-center gap-2">

          <Headset
            className="text-blue-600"
            size={28}
          />

          <span className="text-xl font-bold">
            Helpdesk
          </span>

        </div>

        {/* Navigation */}
        <nav className="flex flex-wrap items-center gap-2">

          <NavLink
            to="/"
            end
            className={linkStyle}
          >
            Submit ticket
          </NavLink>

          {user && (
            <NavLink
              to="/agent"
              className={linkStyle}
            >
              Agent workspace
            </NavLink>
          )}

          {isAdmin && (
            <>
              <NavLink
                to="/admin/routing-rules"
                className={linkStyle}
              >
                Routing rules
              </NavLink>

              <NavLink
                to="/reports"
                className={linkStyle}
              >
                Reports
              </NavLink>

              <NavLink
                to="/admin/import"
                className={linkStyle}
              >
                Import tickets
              </NavLink>
            </>
          )}

          {!user && !loading && (
            <NavLink
              to="/login"
              className={linkStyle}
            >
              Staff login
            </NavLink>
          )}

        </nav>

        {/* Logged-in user */}
        {user && (
          <div className="flex items-center gap-4">

            <div className="flex items-center gap-2">

              <UserCircle
                size={28}
                className="text-slate-400"
              />

              <div>
                <p className="text-sm font-medium">
                  {user.name}
                </p>

                <p className="text-xs text-slate-500">
                  {user.role === "ADMIN"
                    ? "Administrator"
                    : "Support Agent"}
                </p>
              </div>

            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={16} />
              Logout
            </button>

          </div>
        )}

      </div>
    </header>
  );
}
