import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../services/api";
import { bindAuthContext } from "../services/http";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(localStorage.getItem("accessToken") || "");
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });
  const [loadingAuth, setLoadingAuth] = useState(false);

  useEffect(() => {
    if (accessToken) {
      localStorage.setItem("accessToken", accessToken);
    } else {
      localStorage.removeItem("accessToken");
    }
  }, [accessToken]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  const login = useCallback((payload) => {
    setAccessToken(payload?.accessToken || "");
    setUser(payload?.user || null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // Ignore server logout errors and clear client state anyway.
    } finally {
      setAccessToken("");
      setUser(null);
      localStorage.removeItem("conversationId");
      localStorage.removeItem("selectedCharacter");
    }
  }, []);

  const refreshAccessToken = useCallback(async () => {
    setLoadingAuth(true);
    try {
      const data = await authApi.refreshToken();
      const token = data?.data?.accessToken || "";
      setAccessToken(token);
      return token;
    } catch (error) {
      setAccessToken("");
      setUser(null);
      return "";
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      accessToken,
      user,
      loadingAuth,
      isAuthenticated: Boolean(accessToken),
      isAdmin: user?.role === "ADMIN",
      login,
      logout,
      refreshAccessToken,
      setUser
    }),
    [accessToken, user, loadingAuth, login, logout, refreshAccessToken]
  );

  useEffect(() => {
    bindAuthContext(() => value);
  }, [value]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
