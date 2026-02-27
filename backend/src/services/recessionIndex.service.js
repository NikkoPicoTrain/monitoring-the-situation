/**
 * Recession & Economic Stress Index Service
 * Composite index combining multiple economic indicators into a
 * single recession probability score (0-100).
 *
 * Depends on: FRED service, BLS service, existing market data
 *
 * Indicators used (with approximate weights):
 *   1. Yield curve spread (10Y-2Y)     — 25% (most reliable recession predictor)
 *   2. Financial Stress Index (STLFSI2) — 15%
 *   3. Initial Jobless Claims trend     — 15%
 *   4. Consumer Sentiment (UMCSENT)     — 10%
 *   5. VIX level                        — 10%
 *   6. Unemployment Rate trend          — 10%
 *   7. Industrial Production trend      — 10%
 *   8. Chicago Fed Activity (CFNAI)     — 5%
 *
 * Cache: 1 hour
 */

import { cacheService } from './cache.service.js';

const CACHE_KEY = 'recession:index';
const CACHE_TTL = 3600; // 1 hour

/**
 * Indicator scoring functions.
 * Each returns a value 0-100 where higher = more recessionary.
 */
const INDICATORS = {
  yieldCurve: {
    name: '10Y-2Y Yield Spread',
    weight: 0.25,
    /**
     * Inverted yield curve is the strongest recession predictor.
     * < -0.5  → 100 (deeply inverted, very high recession signal)
     * -0.5-0  → 60-100 (inverted)
     *  0-0.5  → 30-60 (flat, concerning)
     *  0.5-1  → 10-30 (normal-ish)
     *  > 1    → 0-10 (healthy spread)
     */
    score: (spread) => {
      if (spread == null) return null;
      if (spread < -0.5) return 100;
      if (spread < 0) return 60 + (-spread / 0.5) * 40;
      if (spread < 0.5) return 30 + ((0.5 - spread) / 0.5) * 30;
      if (spread < 1.0) return 10 + ((1.0 - spread) / 0.5) * 20;
      return Math.max(0, 10 - (spread - 1.0) * 10);
    },
  },

  financialStress: {
    name: 'Financial Stress Index',
    weight: 0.15,
    /**
     * STLFSI2: 0 = average, positive = above-average stress.
     * > 2.0  → 100
     * 1.0-2.0 → 60-100
     * 0-1.0  → 20-60
     * < 0    → 0-20
     */
    score: (value) => {
      if (value == null) return null;
      if (value > 2.0) return 100;
      if (value > 1.0) return 60 + ((value - 1.0) / 1.0) * 40;
      if (value > 0) return 20 + (value / 1.0) * 40;
      return Math.max(0, 20 + value * 20); // value is negative here
    },
  },

  joblessClaims: {
    name: 'Initial Jobless Claims',
    weight: 0.15,
    /**
     * Rising claims signal labor market weakness.
     * Threshold levels (thousands):
     * > 400K → 100
     * 300-400K → 50-100
     * 200-300K → 10-50
     * < 200K → 0-10
     */
    score: (value) => {
      if (value == null) return null;
      const k = value / 1000; // convert to thousands if needed
      const v = k > 100 ? k : value; // handle both raw and thousands
      if (v > 400) return 100;
      if (v > 300) return 50 + ((v - 300) / 100) * 50;
      if (v > 200) return 10 + ((v - 200) / 100) * 40;
      return Math.max(0, (v / 200) * 10);
    },
  },

  consumerSentiment: {
    name: 'Consumer Sentiment',
    weight: 0.10,
    /**
     * UMCSENT: historical average ~85. Low values = pessimism.
     * < 60  → 100
     * 60-70 → 60-100
     * 70-85 → 20-60
     * > 85  → 0-20
     */
    score: (value) => {
      if (value == null) return null;
      if (value < 60) return 100;
      if (value < 70) return 60 + ((70 - value) / 10) * 40;
      if (value < 85) return 20 + ((85 - value) / 15) * 40;
      return Math.max(0, 20 - ((value - 85) / 15) * 20);
    },
  },

  vix: {
    name: 'VIX Volatility',
    weight: 0.10,
    /**
     * VIX: fear gauge. Historical average ~20.
     * > 40  → 100
     * 30-40 → 60-100
     * 20-30 → 20-60
     * < 20  → 0-20
     */
    score: (value) => {
      if (value == null) return null;
      if (value > 40) return 100;
      if (value > 30) return 60 + ((value - 30) / 10) * 40;
      if (value > 20) return 20 + ((value - 20) / 10) * 40;
      return Math.max(0, (value / 20) * 20);
    },
  },

  unemployment: {
    name: 'Unemployment Rate',
    weight: 0.10,
    /**
     * Rising unemployment signals recession.
     * > 7%  → 100
     * 5-7%  → 50-100
     * 4-5%  → 20-50
     * < 4%  → 0-20
     */
    score: (value) => {
      if (value == null) return null;
      if (value > 7) return 100;
      if (value > 5) return 50 + ((value - 5) / 2) * 50;
      if (value > 4) return 20 + ((value - 4) / 1) * 30;
      return Math.max(0, (value / 4) * 20);
    },
  },

  industrialProduction: {
    name: 'Industrial Production',
    weight: 0.10,
    /**
     * INDPRO: year-over-year change. Negative = contraction.
     * < -5%  → 100
     * -5-0%  → 40-100
     * 0-2%   → 10-40
     * > 2%   → 0-10
     */
    score: (yoyChange) => {
      if (yoyChange == null) return null;
      if (yoyChange < -5) return 100;
      if (yoyChange < 0) return 40 + (-yoyChange / 5) * 60;
      if (yoyChange < 2) return 10 + ((2 - yoyChange) / 2) * 30;
      return Math.max(0, 10 - ((yoyChange - 2) / 3) * 10);
    },
  },

  cfnai: {
    name: 'Chicago Fed Activity',
    weight: 0.05,
    /**
     * CFNAI: 0 = trend growth, negative = below trend.
     * < -0.7 → 100 (CFNAI-MA3 below -0.7 signals recession)
     * -0.7-0 → 30-100
     * 0-0.2  → 10-30
     * > 0.2  → 0-10
     */
    score: (value) => {
      if (value == null) return null;
      if (value < -0.7) return 100;
      if (value < 0) return 30 + (-value / 0.7) * 70;
      if (value < 0.2) return 10 + ((0.2 - value) / 0.2) * 20;
      return Math.max(0, 10 - ((value - 0.2) / 0.3) * 10);
    },
  },
};

