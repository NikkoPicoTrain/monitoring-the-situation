/**
 * Shared leader badge components and constants.
 * Extracted from LeadershipPanel for reuse across CountryPanel and other views.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

export const IDEOLOGY_COLORS = {
  'far-left': '#dc2626',
  'left': '#ef4444',
  'center-left': '#f59e0b',
  'center': '#8899aa',
  'center-right': '#3b82f6',
  'right': '#2563eb',
  'far-right': '#1d4ed8',
  'non-partisan': '#6b7280',
};

export const IDEOLOGY_LABELS = {
  'far-left': 'Far Left',
  'left': 'Left',
  'center-left': 'Center-Left',
  'center': 'Center',
  'center-right': 'Center-Right',
  'right': 'Right',
  'far-right': 'Far Right',
  'non-partisan': 'Non-Partisan',
};

export const STYLE_COLORS = {
  strongman: '#991b1b',
  technocrat: '#1e40af',
  populist: '#d97706',
  diplomat: '#047857',
  reformer: '#7c3aed',
  caretaker: '#6b7280',
};

export const STYLE_LABELS = {
  strongman: 'Strongman',
  technocrat: 'Technocrat',
  populist: 'Populist',
  diplomat: 'Diplomat',
  reformer: 'Reformer',
  caretaker: 'Caretaker',
};

// ─────────────────────────────────────────────────────────────────────────────
// Badge Components
// ─────────────────────────────────────────────────────────────────────────────

export function IdeologyBadge({ ideology }) {
  const color = IDEOLOGY_COLORS[ideology] || IDEOLOGY_COLORS.center;
  const label = IDEOLOGY_LABELS[ideology] || ideology;

  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '10px',
      fontSize: '10px',
      fontWeight: 600,
      letterSpacing: '0.3px',
      color: '#fff',
      background: color,
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  );
}

export function StyleBadge({ style }) {
  const color = STYLE_COLORS[style] || STYLE_COLORS.caretaker;
  const label = STYLE_LABELS[style] || style;

  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '10px',
      fontSize: '10px',
      fontWeight: 600,
      letterSpacing: '0.3px',
      color,
      border: `1px solid ${color}`,
      background: 'transparent',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  );
}
