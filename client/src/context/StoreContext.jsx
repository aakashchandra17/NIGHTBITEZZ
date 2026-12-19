import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { customerApi } from '../api/client';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [catalogVersion, setCatalogVersion] = useState(0);
  const lastSyncRef = useRef(0);
  const sseConnectedRef = useRef(false);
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

  const triggerLiveRefresh = useCallback(
    (force = false) => {
      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
        return;
      }
      const now = Date.now();
      if (!force && now - lastSyncRef.current < 3000) {
        return;
      }
      lastSyncRef.current = now;
      setCatalogVersion((v) => v + 1);
      refreshStoreStatus();
    },
    [refreshStoreStatus]
  );

  useEffect(() => {
    refreshStoreStatus();
    const statusTimer = setInterval(refreshStoreStatus, 60_000);

    // Subscribe to real-time SSE updates from Admin mutations & order stock changes
    let es;
    if (typeof window !== 'undefined' && typeof window.EventSource !== 'undefined') {
      es = new EventSource('/api/public/events');
      es.addEventListener('connected', () => {
        sseConnectedRef.current = true;
      });
      es.addEventListener('catalog-update', () => {
        triggerLiveRefresh(true);
      });
      es.onerror = () => {
        sseConnectedRef.current = false;
      };
    }

    // Fallback poll ONLY when SSE is not connected (e.g. serverless hosts)
    const pollTimer = setInterval(() => {
      if (!sseConnectedRef.current && document.visibilityState === 'visible') {
        triggerLiveRefresh(false);
      }
    }, 30_000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        triggerLiveRefresh(false);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(statusTimer);
      clearInterval(pollTimer);
      if (es) es.close();
      document.removeEventListener('visibilitychange', onVisibility);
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
