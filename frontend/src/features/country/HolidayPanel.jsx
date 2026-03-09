/**
 * HolidayPanel — displays public holidays for any country via Nager.Date
 * Completely free, no API key needed. 100+ countries supported.
 * Shows today's holidays prominently, upcoming next, then past.
 */

import { useState, useEffect, useMemo } from 'react';

// Map common country names to ISO 3166-1 alpha-2 codes for the API
const NAME_TO_ISO = {
  'United States': 'US', 'United Kingdom': 'GB', 'South Korea': 'KR',
  'North Korea': 'KP', 'Czech Republic': 'CZ', 'Czechia': 'CZ',
  'Russia': 'RU', 'China': 'CN', 'Japan': 'JP', 'Germany': 'DE',
  'France': 'FR', 'Italy': 'IT', 'Spain': 'ES', 'Brazil': 'BR',
  'India': 'IN', 'Canada': 'CA', 'Australia': 'AU', 'Mexico': 'MX',
  'Argentina': 'AR', 'Colombia': 'CO', 'Peru': 'PE', 'Chile': 'CL',
  'Venezuela': 'VE', 'Ecuador': 'EC', 'Bolivia': 'BO', 'Paraguay': 'PY',
  'Uruguay': 'UY', 'Nigeria': 'NG', 'South Africa': 'ZA', 'Egypt': 'EG',
  'Kenya': 'KE', 'Ethiopia': 'ET', 'Ghana': 'GH', 'Tanzania': 'TZ',
  'Morocco': 'MA', 'Algeria': 'DZ', 'Tunisia': 'TN', 'Libya': 'LY',
  'Sudan': 'SD', 'Uganda': 'UG', 'Mozambique': 'MZ', 'Madagascar': 'MG',
  'Cameroon': 'CM', 'Ivory Coast': 'CI', "Côte d'Ivoire": 'CI',
  'Angola': 'AO', 'Senegal': 'SN', 'Mali': 'ML', 'Zambia': 'ZM',
  'Zimbabwe': 'ZW', 'Rwanda': 'RW', 'Somalia': 'SO', 'Congo': 'CG',
  'Democratic Republic of the Congo': 'CD', 'Dem. Rep. Congo': 'CD',
  'Turkey': 'TR', 'Türkiye': 'TR', 'Iran': 'IR', 'Iraq': 'IQ',
  'Saudi Arabia': 'SA', 'Israel': 'IL', 'Palestine': 'PS',
  'United Arab Emirates': 'AE', 'UAE': 'AE', 'Qatar': 'QA',
  'Kuwait': 'KW', 'Oman': 'OM', 'Bahrain': 'BH', 'Jordan': 'JO',
  'Lebanon': 'LB', 'Syria': 'SY', 'Yemen': 'YE', 'Afghanistan': 'AF',
  'Pakistan': 'PK', 'Bangladesh': 'BD', 'Sri Lanka': 'LK',
  'Myanmar': 'MM', 'Thailand': 'TH', 'Vietnam': 'VN', 'Philippines': 'PH',
  'Indonesia': 'ID', 'Malaysia': 'MY', 'Singapore': 'SG', 'Taiwan': 'TW',
  'Mongolia': 'MN', 'Cambodia': 'KH', 'Laos': 'LA', 'Nepal': 'NP',
  'Poland': 'PL', 'Romania': 'RO', 'Ukraine': 'UA', 'Belarus': 'BY',
  'Hungary': 'HU', 'Austria': 'AT', 'Switzerland': 'CH', 'Belgium': 'BE',
  'Netherlands': 'NL', 'Sweden': 'SE', 'Norway': 'NO', 'Denmark': 'DK',
  'Finland': 'FI', 'Ireland': 'IE', 'Portugal': 'PT', 'Greece': 'GR',
  'Bulgaria': 'BG', 'Serbia': 'RS', 'Croatia': 'HR', 'Slovakia': 'SK',
  'Slovenia': 'SI', 'Bosnia and Herzegovina': 'BA', 'Bosnia': 'BA',
  'Albania': 'AL', 'North Macedonia': 'MK', 'Macedonia': 'MK',
  'Montenegro': 'ME', 'Moldova': 'MD', 'Lithuania': 'LT', 'Latvia': 'LV',
  'Estonia': 'EE', 'Georgia': 'GE', 'Armenia': 'AM', 'Azerbaijan': 'AZ',
  'Kazakhstan': 'KZ', 'Uzbekistan': 'UZ', 'Turkmenistan': 'TM',
  'Kyrgyzstan': 'KG', 'Tajikistan': 'TJ', 'Iceland': 'IS',
  'Luxembourg': 'LU', 'Malta': 'MT', 'Cyprus': 'CY',
  'New Zealand': 'NZ', 'Fiji': 'FJ', 'Papua New Guinea': 'PG',
  'Jamaica': 'JM', 'Trinidad and Tobago': 'TT', 'Cuba': 'CU',
  'Dominican Republic': 'DO', 'Haiti': 'HT', 'Honduras': 'HN',
  'Guatemala': 'GT', 'El Salvador': 'SV', 'Nicaragua': 'NI',
  'Costa Rica': 'CR', 'Panama': 'PA', 'Guyana': 'GY', 'Suriname': 'SR',
  'Belize': 'BZ', 'Bahamas': 'BS', 'Barbados': 'BB',
  'Central African Republic': 'CF', 'Chad': 'TD', 'Niger': 'NE',
  'Burkina Faso': 'BF', 'Benin': 'BJ', 'Togo': 'TG', 'Guinea': 'GN',
  'Sierra Leone': 'SL', 'Liberia': 'LR', 'Mauritania': 'MR',
  'Eritrea': 'ER', 'Djibouti': 'DJ', 'Malawi': 'MW', 'Botswana': 'BW',
  'Namibia': 'NA', 'Lesotho': 'LS', 'Eswatini': 'SZ', 'Swaziland': 'SZ',
  'Gabon': 'GA', 'Equatorial Guinea': 'GQ', 'Comoros': 'KM',
  'Mauritius': 'MU', 'Seychelles': 'SC', 'Cape Verde': 'CV',
  'São Tomé and Príncipe': 'ST', 'Gambia': 'GM',
  'European Union': 'BE', // Use Belgium as proxy for EU
};

