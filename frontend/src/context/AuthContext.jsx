import { createContext, useContext, useEffect, useState } from "react";

import api, {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(getAccessToken()));

  useEffect(() => {
    if (!getAccessToken()) return;
    api
      .get("/auth/me")
      .then(({ data }) => setUser(data))
      .catch(() => clearTokens())
      .finally(() => setIsLoading(false));
  }, []);

  async function login(credentials) {
    const { data } = await api.post("/auth/login", credentials);
    saveTokens(data);
    setUser(data.user);
    return data.user;
  }

  async function register(details) {
    const { data } = await api.post("/auth/register", details);
    saveTokens(data);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken)
        await api.post("/auth/logout", { refresh_token: refreshToken });
    } finally {
      clearTokens();
      localStorage.removeItem("friends_brand_cart_session");
      setUser(null);
    }
  }

  async function updateProfile(data) {
    const res = await api.put("/auth/profile", data);
    setUser(res.data);
    return res.data;
  }

  async function changePassword(data) {
    const res = await api.put("/auth/password", data);
    return res.data;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
