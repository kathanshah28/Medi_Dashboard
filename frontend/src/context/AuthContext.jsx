import { createContext, useContext, useEffect, useState } from "react";
import { authApi, tokenStorage } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((data) => {
        if (active) setUser(data?.user || null);
      })
      .catch(() => {
        tokenStorage.clear();
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setInitializing(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    if (data?.accessToken) tokenStorage.set(data.accessToken);
    setUser(data?.user || null);
    return data?.user;
  };

  const register = async (formData) => {
    return await authApi.register(formData);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      tokenStorage.clear();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, initializing, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
