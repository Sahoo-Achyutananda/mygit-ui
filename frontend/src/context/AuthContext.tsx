import { createContext, useContext, useState, type ReactNode } from "react";
import { api } from "../lib/api";

interface AuthContextValue {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("token")
  );
  const [username, setUsername] = useState<string | null>(() =>
    localStorage.getItem("username")
  );

  async function login(username: string, password: string) {
    const res = await api.post<{ token: string }>("/auth/login", {
      username,
      password,
    });
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("username", username);
    setToken(res.data.token);
    setUsername(username);
  }

  async function register(username: string, email: string, password: string) {
    await api.post("/auth/register", { username, email, password });
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setToken(null);
    setUsername(null);
  }

  return (
    <AuthContext.Provider
      value={{ token, username, isAuthenticated: !!token, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