// Type badge colors — Nager.Date types: Public, Bank, School, Authorities, Optional, Observance
const TYPE_COLORS = {
  'Public Holiday': { bg: 'rgba(52, 199, 89, 0.15)', border: 'rgba(52, 199, 89, 0.4)', text: '#5cd97d' },
  'Bank Holiday': { bg: 'rgba(90, 200, 250, 0.15)', border: 'rgba(90, 200, 250, 0.4)', text: '#5ac8fa' },
  'Government Holiday': { bg: 'rgba(255, 149, 0, 0.15)', border: 'rgba(255, 149, 0, 0.4)', text: '#ffb340' },
  'Optional Holiday': { bg: 'rgba(175, 130, 255, 0.12)', border: 'rgba(175, 130, 255, 0.3)', text: '#af82ff' },
  'School Holiday': { bg: 'rgba(255, 204, 0, 0.15)', border: 'rgba(255, 204, 0, 0.4)', text: '#ffd633' },
  'Observance': { bg: 'rgba(142, 142, 147, 0.12)', border: 'rgba(142, 142, 147, 0.3)', text: '#98989d' },
};

const DEFAULT_COLOR = { bg: 'rgba(73, 198, 255, 0.1)', border: 'rgba(73, 198, 255, 0.25)', text: '#49c6ff' };

function getTypeColor(typeLabel) {
  return TYPE_COLORS[typeLabel] || DEFAULT_COLOR;
}

// Holiday type icons
function getTypeIcon(typeLabel) {
  const icons = {
    'Public Holiday': '📅',
    'Bank Holiday': '🏦',
    'Government Holiday': '🏛️',
    'Optional Holiday': '🔹',
    'School Holiday': '🎓',
    'Observance': '👁️',
  };
  return icons[typeLabel] || '🎉';
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff < 0) return `${Math.abs(diff)}d ago`;
  return `In ${diff}d`;
}

