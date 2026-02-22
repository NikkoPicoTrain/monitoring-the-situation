/**
 * US Tariff Data by Country — Post-SCOTUS IEEPA Ruling
 *
 * Updated February 22, 2026 to reflect the Supreme Court's decision in
 * Learning Resources, Inc. v. Trump (No. 24-1287, Feb 20, 2026) which
 * struck down all IEEPA-based tariffs as unlawful.
 *
 * Current tariff structure:
 *   - Section 122 (Trade Act of 1974): 15% global surcharge on all imports
 *     (effective Feb 24, 2026; expires July 24, 2026 — 150 days)
 *   - Section 232 (Trade Expansion Act of 1962): Steel & Aluminum 50%,
 *     Automobiles 25%, Copper/Lumber 25% — remain in full effect
 *   - Section 301 (Trade Act of 1974): China-specific tariffs 7.5-100%
 *     by product — remain in full effect
 *   - Pre-existing MFN/FTA rates continue to apply
 *
 * The "universal" rate per country reflects the general import tariff
 * rate (Section 122 surcharge + any applicable additional duties).
 * Sector-specific rates reflect Section 232/301 where applicable.
 */

// Legal authorities for tariff categorization
export const TARIFF_STATUTES = {
  SEC_122: {
    id: 'sec-122',
    name: 'Section 122',
    fullName: 'Section 122, Trade Act of 1974',
    description: 'Temporary import surcharge to address balance-of-payments deficits',
    rate: 15,
    effectiveDate: '2026-02-24',
    expirationDate: '2026-07-24',
    maxDuration: '150 days',
    maxRate: '15%',
    notes: 'First-ever invocation of Section 122. Legal challenges pending — critics argue no balance-of-payments deficit exists to justify its use.',
  },
  SEC_232: {
    id: 'sec-232',
    name: 'Section 232',
    fullName: 'Section 232, Trade Expansion Act of 1962',
    description: 'National security tariffs on specific product categories',
    notes: 'Steel & Aluminum at 50% (UK 25%); Automobiles at 25% (reduced for EU/Japan/SK/UK deals); Copper & Lumber at 25%',
  },
  SEC_301: {
    id: 'sec-301',
    name: 'Section 301',
    fullName: 'Section 301, Trade Act of 1974',
    description: 'Tariffs on unfair foreign trade practices (currently China-specific)',
    notes: 'Ranges from 7.5% to 100% depending on product. EVs at 100%, semiconductors at 50%, steel/aluminum at 25%. New investigations launched against "most major trading partners" on Feb 20, 2026.',
  },
  IEEPA_STRUCK: {
    id: 'ieepa-struck',
    name: 'IEEPA (Struck Down)',
    fullName: 'International Emergency Economic Powers Act',
    description: 'Previously used for "reciprocal" tariffs — ruled unlawful by SCOTUS on Feb 20, 2026',
    notes: 'Learning Resources, Inc. v. Trump, 607 U.S. ___ (2026). All IEEPA tariffs invalidated. $160B+ in collected duties may be subject to refund.',
  },
};

