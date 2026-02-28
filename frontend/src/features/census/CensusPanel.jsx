import { useState, useMemo } from 'react';
import { timeAgo } from '../../utils/time';

function fmt(n, decimals = 1) {
  if (n == null) return '—';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function fmtPop(n) {
  if (n == null) return '—';
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return n.toLocaleString();
}

function fmtMoney(n) {
  if (n == null) return '—';
  return `$${Number(n).toLocaleString()}`;
}

function Bar({ value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div style={{ width: 60, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2 }} />
    </div>
  );
}

function StateRow({ state, sortField }) {
  const highlight = sortField === 'migration' ? '#a78bfa'
    : sortField === 'income' ? '#4ecdc4'
    : sortField === 'homeValue' ? '#f59e0b'
    : '#64b5f6';

  return (
    <div style={{ padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ flex: '0 0 120px' }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)' }}>{state.abbr}</span>
        <span style={{ fontSize: 10, color: '#8899aa', marginLeft: 6 }}>{fmtPop(state.population)}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 10 }}>
        {sortField === 'population' && (
          <span style={{ color: highlight, fontWeight: 600, minWidth: 50, textAlign: 'right' }}>{fmtPop(state.population)}</span>
        )}
        {sortField === 'medianAge' && (
          <span style={{ color: highlight, fontWeight: 600, minWidth: 36, textAlign: 'right' }}>{fmt(state.medianAge, 1)}</span>
        )}
        {sortField === 'income' && (
          <span style={{ color: highlight, fontWeight: 600, minWidth: 64, textAlign: 'right' }}>{fmtMoney(state.medianIncome)}</span>
        )}
        {sortField === 'homeValue' && (
          <span style={{ color: highlight, fontWeight: 600, minWidth: 70, textAlign: 'right' }}>{fmtMoney(state.medianHomeValue)}</span>
        )}
        {sortField === 'unemployment' && (
          <>
            <Bar value={state.employment.unemploymentRate || 0} max={15} color={state.employment.unemploymentRate > 5 ? '#ff6b6b' : '#4ecdc4'} />
            <span style={{ color: state.employment.unemploymentRate > 5 ? '#ff6b6b' : '#4ecdc4', fontWeight: 600, minWidth: 36, textAlign: 'right' }}>
              {fmt(state.employment.unemploymentRate)}%
            </span>
          </>
        )}
        {sortField === 'migration' && (
          <>
            <Bar value={state.migration.inMigrationRate || 0} max={10} color="#a78bfa" />
            <span style={{ color: '#a78bfa', fontWeight: 600, minWidth: 36, textAlign: 'right' }}>
              {fmt(state.migration.inMigrationRate)}%
            </span>
          </>
        )}
        {sortField === 'education' && (
          <>
            <Bar value={state.education.collegeRate || 0} max={40} color="#60a5fa" />
            <span style={{ color: '#60a5fa', fontWeight: 600, minWidth: 36, textAlign: 'right' }}>
              {fmt(state.education.collegeRate)}%
            </span>
          </>
        )}
      </div>
    </div>
  );
}

const SORT_OPTIONS = [
  { key: 'population', label: 'Population' },
  { key: 'income', label: 'Income' },
  { key: 'homeValue', label: 'Home Value' },
  { key: 'unemployment', label: 'Unemployment' },
  { key: 'migration', label: 'Migration' },
  { key: 'medianAge', label: 'Median Age' },
  { key: 'education', label: 'Education' },
];

export function CensusPanel({ data, loading, onRefresh }) {
  const [sortField, setSortField] = useState('population');

  const sortedStates = useMemo(() => {
    if (!data?.states) return [];
    const list = [...data.states];
    switch (sortField) {
      case 'population': list.sort((a, b) => (b.population || 0) - (a.population || 0)); break;
      case 'income': list.sort((a, b) => (b.medianIncome || 0) - (a.medianIncome || 0)); break;
      case 'homeValue': list.sort((a, b) => (b.medianHomeValue || 0) - (a.medianHomeValue || 0)); break;
      case 'unemployment': list.sort((a, b) => (b.employment.unemploymentRate || 0) - (a.employment.unemploymentRate || 0)); break;
      case 'migration': list.sort((a, b) => (b.migration.inMigrationRate || 0) - (a.migration.inMigrationRate || 0)); break;
      case 'medianAge': list.sort((a, b) => (b.medianAge || 0) - (a.medianAge || 0)); break;
      case 'education': list.sort((a, b) => (b.education.collegeRate || 0) - (a.education.collegeRate || 0)); break;
    }
    return list;
  }, [data, sortField]);

  if (loading && !data) return <div className="panel-loading">Loading Census data...</div>;
  if (!data) return <div className="panel-empty">No Census data available</div>;

  const { summary } = data;

  return (
    <div className="commodities-panel">
      <div className="cmd-summary">
        <div className="cmd-stat">
          <span className="cmd-stat-value">{fmtPop(summary.totalPopulation)}</span>
          <span className="cmd-stat-label">Population</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">{summary.stateCount}</span>
          <span className="cmd-stat-label">States + DC</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">{fmt(summary.avgMedianAge, 1)}</span>
          <span className="cmd-stat-label">Avg Median Age</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: '#4ecdc4' }}>{fmtMoney(summary.avgMedianIncome)}</span>
          <span className="cmd-stat-label">Avg Median Income</span>
        </div>
      </div>

      {/* Top lists */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: 16, fontSize: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: '#a78bfa', marginBottom: 4 }}>Top In-Migration</div>
          {summary.topMigration?.map((s, i) => (
            <div key={i} style={{ color: '#8899aa', padding: '1px 0' }}>
              {s.abbr} <span style={{ color: '#a78bfa' }}>{fmt(s.rate)}%</span>
            </div>
          ))}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: '#f59e0b', marginBottom: 4 }}>Highest Home Values</div>
          {summary.topHomeValue?.map((s, i) => (
            <div key={i} style={{ color: '#8899aa', padding: '1px 0' }}>
              {s.abbr} <span style={{ color: '#f59e0b' }}>{fmtMoney(s.value)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sort tabs */}
      <div className="cmd-filters">
        {SORT_OPTIONS.map(opt => (
          <button key={opt.key} className={`cmd-filter${sortField === opt.key ? ' active' : ''}`} onClick={() => setSortField(opt.key)}>
            {opt.label}
          </button>
        ))}
      </div>

      {/* State list */}
      <div style={{ maxHeight: 350, overflow: 'auto' }}>
        {sortedStates.map(state => (
          <StateRow key={state.fips} state={state} sortField={sortField} />
        ))}
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Data: US Census Bureau ACS 5-Year ({data.vintage})</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ fontSize: 9 }}>↻</button>
          {data.updatedAt && <span>{timeAgo(data.updatedAt)}</span>}
        </div>
      </div>
    </div>
  );
}
