import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import SubmitTicket from "./pages/SubmitTicket";
import AgentDashboard from "./pages/AgentDashboard";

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
      </Routes>
    </BrowserRouter>
  );
}