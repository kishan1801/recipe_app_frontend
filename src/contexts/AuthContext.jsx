import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosInstance, { setAuthToken } from '../api/axiosInstance';

// ✅ Proper default context with correct function signatures
const AuthContext = createContext({
  user: null,
  token: null,
  register: async (_data) => null,
  login: async (_data) => null,
  logout: () => {}
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      setAuthToken(token);
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setAuthToken(null);
      setUser(null);
    }
  }, [token]);

  // ✅ REGISTER
  const register = async ({ email, password, confirmPassword }) => {
    const res = await axiosInstance.post('/api/auth/register', {
      email,
      password,
      confirmPassword,
    });

    if (res.data?.token && res.data?.user) {
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
    }

    return res;
  };

  // ✅ LOGIN
  const login = async ({ email, password }) => {
    const res = await axiosInstance.post('/api/auth/login', {
      email,
      password,
    });

    if (res.data?.token && res.data?.user) {
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
    }

    return res;
  };

  // ✅ LOGOUT
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthToken(null);
    window.location.replace('/login');
  };

  return (
    <AuthContext.Provider value={{ token, user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
