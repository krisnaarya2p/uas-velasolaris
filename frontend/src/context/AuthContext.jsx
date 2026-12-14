import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../utils/api";

const AuthContext = createContext(null);

const loadStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => loadStorage("vs_users", []));
  const [currentUser, setCurrentUser] = useState(() =>
    loadStorage("vs_auth_user", null)
  );
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    localStorage.setItem("vs_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("vs_auth_user", JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    const token = localStorage.getItem("vs_token");
    if (!token) {
      setCurrentUser(null);
      setAuthLoading(false);
      return;
    }

    apiRequest("/api/me")
      .then((res) => setCurrentUser(res.user))
      .catch(() => {
        localStorage.removeItem("vs_token");
        setCurrentUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const sendRegisterOtp = async ({
    name,
    email,
    phone,
    password,
    password_confirmation,
  }) => {
    try {
      const res = await apiRequest("/api/register/send-otp", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          password_confirmation,
        }),
      });
      return {
        ok: true,
        message: res.message,
        deliveryMode: res.delivery_mode || "email",
        email: res.email || email,
      };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const registerUser = async ({
    name,
    email,
    phone,
    password,
    password_confirmation,
    otp_code,
  }) => {
    try {
      const res = await apiRequest("/api/register", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          password_confirmation,
          otp_code,
        }),
      });
      localStorage.setItem("vs_token", res.token);
      setCurrentUser(res.user);
      return {
        ok: true,
        message: res.message,
        user: res.user,
      };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const loginUser = async ({ email, password }) => {
    try {
      const res = await apiRequest("/api/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("vs_token", res.token);
      setCurrentUser(res.user);
      return { ok: true, message: res.message, user: res.user };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const loginWithGoogle = async (credential) => {
    try {
      const res = await apiRequest("/api/auth/google", {
        method: "POST",
        body: JSON.stringify({ credential }),
      });
      localStorage.setItem("vs_token", res.token);
      setCurrentUser(res.user);
      return {
        ok: true,
        message: res.message,
        user: res.user,
        isNewUser: Boolean(res.is_new_user),
      };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const loginAdminWithGoogle = async (credential) => {
    try {
      const res = await apiRequest("/api/auth/google", {
        method: "POST",
        body: JSON.stringify({ credential, admin_only: true }),
      });
      localStorage.setItem("vs_token", res.token);
      setCurrentUser(res.user);
      return { ok: true, message: res.message, user: res.user };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const loginAdmin = async ({ email, password }) => {
    try {
      const res = await apiRequest("/api/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (res.user?.role !== "admin") {
        await apiRequest("/api/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${res.token}` },
        }).catch(() => {});
        return {
          ok: false,
          message: "Akun ini terdaftar sebagai customer, bukan Admin.",
        };
      }
      localStorage.setItem("vs_token", res.token);
      setCurrentUser(res.user);
      return { ok: true, message: res.message, user: res.user };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const updateProfile = async (payload) => {
    try {
      const res = await apiRequest("/api/profile", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      if (res.user) {
        setCurrentUser(res.user);
      }
      return {
        ok: true,
        message: res.message || "Profil berhasil diperbarui.",
        user: res.user,
      };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const logoutUser = async () => {
    try {
      await apiRequest("/api/logout", { method: "POST" });
    } catch {
      // Abaikan jika token sudah expired
    } finally {
      localStorage.removeItem("vs_token");
      setCurrentUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        users,
        setUsers,
        currentUser,
        setCurrentUser,
        authLoading,
        sendRegisterOtp,
        registerUser,
        loginUser,
        loginWithGoogle,
        loginAdmin,
        loginAdminWithGoogle,
        updateProfile,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);