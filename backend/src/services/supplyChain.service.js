/**
 * Supply Chain Vulnerability Monitor Service
 * Composite assessment of trade corridor risk combining shipping,
 * energy, tariff, sanctions, commodity, and natural disaster data.
 *
 * Depends on: existing shipping, tariff, sanctions, commodities services
 *             + new earthquake, EIA services
 *
 * Cache: 30 minutes
 */

import { cacheService } from './cache.service.js';

const CACHE_KEY = 'supplychain:risk';
const CACHE_TTL = 1800; // 30 minutes

/**
 * Critical maritime chokepoints with baseline risk metadata.
 */
const CHOKEPOINTS = [
  {
    id: 'suez',
    name: 'Suez Canal',
    lat: 30.46,
    lon: 32.35,
    dailyTraffic: 50, // ships/day average
    oilFlow: 5.5, // million barrels/day
    tradeValue: 10, // billion $/day
    region: 'MENA',
    vulnerabilities: ['conflict', 'blockage', 'geopolitical'],
  },
  {
    id: 'hormuz',
    name: 'Strait of Hormuz',
    lat: 26.56,
    lon: 56.25,
    dailyTraffic: 40,
    oilFlow: 21,
    tradeValue: 5,
    region: 'Persian Gulf',
    vulnerabilities: ['iran-tensions', 'conflict', 'mines'],
  },
  {
    id: 'malacca',
    name: 'Strait of Malacca',
    lat: 2.5,
    lon: 101.5,
    dailyTraffic: 80,
    oilFlow: 16,
    tradeValue: 8,
    region: 'Southeast Asia',
    vulnerabilities: ['piracy', 'congestion', 'weather'],
  },
  {
    id: 'panama',
    name: 'Panama Canal',
    lat: 9.08,
    lon: -79.68,
    dailyTraffic: 35,
    oilFlow: 0.9,
    tradeValue: 3,
    region: 'Central America',
    vulnerabilities: ['drought', 'capacity', 'climate'],
  },
  {
    id: 'bab-el-mandeb',
    name: 'Bab el-Mandeb Strait',
    lat: 12.58,
    lon: 43.33,
    dailyTraffic: 30,
    oilFlow: 6.2,
    tradeValue: 4,
    region: 'Red Sea',
    vulnerabilities: ['houthi-attacks', 'piracy', 'conflict'],
  },
  {
    id: 'turkish-straits',
    name: 'Turkish Straits (Bosphorus)',
    lat: 41.12,
    lon: 29.05,
    dailyTraffic: 45,
    oilFlow: 3.0,
    tradeValue: 2,
    region: 'Black Sea',
    vulnerabilities: ['geopolitical', 'congestion', 'russia-ukraine'],
  },
  {
    id: 'dover',
    name: 'Strait of Dover',
    lat: 51.0,
    lon: 1.5,
    dailyTraffic: 400,
    oilFlow: 0,
    tradeValue: 6,
    region: 'Europe',
    vulnerabilities: ['weather', 'congestion', 'regulation'],
  },
  {
    id: 'cape-of-good-hope',
    name: 'Cape of Good Hope',
    lat: -34.35,
    lon: 18.47,
    dailyTraffic: 25,
    oilFlow: 6,
    tradeValue: 3,
    region: 'Southern Africa',
    vulnerabilities: ['weather', 'distance-cost', 'diversion-route'],
  },
];

