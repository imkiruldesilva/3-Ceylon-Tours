import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../lib/api';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [data, setData] = useState({
    settings: null,
    destinations: [],
    tours: [],
    gallery: [],
    reviews: [],
    sriLankaOutline: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const payload = await apiRequest('/api/bootstrap');
      setData(payload);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load website content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SiteContext.Provider value={{ ...data, loading, error, refresh }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
