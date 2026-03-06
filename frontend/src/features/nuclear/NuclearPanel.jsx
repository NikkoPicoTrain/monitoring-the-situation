import React, { useState, useEffect, useCallback } from 'react';
import { calculateBlastZones, formatRadius } from './blastCalc';
import { apiFetch } from '../../services/api.js';
import './nuclear.css';

const RISK_COLORS = {
  CRITICAL: '#ff1744',
  HIGH: '#ff5722',
  ELEVATED: '#ff9800',
  GUARDED: '#ffc107',
  LOW: '#4caf50',
};

const SEVERITY_COLORS = {
  critical: '#ff1744',
  high: '#ff5722',
  medium: '#ff9800',
};

const SEVERITY_LABELS = {
  critical: 'CRITICAL',
  high: 'HIGH',
  medium: 'MEDIUM',
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/* ── Simulator Sub-component ── */

function SimulatorTab({
  simMode,
  onSimModeToggle,
  simData,
  onSimulate,
  onClearSim,
  weaponYields,
}) {
  const [selectedYield, setSelectedYield] = useState(null);
  const [customYield, setCustomYield] = useState('');
  const [burstType, setBurstType] = useState('airburst');

  // Initialize with first weapon yield when data loads
  useEffect(() => {
    if (weaponYields?.length > 0 && selectedYield === null) {
      const midIdx = weaponYields.findIndex(w => w.yieldKt >= 100 && w.yieldKt <= 500);
      setSelectedYield(midIdx >= 0 ? midIdx : 0);
    }
  }, [weaponYields, selectedYield]);

  const currentYieldKt = selectedYield !== null && weaponYields?.[selectedYield]
    ? weaponYields[selectedYield].yieldKt === null
      ? parseFloat(customYield) || 0
      : weaponYields[selectedYield].yieldKt
    : 0;

  const isCustom = selectedYield !== null && weaponYields?.[selectedYield]?.yieldKt === null;

  const handleActivate = useCallback(() => {
    onSimModeToggle(true);
  }, [onSimModeToggle]);

  const handleDeactivate = useCallback(() => {
    onSimModeToggle(false);
    onClearSim();
  }, [onSimModeToggle, onClearSim]);

  // Recalculate when yield or burst type changes (if we have a detonation point)
  useEffect(() => {
    if (simData?.lat && simData?.lon && currentYieldKt > 0) {
      onSimulate(simData.lat, simData.lon, currentYieldKt, burstType);
    }
  }, [currentYieldKt, burstType]);

  return (
    <div className="nu-tab-body nu-sim-tab">
      {/* Yield selector */}
      <div className="nu-sim-section">
        <div className="nu-sim-label">Weapon / Yield</div>
        <select
          className="nu-sim-select"
          value={selectedYield ?? ''}
          onChange={e => setSelectedYield(parseInt(e.target.value, 10))}
        >
          {(weaponYields || []).map((w, i) => (
            <option key={i} value={i}>
              {w.name}{w.yieldKt !== null ? ` (${w.yieldKt >= 1000 ? `${w.yieldKt / 1000} Mt` : `${w.yieldKt} kt`})` : ''}
            </option>
          ))}
        </select>
        {isCustom && (
          <input
            type="number"
            className="nu-sim-input"
            placeholder="Yield in kilotons"
            value={customYield}
            onChange={e => setCustomYield(e.target.value)}
            min="0.001"
            step="any"
          />
        )}
      </div>

      {/* Burst type */}
      <div className="nu-sim-section">
        <div className="nu-sim-label">Detonation Type</div>
        <div className="nu-sim-burst-toggle">
          <button
            className={`nu-sim-burst-btn${burstType === 'airburst' ? ' nu-sim-burst-btn--active' : ''}`}
            onClick={() => setBurstType('airburst')}
          >
            Airburst
          </button>
          <button
            className={`nu-sim-burst-btn${burstType === 'surface' ? ' nu-sim-burst-btn--active' : ''}`}
            onClick={() => setBurstType('surface')}
          >
            Surface
          </button>
        </div>
        <div className="nu-sim-burst-desc">
          {burstType === 'airburst'
            ? 'Detonation at optimal altitude — maximizes blast area, minimal fallout'
            : 'Ground-level detonation — creates crater, significant radioactive fallout'}
        </div>
      </div>

      {/* Activate / Deactivate */}
      {!simMode ? (
        <button
          className="nu-sim-activate"
          onClick={handleActivate}
          disabled={currentYieldKt <= 0}
        >
          Activate Simulator — Click Map to Detonate
        </button>
      ) : (
        <div className="nu-sim-active-banner">
          <span className="nu-sim-active-dot" />
          <span>SIMULATOR ACTIVE — Click map to set detonation point</span>
          <button className="nu-sim-deactivate" onClick={handleDeactivate}>
            Deactivate
          </button>
        </div>
      )}

      {/* Results */}
      {simData && simData.zones && (
        <div className="nu-sim-results">
          <div className="nu-sim-coords">
            Detonation: {simData.lat.toFixed(4)}°N, {simData.lon.toFixed(4)}°E
            <span className="nu-sim-yield-badge">
              {currentYieldKt >= 1000 ? `${currentYieldKt / 1000} Mt` : `${currentYieldKt} kt`}
              {' '}{burstType}
            </span>
          </div>

          {/* Zone breakdown */}
          <div className="nu-sim-zones">
            {simData.zones.map(zone => (
              <div key={zone.id} className="nu-sim-zone-row">
                <div className="nu-sim-zone-color" style={{ background: zone.color }} />
                <div className="nu-sim-zone-info">
                  <div className="nu-sim-zone-label">{zone.label}</div>
                  <div className="nu-sim-zone-desc">{zone.description}</div>
                </div>
                <div className="nu-sim-zone-radius">{formatRadius(zone.radiusKm)}</div>
              </div>
            ))}
          </div>

          {/* Population estimates */}
          {simData.population && (
            <div className="nu-sim-population">
              <div className="nu-sim-pop-header">Estimated Impact</div>
              {simData.population.zones.map(pz => (
                <div key={pz.label} className="nu-sim-pop-row">
                  <span className="nu-sim-pop-zone">{pz.label}</span>
                  <span className="nu-sim-pop-count">
                    {pz.population > 0 ? `~${pz.population.toLocaleString()} people` : '--'}
                  </span>
                  <span className="nu-sim-pop-fatalities" style={{ color: '#ff4444' }}>
                    {pz.estimatedFatalities > 0 ? `~${pz.estimatedFatalities.toLocaleString()} est. fatalities` : ''}
                  </span>
                </div>
              ))}
              <div className="nu-sim-pop-total">
                <span>Total Estimated Fatalities</span>
                <span style={{ color: '#ff1744', fontWeight: 700 }}>
                  ~{(simData.population.totalEstimatedFatalities || 0).toLocaleString()}
                </span>
              </div>
            </div>
          )}

          {simData.populationLoading && (
            <div className="nu-sim-pop-loading">Loading population data...</div>
          )}

          {/* Clear */}
          <button className="nu-sim-clear" onClick={onClearSim}>
            Clear Simulation
          </button>

          {/* Disclaimer */}
          <div className="nu-sim-disclaimer">
            Estimates are approximate, based on Glasstone & Dolan scaling laws and
            GeoNames population data. Actual effects depend on burst altitude,
            weather, terrain, and shelter availability.
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Main Panel ── */

export function NuclearPanel({
  data,
  loading,
  onRefresh,
  simMode,
  onSimModeToggle,
  simData,
  onSimulate,
  onClearSim,
}) {
  const [activeTab, setActiveTab] = useState('risk');

  // When sim mode activates externally, switch to sim tab
  useEffect(() => {
    if (simMode && activeTab !== 'sim') setActiveTab('sim');
  }, [simMode]);

  // When user switches away from sim tab, deactivate sim mode
  useEffect(() => {
    if (activeTab !== 'sim' && simMode) {
      onSimModeToggle?.(false);
    }
  }, [activeTab]);

  if (!data && loading) {
    return (
      <div className="nu-panel">
        <div className="nu-skeleton">
          <div className="nu-skeleton-bar" style={{ width: '80%' }} />
          <div className="nu-skeleton-bar" style={{ width: '60%' }} />
          <div className="nu-skeleton-bar" style={{ width: '70%' }} />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="nu-panel">
        <div className="nu-empty">No nuclear data available</div>
      </div>
    );
  }

  const riskColor = RISK_COLORS[data.riskLabel] || '#666';

  return (
    <div className="nu-panel">
      {/* Header */}
      <div className="nu-header">
        <div className="nu-title-row">
          <span className="nu-title">Nuclear Threat Monitor</span>
          <span className="nu-live-badge" style={{
            background: `${riskColor}22`,
            color: riskColor,
            borderColor: `${riskColor}44`,
          }}>
            {data.riskLabel || 'N/A'}
          </span>
        </div>
        <button className="nu-btn-refresh" onClick={onRefresh} disabled={loading}>
          {loading ? '...' : '\u21BB'}
        </button>
      </div>

      {/* DEFCON-style risk indicator */}
      <div className="nu-risk-bar-container">
        <div className="nu-risk-bar-label">
          <span>Risk Score</span>
          <span style={{ color: riskColor, fontWeight: 700 }}>{data.riskScore || 0}/100</span>
        </div>
        <div className="nu-risk-bar-track">
          <div
            className="nu-risk-bar-fill"
            style={{
              width: `${Math.min(data.riskScore || 0, 100)}%`,
              background: riskColor,
            }}
          />
        </div>
        <div className="nu-risk-bar-scale">
          <span>LOW</span>
          <span>GUARDED</span>
          <span>ELEVATED</span>
          <span>HIGH</span>
          <span>CRITICAL</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="nu-tabs">
        <button
          className={`nu-tab${activeTab === 'risk' ? ' nu-tab--active' : ''}`}
          onClick={() => setActiveTab('risk')}
        >
          Nuclear States
        </button>
        <button
          className={`nu-tab${activeTab === 'news' ? ' nu-tab--active' : ''}`}
          onClick={() => setActiveTab('news')}
        >
          News Feed
        </button>
        <button
          className={`nu-tab${activeTab === 'sim' ? ' nu-tab--active' : ''}`}
          onClick={() => setActiveTab('sim')}
        >
          Simulator
        </button>
      </div>

      {/* Content */}
      <div className="nu-content">
        {activeTab === 'risk' && (
          <div className="nu-tab-body">
            {(data.nuclearStates || []).map(state => (
              <div key={state.code} className="nu-state-row">
                <div className="nu-state-name">{state.name}</div>
                <div className="nu-state-info">
                  <span className="nu-state-warheads">
                    {state.estimatedWarheads > 0 ? `~${state.estimatedWarheads.toLocaleString()}` : '--'}
                  </span>
                  <span className="nu-state-status">{state.status}</span>
                  {state.mentionCount > 0 && (
                    <span className="nu-state-mentions">{state.mentionCount} mentions</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'news' && (
          <div className="nu-tab-body">
            {(data.news || []).length === 0 ? (
              <div className="nu-empty">No nuclear news available</div>
            ) : (
              data.news.map(article => (
                <a
                  key={article.id}
                  className="nu-card"
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="nu-card-header">
                    <span
                      className="nu-severity-badge"
                      style={{
                        background: `${SEVERITY_COLORS[article.severity] || '#666'}22`,
                        color: SEVERITY_COLORS[article.severity] || '#666',
                        border: `1px solid ${SEVERITY_COLORS[article.severity] || '#666'}44`,
                      }}
                    >
                      {SEVERITY_LABELS[article.severity] || 'INFO'}
                    </span>
                    <span className="nu-card-source">{article.source}</span>
                  </div>
                  <div className="nu-card-title">{article.title}</div>
                  <div className="nu-card-summary">{article.summary}</div>
                  <div className="nu-card-meta">
                    <span>{article.source}</span>
                    <span>{timeAgo(article.publishedAt)}</span>
                  </div>
                </a>
              ))
            )}
          </div>
        )}

        {activeTab === 'sim' && (
          <SimulatorTab
            simMode={simMode}
            onSimModeToggle={onSimModeToggle}
            simData={simData}
            onSimulate={onSimulate}
            onClearSim={onClearSim}
            weaponYields={data.weaponYields || []}
          />
        )}
      </div>

      {/* Footer */}
      <div className="nu-footer">
        <span className="nu-footer-sources">Google News RSS</span>
        {data.lastUpdated && (
          <span className="nu-footer-updated">Updated {timeAgo(data.lastUpdated)}</span>
        )}
      </div>
    </div>
  );
}

export default NuclearPanel;
