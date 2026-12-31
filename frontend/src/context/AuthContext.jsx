import React, { createContext, useContext, useState, useEffect } from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("cinesphere_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem("cinesphere_token") || null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState("login"); // "login" | "register"
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.getMe();
        if (res.success && res.user) {
          setUser(res.user);
          localStorage.setItem("cinesphere_user", JSON.stringify(res.user));
        }
      } catch (err) {
        console.warn("Session expired or invalid:", err.message);
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  const loginUser = async (email, password) => {
    try {
      const res = await authApi.login({ email, password });
      if (res.success && res.token) {
        localStorage.setItem("cinesphere_token", res.token);
        localStorage.setItem("cinesphere_user", JSON.stringify(res.user));
        setToken(res.token);
        setUser(res.user);
        setIsAuthModalOpen(false);
        showToast(`Welcome back, ${res.user.fullName || "Movie Fan"}!`);
        return { success: true };
      }
      throw new Error(res.message || "Login failed");
    } catch (err) {
      showToast(err.message, "error");
      return { success: false, message: err.message };
    }
  };

  const registerUser = async (formData) => {
    try {
      const res = await authApi.register(formData);
      if (res.success && res.token) {
        localStorage.setItem("cinesphere_token", res.token);
        localStorage.setItem("cinesphere_user", JSON.stringify(res.user));
        setToken(res.token);
        setUser(res.user);
        setIsAuthModalOpen(false);
        showToast(`Account created! Welcome to CineSphere, ${res.user.fullName}!`);
        return { success: true };
      }
      throw new Error(res.message || "Registration failed");
    } catch (err) {
      showToast(err.message, "error");
      return { success: false, message: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem("cinesphere_token");
    localStorage.removeItem("cinesphere_user");
    setToken(null);
    setUser(null);
    showToast("Signed out successfully", "info");
  };

  const openAuthModal = (tab = "login") => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isAdmin: Boolean(user?.role === "admin" || user?.isAdmin),
    loading,
    isAuthModalOpen,
    authModalTab,
    toast,
    showToast,
    openAuthModal,
    closeAuthModal,
    loginUser,
    registerUser,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {/* Toast Notification Element */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce transition-all">
          <div
            className={`flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl backdrop-blur-md border text-sm font-medium ${
              toast.type === "error"
                ? "bg-rose-950/90 text-rose-200 border-rose-500/40"
                : toast.type === "info"
                ? "bg-sky-950/90 text-sky-200 border-sky-500/40"
                : "bg-emerald-950/90 text-emerald-200 border-emerald-500/40"
            }`}
          >
            <span className="text-lg">
              {toast.type === "error" ? "✕" : toast.type === "info" ? "ℹ" : "✓"}
            </span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
