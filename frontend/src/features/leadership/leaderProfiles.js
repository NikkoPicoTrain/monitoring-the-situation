/**
 * Static leader profiles for instant badge display in CountryPanel.
 * Mirrors backend LEADER_PROFILES — ideology/style/basic data only.
 * Keyed by ISO2 code for fast lookup.
 */

const LEADER_PROFILES = {
  // North America
  US: { name: 'Donald Trump', country: 'United States', title: 'President', age: 79, inPowerSince: 2025, term: 'fixed', ideology: 'right', style: 'populist', nuclearAccess: true, keyAllies: ['IL', 'SA', 'HU'], keyRivals: ['CN', 'IR', 'RU'] },
  CA: { name: 'Mark Carney', country: 'Canada', title: 'Prime Minister', age: 60, inPowerSince: 2025, term: 'fixed', ideology: 'center-left', style: 'technocrat', nuclearAccess: false, keyAllies: ['US', 'GB', 'FR'], keyRivals: [] },
  MX: { name: 'Claudia Sheinbaum', country: 'Mexico', title: 'President', age: 63, inPowerSince: 2024, term: 'fixed', ideology: 'left', style: 'technocrat', nuclearAccess: false, keyAllies: ['BR', 'CO', 'CU'], keyRivals: [] },

  // Europe
  GB: { name: 'Keir Starmer', country: 'United Kingdom', title: 'Prime Minister', age: 63, inPowerSince: 2024, term: 'fixed', ideology: 'center-left', style: 'reformer', nuclearAccess: true, keyAllies: ['US', 'FR', 'DE'], keyRivals: [] },
  FR: { name: 'Emmanuel Macron', country: 'France', title: 'President', age: 47, inPowerSince: 2017, term: 'fixed', ideology: 'center', style: 'technocrat', nuclearAccess: true, keyAllies: ['DE', 'GB', 'US'], keyRivals: ['RU'] },
  DE: { name: 'Friedrich Merz', country: 'Germany', title: 'Chancellor', age: 69, inPowerSince: 2025, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['FR', 'US', 'PL'], keyRivals: ['RU'] },
  IT: { name: 'Giorgia Meloni', country: 'Italy', title: 'Prime Minister', age: 48, inPowerSince: 2022, term: 'fixed', ideology: 'right', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'GB', 'IL'], keyRivals: [] },
  ES: { name: 'Pedro Sanchez', country: 'Spain', title: 'Prime Minister', age: 53, inPowerSince: 2018, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['FR', 'PT', 'DE'], keyRivals: [] },
  PL: { name: 'Donald Tusk', country: 'Poland', title: 'Prime Minister', age: 68, inPowerSince: 2023, term: 'fixed', ideology: 'center', style: 'diplomat', nuclearAccess: false, keyAllies: ['DE', 'FR', 'US'], keyRivals: ['RU', 'BY'] },
  HU: { name: 'Viktor Orban', country: 'Hungary', title: 'Prime Minister', age: 62, inPowerSince: 2010, term: 'fixed', ideology: 'right', style: 'strongman', nuclearAccess: false, keyAllies: ['RS', 'TR', 'CN'], keyRivals: [] },
  BE: { name: 'Alexander De Croo', country: 'Belgium', title: 'Prime Minister', age: 49, inPowerSince: 2020, term: 'fixed', ideology: 'center', style: 'technocrat', nuclearAccess: false, keyAllies: ['NL', 'FR', 'DE'], keyRivals: [] },
  NL: { name: 'Dick Schoof', country: 'Netherlands', title: 'Prime Minister', age: 67, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['DE', 'BE', 'US'], keyRivals: [] },
  FI: { name: 'Alexander Stubb', country: 'Finland', title: 'President', age: 56, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'diplomat', nuclearAccess: false, keyAllies: ['SE', 'EE', 'US'], keyRivals: ['RU'] },
  SE: { name: 'Ulf Kristersson', country: 'Sweden', title: 'Prime Minister', age: 61, inPowerSince: 2022, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['FI', 'NO', 'DK'], keyRivals: [] },
  NO: { name: 'Jonas Gahr Store', country: 'Norway', title: 'Prime Minister', age: 65, inPowerSince: 2021, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['SE', 'DK', 'US'], keyRivals: ['RU'] },
  UA: { name: 'Volodymyr Zelensky', country: 'Ukraine', title: 'President', age: 47, inPowerSince: 2019, term: 'fixed', ideology: 'center', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'GB', 'PL'], keyRivals: ['RU'] },
  RS: { name: 'Aleksandar Vucic', country: 'Serbia', title: 'President', age: 55, inPowerSince: 2017, term: 'fixed', ideology: 'center-right', style: 'strongman', nuclearAccess: false, keyAllies: ['CN', 'RU', 'HU'], keyRivals: ['XK'] },
  MD: { name: 'Maia Sandu', country: 'Moldova', title: 'President', age: 53, inPowerSince: 2020, term: 'fixed', ideology: 'center', style: 'reformer', nuclearAccess: false, keyAllies: ['RO', 'FR', 'DE'], keyRivals: ['RU'] },

  // Russia & Central Asia
  RU: { name: 'Vladimir Putin', country: 'Russia', title: 'President', age: 72, inPowerSince: 2000, term: 'indefinite', ideology: 'right', style: 'strongman', nuclearAccess: true, keyAllies: ['CN', 'IN', 'IR'], keyRivals: ['US', 'UA', 'GB'] },
  BY: { name: 'Alexander Lukashenko', country: 'Belarus', title: 'President', age: 71, inPowerSince: 1994, term: 'indefinite', ideology: 'far-right', style: 'strongman', nuclearAccess: false, keyAllies: ['RU', 'CN'], keyRivals: ['PL', 'LT'] },
  KZ: { name: 'Kassym-Jomart Tokayev', country: 'Kazakhstan', title: 'President', age: 72, inPowerSince: 2019, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['RU', 'CN', 'TR'], keyRivals: [] },
  UZ: { name: 'Shavkat Mirziyoyev', country: 'Uzbekistan', title: 'President', age: 67, inPowerSince: 2016, term: 'constitutional-limit', ideology: 'center', style: 'reformer', nuclearAccess: false, keyAllies: ['KZ', 'TR', 'RU'], keyRivals: [] },

  // East Asia
  CN: { name: 'Xi Jinping', country: 'China', title: 'President', age: 72, inPowerSince: 2013, term: 'indefinite', ideology: 'far-left', style: 'strongman', nuclearAccess: true, keyAllies: ['RU', 'PK', 'KH'], keyRivals: ['US', 'TW', 'JP'] },
  JP: { name: 'Shigeru Ishiba', country: 'Japan', title: 'Prime Minister', age: 68, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'diplomat', nuclearAccess: false, keyAllies: ['US', 'AU', 'IN'], keyRivals: ['CN', 'KP'] },
  KR: { name: 'Lee Jae-myung', country: 'South Korea', title: 'President', age: 61, inPowerSince: 2025, term: 'fixed', ideology: 'center-left', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'JP', 'AU'], keyRivals: ['KP'] },
  KP: { name: 'Kim Jong Un', country: 'North Korea', title: 'Supreme Leader', age: 41, inPowerSince: 2011, term: 'indefinite', ideology: 'far-left', style: 'strongman', nuclearAccess: true, keyAllies: ['CN', 'RU'], keyRivals: ['US', 'KR', 'JP'] },
  TW: { name: 'Lai Ching-te', country: 'Taiwan', title: 'President', age: 65, inPowerSince: 2024, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['US', 'JP'], keyRivals: ['CN'] },
  VN: { name: 'Pham Minh Chinh', country: 'Vietnam', title: 'Prime Minister', age: 67, inPowerSince: 2021, term: 'fixed', ideology: 'far-left', style: 'technocrat', nuclearAccess: false, keyAllies: ['CN', 'RU', 'JP'], keyRivals: [] },

  // South & Southeast Asia
  IN: { name: 'Narendra Modi', country: 'India', title: 'Prime Minister', age: 75, inPowerSince: 2014, term: 'fixed', ideology: 'right', style: 'strongman', nuclearAccess: true, keyAllies: ['US', 'JP', 'AU'], keyRivals: ['CN', 'PK'] },
  PK: { name: 'Anwarul Haq Kamal', country: 'Pakistan', title: 'Prime Minister', age: 62, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'caretaker', nuclearAccess: true, keyAllies: ['CN', 'SA', 'TR'], keyRivals: ['IN'] },
  TH: { name: 'Paetongtarn Shinawatra', country: 'Thailand', title: 'Prime Minister', age: 39, inPowerSince: 2024, term: 'fixed', ideology: 'center', style: 'populist', nuclearAccess: false, keyAllies: ['CN', 'JP'], keyRivals: [] },
  ID: { name: 'Prabowo Subianto', country: 'Indonesia', title: 'President', age: 73, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'strongman', nuclearAccess: false, keyAllies: ['CN', 'US', 'AU'], keyRivals: [] },
  PH: { name: 'Ferdinand Marcos Jr', country: 'Philippines', title: 'President', age: 67, inPowerSince: 2022, term: 'fixed', ideology: 'center-right', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'JP', 'AU'], keyRivals: ['CN'] },
  SG: { name: 'Lawrence Wong', country: 'Singapore', title: 'Prime Minister', age: 52, inPowerSince: 2024, term: 'fixed', ideology: 'center', style: 'technocrat', nuclearAccess: false, keyAllies: ['US', 'AU', 'IN'], keyRivals: [] },
  MY: { name: 'Anwar Ibrahim', country: 'Malaysia', title: 'Prime Minister', age: 77, inPowerSince: 2022, term: 'fixed', ideology: 'center', style: 'reformer', nuclearAccess: false, keyAllies: ['ID', 'SG', 'TR'], keyRivals: [] },

  // Middle East
  IL: { name: 'Benjamin Netanyahu', country: 'Israel', title: 'Prime Minister', age: 76, inPowerSince: 2022, term: 'fixed', ideology: 'right', style: 'strongman', nuclearAccess: true, keyAllies: ['US'], keyRivals: ['IR', 'PS', 'LB'] },
  SA: { name: 'Mohammed bin Salman', country: 'Saudi Arabia', title: 'Crown Prince', age: 39, inPowerSince: 2017, term: 'indefinite', ideology: 'right', style: 'reformer', nuclearAccess: false, keyAllies: ['US', 'AE', 'EG'], keyRivals: ['IR', 'QA'] },
  IR: { name: 'Masoud Pezeshkian', country: 'Iran', title: 'President', age: 70, inPowerSince: 2024, term: 'fixed', ideology: 'center-left', style: 'reformer', nuclearAccess: false, keyAllies: ['RU', 'CN', 'SY'], keyRivals: ['US', 'IL', 'SA'] },
  TR: { name: 'Recep Tayyip Erdogan', country: 'Turkey', title: 'President', age: 71, inPowerSince: 2014, term: 'constitutional-limit', ideology: 'right', style: 'strongman', nuclearAccess: false, keyAllies: ['AZ', 'QA', 'PK'], keyRivals: ['GR', 'AM'] },
  EG: { name: 'Abdel Fattah el-Sisi', country: 'Egypt', title: 'President', age: 70, inPowerSince: 2014, term: 'constitutional-limit', ideology: 'center-right', style: 'strongman', nuclearAccess: false, keyAllies: ['SA', 'AE', 'US'], keyRivals: ['ET', 'TR'] },
  AE: { name: 'Mohammed bin Rashid Al Maktoum', country: 'United Arab Emirates', title: 'Prime Minister', age: 76, inPowerSince: 2006, term: 'indefinite', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['SA', 'US', 'IN'], keyRivals: ['IR'] },
  QA: { name: 'Tamim bin Hamad Al Thani', country: 'Qatar', title: 'Emir', age: 45, inPowerSince: 2013, term: 'indefinite', ideology: 'center', style: 'diplomat', nuclearAccess: false, keyAllies: ['TR', 'US'], keyRivals: ['SA', 'AE'] },

  // Africa
  ZA: { name: 'Cyril Ramaphosa', country: 'South Africa', title: 'President', age: 72, inPowerSince: 2018, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['CN', 'IN', 'BR'], keyRivals: [] },
  NG: { name: 'Bola Tinubu', country: 'Nigeria', title: 'President', age: 72, inPowerSince: 2023, term: 'fixed', ideology: 'center', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'GB', 'FR'], keyRivals: [] },
  KE: { name: 'William Ruto', country: 'Kenya', title: 'President', age: 58, inPowerSince: 2022, term: 'fixed', ideology: 'center-right', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'GB', 'AE'], keyRivals: [] },
  ET: { name: 'Abiy Ahmed', country: 'Ethiopia', title: 'Prime Minister', age: 49, inPowerSince: 2018, term: 'fixed', ideology: 'center', style: 'reformer', nuclearAccess: false, keyAllies: ['AE', 'CN', 'TR'], keyRivals: ['EG', 'ER'] },
  RW: { name: 'Paul Kagame', country: 'Rwanda', title: 'President', age: 67, inPowerSince: 2000, term: 'indefinite', ideology: 'center', style: 'strongman', nuclearAccess: false, keyAllies: ['GB', 'US'], keyRivals: ['CD'] },
  SD: { name: 'Abdel Fattah al-Burhan', country: 'Sudan', title: 'Chairman', age: 64, inPowerSince: 2019, term: 'indefinite', ideology: 'right', style: 'strongman', nuclearAccess: false, keyAllies: ['EG', 'SA'], keyRivals: [] },
  CI: { name: 'Alassane Ouattara', country: 'Ivory Coast', title: 'President', age: 83, inPowerSince: 2010, term: 'constitutional-limit', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['FR', 'US'], keyRivals: [] },
  GH: { name: 'Nana Akufo-Addo', country: 'Ghana', title: 'President', age: 81, inPowerSince: 2017, term: 'constitutional-limit', ideology: 'center-right', style: 'diplomat', nuclearAccess: false, keyAllies: ['US', 'GB'], keyRivals: [] },

  // South America
  BR: { name: 'Lula da Silva', country: 'Brazil', title: 'President', age: 79, inPowerSince: 2023, term: 'fixed', ideology: 'left', style: 'populist', nuclearAccess: false, keyAllies: ['CN', 'IN', 'ZA'], keyRivals: [] },
  AR: { name: 'Javier Milei', country: 'Argentina', title: 'President', age: 55, inPowerSince: 2023, term: 'fixed', ideology: 'far-right', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'IL'], keyRivals: ['BR'] },
  CO: { name: 'Gustavo Petro', country: 'Colombia', title: 'President', age: 65, inPowerSince: 2022, term: 'fixed', ideology: 'left', style: 'reformer', nuclearAccess: false, keyAllies: ['MX', 'BR'], keyRivals: [] },
  CL: { name: 'Gabriel Boric', country: 'Chile', title: 'President', age: 39, inPowerSince: 2022, term: 'fixed', ideology: 'left', style: 'reformer', nuclearAccess: false, keyAllies: ['CO', 'BR'], keyRivals: [] },
  EC: { name: 'Daniel Noboa', country: 'Ecuador', title: 'President', age: 37, inPowerSince: 2023, term: 'fixed', ideology: 'center-right', style: 'reformer', nuclearAccess: false, keyAllies: ['US', 'CO'], keyRivals: [] },
  VE: { name: 'Nicolas Maduro', country: 'Venezuela', title: 'President', age: 62, inPowerSince: 2013, term: 'indefinite', ideology: 'far-left', style: 'strongman', nuclearAccess: false, keyAllies: ['CU', 'RU', 'CN'], keyRivals: ['US', 'CO'] },

  // Oceania
  AU: { name: 'Anthony Albanese', country: 'Australia', title: 'Prime Minister', age: 62, inPowerSince: 2022, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['US', 'JP', 'GB'], keyRivals: ['CN'] },
  NZ: { name: 'Christopher Luxon', country: 'New Zealand', title: 'Prime Minister', age: 54, inPowerSince: 2023, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['AU', 'US', 'GB'], keyRivals: [] },
};

/**
 * Look up a leader profile by ISO2 code or country name.
 */
export function getLeaderProfile(iso2, countryName) {
  if (iso2 && LEADER_PROFILES[iso2]) return LEADER_PROFILES[iso2];
  if (countryName) {
    return Object.values(LEADER_PROFILES).find(l => l.country === countryName) || null;
  }
  return null;
}

export default LEADER_PROFILES;