const TARIFF_DATA = {
  // --- Major Trading Partners ---

  China: {
    universal: 40,
    statute: 'sec-301 + sec-122',
    goods: {
      'Steel & Aluminum': 50,
      'Electric Vehicles': 100,
      'Semiconductors': 50,
      'Solar Panels': 50,
      'Batteries & Parts': 25,
      'Critical Minerals': 25,
      Electronics: 40,
      Machinery: 40,
      'Textiles & Apparel': 40,
      Pharmaceuticals: 40,
      Agriculture: 40,
      Automobiles: 40,
      'Rare Earth Minerals': 40,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      'Electric Vehicles': 'Section 301 (100%)',
      'Semiconductors': 'Section 301 (50%)',
      'Solar Panels': 'Section 301 (50%)',
      'Batteries & Parts': 'Section 301 (25%)',
      'Critical Minerals': 'Section 301 (25%)',
      Electronics: 'Section 301 (25%) + Section 122 (15%)',
      Machinery: 'Section 301 (25%) + Section 122 (15%)',
      'Textiles & Apparel': 'Section 301 (25%) + Section 122 (15%)',
      Pharmaceuticals: 'Section 301 (25%) + Section 122 (15%)',
      Agriculture: 'Section 301 (25%) + Section 122 (15%)',
      Automobiles: 'Section 301 (25%) + Section 122 (15%)',
      'Rare Earth Minerals': 'Section 301 (25%) + Section 122 (15%)',
    },
    notes: 'Section 301 tariffs (7.5-100%) remain in full effect. Section 122 (15%) stacks on top for non-232 goods. Previous IEEPA rate was 145% — now ~40% effective average.',
    previousIEEPARate: 145,
  },

  Canada: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Automobiles: 25,
      'Auto Parts': 25,
      'Lumber & Wood': 25,
      Copper: 25,
      Electronics: 15,
      Agriculture: 15,
      Energy: 15,
      Dairy: 15,
      Pharmaceuticals: 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (25%, USMCA offset on US content)',
      'Auto Parts': 'Section 232 (25%)',
      'Lumber & Wood': 'Section 232 (25%)',
      Copper: 'Section 232 (25%)',
      Electronics: 'Section 122 (15%)',
      Agriculture: 'Section 122 (15%)',
      Energy: 'Section 122 exempt',
      Dairy: 'Section 122 (15%)',
      Pharmaceuticals: 'Section 122 exempt',
    },
    notes: 'USMCA-qualifying goods exempt from Section 122. Section 232 on steel/aluminum/autos remains. Previous IEEPA rate was 25%.',
    previousIEEPARate: 25,
  },

  Mexico: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Automobiles: 25,
      'Auto Parts': 25,
      Electronics: 15,
      Agriculture: 15,
      Energy: 15,
      Machinery: 15,
      Pharmaceuticals: 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (25%, USMCA offset on US content)',
      'Auto Parts': 'Section 232 (25%)',
      Electronics: 'Section 122 (15%)',
      Agriculture: 'Section 122 (15%)',
      Energy: 'Section 122 exempt',
      Machinery: 'Section 122 (15%)',
      Pharmaceuticals: 'Section 122 exempt',
    },
    notes: 'USMCA-qualifying goods exempt from Section 122. Section 232 on steel/aluminum/autos remains. Previous IEEPA rate was 25%.',
    previousIEEPARate: 25,
  },

  // --- European Union ---

  Germany: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Automobiles: 15,
      Electronics: 15,
      Machinery: 15,
      Chemicals: 15,
      Pharmaceuticals: 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (15% per US-EU deal)',
    },
    notes: 'EU trade deal reduced auto tariffs to 15%. Section 122 replaces struck-down IEEPA reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  France: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Automobiles: 15,
      'Wine & Spirits': 15,
      Aerospace: 15,
      'Luxury Goods': 15,
      Pharmaceuticals: 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (15% per US-EU deal)',
    },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Italy: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Automobiles: 15,
      'Textiles & Apparel': 15,
      'Luxury Goods': 15,
      'Food & Beverage': 15,
      Machinery: 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Spain: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Automobiles: 15,
      Agriculture: 15,
      'Food & Beverage': 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Netherlands: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Electronics: 15,
      Chemicals: 15,
      Machinery: 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Belgium: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Chemicals: 15, Diamonds: 15, Pharmaceuticals: 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Poland: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Automobiles: 15, Electronics: 15, Machinery: 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Sweden: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Automobiles: 15, Machinery: 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Austria: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Automobiles: 15, Machinery: 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Ireland: {
    universal: 15,
    statute: 'sec-122',
    goods: { Pharmaceuticals: 15, Electronics: 15, 'Medical Devices': 15 },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Portugal: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, 'Textiles & Apparel': 15, Agriculture: 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Greece: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Agriculture: 15, 'Food & Beverage': 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Finland: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Electronics: 15, 'Lumber & Wood': 15, Machinery: 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Denmark: {
    universal: 15,
    statute: 'sec-122',
    goods: { Pharmaceuticals: 15, Agriculture: 15, 'Wind Energy': 15 },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Czechia: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Automobiles: 15, Electronics: 15, Machinery: 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Romania: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Automobiles: 15, Electronics: 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  Hungary: {
    universal: 15,
    statute: 'sec-122',
    goods: { Automobiles: 15, Electronics: 15, Machinery: 15 },
    notes: 'EU reciprocal rate. Previous IEEPA rate was 20%.',
    previousIEEPARate: 20,
  },

  // --- Asia-Pacific ---

  Japan: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Automobiles: 15,
      Electronics: 15,
      Machinery: 15,
      'Auto Parts': 15,
      'Semiconductors': 15,
      Pharmaceuticals: 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (15% per US-Japan deal)',
    },
    notes: 'US-Japan deal reduced auto tariffs to 15%. Section 122 replaces struck-down IEEPA rate. Previous IEEPA rate was 24%.',
    previousIEEPARate: 24,
  },

  'South Korea': {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Automobiles: 15,
      Electronics: 15,
      'Semiconductors': 15,
      Machinery: 15,
      'Shipbuilding': 15,
      Petrochemicals: 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (15% per KORUS + 232)',
    },
    notes: 'KORUS deal reduces auto tariffs to 15%. Section 122 replaces struck-down IEEPA rate. Previous IEEPA rate was 25%.',
    previousIEEPARate: 25,
  },

  India: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Electronics: 15,
      Agriculture: 15,
      Automobiles: 25,
      'Textiles & Apparel': 15,
      Pharmaceuticals: 15,
      'IT Services': 15,
      Gems: 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (25%)',
    },
    notes: 'India had negotiated 18% IEEPA deal in Feb 2026 — wiped out by SCOTUS ruling. Now flat 15% Section 122. Previous IEEPA rate was 26%.',
    previousIEEPARate: 26,
  },

  Taiwan: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Electronics: 15,
      'Semiconductors': 15,
      Machinery: 15,
      Petrochemicals: 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'US-Taiwan ART deal (Feb 12, 2026) that set 15% via IEEPA was invalidated. Same 15% now applies via Section 122. Previous IEEPA rate was 32%.',
    previousIEEPARate: 32,
  },

  Vietnam: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Electronics: 15,
      'Textiles & Apparel': 15,
      Furniture: 15,
      Footwear: 15,
      'Seafood': 15,
      Agriculture: 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'Massive reduction from previous 46% IEEPA rate. Negotiated 19% deal may still be honored per USTR Greer. Section 301 investigation likely.',
    previousIEEPARate: 46,
  },

  Thailand: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Electronics: 15,
      Automobiles: 25,
      'Textiles & Apparel': 15,
      Rubber: 15,
      'Seafood': 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (25%)',
    },
    notes: 'Reduced from previous 36% IEEPA rate. Previous IEEPA rate was 36%.',
    previousIEEPARate: 36,
  },

  Indonesia: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Electronics: 15,
      'Palm Oil': 15,
      'Textiles & Apparel': 15,
      'Rubber & Timber': 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'Reduced from previous 32% IEEPA rate. Previous IEEPA rate was 32%.',
    previousIEEPARate: 32,
  },

  Malaysia: {
    universal: 19,
    statute: 'sec-122 (negotiated)',
    goods: {
      'Steel & Aluminum': 50,
      Electronics: 19,
      'Semiconductors': 19,
      'Palm Oil': 19,
      Rubber: 19,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'USTR Greer stated negotiated rates (19%) will be honored despite Section 122 being 15%. Previous IEEPA rate was 24%.',
    previousIEEPARate: 24,
  },

  Philippines: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Electronics: 15,
      Agriculture: 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'Reduced from previous 17% IEEPA rate. Previous IEEPA rate was 17%.',
    previousIEEPARate: 17,
  },

  Singapore: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Electronics: 15,
      Pharmaceuticals: 15,
      Petrochemicals: 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'Increased from previous 10% IEEPA baseline. Free trade ally now at flat 15% Section 122.',
    previousIEEPARate: 10,
  },

  Bangladesh: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      'Textiles & Apparel': 15,
      Agriculture: 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'Reduced from previous 37% IEEPA rate. Previous IEEPA rate was 37%.',
    previousIEEPARate: 37,
  },

  Pakistan: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      'Textiles & Apparel': 15,
      Agriculture: 15,
      'Surgical Instruments': 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'Reduced from previous 29% IEEPA rate. Previous IEEPA rate was 29%.',
    previousIEEPARate: 29,
  },

  Cambodia: {
    universal: 19,
    statute: 'sec-122 (negotiated)',
    goods: {
      'Textiles & Apparel': 19,
      Footwear: 19,
      Agriculture: 19,
    },
    notes: 'USTR Greer stated negotiated rates (19%) will be honored despite Section 122 being 15%. Previous IEEPA rate was 49%.',
    previousIEEPARate: 49,
  },

  'Sri Lanka': {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Textiles & Apparel': 15,
      Agriculture: 15,
      Tea: 15,
    },
    notes: 'Reduced from previous 44% IEEPA rate. Previous IEEPA rate was 44%.',
    previousIEEPARate: 44,
  },

  // --- Oceania ---

  Australia: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Agriculture: 15,
      'Mining & Minerals': 15,
      Energy: 15,
      Beef: 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'Increased from previous 10% IEEPA baseline. Close security partner now at flat 15% Section 122.',
    previousIEEPARate: 10,
  },

  'New Zealand': {
    universal: 15,
    statute: 'sec-122',
    goods: {
      Agriculture: 15,
      Dairy: 15,
      'Wine & Spirits': 15,
      Beef: 15,
    },
    notes: 'Increased from previous 10% IEEPA baseline. FTA partner now at flat 15% Section 122.',
    previousIEEPARate: 10,
  },

  // --- United Kingdom ---

  'United Kingdom': {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 25,
      Automobiles: 10,
      Electronics: 15,
      Pharmaceuticals: 15,
      'Financial Services': 15,
      Aerospace: 15,
      'Scotch Whisky': 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (25% per US-UK Economic Prosperity Deal)',
      Automobiles: 'Section 232 (10% within 100k quota, 25% over)',
    },
    notes: 'UK has special Section 232 deals: 25% on steel/aluminum (vs 50% for others), 10% on first 100k autos. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  // --- Americas ---

  Brazil: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Agriculture: 15,
      'Iron Ore': 15,
      Automobiles: 25,
      'Ethanol': 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (25%)',
    },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Argentina: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      Agriculture: 15,
      'Beef & Wine': 15,
      'Lithium': 15,
    },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Colombia: {
    universal: 15,
    statute: 'sec-122',
    goods: { Agriculture: 15, 'Coffee': 15, Energy: 15, 'Cut Flowers': 15 },
    notes: 'Increased from previous 10% IEEPA baseline. FTA partner. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Chile: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Copper & Lithium': 15, Agriculture: 15, 'Wine': 15, 'Seafood': 15 },
    notes: 'Increased from previous 10% IEEPA baseline. FTA partner. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Peru: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Mining & Minerals': 15, Agriculture: 15, 'Textiles & Apparel': 15 },
    notes: 'Increased from previous 10% IEEPA baseline. FTA partner. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Ecuador: {
    universal: 15,
    statute: 'sec-122',
    goods: { Agriculture: 15, 'Bananas': 15, 'Petroleum': 15, 'Seafood': 15 },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  // --- Middle East & Africa ---

  'Saudi Arabia': {
    universal: 15,
    statute: 'sec-122',
    goods: { Energy: 15, Petrochemicals: 15, 'Aluminum': 50 },
    goodsStatutes: { 'Aluminum': 'Section 232 (50%)' },
    notes: 'Increased from previous 10% IEEPA baseline. Energy partner. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  'United Arab Emirates': {
    universal: 15,
    statute: 'sec-122',
    goods: { Energy: 15, 'Aluminum': 50, 'Gold & Jewelry': 15 },
    goodsStatutes: { 'Aluminum': 'Section 232 (50%)' },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Israel: {
    universal: 15,
    statute: 'sec-122',
    goods: { Electronics: 15, Agriculture: 15, 'Diamonds': 15, 'Defense Equipment': 15, Pharmaceuticals: 15 },
    notes: 'FTA partner. Reduced from previous 17% IEEPA rate. Previous IEEPA rate was 17%.',
    previousIEEPARate: 17,
  },

  Turkey: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      'Textiles & Apparel': 15,
      Agriculture: 15,
      Automobiles: 25,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (25%)',
    },
    notes: 'Increased from previous 10% IEEPA baseline. Elevated steel/aluminum under Section 232. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Egypt: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Textiles & Apparel': 15, Agriculture: 15, Energy: 15 },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  'South Africa': {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Steel & Aluminum': 50,
      'Mining & Minerals': 15,
      Automobiles: 25,
      Agriculture: 15,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      Automobiles: 'Section 232 (25%)',
    },
    notes: 'Reduced from previous 30% IEEPA rate. Previous IEEPA rate was 30%.',
    previousIEEPARate: 30,
  },

  Nigeria: {
    universal: 15,
    statute: 'sec-122',
    goods: { Energy: 15, Agriculture: 15 },
    notes: 'Slight increase from previous 14% IEEPA rate. Previous IEEPA rate was 14%.',
    previousIEEPARate: 14,
  },

  Kenya: {
    universal: 15,
    statute: 'sec-122',
    goods: { Agriculture: 15, 'Coffee & Tea': 15, 'Textiles & Apparel': 15 },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Morocco: {
    universal: 15,
    statute: 'sec-122',
    goods: { Agriculture: 15, 'Textiles & Apparel': 15, Phosphates: 15 },
    notes: 'FTA partner. Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Ethiopia: {
    universal: 15,
    statute: 'sec-122',
    goods: { Coffee: 15, 'Textiles & Apparel': 15, Agriculture: 15 },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  // --- Other European ---

  Switzerland: {
    universal: 15,
    statute: 'sec-122',
    goods: { Pharmaceuticals: 15, 'Watches & Jewelry': 15, Machinery: 15, Chemicals: 15 },
    notes: 'Reduced from previous 31% IEEPA rate. Previous IEEPA rate was 31%.',
    previousIEEPARate: 31,
  },

  Norway: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Seafood': 15, Energy: 15, 'Aluminum': 50, 'Petroleum': 15 },
    goodsStatutes: { 'Aluminum': 'Section 232 (50%)' },
    notes: 'Same as previous 15% IEEPA rate. Previous IEEPA rate was 15%.',
    previousIEEPARate: 15,
  },

  Ukraine: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Agriculture: 15, 'Iron & Steel': 50 },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (50%)',
      'Iron & Steel': 'Section 232 (50%)',
    },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Russia: {
    universal: 35,
    goods: {
      'Steel & Aluminum': 200,
      Energy: 0,
      'Uranium': 35,
      'Diamonds': 0,
      Metals: 35,
      'Seafood': 0,
      'Gold': 0,
    },
    goodsStatutes: {
      'Steel & Aluminum': 'Section 232 (200% — Russian smelted/cast)',
    },
    notes: 'Extensive sanctions + Column 2 (non-MFN) tariff rates. Oil, diamonds, gold, and seafood imports fully banned. 200% on Russian-origin aluminum under Section 232.',
    sanctioned: true,
  },

  Serbia: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Steel & Aluminum': 50, Agriculture: 15 },
    goodsStatutes: { 'Steel & Aluminum': 'Section 232 (50%)' },
    notes: 'Reduced from previous 37% IEEPA rate. Previous IEEPA rate was 37%.',
    previousIEEPARate: 37,
  },

  // --- Central & East Asia ---

  Mongolia: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Mining & Minerals': 15, 'Textiles & Apparel': 15 },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Kazakhstan: {
    universal: 15,
    statute: 'sec-122',
    goods: { Energy: 15, 'Uranium': 15, 'Mining & Minerals': 15 },
    notes: 'Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  // --- Central America & Caribbean ---

  'Costa Rica': {
    universal: 15,
    statute: 'sec-122',
    goods: { Agriculture: 15, Electronics: 15, 'Medical Devices': 15 },
    notes: 'CAFTA-DR partner. Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  'Dominican Rep.': {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Textiles & Apparel': 15, Agriculture: 15, 'Tobacco': 15 },
    notes: 'CAFTA-DR partner. Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Guatemala: {
    universal: 15,
    statute: 'sec-122',
    goods: { Agriculture: 15, 'Textiles & Apparel': 15, 'Coffee': 15 },
    notes: 'CAFTA-DR partner. Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Honduras: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Textiles & Apparel': 15, Agriculture: 15, 'Coffee': 15 },
    notes: 'CAFTA-DR partner. Increased from previous 10% IEEPA baseline. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Nicaragua: {
    universal: 15,
    statute: 'sec-122',
    goods: { 'Textiles & Apparel': 15, Agriculture: 15 },
    notes: 'Reduced from previous 18% IEEPA rate. Previous IEEPA rate was 18%.',
    previousIEEPARate: 18,
  },

  Cuba: {
    universal: 0,
    embargo: true,
    goods: {},
    notes: 'Full US trade embargo since 1962 (OFAC). Nearly all imports and exports prohibited.',
  },

  // --- Sanctioned / Embargoed Nations ---

  Iran: {
    universal: 0,
    embargo: true,
    goods: {},
    notes: 'Comprehensive US sanctions (OFAC). Nearly all trade prohibited including oil, petrochemicals, metals, and financial transactions.',
  },

  'North Korea': {
    universal: 0,
    embargo: true,
    goods: {},
    notes: 'Full US trade embargo and UN sanctions. All trade prohibited. Strictest sanctions regime in effect.',
  },

  Syria: {
    universal: 0,
    embargo: true,
    goods: {},
    notes: 'Comprehensive US sanctions (Caesar Act). Nearly all trade and investment prohibited.',
  },

  Belarus: {
    universal: 0,
    embargo: true,
    goods: {},
    notes: 'Extensive US sanctions aligned with Russia response. Most trade restricted, key sectors fully blocked.',
  },

  // --- Heavily Sanctioned ---

  Myanmar: {
    universal: 15,
    statute: 'sec-122',
    goods: {
      'Textiles & Apparel': 15,
      Agriculture: 15,
      Gems: 15,
      'Jade & Rubies': 0,
      'Timber & Lumber': 0,
    },
    notes: 'Section 122 + targeted sanctions. Jade, rubies, and timber imports banned under JADE Act. Previous IEEPA rate was 44%.',
    sanctioned: true,
    previousIEEPARate: 44,
  },

  Venezuela: {
    universal: 0,
    embargo: true,
    goods: {},
    notes: 'Comprehensive US sanctions on oil sector and state entities (OFAC). Most trade effectively blocked.',
  },

  Sudan: {
    universal: 15,
    statute: 'sec-122',
    goods: { Agriculture: 15, 'Gum Arabic': 15 },
    notes: 'Some sanctions lifted in 2017. Section 122 rate applies. Previous IEEPA rate was 10%.',
    previousIEEPARate: 10,
  },

  Libya: {
    universal: 15,
    statute: 'sec-122',
    goods: { Energy: 15 },
    notes: 'Targeted sanctions on specific entities. Section 122 rate applies. Previous IEEPA rate was 10%.',
    sanctioned: true,
    previousIEEPARate: 10,
  },
};

