import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { adminApi } from '../api/client';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adminProviders, setAdminProviders] = useState({
    adminCount: 0,
    maxAdmins: 4,
    canCreateAdmin: true,
    hasAdminAccount: false,
    requiresSetupKey: false,
    googleEnabled: false,
    googleClientId: null,
  });

  const refreshAdminProviders = useCallback(async () => {
    try {
      const { data } = await adminApi.get('/auth/providers');
      setAdminProviders(data);
    } catch {
      // ignore
    }
  }, []);

  const refreshAdmin = useCallback(async () => {
    try {
      const { data } = await adminApi.get('/auth/me');
      setAdmin(data.admin);
    } catch {
      setAdmin(null);
      localStorage.removeItem('nb_admin_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAdminProviders();
    refreshAdmin();
  }, [refreshAdmin, refreshAdminProviders]);

  const setAdminSession = useCallback((adminData, token) => {
    if (token) {
      localStorage.setItem('nb_admin_token', token);
    }
    setAdmin(adminData);
  }, []);

  const loginAdmin = useCallback(
    async (email, password) => {
      const { data } = await adminApi.post('/auth/login', { email, password });
      setAdminSession(data.admin, data.token);
      return data.admin;
    },
    [setAdminSession]
  );

  const registerAdmin = useCallback(
    async (payload) => {
      const { data } = await adminApi.post('/auth/register', payload);
      setAdminSession(data.admin, data.token);
      await refreshAdminProviders();
      return data.admin;
    },
    [setAdminSession, refreshAdminProviders]
  );

  const loginAdminWithGoogle = useCallback(
    async (credential) => {
      const { data } = await adminApi.post('/auth/google', { credential });
      setAdminSession(data.admin, data.token);
      await refreshAdminProviders();
      return data.admin;
    },
    [setAdminSession, refreshAdminProviders]
  );

  const logoutAdmin = useCallback(async () => {
    try {
      await adminApi.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('nb_admin_token');
    setAdmin(null);
    await refreshAdminProviders();
  }, [refreshAdminProviders]);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        adminProviders,
        isAdminAuthenticated: Boolean(admin),
        loginAdmin,
        registerAdmin,
        loginAdminWithGoogle,
        logoutAdmin,
        refreshAdmin,
        refreshAdminProviders,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
