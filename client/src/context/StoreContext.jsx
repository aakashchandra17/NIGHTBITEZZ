import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { customerApi } from '../api/client';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [storeStatus, setStoreStatus] = useState({
    isOpen: true,
    openTimeFormatted: '10:00 PM',
    closeTimeFormatted: '3:00 AM',
    timezone: 'Asia/Kolkata',
    nextOpeningLabel: 'Opens tonight at 10:00 PM',
    closedMessage: 'NIGHTBITEZZ operates from 10:00 PM to 3:00 AM.',
    contactEmail: 'support@nightbitezz.campus',
    contactPhone: '+91 90000 00000',
    supportHandle: '@nightbitezz.hq',
    deliveryNote: 'Hostel rooms only • Fast midnight drop',
    codNote: 'Cash on Delivery (COD) only',
    loaded: false,
  });

  const refreshStoreStatus = useCallback(async () => {
    try {
      const { data } = await customerApi.get('/public/store-status');
      setStoreStatus({ ...data, loaded: true });
    } catch {
      setStoreStatus((prev) => ({ ...prev, loaded: true }));
    }
  }, []);

  const triggerLiveRefresh = useCallback(() => {
    setCatalogVersion((v) => v + 1);
    refreshStoreStatus();
  }, [refreshStoreStatus]);

  useEffect(() => {
    refreshStoreStatus();
    const timer = setInterval(refreshStoreStatus, 60_000);

    // Subscribe to real-time SSE updates from Admin mutations & order stock changes
    let es;
    if (typeof window !== 'undefined' && typeof window.EventSource !== 'undefined') {
      es = new EventSource('/api/public/events');
      es.addEventListener('catalog-update', () => {
        triggerLiveRefresh();
      });
    }

    // Also refresh silently on tab focus and periodically when visible (serverless fallback)
    const pollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        triggerLiveRefresh();
      }
    }, 12_000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        triggerLiveRefresh();
      }
    };
    const onFocus = () => triggerLiveRefresh();

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(timer);
      clearInterval(pollTimer);
      if (es) es.close();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshStoreStatus, triggerLiveRefresh]);

  return (
    <StoreContext.Provider value={{ storeStatus, catalogVersion, refreshStoreStatus }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