// Default tariff for countries not listed
const DEFAULT_TARIFF = {
  universal: 15,
  statute: 'sec-122',
  goods: {
    'Steel & Aluminum': 50,
  },
  goodsStatutes: {
    'Steel & Aluminum': 'Section 232 (50%)',
  },
  notes: 'Section 122 global surcharge (15%). Section 232 applies to steel, aluminum, and autos.',
};

/**
 * Get tariff data for a country by name.
 * Returns the specific country data or a default if not found.
 */
export function getTariffByName(countryName) {
  if (!countryName) return null;
  const data = TARIFF_DATA[countryName];
  if (data) return { country: countryName, ...data };

  // Try partial matching for edge cases
  const key = Object.keys(TARIFF_DATA).find(
    (k) => k.toLowerCase() === countryName.toLowerCase()
  );
  if (key) return { country: key, ...TARIFF_DATA[key] };

  return { country: countryName, ...DEFAULT_TARIFF };
}

/**
 * Get the universal tariff rate for a country.
 * Returns 0 for US, -1 for embargoed nations, default rate for unknown.
 */
export function getUniversalRate(countryName) {
  if (!countryName) return 0;
  if (
    countryName === 'United States of America' ||
    countryName === 'United States'
  )
    return 0;
  const data = getTariffByName(countryName);
  if (data?.embargo) return -1;
  return data?.universal ?? 15;
}

