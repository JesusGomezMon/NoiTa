import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      } catch (e) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password, pushToken) => {
    const { data } = await api.post("/auth/login", { email, password, pushToken });
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify({ _id: data._id, name: data.name, email: data.email, coupleId: data.coupleId, avatar: data.avatar }));
    api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
    setUser({ _id: data._id, name: data.name, email: data.email, coupleId: data.coupleId, avatar: data.avatar });
    return data;
  };

  const register = async (name, email, password, city) => {
    const { data } = await api.post("/auth/register", { name, email, password, city });
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify({ _id: data._id, name: data.name, email: data.email, coupleId: data.coupleId, avatar: data.avatar }));
    api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
    setUser({ _id: data._id, name: data.name, email: data.email, coupleId: data.coupleId, avatar: data.avatar });
    return data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete api.defaults.headers.common["Authorization"];
    setUser(null);
  };

  const updateUser = (updates) => {
    const newUser = { ...user, ...updates };
    setUser(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  const refreshProfile = async () => {
    const { data } = await api.get("/auth/profile");
    const userData = { _id: data._id, name: data.name, email: data.email, coupleId: data.coupleId, avatar: data.avatar };
    if (data.token) {
      localStorage.setItem("token", data.token);
      api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
    }
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    return userData;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
