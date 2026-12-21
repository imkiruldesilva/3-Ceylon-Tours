import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = '3ceylon_dream_tour_ids';
const DreamTourContext = createContext(null);

export function DreamTourProvider({ children }) {
  const [selectedIds, setSelectedIds] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [selectedIds]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800);
  }, []);

  const addDestination = useCallback(
    (dest) => {
      setSelectedIds((prev) => {
        if (prev.includes(dest.id)) {
          showToast(`${dest.name} is already in your Dream Tour.`);
          return prev;
        }
        showToast(`Added ${dest.name} to My Dream Tour`);
        return [...prev, dest.id];
      });
    },
    [showToast]
  );

  const removeDestination = useCallback((id) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const toggleDestination = useCallback(
    (dest) => {
      setSelectedIds((prev) => {
        if (prev.includes(dest.id)) {
          showToast(`Removed ${dest.name} from My Dream Tour`);
          return prev.filter((item) => item !== dest.id);
        }
        showToast(`Added ${dest.name} to My Dream Tour`);
        return [...prev, dest.id];
      });
    },
    [showToast]
  );

  const moveDestination = useCallback((fromIndex, toIndex) => {
    setSelectedIds((prev) => {
      if (toIndex < 0 || toIndex >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, item);
      return next;
    });
  }, []);

  const setPresetRoute = useCallback((ids) => {
    setSelectedIds(ids);
  }, []);

  const clearRoute = useCallback(() => {
    setSelectedIds([]);
  }, []);

  return (
    <DreamTourContext.Provider
      value={{
        selectedIds,
        addDestination,
        removeDestination,
        toggleDestination,
        moveDestination,
        setPresetRoute,
        clearRoute,
        toast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-gold/50 bg-navy/95 px-5 py-2.5 text-sm font-medium text-white shadow-luxury backdrop-blur-md">
          {toast}
        </div>
      )}
    </DreamTourContext.Provider>
  );
}

export function useDreamTour() {
  const ctx = useContext(DreamTourContext);
  if (!ctx) throw new Error('useDreamTour must be used inside DreamTourProvider');
  return ctx;
}
