import { useState, useEffect, useRef, useCallback } from 'react';

const STORAGE_KEY = 'monitr:watchlist';

function loadWatchlist() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch { return []; }
}

function persistWatchlist(items) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* quota */ }
}

const TYPE_META = {
  country:  { icon: '\u{1F30D}', label: 'Country' },
  state:    { icon: '\u{1F3DB}\u{FE0F}', label: 'State / Province' },
  conflict: { icon: '\u2694\uFE0F', label: 'Conflict' },
  topic:    { icon: '\u{1F4CC}', label: 'Topic' },
  market:   { icon: '\u{1F4C8}', label: 'Market' },
};

export function WatchlistPanel({
  onCountryClick,
  onSave,
  savedItems,
  suggestions = [],
  isAuthenticated = false,
}) {
  const [items, setItems] = useState(() => {
    // Prefer cloud-saved items if available; otherwise load from localStorage
    if (savedItems && savedItems.length > 0) return savedItems;
    return loadWatchlist();
  });
  const [newItem, setNewItem] = useState('');
  const [newType, setNewType] = useState('country');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const syncTimer = useRef(null);

  // Persist to localStorage on every change
  useEffect(() => { persistWatchlist(items); }, [items]);

  // Merge cloud-saved items when they arrive (one-time on login)
  const cloudMergedRef = useRef(false);
  useEffect(() => {
    if (savedItems && savedItems.length > 0 && !cloudMergedRef.current) {
      cloudMergedRef.current = true;
      setItems(savedItems);
    }
  }, [savedItems]);

  // Cloud save debounce (500ms after item changes)
  const saveDebounce = useRef(null);
  useEffect(() => {
    if (!onSave) return;
    clearTimeout(saveDebounce.current);
    saveDebounce.current = setTimeout(() => {
      onSave(items);
    }, 500);
    return () => clearTimeout(saveDebounce.current);
  }, [items, onSave]);

  // Close suggestions on outside click
  useEffect(() => {
    if (!showSuggestions) return;
    const handler = (e) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target) &&
          inputRef.current && !inputRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showSuggestions]);

  const filteredSuggestions = newItem.trim().length >= 1
    ? suggestions
        .filter(s => {
          const typeMatch = newType === 'country'
            ? s.scope === 'country'
            : newType === 'state'
              ? (s.scope === 'state' || s.scope === 'province')
              : false;
          return typeMatch && s.name.toLowerCase().includes(newItem.toLowerCase());
        })
        .slice(0, 8)
    : [];

  function addItem(name, type) {
    const finalName = (name || newItem).trim();
    if (!finalName) return;
    // Prevent duplicates
    if (items.some(i => i.name.toLowerCase() === finalName.toLowerCase() && i.type === (type || newType))) return;
    const item = {
      id: Date.now().toString(),
      name: finalName,
      type: type || newType,
      addedAt: new Date().toISOString(),
    };
    setItems(prev => [...prev, item]);
    setNewItem('');
    setShowSuggestions(false);
    flashSync();
  }

  function removeItem(id) {
    setItems(prev => prev.filter(i => i.id !== id));
    flashSync();
  }

  const flashSync = useCallback(() => {
    if (!isAuthenticated) return;
    setSyncMsg('Syncing...');
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => setSyncMsg('Saved'), 800);
    setTimeout(() => setSyncMsg(''), 2500);
  }, [isAuthenticated]);

  function handleItemClick(item) {
    if ((item.type === 'country' || item.type === 'state') && item.lat && item.lon) {
      onCountryClick?.(item);
    } else if (item.type === 'country') {
      onCountryClick?.(item);
    }
  }

  return (
    <div className="watchlist-panel">
      <div className="wl-add" style={{ position: 'relative' }}>
        <input
          ref={inputRef}
          className="wl-input"
          type="text"
          value={newItem}
          onChange={e => { setNewItem(e.target.value); setShowSuggestions(true); }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={e => e.key === 'Enter' && addItem()}
          placeholder={`Search ${TYPE_META[newType]?.label || 'item'}...`}
        />
        <select className="wl-type" value={newType} onChange={e => { setNewType(e.target.value); setNewItem(''); }}>
          {Object.entries(TYPE_META).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <button className="wl-add-btn" onClick={() => addItem()}>+</button>

        {/* Autocomplete suggestions dropdown */}
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="wl-suggestions" ref={suggestionsRef}>
            {filteredSuggestions.map(s => (
              <button
                key={`${s.scope}-${s.name}`}
                className="wl-suggestion-item"
                onClick={() => addItem(s.name, newType)}
              >
                <span className="wl-suggestion-icon">{TYPE_META[newType]?.icon}</span>
                <span className="wl-suggestion-name">{s.name}</span>
                <span className="wl-suggestion-scope">{s.scope}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="wl-list">
        {items.length === 0 && (
          <div className="wl-empty">
            No watchlist items yet. Search for countries, states, conflicts, or topics to track.
          </div>
        )}
        {items.map(item => (
          <div
            key={item.id}
            className="wl-item"
            onClick={() => handleItemClick(item)}
            style={{ cursor: (item.type === 'country' || item.type === 'state') ? 'pointer' : 'default' }}
          >
            <span className="wl-item-icon">{TYPE_META[item.type]?.icon || '\u{1F4CC}'}</span>
            <div className="wl-item-info">
              <span className="wl-item-name">{item.name}</span>
              <span className="wl-item-type">{item.type}</span>
            </div>
            <button className="wl-remove" onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}>&times;</button>
          </div>
        ))}
      </div>

      <div className="wl-footer">
        <span>{items.length} item{items.length !== 1 ? 's' : ''} tracked</span>
        {syncMsg && <span className="wl-sync-msg">{syncMsg}</span>}
        {!isAuthenticated && items.length > 0 && (
          <span className="wl-local-only">Local only — sign in to sync</span>
        )}
      </div>
    </div>
  );
}
