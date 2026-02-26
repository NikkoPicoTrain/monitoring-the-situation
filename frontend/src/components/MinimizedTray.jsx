import { useState, useRef, useEffect, useCallback } from 'react';
import { useWindowManager } from '../hooks/useWindowManager.jsx';

/**
 * MinimizedTray — renders a bottom bar with chips for each minimized window.
 * Click a chip to restore that window. Drag chips to reorder.
 */
export default function MinimizedTray() {
  const wm = useWindowManager();
  const { minimizedWindows, reorderMinimized } = wm;
  const [dragIdx, setDragIdx] = useState(null);
  const chipRefs = useRef([]);
  const dragRef = useRef(null);

  // Document-level pointermove/pointerup for reliable drag tracking
  const onDocPointerMove = useCallback((e) => {
    const ds = dragRef.current;
    if (!ds) return;

    if (!ds.moved && Math.abs(e.clientX - ds.startX) > 5) {
      ds.moved = true;
      setDragIdx(ds.idx);
    }

    if (!ds.moved) return;

    const currentIdx = ds.idx;
    for (let i = 0; i < chipRefs.current.length; i++) {
      if (i === currentIdx) continue;
      const rect = chipRefs.current[i]?.getBoundingClientRect();
      if (!rect) continue;
      const mid = rect.left + rect.width / 2;
      if (
        (i < currentIdx && e.clientX < mid) ||
        (i > currentIdx && e.clientX > mid)
      ) {
        reorderMinimized(currentIdx, i);
        ds.idx = i;
        setDragIdx(i);
        break;
      }
    }
  }, [reorderMinimized]);

  const onDocPointerUp = useCallback(() => {
    const ds = dragRef.current;
    if (ds && !ds.moved) {
      // Click — restore the window
      const wins = wm.minimizedWindows;
      if (wins[ds.idx]) wm.restore(wins[ds.idx].id);
    }
    dragRef.current = null;
    setDragIdx(null);
    document.removeEventListener('pointermove', onDocPointerMove);
    document.removeEventListener('pointerup', onDocPointerUp);
  }, [wm, onDocPointerMove]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      document.removeEventListener('pointermove', onDocPointerMove);
      document.removeEventListener('pointerup', onDocPointerUp);
    };
  }, [onDocPointerMove, onDocPointerUp]);

  if (minimizedWindows.length === 0) return null;

  const onChipPointerDown = (e, idx) => {
    e.preventDefault();
    dragRef.current = { idx, startX: e.clientX, moved: false };
    document.addEventListener('pointermove', onDocPointerMove);
    document.addEventListener('pointerup', onDocPointerUp);
  };

  return (
    <div className="pw-minimized-tray">
      {minimizedWindows.map((win, idx) => (
        <div
          key={win.id}
          className={`pw-tray-chip${dragIdx === idx ? ' pw-tray-chip--dragging' : ''}`}
          ref={(el) => { chipRefs.current[idx] = el; }}
        >
          <button
            className="pw-tray-chip-restore"
            onPointerDown={(e) => onChipPointerDown(e, idx)}
            title={`Restore ${win.title}`}
          >
            <span className="pw-tray-restore">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="6" width="14" height="14" rx="1" />
                <path d="M6 10h-2a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
              </svg>
            </span>
            {win.title}
          </button>
          <button
            className="pw-tray-chip-close"
            onClick={() => wm.closeWindow(win.id)}
            onPointerDown={(e) => e.stopPropagation()}
            title={`Close ${win.title}`}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
