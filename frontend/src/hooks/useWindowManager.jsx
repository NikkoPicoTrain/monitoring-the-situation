import { useState, useCallback, useRef, useEffect, createContext, useContext } from 'react';

const STORAGE_KEY = 'panel-layout-v4';

export const LAYOUT_PRESETS = {
  economic: ['commodities', 'shipping', 'tariffs', 'countryRisk', 'sanctions'],
  conflict: ['tension', 'stability', 'cyber', 'refugee', 'narrative'],
  election: ['election', 'court', 'briefing', 'credibility', 'leadership'],
};

function saveLayout(windows) {
  try {
    const serializable = {};
    for (const [id, win] of Object.entries(windows)) {
      serializable[id] = {
        id: win.id,
        title: win.title,
        mode: win.mode,
        prevMode: win.prevMode,
        position: win.position,
        size: win.size,
      };
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  } catch {
    // localStorage may be full or unavailable
  }
}

function loadLayout() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const WindowManagerContext = createContext(null);

export function WindowManagerProvider({ children }) {
  const manager = useWindowManagerInternal();
  return (
    <WindowManagerContext.Provider value={manager}>
      {children}
    </WindowManagerContext.Provider>
  );
}

export function useWindowManager() {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) throw new Error('useWindowManager must be used within WindowManagerProvider');
  return ctx;
}

function useWindowManagerInternal() {
  const [windows, setWindows] = useState(() => {
    const saved = loadLayout();
    if (saved) {
      // Restore zIndex counters from saved layout
      let maxZ = 1200;
      for (const win of Object.values(saved)) {
        win.zIndex = maxZ++;
      }
      return saved;
    }
    return {};
  });

  const [minimizedOrder, setMinimizedOrder] = useState(() => {
    const saved = loadLayout();
    if (saved) {
      return Object.values(saved)
        .filter(w => w.mode === 'minimized')
        .map(w => w.id);
    }
    return [];
  });

  const zCounter = useRef(1200 + Object.keys(windows).length);
  const closeCallbacks = useRef({});
  const saveTimerRef = useRef(null);

  // Debounced save on any window state change
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveLayout(windows);
    }, 500);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [windows]);

  const register = useCallback((id, opts = {}) => {
    setWindows(prev => {
      // If already registered but minimized, restore it so the panel is visible
      if (prev[id]) {
        if (prev[id].mode === 'minimized') {
          const restoreTo = prev[id].prevMode || opts.defaultMode || 'docked';
          // Also remove from minimized tray
          setMinimizedOrder(mo => mo.filter(x => x !== id));
          return {
            ...prev,
            [id]: { ...prev[id], mode: restoreTo, prevMode: null, zIndex: zCounter.current++ },
          };
        }
        return prev;
      }
      const count = Object.keys(prev).length;

      // Cascade panels with small offset, wrapping within viewport
      const panelW = opts.defaultSize?.width || 420;
      const panelH = opts.defaultSize?.height || 520;
      const cascadeStep = 30;
      const startX = 430; // after sidebar
      const startY = 70;  // below top bar
      const viewW = typeof window !== 'undefined' ? window.innerWidth : 1920;
      const viewH = typeof window !== 'undefined' ? window.innerHeight : 1080;
      const maxX = Math.max(startX + cascadeStep, viewW - panelW - 20);
      const maxY = Math.max(startY + cascadeStep, viewH - panelH - 40);
      const rangeX = maxX - startX || 1;
      const rangeY = maxY - startY || 1;

      return {
        ...prev,
        [id]: {
          id,
          title: opts.title || id,
          mode: opts.defaultMode || 'docked',
          prevMode: null,
          position: opts.defaultPosition || {
            x: startX + (count * cascadeStep) % rangeX,
            y: startY + (count * cascadeStep) % rangeY,
          },
          size: opts.defaultSize || null,
          zIndex: zCounter.current++,
        },
      };
    });
  }, []);

  const unregister = useCallback((id) => {
    setWindows(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setMinimizedOrder(prev => prev.filter(x => x !== id));
  }, []);

  const setMode = useCallback((id, mode) => {
    setWindows(prev => {
      const win = prev[id];
      if (!win) return prev;
      return {
        ...prev,
        [id]: {
          ...win,
          mode,
          prevMode: win.mode !== 'minimized' ? win.mode : win.prevMode,
          zIndex: zCounter.current++,
        },
      };
    });
    setMinimizedOrder(prev => {
      if (mode === 'minimized') {
        return prev.includes(id) ? prev : [...prev, id];
      }
      return prev.filter(x => x !== id);
    });
  }, []);

  const bringToFront = useCallback((id) => {
    setWindows(prev => {
      const win = prev[id];
      if (!win) return prev;
      return { ...prev, [id]: { ...win, zIndex: zCounter.current++ } };
    });
  }, []);

  const updatePosition = useCallback((id, position) => {
    setWindows(prev => {
      const win = prev[id];
      if (!win) return prev;
      return { ...prev, [id]: { ...win, position } };
    });
  }, []);

  const updateSize = useCallback((id, size) => {
    setWindows(prev => {
      const win = prev[id];
      if (!win) return prev;
      return { ...prev, [id]: { ...win, size } };
    });
  }, []);

  const updateTitle = useCallback((id, title) => {
    setWindows(prev => {
      const win = prev[id];
      if (!win || win.title === title) return prev;
      return { ...prev, [id]: { ...win, title } };
    });
  }, []);

  const restore = useCallback((id) => {
    setWindows(prev => {
      const win = prev[id];
      if (!win) return prev;
      const restoreTo = win.prevMode || 'docked';
      return {
        ...prev,
        [id]: { ...win, mode: restoreTo, prevMode: null, zIndex: zCounter.current++ },
      };
    });
    setMinimizedOrder(prev => prev.filter(x => x !== id));
  }, []);

  const registerClose = useCallback((id, fn) => {
    if (fn) {
      closeCallbacks.current[id] = fn;
    } else {
      delete closeCallbacks.current[id];
    }
  }, []);

  const closeWindow = useCallback((id) => {
    const fn = closeCallbacks.current[id];
    if (fn) fn();
  }, []);

  const reorderMinimized = useCallback((fromIndex, toIndex) => {
    setMinimizedOrder(prev => {
      const arr = [...prev];
      const [item] = arr.splice(fromIndex, 1);
      arr.splice(toIndex, 0, item);
      return arr;
    });
  }, []);

  const minimizedWindows = minimizedOrder
    .map(id => windows[id])
    .filter(w => w && w.mode === 'minimized');

  return {
    windows,
    register,
    unregister,
    setMode,
    bringToFront,
    updatePosition,
    updateSize,
    updateTitle,
    restore,
    registerClose,
    closeWindow,
    minimizedWindows,
    reorderMinimized,
    saveLayout: () => saveLayout(windows),
    loadLayout: () => {
      const saved = loadLayout();
      if (saved) {
        for (const win of Object.values(saved)) {
          win.zIndex = zCounter.current++;
        }
        setWindows(saved);
        setMinimizedOrder(
          Object.values(saved)
            .filter(w => w.mode === 'minimized')
            .map(w => w.id)
        );
      }
    },
  };
}
