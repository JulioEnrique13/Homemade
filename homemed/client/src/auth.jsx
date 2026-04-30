import React, { createContext, useContext, useState } from 'react';
import { api, setToken, clearToken } from './api.js';

const Ctx = createContext(null);
export function useAuth() {
  return useContext(Ctx);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('homemed.user') || 'null');
    } catch {
      return null;
    }
  });

  const login = async (username, password) => {
    const r = await api.login(username, password);
    setToken(r.token);
    localStorage.setItem('homemed.user', JSON.stringify(r.user));
    setUser(r.user);
  };
  const logout = () => {
    clearToken();
    localStorage.removeItem('homemed.user');
    setUser(null);
  };

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}
