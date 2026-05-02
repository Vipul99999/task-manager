import { createContext, useContext, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));

  const authAction = async (path, payload) => {
    const { data } = await api.post(`/auth/${path}`, payload);
    localStorage.setItem('token', data.data?.token || data.token);
    if (data.data?.refreshToken || data.refreshToken) localStorage.setItem('refreshToken', data.data?.refreshToken || data.refreshToken);
    const u = data.data?.user || data.user;
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, authAction, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