export default function HolidayPanel({ countryName, cca2 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'upcoming', 'public', 'observance'
  const [showYear, setShowYear] = useState(new Date().getFullYear());

  // Resolve country to ISO code
  const isoCode = cca2 || NAME_TO_ISO[countryName] || null;

  useEffect(() => {
    if (!isoCode && !countryName) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const code = isoCode || countryName;
    fetch(`/api/holidays/${encodeURIComponent(code)}?year=${showYear}`)
      .then(r => r.json())
      .then(json => {
        if (cancelled) return;
        if (json.success && json.data) {
          setData(json.data);
          if (json.data.error) setError(json.data.error);
        } else {
          setError(json.error || 'Failed to load holidays');
        }
      })
      .catch(err => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [isoCode, countryName, showYear]);

  // Filter holidays
  const filtered = useMemo(() => {
    if (!data?.holidays) return [];
    const holidays = data.holidays;
    switch (filter) {
      case 'upcoming':
        return data.upcoming || [];
      case 'public':
        return holidays.filter(h =>
          ['Public Holiday', 'Bank Holiday', 'Government Holiday'].includes(h.typeLabel)
        );
      case 'observance':
        return holidays.filter(h =>
          ['Observance', 'Optional Holiday', 'School Holiday'].includes(h.typeLabel)
        );
      default:
        return holidays;
    }
  }, [data, filter]);

  // Today's holidays
  const todayHolidays = data?.today || [];

  const isUS = isoCode === 'US' || countryName === 'United States';

  if (loading) {
    return (
      <div className="holiday-panel">
        <div className="holiday-loading">
          <div className="holiday-loading-spinner" />
          <span>Loading holidays for {countryName}...</span>
        </div>
      </div>
    );
  }

  if (error && (!data || data.holidays?.length === 0)) {
    return (
      <div className="holiday-panel">
        <div className="holiday-error">
          <span className="holiday-error-icon">&#x26A0;&#xFE0F;</span>
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!data || data.holidays?.length === 0) {
    return (
      <div className="holiday-panel">
        <div className="holiday-empty">No holiday data available for {countryName} ({showYear})</div>
      </div>
    );
  }

  return (
    <div className="holiday-panel">
      {/* Header with year selector and filters */}
      <div className="holiday-header">
        <div className="holiday-title-row">
          <h3 className="holiday-title">
            {isUS ? '\uD83C\uDDFA\uD83C\uDDF8' : '\uD83C\uDF0D'} {countryName} Holidays
          </h3>
          <div className="holiday-year-selector">
            <button
              className="holiday-year-btn"
              onClick={() => setShowYear(y => Math.max(2000, y - 1))}
              title="Previous year"
            >&#9664;</button>
            <span className="holiday-year">{showYear}</span>
            <button
              className="holiday-year-btn"
              onClick={() => setShowYear(y => Math.min(2099, y + 1))}
              title="Next year"
            >&#9654;</button>
          </div>
        </div>

        {/* Filter pills */}
        <div className="holiday-filters">
          {[
            { id: 'all', label: 'All', count: data.holidays.length },
            { id: 'upcoming', label: 'Upcoming', count: data.upcoming?.length || 0 },
            { id: 'public', label: 'Public/Bank', count: data.holidays.filter(h => ['Public Holiday', 'Bank Holiday', 'Government Holiday'].includes(h.typeLabel)).length },
            { id: 'observance', label: 'Observances', count: data.holidays.filter(h => ['Observance', 'Optional Holiday', 'School Holiday'].includes(h.typeLabel)).length },
          ].filter(f => f.count > 0 || f.id === 'all').map(f => (
            <button
              key={f.id}
              className={`holiday-filter-pill ${filter === f.id ? 'holiday-filter-pill--active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label} <span className="holiday-filter-count">{f.count}</span>
            </button>
          ))}
        </div>

        {/* Stats row */}
        <div className="holiday-stats">
          {data.typeCounts && Object.entries(data.typeCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([type, count]) => {
              const color = getTypeColor(type);
              return (
                <span
                  key={type}
                  className="holiday-stat-badge"
                  style={{ background: color.bg, borderColor: color.border, color: color.text }}
                >
                  {count} {type}
                </span>
              );
            })}
        </div>
      </div>

      {/* Today's holidays - highlighted */}
      {todayHolidays.length > 0 && filter !== 'upcoming' && (
        <div className="holiday-today-banner">
          <div className="holiday-today-label">{'\uD83C\uDF89'} Today</div>
          {todayHolidays.map((h, i) => (
            <div key={i} className="holiday-today-item">
              <span className="holiday-today-name">{h.name}</span>
              {h.localName && h.localName !== h.name && (
                <span className="holiday-today-local">{h.localName}</span>
              )}
              <span className="holiday-today-type" style={{
                background: getTypeColor(h.typeLabel).bg,
                borderColor: getTypeColor(h.typeLabel).border,
                color: getTypeColor(h.typeLabel).text,
              }}>{h.typeLabel}</span>
            </div>
          ))}
        </div>
      )}

      {/* Holiday list */}
      <div className="holiday-list">
        {filtered.map((h, i) => {
          const color = getTypeColor(h.typeLabel);
          const isToday = h.date === new Date().toISOString().slice(0, 10);
          const isPast = h.date < new Date().toISOString().slice(0, 10);
          return (
            <div
              key={`${h.date}-${h.name}-${i}`}
              className={`holiday-card ${isToday ? 'holiday-card--today' : ''} ${isPast ? 'holiday-card--past' : ''} ${h.isNext ? 'holiday-card--next' : ''}`}
            >
              <div className="holiday-card-date">
                <span className="holiday-card-month">{formatDate(h.date)}</span>
                <span className="holiday-card-day-name">{h.day?.slice(0, 3)}</span>
                <span className={`holiday-card-countdown ${isToday ? 'holiday-card-countdown--today' : ''}`}>
                  {daysUntil(h.date)}
                </span>
              </div>
              <div className="holiday-card-info">
                <div className="holiday-card-names">
                  <span className="holiday-card-name">
                    {getTypeIcon(h.typeLabel)} {h.name}
                  </span>
                  {h.localName && h.localName !== h.name && (
                    <span className="holiday-card-local-name">{h.localName}</span>
                  )}
                </div>
                <div className="holiday-card-meta">
                  <span
                    className="holiday-card-type-badge"
                    style={{ background: color.bg, borderColor: color.border, color: color.text }}
                  >
                    {h.typeLabel}
                  </span>
                  {h.global === false && (
                    <span className="holiday-card-regional">Regional</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer info */}
      <div className="holiday-footer">
        {data.cached && (
          <span className="holiday-cache-note">
            Cached &middot; fetched {new Date(data.fetchedAt).toLocaleDateString()}
          </span>
        )}
        <span className="holiday-source">Source: Nager.Date (free, open source)</span>
      </div>
    </div>
  );
}
