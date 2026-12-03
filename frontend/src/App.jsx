
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import SubmitTicket from "./pages/SubmitTicket";
import AgentDashboard from "./pages/AgentDashboard";
import RoutingRules from "./pages/RoutingRules";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import ImportTickets from "./pages/ImportTickets";

// Public pages are intended for unauthenticated users.
function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500">
        Loading...
      </div>
    );
  }

  if (user) {
    return <Navigate to="/agent" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Navbar />

        <Routes>

          {/* Public customer portal */}
          <Route
            path="/"
            element={
              <PublicRoute>
                <SubmitTicket />
              </PublicRoute>
            }
          />

          {/* Staff login */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          {/* Agent and admin access */}
          <Route
            path="/agent"
            element={
              <ProtectedRoute>
                <AgentDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin-only routes */}
          <Route
            path="/admin/routing-rules"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <RoutingRules />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <Reports />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/import"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <ImportTickets />
              </ProtectedRoute>
            }
          />

          {/* Unknown routes */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}
