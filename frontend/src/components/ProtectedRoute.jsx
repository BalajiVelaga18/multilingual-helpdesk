
import {
  Navigate,
  useLocation,
} from "react-router-dom";

import {
  LoaderCircle,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
  children,
  roles = ["ADMIN", "AGENT"],
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <LoaderCircle
          size={28}
          className="animate-spin text-blue-600"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!roles.includes(user.role)) {
    return (
      <main className="mx-auto max-w-lg px-6 py-20 text-center">

        <ShieldAlert
          size={48}
          className="mx-auto mb-4 text-red-500"
        />

        <h1 className="text-2xl font-bold">
          Access denied
        </h1>

        <p className="mt-3 text-slate-500">
          You do not have permission to access this page.
        </p>

      </main>
    );
  }

  return children;
}