/**
 * Check if a country is under US embargo.
 */
export function isEmbargoed(countryName) {
  const data = getTariffByName(countryName);
  return data?.embargo === true;
}

/**
 * Get the statute(s) under which a country's tariffs are imposed.
 */
export function getStatuteInfo(countryName) {
  const data = getTariffByName(countryName);
  if (!data?.statute) return null;
  const ids = data.statute.split(' + ').map(s => s.trim().replace(/-/g, '_').toUpperCase());
  return ids.map(id => TARIFF_STATUTES[id]).filter(Boolean);
}

/**
 * Get a color for the tariff heatmap based on rate.
 * -1 = embargo (dark), 0 = US/self, Green (low) -> Red (high)
 */
export function getTariffColor(rate) {
  if (rate === -1) return '#1a1a2e'; // Dark purple-black for embargo
  if (rate === 0) return '#5b9bd5'; // Light blue for US
  if (rate <= 10) return '#22c55e';
  if (rate <= 15) return '#65d544';
  if (rate <= 20) return '#a3d930';
  if (rate <= 25) return '#eab308';
  if (rate <= 30) return '#f59e0b';
  if (rate <= 40) return '#f97316';
  if (rate <= 50) return '#ef4444';
  if (rate <= 100) return '#dc2626';
  return '#991b1b';
}

