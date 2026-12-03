import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import bookingApi, { AUTH_TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const res = await bookingApi.getMe();
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        return res.data.user;
      }
      clearSession();
      return null;
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        clearSession();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const adminLogin = async (email, password) => {
    const res = await bookingApi.adminLogin({ email, password });
    if (res.success && res.data?.token && res.data?.user) {
      localStorage.setItem(AUTH_TOKEN_KEY, res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error('Administrator authentication failed.');
  };

  const customerLogin = async (email, password) => {
    const res = await bookingApi.customerLogin({ email, password });
    if (res.success && res.data?.token && res.data?.user) {
      localStorage.setItem(AUTH_TOKEN_KEY, res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error('Customer authentication failed.');
  };

  const login = async (email, password) => {
    const res = await bookingApi.login({ email, password });
    if (res.success && res.data?.token && res.data?.user) {
      localStorage.setItem(AUTH_TOKEN_KEY, res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error('Authentication failed.');
  };

  const register = async (formData) => {
    const res = await bookingApi.register(formData);
    if (res.success && res.data?.token && res.data?.user) {
      localStorage.setItem(AUTH_TOKEN_KEY, res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error('Registration failed.');
  };

  const logout = async () => {
    try {
      await bookingApi.logout();
    } catch (_) {
      // Proceed with local token cleanup
    } finally {
      clearSession();
    }
  };

  const value = {
    user,
    setUser,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isCustomer: user?.role === 'CUSTOMER',
    login,
    adminLogin,
    customerLogin,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
