
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  function logout() {
    sessionStorage.removeItem("helpdesk_token");
    setUser(null);
  }

  useEffect(() => {
    window.addEventListener(
      "helpdesk:logout",
      logout
    );

    return () => {
      window.removeEventListener(
        "helpdesk:logout",
        logout
      );
    };
  }, []);

  useEffect(() => {
    async function restoreSession() {
      const token =
        sessionStorage.getItem("helpdesk_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function login(email, password) {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { token, user } = response.data;

    sessionStorage.setItem(
      "helpdesk_token",
      token
    );

    setUser(user);

    return user;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "ADMIN",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}
