
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",
  timeout: 150000,
});

// Attach JWT to API requests
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("helpdesk_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle expired or invalid sessions
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.url !== "/auth/login" &&
      sessionStorage.getItem("helpdesk_token")
    ) {
      sessionStorage.removeItem("helpdesk_token");

      window.dispatchEvent(
        new Event("helpdesk:logout")
      );
    }

    return Promise.reject(error);
  }
);

export const getRoutingRules = () =>
  api.get("/routing-rules");

export const updateRoutingRule = (id, data) =>
  api.put(`/routing-rules/${id}`, data);

export const getQueues = () =>
  api.get("/queues");

export default api;
