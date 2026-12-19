import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { customerApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState({
    emailPasswordEnabled: true,
    phonePasswordEnabled: true,
    otpEnabled: false,
    googleEnabled: false,
    smtpEnabled: false,
    googleClientId: null,
  });

  const refreshSession = useCallback(async () => {
    try {
      const { data } = await customerApi.get('/auth/me');
      setCustomer(data.customer);
    } catch {
      setCustomer(null);
      localStorage.removeItem('nb_customer_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    customerApi
      .get('/auth/providers')
      .then((res) => setProviders(res.data))
      .catch(() => {});
    refreshSession();
  }, [refreshSession]);

  const setSession = useCallback((customerData, token) => {
    if (token) {
      localStorage.setItem('nb_customer_token', token);
    }
    setCustomer(customerData);
  }, []);

  const logout = useCallback(async () => {
    try {
      await customerApi.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('nb_customer_token');
    setCustomer(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        customer,
        loading,
        providers,
        isAuthenticated: Boolean(customer),
        setSession,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