/**
 * Get a light-theme color for the tariff heatmap.
 */
export function getTariffColorLight(rate) {
  if (rate === -1) return '#2d1f3d'; // Dark purple for embargo
  if (rate === 0) return '#7fb8e0'; // Light blue for US
  if (rate <= 10) return '#86efac';
  if (rate <= 15) return '#a8e88c';
  if (rate <= 20) return '#d4e070';
  if (rate <= 25) return '#fde047';
  if (rate <= 30) return '#fbbf24';
  if (rate <= 40) return '#fb923c';
  if (rate <= 50) return '#f87171';
  if (rate <= 100) return '#ef4444';
  return '#dc2626';
}

export const TARIFF_LEGEND = [
  { label: 'US (Self)', color: '#5b9bd5', colorLight: '#7fb8e0' },
  { label: 'Embargo', color: '#1a1a2e', colorLight: '#2d1f3d' },
  { label: '1-10%', color: '#22c55e', colorLight: '#86efac' },
  { label: '11-20%', color: '#a3d930', colorLight: '#d4e070' },
  { label: '21-30%', color: '#f59e0b', colorLight: '#fbbf24' },
  { label: '31-50%', color: '#f97316', colorLight: '#fb923c' },
  { label: '51-100%', color: '#ef4444', colorLight: '#f87171' },
  { label: '100%+', color: '#991b1b', colorLight: '#dc2626' },
];

export default TARIFF_DATA;