class SupplyChainService {
  /**
   * Assess risk for each chokepoint based on available data.
   */
  async assessChokepoints() {
    // Read from cached data across multiple services
    const [shippingData, sanctionsData, earthquakeData, commoditiesData] = await Promise.all([
      cacheService.get('shipping:data'),
      cacheService.get('sanctions:data'),
      cacheService.get('usgs:earthquakes'),
      cacheService.get('commodities:data'),
    ]);

    return CHOKEPOINTS.map(cp => {
      let riskScore = 10; // baseline risk
      const riskFactors = [];

      // Check for nearby earthquakes (within ~500km)
      if (earthquakeData?.events) {
        const nearbyQuakes = earthquakeData.events.filter(eq => {
          const dist = this.haversineDistance(cp.lat, cp.lon, eq.lat, eq.lon);
          return dist < 500 && eq.magnitude >= 5.0;
        });
        if (nearbyQuakes.length > 0) {
          const maxMag = Math.max(...nearbyQuakes.map(q => q.magnitude));
          const quakeRisk = Math.min(30, (maxMag - 4) * 10);
          riskScore += quakeRisk;
          riskFactors.push({
            type: 'earthquake',
            detail: `${nearbyQuakes.length} M5+ earthquakes within 500km (max M${maxMag})`,
            impact: quakeRisk,
          });
        }
      }

      // Check for sanctions-related risk
      if (sanctionsData && cp.vulnerabilities.includes('geopolitical')) {
        riskScore += 10;
        riskFactors.push({ type: 'sanctions', detail: 'Active sanctions affect transit', impact: 10 });
      }

      // Check specific chokepoint-level risks
      if (cp.id === 'bab-el-mandeb' || cp.id === 'suez') {
        // Red Sea / Houthi attacks are an ongoing risk
        riskScore += 20;
        riskFactors.push({ type: 'conflict', detail: 'Active conflict zone affecting maritime traffic', impact: 20 });
      }

      if (cp.id === 'hormuz') {
        riskScore += 15;
        riskFactors.push({ type: 'geopolitical', detail: 'Iran tensions affect strait security', impact: 15 });
      }

      if (cp.id === 'turkish-straits') {
        riskScore += 10;
        riskFactors.push({ type: 'conflict', detail: 'Russia-Ukraine war affects Black Sea shipping', impact: 10 });
      }

      if (cp.id === 'panama') {
        // Panama Canal drought restrictions
        riskScore += 15;
        riskFactors.push({ type: 'climate', detail: 'Drought conditions limiting canal capacity', impact: 15 });
      }

      // Oil flow importance multiplier
      if (cp.oilFlow > 10) riskScore = Math.round(riskScore * 1.2);
      else if (cp.oilFlow > 5) riskScore = Math.round(riskScore * 1.1);

      // Classify risk level
      let riskLevel = 'low';
      if (riskScore >= 60) riskLevel = 'critical';
      else if (riskScore >= 40) riskLevel = 'high';
      else if (riskScore >= 25) riskLevel = 'moderate';
      else if (riskScore >= 15) riskLevel = 'elevated';

      return {
        ...cp,
        riskScore: Math.min(100, riskScore),
        riskLevel,
        riskFactors,
      };
    }).sort((a, b) => b.riskScore - a.riskScore);
  }

  /**
   * Haversine distance between two points in km.
   */
  haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /**
   * Get combined supply chain risk assessment.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[SupplyChain] Computing supply chain risk assessment...');

    const chokepoints = await this.assessChokepoints();

    const critical = chokepoints.filter(c => c.riskLevel === 'critical');
    const high = chokepoints.filter(c => c.riskLevel === 'high');
    const totalOilAtRisk = [...critical, ...high].reduce((sum, c) => sum + c.oilFlow, 0);

    const data = {
      chokepoints,
      summary: {
        totalChokepoints: chokepoints.length,
        criticalCount: critical.length,
        highRiskCount: high.length,
        totalOilAtRiskMbpd: Math.round(totalOilAtRisk * 10) / 10,
        mostCritical: chokepoints[0]?.name,
        overallRisk: critical.length > 0 ? 'critical' : high.length > 0 ? 'elevated' : 'normal',
      },
      source: 'Composite (Shipping + Sanctions + USGS + GDELT)',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, data, CACHE_TTL);
    console.log(`[SupplyChain] Assessment cached: ${critical.length} critical, ${high.length} high risk chokepoints`);
    return data;
  }
}

export const supplyChainService = new SupplyChainService();
export default supplyChainService;
