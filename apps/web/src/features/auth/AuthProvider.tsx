import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api } from "../../lib/api";
import { messageFor } from "../../lib/messages";
import { useToast } from "../toast/ToastProvider";
import type { User } from "./types";

type AuthContextValue = {
  user: User | null;
  accessToken: string | null;
  isChecking: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const refreshPromiseRef = useRef<Promise<boolean> | null>(null);
  const { showToast } = useToast();

  const setSession = useCallback((token: string, nextUser: User) => {
    setAccessToken(token);
    setUser(nextUser);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    delete api.defaults.headers.common.Authorization;
  }, []);

  const runRefresh = useCallback(async () => {
    try {
      const response = await api.post<{ accessToken: string; user: User }>("/auth/refresh");
      setSession(response.data.accessToken, response.data.user);
      return true;
    } catch {
      clearSession();
      return false;
    }
  }, [clearSession, setSession]);

  const refresh = useCallback(async () => {
    if (!refreshPromiseRef.current) {
      refreshPromiseRef.current = runRefresh().finally(() => {
        refreshPromiseRef.current = null;
      });
    }

    return refreshPromiseRef.current;
  }, [runRefresh]);

  const login = useCallback(
    async (identifier: string, password: string) => {
      try {
        const response = await api.post<{ accessToken: string; user: User }>("/auth/login", {
          identifier,
          password
        });
        setSession(response.data.accessToken, response.data.user);
        showToast("success", "Επιτυχημένη είσοδος.");
      } catch (error: any) {
        const code = error?.response?.data?.code;
        showToast("error", messageFor(code));
        throw error;
      }
    },
    [setSession, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
      showToast("success", "Αποσυνδεθήκατε επιτυχώς.");
    } catch {
      showToast("info", "Η συνεδρία καθαρίστηκε τοπικά.");
    } finally {
      clearSession();
    }
  }, [clearSession, showToast]);

  useEffect(() => {
    refresh().finally(() => setIsChecking(false));
  }, [refresh]);

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const original = error.config;
        const isAuthEndpoint = original?.url?.includes("/auth/refresh") || original?.url?.includes("/auth/login");
        if (error.response?.status === 401 && !original?._retry && !isAuthEndpoint) {
          original._retry = true;
          const refreshed = await refresh();
          if (refreshed) {
            original.headers.Authorization = api.defaults.headers.common.Authorization;
            return api(original);
          }
        }
        return Promise.reject(error);
      }
    );

    return () => api.interceptors.response.eject(interceptor);
  }, [refresh]);

  const value = useMemo(
    () => ({ user, accessToken, isChecking, login, logout, refresh }),
    [accessToken, isChecking, login, logout, refresh, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
