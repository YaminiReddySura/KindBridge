import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";

export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  avatar?: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (credentials: any) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  updateProfile: (profileData: any) => Promise<void>;
  clearError: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user has token and load profile
    const fetchProfile = async () => {
      const token = localStorage.getItem("ngo_token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.auth.getProfile();
        setUser(res.user);
      } catch (err: any) {
        console.warn("Session expired or invalid token", err.message);
        localStorage.removeItem("ngo_token");
        localStorage.removeItem("ngo_user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const login = async (credentials: any) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.auth.login(credentials);
      localStorage.setItem("ngo_token", res.token);
      localStorage.setItem("ngo_user", JSON.stringify(res.user));
      setUser(res.user);
    } catch (err: any) {
      setError(err.message || "Failed to log in.");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: any) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.auth.register(userData);
      localStorage.setItem("ngo_token", res.token);
      localStorage.setItem("ngo_user", JSON.stringify(res.user));
      setUser(res.user);
    } catch (err: any) {
      setError(err.message || "Failed to register.");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("ngo_token");
    localStorage.removeItem("ngo_user");
    setUser(null);
    setError(null);
  };

  const updateProfile = async (profileData: any) => {
    setError(null);
    try {
      const res = await api.auth.updateProfile(profileData);
      localStorage.setItem("ngo_user", JSON.stringify(res.user));
      setUser(res.user);
    } catch (err: any) {
      setError(err.message || "Failed to update profile.");
      throw err;
    }
  };

  const clearError = () => setError(null);

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    clearError,
    isAdmin: user?.role === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
