import { useState, useRef } from 'react';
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
  const dragStartRef = useRef(null);

  if (minimizedWindows.length === 0) return null;

  const onChipPointerDown = (e, idx) => {
    dragStartRef.current = { idx, x: e.clientX, moved: false };
  };

  const onTrayPointerMove = (e) => {
    const ds = dragStartRef.current;
    if (!ds) return;

    if (!ds.moved && Math.abs(e.clientX - ds.x) > 5) {
      ds.moved = true;
      setDragIdx(ds.idx);
    }

    if (!ds.moved || dragIdx === null) return;

    for (let i = 0; i < chipRefs.current.length; i++) {
      if (i === dragIdx) continue;
      const rect = chipRefs.current[i]?.getBoundingClientRect();
      if (!rect) continue;
      const mid = rect.left + rect.width / 2;
      if (
        (i < dragIdx && e.clientX < mid) ||
        (i > dragIdx && e.clientX > mid)
      ) {
        reorderMinimized(dragIdx, i);
        setDragIdx(i);
        ds.idx = i;
        break;
      }
    }
  };

  const onTrayPointerUp = () => {
    const ds = dragStartRef.current;
    if (ds && !ds.moved) {
      const win = minimizedWindows[ds.idx];
      if (win) wm.restore(win.id);
    }
    dragStartRef.current = null;
    setDragIdx(null);
  };

  return (
    <div
      className="pw-minimized-tray"
      onPointerMove={onTrayPointerMove}
      onPointerUp={onTrayPointerUp}
      onPointerLeave={() => { dragStartRef.current = null; setDragIdx(null); }}
    >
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
