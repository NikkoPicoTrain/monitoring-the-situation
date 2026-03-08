/**
 * LeaderSummaryPopup — HOI4-style inline dropdown showing detailed leader info.
 * Rendered below the leader card in CountryPanel when the portrait is clicked.
 * Receives pre-fetched leader data as props (no internal API calls).
 */

import { useRef, useEffect } from 'react';
import { IdeologyBadge, StyleBadge } from './leaderBadges.jsx';

const TERM_LABELS = {
  fixed: 'Fixed Term',
  indefinite: 'Indefinite',
  'constitutional-limit': 'Constitutional Limit',
};

const RISK_COLORS = {
  low: '#65a30d',
  moderate: '#d97706',
  high: '#dc2626',
};

function CountryChip({ iso2 }) {
  if (!iso2) return null;
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '2px 7px',
      borderRadius: '8px',
      fontSize: '10px',
      fontWeight: 600,
      color: 'rgba(255,255,255,0.85)',
      background: 'rgba(255,255,255,0.08)',
      border: '1px solid rgba(255,255,255,0.1)',
      letterSpacing: '0.3px',
    }}>
      <img
        src={`https://flagcdn.com/16x12/${iso2.toLowerCase()}.png`}
        alt={iso2}
        width="14"
        height="10"
        style={{ borderRadius: '1px' }}
        onError={(e) => { e.target.style.display = 'none'; }}
      />
      {iso2}
    </span>
  );
}

function StatRow({ label, children }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '4px 0',
    }}>
      <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.4px', fontWeight: 600 }}>
        {label}
      </span>
      <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>
        {children}
      </span>
    </div>
  );
}

export default function LeaderSummaryPopup({ leader, leaderPhoto, onClose }) {
  const popupRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) onClose();
    };
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  if (!leader) return null;

  const currentYear = new Date().getFullYear();
  const yearsInPower = leader.yearsInPower ?? (currentYear - (leader.inPowerSince || currentYear));
  const influenceScore = leader.influence?.score ?? leader.score;
  const influenceRank = leader.influence?.rank;
  const changeRisk = leader.changeRisk;
  const media = leader.gdpiMediaActivity || leader.mediaActivity;
  const articles = leader.recentArticles;
  const toneVal = media?.avgTone;

  return (
    <div className="cp-approval-popup" ref={popupRef}>
      {/* Header */}
      <div className="cp-approval-popup-header">
        <span className="cp-approval-popup-title">Leader Profile</span>
        <button className="cp-close cp-approval-popup-close" onClick={onClose} aria-label="Close">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Leader identity */}
      <div style={{ padding: '10px 10px 6px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        {leaderPhoto ? (
          <img
            src={leaderPhoto}
            alt={leader.name}
            style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.15)' }}
          />
        ) : (
          <div style={{
            width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', background: 'rgba(255,255,255,0.06)', border: '2px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.3)',
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
            </svg>
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.95)', lineHeight: 1.2 }}>
            {leader.name}
          </div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
            {leader.title}{leader.country ? ` · ${leader.country}` : ''}
          </div>
          <div style={{ display: 'flex', gap: '4px', marginTop: '5px', flexWrap: 'wrap' }}>
            <IdeologyBadge ideology={leader.ideology} />
            <StyleBadge style={leader.style} />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ padding: '6px 10px 4px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {leader.age && <StatRow label="Age">{leader.age}</StatRow>}
        <StatRow label="In power since">
          {leader.inPowerSince}{yearsInPower > 0 ? ` (${yearsInPower} yr${yearsInPower !== 1 ? 's' : ''})` : ''}
        </StatRow>
        {leader.term && <StatRow label="Term type">{TERM_LABELS[leader.term] || leader.term}</StatRow>}

        {leader.nuclearAccess && (
          <StatRow label="Nuclear access">
            <span style={{ color: '#dc2626', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
              </svg>
              Yes
            </span>
          </StatRow>
        )}

        {changeRisk && (
          <StatRow label="Change risk">
            <span style={{
              color: RISK_COLORS[changeRisk] || '#6b7280',
              fontWeight: 600,
              textTransform: 'capitalize',
            }}>
              {changeRisk}
            </span>
          </StatRow>
        )}

        {influenceScore != null && (
          <StatRow label="Influence">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontWeight: 700 }}>{Math.round(influenceScore)}</span>
              <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>/100</span>
              {influenceRank && (
                <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)', marginLeft: '2px' }}>
                  #{influenceRank}
                </span>
              )}
            </span>
          </StatRow>
        )}

        {media?.articleCount != null && (
          <StatRow label="Media mentions">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              {media.articleCount}
              {toneVal != null && (
                <span style={{
                  fontSize: '9px',
                  padding: '1px 5px',
                  borderRadius: '6px',
                  background: toneVal > 0 ? 'rgba(34,197,94,0.15)' : toneVal < 0 ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.06)',
                  color: toneVal > 0 ? '#22c55e' : toneVal < 0 ? '#ef4444' : 'rgba(255,255,255,0.5)',
                  fontWeight: 600,
                }}>
                  {toneVal > 0 ? '+' : ''}{toneVal.toFixed(1)} tone
                </span>
              )}
            </span>
          </StatRow>
        )}
      </div>

      {/* Key Allies & Rivals */}
      {(leader.keyAllies?.length > 0 || leader.keyRivals?.length > 0) && (
        <div style={{ padding: '6px 10px 8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          {leader.keyAllies?.length > 0 && (
            <div style={{ marginBottom: '6px' }}>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.4px', fontWeight: 600, marginBottom: '4px' }}>
                Key Allies
              </div>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {leader.keyAllies.map(iso => <CountryChip key={iso} iso2={iso} />)}
              </div>
            </div>
          )}
          {leader.keyRivals?.length > 0 && (
            <div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.4px', fontWeight: 600, marginBottom: '4px' }}>
                Key Rivals
              </div>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {leader.keyRivals.map(iso => <CountryChip key={iso} iso2={iso} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent Articles */}
      {articles?.length > 0 && (
        <div style={{ padding: '6px 10px 8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.4px', fontWeight: 600, marginBottom: '4px' }}>
            Recent Coverage
          </div>
          {articles.slice(0, 3).map((a, i) => (
            <a
              key={i}
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'block',
                fontSize: '10px',
                color: 'rgba(255,255,255,0.7)',
                textDecoration: 'none',
                padding: '3px 0',
                lineHeight: 1.3,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={a.title}
            >
              <span style={{ color: 'rgba(255,255,255,0.35)', marginRight: '4px' }}>{a.source || '•'}</span>
              {a.title}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