class RecessionIndexService {
  /**
   * Compute the recession probability index from cached FRED/BLS data.
   */
  async computeIndex() {
    // Read from cached FRED and BLS data
    const fredData = await cacheService.get('fred:dashboard');
    const blsData = await cacheService.get('bls:dashboard');

    const inputs = {
      yieldCurve: fredData?.series?.T10Y2Y?.value,
      financialStress: fredData?.series?.STLFSI2?.value,
      joblessClaims: fredData?.series?.ICSA?.value,
      consumerSentiment: fredData?.series?.UMCSENT?.value,
      vix: fredData?.series?.VIXCLS?.value,
      unemployment: fredData?.series?.UNRATE?.value || blsData?.summary?.unemploymentRate,
      industrialProduction: fredData?.series?.INDPRO?.changePercent,
      cfnai: fredData?.series?.CFNAI?.value,
    };

    // Score each indicator
    const scores = {};
    let weightedSum = 0;
    let totalWeight = 0;
    const components = [];

    for (const [key, config] of Object.entries(INDICATORS)) {
      const inputValue = inputs[key];
      const score = config.score(inputValue);

      scores[key] = score;

      if (score != null) {
        weightedSum += score * config.weight;
        totalWeight += config.weight;
      }

      components.push({
        id: key,
        name: config.name,
        weight: config.weight,
        inputValue,
        score,
        available: score != null,
      });
    }

    // Normalize if some indicators are missing
    const index = totalWeight > 0
      ? Math.round((weightedSum / totalWeight) * 10) / 10
      : null;

    // Determine risk level
    let riskLevel = 'low';
    if (index >= 70) riskLevel = 'high';
    else if (index >= 50) riskLevel = 'elevated';
    else if (index >= 30) riskLevel = 'moderate';

    return {
      index,
      riskLevel,
      components,
      availableIndicators: components.filter(c => c.available).length,
      totalIndicators: components.length,
    };
  }

  /**
   * Get the recession index with caching.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[RecessionIndex] Computing recession probability...');

    const result = await this.computeIndex();

    if (result.index == null) {
      console.warn('[RecessionIndex] Insufficient data — FRED/BLS may not be cached yet');
      return null;
    }

    const data = {
      ...result,
      interpretation: this.getInterpretation(result.index, result.components),
      historicalContext: this.getHistoricalContext(result.index),
      source: 'Composite (FRED + BLS)',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, data, CACHE_TTL);
    console.log(`[RecessionIndex] Index: ${result.index}/100 (${result.riskLevel}) — ${result.availableIndicators}/${result.totalIndicators} indicators available`);
    return data;
  }

  /**
   * Generate human-readable interpretation.
   */
  getInterpretation(index, components) {
    const warnings = components
      .filter(c => c.score != null && c.score >= 60)
      .sort((a, b) => b.score - a.score)
      .map(c => `${c.name} is signaling stress (${Math.round(c.score)}/100)`);

    const positives = components
      .filter(c => c.score != null && c.score < 30)
      .map(c => `${c.name} is healthy (${Math.round(c.score)}/100)`);

    return { warnings, positives };
  }

  /**
   * Provide historical context for the current index level.
   */
  getHistoricalContext(index) {
    if (index >= 70) {
      return 'Current conditions resemble pre-recession periods. The combination of indicators suggests elevated recession risk within 6-12 months.';
    }
    if (index >= 50) {
      return 'Economic conditions are showing mixed signals. Some indicators are concerning while others remain healthy. Monitor for further deterioration.';
    }
    if (index >= 30) {
      return 'The economy shows some signs of slowing but recession indicators remain below historical alarm levels.';
    }
    return 'Economic indicators suggest continued expansion. No significant recession signals detected.';
  }
}

export const recessionIndexService = new RecessionIndexService();
export default recessionIndexService;
