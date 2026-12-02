import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import SubmitTicket from "./pages/SubmitTicket";
import AgentDashboard from "./pages/AgentDashboard";
import RoutingRules from "./pages/RoutingRules";
import Reports from "./pages/Reports";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<SubmitTicket />} />

        <Route
          path="/agent"
          element={<AgentDashboard />}
        />

        <Route
          path="/admin/routing-rules"
          element={<RoutingRules />}
        />

        <Route
           path="/reports" 
           element={<Reports />}
        />
        
      </Routes>
    </BrowserRouter>
  );
}