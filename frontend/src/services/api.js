import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",
  timeout: 150000,
});

export const getRoutingRules = () =>
  api.get("/routing-rules");

export const updateRoutingRule = (id, data) =>
  api.put(`/routing-rules/${id}`, data);

export const getQueues = () =>
  api.get("/queues");

export default api;