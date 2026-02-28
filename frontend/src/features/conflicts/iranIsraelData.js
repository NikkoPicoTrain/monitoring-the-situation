/**
 * Iran Conflict Data — Operation Iron Resolve (US-Israel Air Campaign)
 * Full-scale US and Israeli military intervention in Iran.
 * Hostilities began 28 February 2026 at 18:53 UTC (1:53 PM EST).
 *
 * NOTE: Scenario data — positions, assets, and figures are modeled on
 * publicly known military capabilities, base locations, and geography.
 * Fog of war is high; figures are approximate.
 */

// ─── Colors ───
export const US_BLUE = '#002868';
export const IL_BLUE = '#0038b8';
export const COALITION_BLUE = '#1a5276';
export const IR_GREEN = '#239f40';
export const IR_RED = '#da0000';

// ─── Conflict summary ───
export const CONFLICT_SUMMARY = {
  id: 'iran-israel',
  name: 'Operation Iron Resolve',
  started: '28 February 2026',
  startDate: new Date(2026, 1, 28, 18, 53, 0), // 18:53 UTC = 1:53 PM EST
  daysSince: () => {
    const start = new Date(2026, 1, 28, 18, 53, 0);
    const now = new Date();
    return Math.max(0, Math.floor((now - start) / (1000 * 60 * 60 * 24)));
  },
  hoursSince: () => {
    const start = new Date(2026, 1, 28, 18, 53, 0);
    const now = new Date();
    return Math.max(0, Math.floor((now - start) / (1000 * 60 * 60)));
  },
  phase: 'Active combat — air/missile campaign',
  sideA: {
    name: 'United States / Israel', shortName: 'US/IL', color: COALITION_BLUE, flag: '\u{1F1FA}\u{1F1F8}',
    leader: 'Pres. Donald Trump / PM Benjamin Netanyahu',
    description:
      'Coalition air forces executing Operation Iron Resolve — a combined US-Israeli air and cruise-missile campaign targeting Iran\'s nuclear infrastructure, IRGC military assets, integrated air defense network (IADS), and command-and-control nodes. The operation leverages stealth aircraft (B-2, F-35), stand-off cruise missiles (JASSM-ER, Tomahawk), and carrier-based aviation from multiple carrier strike groups in the Arabian Sea and Persian Gulf.',
    goals: 'Destroy Iranian nuclear breakout capability, degrade IRGC offensive capacity, neutralize IADS, establish regional air supremacy',
  },
  sideB: {
    name: 'Iran / IRGC', shortName: 'Iran', color: IR_GREEN, flag: '\u{1F1EE}\u{1F1F7}',
    leader: 'Supreme Leader Ali Khamenei / Pres. Masoud Pezeshkian',
    description:
      'Islamic Republic of Iran and Islamic Revolutionary Guard Corps (IRGC). Defending with layered air defense (S-300PMU2, Bavar-373, Khordad-15, Sayyad), ballistic and cruise missile arsenal (Emad, Kheibar Shekan, Fattah-2, Paveh), Shahed-series one-way attack drones, and IRGC Navy asymmetric forces in the Strait of Hormuz. Proxy Axis of Resistance networks activated across region.',
    goals: 'Regime survival, strategic deterrent preservation, inflict costs on coalition, threaten Strait of Hormuz, activate regional proxies',
  },
  background:
    'Following months of escalating tensions over Iran\'s nuclear enrichment program exceeding 60% purity, failed JCPOA negotiations, and IAEA non-compliance declarations, the United States and Israel launched a coordinated air campaign on February 28, 2026 at 1:53 PM EST. The operation began with a massive volley of cruise missiles and stealth aircraft strikes targeting Iran\'s nuclear facilities, air defense network, and IRGC command infrastructure. Iran has responded with ballistic missile salvos toward coalition bases in the Gulf and Israel, and threatened to close the Strait of Hormuz.',
  internationalSupport: {
    sideA: 'United States (primary), Israel (co-lead), UK (intelligence/logistics), Saudi Arabia & UAE (basing/overflight), Bahrain (US 5th Fleet HQ)',
    sideB: 'Russia (diplomatic, S-300 systems), China (diplomatic/economic), Hezbollah (standby), Houthis (Red Sea threat), Iraqi Shia militias (activated)',
  },
};

// ─── Capitals ───
export const CAPITALS = [
  { id: 'tehran', name: 'Tehran', lat: 35.69, lon: 51.39, country: 'sideB', note: 'Capital of Iran — Supreme Leader HQ, IRGC command, Bavar-373 strategic defense' },
  { id: 'tel-aviv', name: 'Tel Aviv', lat: 32.08, lon: 34.78, country: 'sideA', note: 'Israel defense HQ — Arrow-3 / David\'s Sling BMD coverage zone' },
  { id: 'washington', name: 'Washington DC', lat: 38.90, lon: -77.04, country: 'sideA', note: 'US national command authority — White House, Pentagon' },
];

// ─── Major cities ───
export const MAJOR_CITIES = [
  // Iranian cities
  { id: 'isfahan-city', name: 'Isfahan', lat: 32.65, lon: 51.68, country: 'sideB', note: 'Nuclear technology center — UCF plant struck' },
  { id: 'qom', name: 'Qom', lat: 34.64, lon: 50.88, country: 'sideB', note: 'Holy city near Fordow facility' },
  { id: 'tabriz', name: 'Tabriz', lat: 38.08, lon: 46.29, country: 'sideB', note: 'NW Iran — S-300 air defense node, IRIAF base' },
  { id: 'shiraz', name: 'Shiraz', lat: 29.59, lon: 52.58, country: 'sideB', note: 'Southern Iran — IRIAF tactical base' },
  { id: 'mashhad', name: 'Mashhad', lat: 36.30, lon: 59.60, country: 'sideB', note: 'NE Iran — rear-area logistics, far from strikes' },
  { id: 'kerman', name: 'Kerman', lat: 30.28, lon: 57.08, country: 'sideB', note: 'SE Iran — IRGC Quds Force regional HQ' },
  { id: 'bandar-city', name: 'Bandar Abbas', lat: 27.19, lon: 56.28, country: 'sideB', note: 'IRGC Navy HQ — Strait of Hormuz, under coalition strikes' },
  { id: 'bushehr-city', name: 'Bushehr', lat: 28.92, lon: 50.84, country: 'sideB', note: 'Nuclear power plant (civilian, not targeted)' },
  { id: 'ahvaz', name: 'Ahvaz', lat: 31.32, lon: 48.69, country: 'sideB', note: 'Khuzestan province — oil infrastructure hub' },
  { id: 'kermanshah', name: 'Kermanshah', lat: 34.31, lon: 47.07, country: 'sideB', note: 'Western Iran — IRGC missile launch corridor' },
  { id: 'yazd', name: 'Yazd', lat: 31.90, lon: 54.37, country: 'sideB', note: 'Central Iran — deep interior' },
  { id: 'rasht', name: 'Rasht', lat: 37.28, lon: 49.58, country: 'sideB', note: 'Caspian coast — rear area' },
  { id: 'chabahar', name: 'Chabahar', lat: 25.29, lon: 60.64, country: 'sideB', note: 'Indian Ocean port — strategic logistics' },
  { id: 'arak-city', name: 'Arak', lat: 34.09, lon: 49.69, country: 'sideB', note: 'Heavy water reactor complex — struck' },
  // Coalition staging cities
  { id: 'doha', name: 'Doha', lat: 25.29, lon: 51.53, country: 'sideA', note: 'Qatar — Al Udeid AB / CAOC HQ' },
  { id: 'abu-dhabi', name: 'Abu Dhabi', lat: 24.45, lon: 54.65, country: 'sideA', note: 'UAE — Al Dhafra AB (F-35A, RQ-4)' },
  { id: 'manama', name: 'Manama', lat: 26.23, lon: 50.59, country: 'sideA', note: 'Bahrain — US 5th Fleet / NAVCENT HQ' },
  { id: 'jerusalem', name: 'Jerusalem', lat: 31.77, lon: 35.23, country: 'sideA', note: 'Israel — political capital' },
  { id: 'amman', name: 'Amman', lat: 31.95, lon: 35.93, country: 'sideA', note: 'Jordan — Muwaffaq al-Salti AB (100 km NE), coalition staging' },
  { id: 'kuwait-city', name: 'Kuwait City', lat: 29.38, lon: 47.99, country: 'sideA', note: 'Kuwait — Ali Al Salem AB, Camp Arifjan, Camp Buehring' },
  { id: 'riyadh', name: 'Riyadh', lat: 24.71, lon: 46.68, country: 'sideA', note: 'Saudi Arabia — PSAB (60 km S). Saudi MOD, coalition coordination' },
  { id: 'beer-sheva', name: 'Beer Sheva', lat: 31.25, lon: 34.79, country: 'sideA', note: 'Israel — IDF Southern Command. Nevatim AB (15 km E), Hatzerim AB (6 km W)' },
  { id: 'erbil-city', name: 'Erbil', lat: 36.19, lon: 44.01, country: 'sideA', note: 'Iraqi Kurdistan — US Erbil AB, SOF staging, ISR' },
  { id: 'dubai', name: 'Dubai', lat: 25.20, lon: 55.27, country: 'sideA', note: 'UAE — Jebel Ali Port (largest USN port of call in ME), Al Minhad AB' },
];

// ─── Military infrastructure ───
// Sources: DOD base structure reports, ICAO/IATA airport data, Wikipedia,
// IAEA site declarations, NTI, CSIS satellite imagery analysis, FDD,
// Al Jazeera base mapping, CFR force tracker, USNI Fleet Tracker,
// Israel Hayom satellite analysis (Feb 27 2026), Arms Control Wonk
export const MILITARY_INFRASTRUCTURE = [
  // ══════════════════════════════════════════════════════════════════
  // COALITION AIRBASES
  // ══════════════════════════════════════════════════════════════════
  { id: 'udeid-ab', type: 'airbase', side: 'sideA', name: 'Al Udeid AB', lat: 25.117, lon: 51.315, note: 'Qatar — USAFCENT HQ / CAOC. ~10,000 personnel. KC-135 tankers evacuated pre-strike; B-1B, B-52H, F-15E remain' },
  { id: 'dhafra-ab', type: 'airbase', side: 'sideA', name: 'Al Dhafra AB', lat: 24.248, lon: 54.548, note: 'UAE — 380th AEW. F-35A, F-15E Strike Eagle, RQ-4 Global Hawk, RQ-170 Sentinel, KC-10 tankers' },
  { id: 'ali-al-salem-ab', type: 'airbase', side: 'sideA', name: 'Ali Al Salem AB', lat: 29.347, lon: 47.521, note: 'Kuwait — 386th AEW "The Rock". Primary airlift hub for combat power delivery. ~40 km from Iraq border' },
  { id: 'psab-ab', type: 'airbase', side: 'sideA', name: 'Prince Sultan AB', lat: 24.063, lon: 47.580, note: 'Saudi Arabia — OEPS. Sat imagery (20 Jun 2025): 53 F-16, 22 KC-135, E-3 AWACS. Patriot + THAAD batteries' },
  { id: 'muwaffaq-ab', type: 'airbase', side: 'sideA', name: 'Muwaffaq al-Salti AB', lat: 31.826, lon: 36.782, note: 'Jordan — 332nd AEW. 60+ strike aircraft confirmed via satellite. $143M in US upgrades since 2018' },
  { id: 'nevatim-ab', type: 'airbase', side: 'sideA', name: 'Nevatim AB', lat: 31.208, lon: 34.862, note: 'Israel — IAF F-35I Adir home (48 jets, 3 sqns: 140th Golden Eagle, 116th Lions of South, 117th First Jet)' },
  { id: 'ramon-ab', type: 'airbase', side: 'sideA', name: 'Ramon AB', lat: 30.776, lon: 34.667, note: 'Israel — IAF Wing 25. F-16I Sufa (113th, 119th, 253rd Sqns). 50 km S of Beersheba' },
  { id: 'hatzerim-ab', type: 'airbase', side: 'sideA', name: 'Hatzerim AB', lat: 31.235, lon: 34.662, note: 'Israel — IAF. 69th "Hammers" Sqn F-15I Ra\'am (long-range strike), 107th Sqn F-16I Sufa' },
  { id: 'ovda-ab', type: 'airbase', side: 'sideA', name: 'Ovda AB', lat: 29.940, lon: 34.936, note: 'Israel — USAF F-22A Raptor det. (11 confirmed via sat imagery, Israel Hayom Feb 27). Air superiority' },
  { id: 'tel-nof-ab', type: 'airbase', side: 'sideA', name: 'Tel Nof AB', lat: 31.839, lon: 34.822, note: 'Israel — IAF F-15 Baz, Flight Test Center with F-35I test platform. Future F-15IA Eagle II base (2031)' },
  { id: 'ain-al-asad-ab', type: 'airbase', side: 'sideA', name: 'Ain Al Asad AB', lat: 33.800, lon: 42.459, note: 'Iraq — US forces in Anbar province. ~2,500 US troops split with Erbil' },
  { id: 'erbil-ab', type: 'airbase', side: 'sideA', name: 'Erbil AB', lat: 36.237, lon: 43.963, note: 'Iraqi Kurdistan — US forces, ISR operations, SOF staging' },
  { id: 'incirlik-ab', type: 'airbase', side: 'sideA', name: 'Incirlik AB', lat: 37.002, lon: 35.426, note: 'Turkey — jointly operated US/Turkish. ~1,465 US personnel. Nuclear weapons storage. Coalition missions' },
  { id: 'lemonnier-ab', type: 'airbase', side: 'sideA', name: 'Camp Lemonnier', lat: 11.547, lon: 43.153, note: 'Djibouti — AFRICOM/CENTCOM forward. MQ-9 Reaper, P-8A Poseidon, SOF staging' },
  { id: 'diego-garcia-ab', type: 'airbase', side: 'sideA', name: 'Diego Garcia', lat: -7.316, lon: 72.411, note: 'BIOT — B-2A Spirit stealth bombers (GBU-57 MOP delivery), B-52H Stratofortress. Strategic bomber base' },
  { id: 'al-minhad-ab', type: 'airbase', side: 'sideA', name: 'Al Minhad AB', lat: 25.027, lon: 55.366, note: 'UAE — coalition logistics, Australian/Canadian forces. Support operations hub' },
  { id: 'thumrait-ab', type: 'airbase', side: 'sideA', name: 'Thumrait AB', lat: 17.666, lon: 54.025, note: 'Oman — RSAF base with US access. Strategic depth for tanker orbits and ISR' },
  { id: 'souda-bay-ab', type: 'airbase', side: 'sideA', name: 'Souda Bay NAS', lat: 35.487, lon: 24.119, note: 'Crete — NATO base. Ford CSG resupply. F-35 operations observed. Logistics staging' },

  // ══════════════════════════════════════════════════════════════════
  // COALITION PORTS / NAVAL BASES
  // ══════════════════════════════════════════════════════════════════
  { id: 'bahrain-port', type: 'port', side: 'sideA', name: 'NSA Bahrain', lat: 26.232, lon: 50.598, note: '5th Fleet / NAVCENT HQ. ~9,000 DOD personnel. LCS mine countermeasures division' },
  { id: 'jebel-ali-port', type: 'port', side: 'sideA', name: 'Jebel Ali Port', lat: 25.015, lon: 55.062, note: 'UAE — largest USN port of call in Middle East. Regular DDG/CG visits' },
  { id: 'duqm-port', type: 'port', side: 'sideA', name: 'Duqm Port', lat: 19.668, lon: 57.704, note: 'Oman — deep-water logistics hub. Carrier maintenance, ammunition replenishment' },
  { id: 'masirah-port', type: 'port', side: 'sideA', name: 'Masirah Island', lat: 20.676, lon: 58.891, note: 'Oman — maritime patrol, P-8A Poseidon ASW operations. Indian Ocean surveillance' },
  { id: 'haifa-port', type: 'port', side: 'sideA', name: 'Haifa Naval Base', lat: 32.820, lon: 34.980, note: 'Israel — INS main base. USN port visits, Aegis BMD cooperation' },
  { id: 'arifjan-depot', type: 'depot', side: 'sideA', name: 'Camp Arifjan', lat: 29.155, lon: 48.098, note: 'Kuwait — USARCENT forward HQ. THAAD + Patriot PAC-3 batteries. Army prepositioned stocks' },

  // ══════════════════════════════════════════════════════════════════
  // COALITION AIR DEFENSE
  // ══════════════════════════════════════════════════════════════════
  { id: 'psab-thaad', type: 'airdefense', side: 'sideA', name: 'PSAB THAAD', lat: 24.070, lon: 47.585, note: 'Saudi Arabia — THAAD battery + Patriot PAC-3. Ballistic missile defense of PSAB and Riyadh corridor' },
  { id: 'muwaffaq-patriot', type: 'airdefense', side: 'sideA', name: 'Azraq Patriot', lat: 31.830, lon: 36.790, note: 'Jordan — Patriot PAC-3 battery protecting Muwaffaq al-Salti AB and Amman' },
  { id: 'negev-arrow', type: 'airdefense', side: 'sideA', name: 'Negev Arrow-3', lat: 30.950, lon: 34.750, note: 'Israel — Arrow-3 exo-atmospheric BMD. David\'s Sling mid-tier. Multi-layer defense against Iranian BMs' },

  // ══════════════════════════════════════════════════════════════════
  // IRANIAN AIRBASES (IRIAF / IRGC)
  // ══════════════════════════════════════════════════════════════════
  { id: 'mehrabad-ab', type: 'airbase', side: 'sideB', name: 'Mehrabad AFB', lat: 35.689, lon: 51.314, note: 'Tehran — IRIAF F-14AM Tomcat interceptors. Capital air defense' },
  { id: 'isfahan-ab', type: 'airbase', side: 'sideB', name: 'Isfahan 8th TAB', lat: 32.751, lon: 51.862, note: 'IRIAF — F-14, Su-24 Fencer. 8th Tactical Air Base. Defending nuclear corridor' },
  { id: 'tabriz-ab', type: 'airbase', side: 'sideB', name: 'Tabriz AFB', lat: 38.134, lon: 46.240, note: 'IRIAF NW sector — MiG-29, Su-35SE (if delivered). Near Turkish/Azerbaijani border' },
  { id: 'shiraz-ab', type: 'airbase', side: 'sideB', name: 'Shiraz AFB', lat: 29.540, lon: 52.590, note: 'IRIAF — southern tactical fighter base' },
  { id: 'bushehr-ab', type: 'airbase', side: 'sideB', name: 'Bushehr AB', lat: 28.948, lon: 50.835, note: 'Coastal air defense, maritime patrol' },
  { id: 'bandar-ab', type: 'airbase', side: 'sideB', name: 'Bandar Abbas AB', lat: 27.218, lon: 56.168, note: 'IRIAF/IRGC — Strait of Hormuz air cover' },
  { id: 'dezful-ab', type: 'airbase', side: 'sideB', name: 'Dezful AB', lat: 32.434, lon: 48.398, note: 'IRIAF — western Iran fighter base near Iraqi border' },
  { id: 'nojeh-ab', type: 'airbase', side: 'sideB', name: 'Nojeh AB (Hamadan)', lat: 34.946, lon: 48.652, note: 'IRIAF — Su-24 Fencer strike aircraft. Previously hosted Russian Tu-22M3 (2016)' },
  { id: 'omidiyeh-ab', type: 'airbase', side: 'sideB', name: 'Omidiyeh AB', lat: 30.835, lon: 49.536, note: 'IRIAF — Khuzestan sector, close to Iraqi border' },
  { id: 'chahbahar-ab', type: 'airbase', side: 'sideB', name: 'Chahbahar AB', lat: 25.443, lon: 60.382, note: 'IRIAF — Indian Ocean sector, far from main strike corridor' },

  // ══════════════════════════════════════════════════════════════════
  // IRANIAN PORTS / NAVAL BASES (IRGC NAVY + IRIN)
  // ══════════════════════════════════════════════════════════════════
  { id: 'bandar-port', type: 'port', side: 'sideB', name: 'Bandar Abbas Naval', lat: 27.183, lon: 56.268, note: 'IRGC Navy HQ — fast-attack craft pens, AShM batteries, submarine pens. Primary Hormuz defense' },
  { id: 'jask-port', type: 'port', side: 'sideB', name: 'Jask Naval Base', lat: 25.654, lon: 57.770, note: 'IRGC Navy forward operating base — Strait of Hormuz eastern approach' },
  { id: 'chabahar-port', type: 'port', side: 'sideB', name: 'Chabahar Port', lat: 25.296, lon: 60.643, note: 'Indian Ocean strategic port — IRIN (regular navy) facility' },
  { id: 'qeshm-port', type: 'port', side: 'sideB', name: 'Qeshm Island Base', lat: 26.754, lon: 55.902, note: 'IRGC Navy — fast-attack craft garrison. Dominates eastern Strait of Hormuz' },
  { id: 'abu-musa-port', type: 'port', side: 'sideB', name: 'Abu Musa Island', lat: 25.876, lon: 55.033, note: 'IRGC Navy — disputed island garrison. AShM batteries, fast-attack craft, mines' },
  { id: 'larak-port', type: 'port', side: 'sideB', name: 'Larak Island Base', lat: 26.858, lon: 56.348, note: 'IRGC Navy — Hormuz island chain. Mine warfare, fast-attack craft staging' },
  { id: 'greater-tunb', type: 'port', side: 'sideB', name: 'Greater Tunb', lat: 26.267, lon: 55.282, note: 'IRGC — disputed island garrison in central Persian Gulf. Surveillance, AShM' },
  { id: 'sirri-island', type: 'port', side: 'sideB', name: 'Sirri Island', lat: 25.910, lon: 54.540, note: 'IRGC Navy — western Gulf outpost. Oil platform defense, surveillance' },
  { id: 'bushehr-port', type: 'port', side: 'sideB', name: 'Bushehr Naval', lat: 28.920, lon: 50.820, note: 'IRIN — regular navy facility. Corvettes, patrol boats' },

  // ══════════════════════════════════════════════════════════════════
  // IRANIAN AIR DEFENSE (S-300, Bavar-373, Khordad, Sayyad)
  // ══════════════════════════════════════════════════════════════════
  { id: 'natanz-ad', type: 'airdefense', side: 'sideB', name: 'Natanz S-300', lat: 33.720, lon: 51.730, note: 'S-300PMU2 — protecting enrichment facility. FLAP LID radar struck by Israel (2024). Status: degraded' },
  { id: 'isfahan-ad', type: 'airdefense', side: 'sideB', name: 'Isfahan 8th Shekari', lat: 32.700, lon: 51.650, note: 'S-300PMU2 + Bavar-373 collocated (per satellite imagery). Defending nuclear corridor. Radar damage 2024' },
  { id: 'tehran-bavar', type: 'airdefense', side: 'sideB', name: 'Tehran Bavar-373', lat: 35.750, lon: 51.450, note: 'Bavar-373 (indigenous S-300 equivalent) — Sayyad-4 missile, Meraj-4 AESA radar. Capital defense' },
  { id: 'tehran-khordad', type: 'airdefense', side: 'sideB', name: 'Tehran Khordad-15', lat: 35.650, lon: 51.250, note: 'Khordad-15 — Sayyad-3 interceptor, 120 km range. Previously shot down US RQ-4 (2019)' },
  { id: 'tabriz-ad', type: 'airdefense', side: 'sideB', name: 'Tabriz S-300', lat: 38.060, lon: 46.300, note: 'S-300PMU2 NW sector — covering Tabriz, Azerbaijani border. SEAD priority target' },
  { id: 'bushehr-ad', type: 'airdefense', side: 'sideB', name: 'Bushehr Khordad', lat: 28.900, lon: 50.880, note: 'Khordad-15 — protecting Bushehr nuclear power plant (civilian)' },
  { id: 'fordow-ad', type: 'airdefense', side: 'sideB', name: 'Fordow Defense', lat: 34.880, lon: 51.590, note: 'S-300 battery deployed 2016 per IRGC. Protecting mountain enrichment facility 80m underground' },
  { id: 'shiraz-ad', type: 'airdefense', side: 'sideB', name: 'Shiraz Mersad', lat: 29.560, lon: 52.620, note: 'Mersad system (MIM-23 Hawk derivative) — Shalamcheh/Sayyad-2 missiles. Medium-range point defense' },

  // ══════════════════════════════════════════════════════════════════
  // IRANIAN NUCLEAR / MISSILE DEPOTS
  // ══════════════════════════════════════════════════════════════════
  { id: 'natanz-nuke', type: 'depot', side: 'sideB', name: 'Natanz FEP', lat: 33.725, lon: 51.735, note: 'Underground centrifuge halls — 60% HEU production. Primary nuclear target. Struck by GBU-57 MOP' },
  { id: 'fordow-nuke', type: 'depot', side: 'sideB', name: 'Fordow FEP', lat: 34.882, lon: 51.585, note: 'Mountain facility near Qom — 83.7% enriched uranium detected (2023). 80m deep. Struck by B-2/MOP' },
  { id: 'isfahan-ucf', type: 'depot', side: 'sideB', name: 'Isfahan UCF', lat: 32.680, lon: 51.660, note: 'Uranium Conversion Facility — UF6 production, zirconium plant. Stores higher-enriched uranium stocks' },
  { id: 'arak-reactor', type: 'depot', side: 'sideB', name: 'Arak Heavy Water', lat: 34.380, lon: 49.240, note: 'IR-40 heavy water reactor — plutonium production pathway. Struck' },
  { id: 'parchin-depot', type: 'depot', side: 'sideB', name: 'Parchin Complex', lat: 35.490, lon: 51.780, note: 'Weapons research & testing. Taleghan-2 (nuclear weapons research) destroyed by IDF Oct 2024. Struck again' },
  { id: 'ivanaki-depot', type: 'depot', side: 'sideB', name: 'Ivanaki "Rainbow"', lat: 35.300, lon: 52.300, note: 'SPND covert site — 1,000 hectares, SE of Tehran. Tritium/nuclear weapons R&D. IRGC air defense ring' },
  { id: 'imam-ali-depot', type: 'depot', side: 'sideB', name: 'Imam Ali Base', lat: 34.500, lon: 45.500, note: 'IRGC ballistic missile storage — underground tunnels, western Iran near Iraqi border' },
  { id: 'shahrud-depot', type: 'depot', side: 'sideB', name: 'Shahrud Missile Test', lat: 36.420, lon: 55.040, note: 'IRGC Aerospace Force — ballistic missile test range and development center' },
  { id: 'semnan-depot', type: 'depot', side: 'sideB', name: 'Semnan Space Launch', lat: 35.230, lon: 53.920, note: 'Space launch center / ICBM development pathway. Safir/Simorgh SLV tests' },
  { id: 'saghand-mine', type: 'depot', side: 'sideB', name: 'Saghand Uranium Mine', lat: 32.313, lon: 55.530, note: 'First operational uranium ore mine (since 2005). Feedstock for enrichment program' },
];

// ─── Occupied territory ───
// Air war — no ground occupation. Null removes the ugly green polygon wash.
export const OCCUPIED_TERRITORY = null;

// ─── Contested zones (only real geographic chokepoints — not air corridors) ───
export const FRONTLINE_SEGMENTS = [
  {
    id: 'strait-of-hormuz',
    label: 'Strait of Hormuz',
    asOf: '2026-02-28',
    status: 'active',
    points: [
      [56.08, 26.08], [56.25, 26.22], [56.42, 26.38], [56.55, 26.55],
      [56.60, 26.70], [56.52, 26.85], [56.40, 26.95],
    ],
  },
  {
    id: 'iran-iraq-loc',
    label: 'Air Engagement LOC',
    asOf: '2026-02-28',
    status: 'contested',
    points: [
      [45.50, 30.00], [45.70, 31.00], [45.90, 32.00], [46.10, 33.00],
      [46.30, 34.00], [46.50, 35.00], [46.70, 36.00],
    ],
  },
];

// ─── Troop positions (NATO symbol overlay) ───
// Sources: USNI Fleet Tracker (Feb 23, 2026), Gulf News (13 DDGs, 600+ TLAM),
// Israel Hayom satellite analysis (Feb 27, 2026)
export const TROOP_POSITIONS = [
  // ═══ COALITION NAVAL — Real ship names from USNI Fleet Tracker Feb 23, 2026 ═══
  // CVN-72 Abraham Lincoln CSG — Arabian Sea
  { id: 'cvn72-lincoln', side: 'sideA', unitType: 'marines', unitSize: 'corps', name: 'CVN-72 USS Abraham Lincoln CSG', lat: 23.80, lon: 59.50, sector: 'N. Arabian Sea' },
  // CVN-78 Gerald R. Ford CSG — Eastern Mediterranean, transiting to theater
  { id: 'cvn78-ford', side: 'sideA', unitType: 'marines', unitSize: 'corps', name: 'CVN-78 USS Gerald R. Ford CSG', lat: 34.50, lon: 28.50, sector: 'E. Mediterranean' },
  // DESRON 21 (w/ Lincoln): DDG-112 Michael Murphy, DDG-111 Spruance
  { id: 'ddg112-murphy', side: 'sideA', unitType: 'marines', unitSize: 'brigade', name: 'DDG-112 USS Michael Murphy', lat: 23.50, lon: 60.20, sector: 'Arabian Sea (DESRON 21)' },
  { id: 'ddg111-spruance', side: 'sideA', unitType: 'marines', unitSize: 'brigade', name: 'DDG-111 USS Spruance', lat: 24.00, lon: 59.00, sector: 'Arabian Sea (DESRON 21)' },
  // Independent DDGs — Persian Gulf / Gulf of Oman Tomahawk shooters
  { id: 'ddg74-mcfaul', side: 'sideA', unitType: 'marines', unitSize: 'brigade', name: 'DDG-74 USS McFaul', lat: 26.20, lon: 52.50, sector: 'Persian Gulf' },
  { id: 'ddg113-finn', side: 'sideA', unitType: 'marines', unitSize: 'brigade', name: 'DDG-113 USS John Finn', lat: 24.80, lon: 57.50, sector: 'Gulf of Oman' },
  { id: 'ddg119-black', side: 'sideA', unitType: 'marines', unitSize: 'brigade', name: 'DDG-119 USS Delbert D. Black', lat: 24.00, lon: 57.00, sector: 'N. Arabian Sea' },
  { id: 'ddg91-pinckney', side: 'sideA', unitType: 'marines', unitSize: 'brigade', name: 'DDG-91 USS Pinckney', lat: 23.50, lon: 58.00, sector: 'N. Arabian Sea' },
  { id: 'ddg121-petersen', side: 'sideA', unitType: 'marines', unitSize: 'brigade', name: 'DDG-121 USS Frank E. Petersen Jr.', lat: 25.50, lon: 55.50, sector: 'Gulf of Oman' },
  // LCS Mine Countermeasures Division — Bahrain
  { id: 'lcs-mcm-div', side: 'sideA', unitType: 'marines', unitSize: 'battalion', name: 'LCS MCM Div (30/16/32)', lat: 26.10, lon: 50.80, sector: 'Bahrain / Central Gulf' },
  // SSGN — Tomahawk platform (154 TLAM capacity)
  { id: 'ssgn-ohio', side: 'sideA', unitType: 'marines', unitSize: 'brigade', name: 'SSGN Ohio-class (154 TLAM)', lat: 22.50, lon: 60.00, sector: 'Arabian Sea (submerged)' },

  // ═══ COALITION AIR FORMATIONS ═══
  // B-2 Spirit strategic bomber det. — Diego Garcia
  { id: 'b2-diego', side: 'sideA', unitType: 'infantry', unitSize: 'brigade', name: 'B-2A Spirit Det. (6 aircraft)', lat: -7.32, lon: 72.41, sector: 'Diego Garcia' },
  // Jordan — 60+ strike aircraft confirmed by satellite
  { id: 'jordan-strike', side: 'sideA', unitType: 'infantry', unitSize: 'division', name: '332nd AEW (60+ strike a/c)', lat: 31.83, lon: 36.78, sector: 'Muwaffaq al-Salti' },
  // USAF F-22 Raptor — Ovda, Israel (11 confirmed via Israel Hayom sat imagery)
  { id: 'f22-ovda', side: 'sideA', unitType: 'infantry', unitSize: 'brigade', name: 'F-22A Raptor Det. (11 jets)', lat: 29.94, lon: 34.94, sector: 'Ovda AB, Israel' },
  // IAF strike force — Nevatim + Hatzerim + Ramon
  { id: 'iaf-strike', side: 'sideA', unitType: 'infantry', unitSize: 'corps', name: 'IAF Strike Command', lat: 31.22, lon: 34.86, sector: 'Negev (Nevatim/Hatzerim/Ramon)' },
  // Tanker/ISR orbit — Iraqi airspace
  { id: 'tanker-orbit', side: 'sideA', unitType: 'infantry', unitSize: 'brigade', name: 'KC-46/KC-135 Tanker Orbit', lat: 30.00, lon: 44.50, sector: 'Iraqi Airspace' },
  // PSAB Air Wing — 53 F-16, 22 KC-135, E-3 AWACS (sat imagery Jun 2025)
  { id: 'psab-wing', side: 'sideA', unitType: 'infantry', unitSize: 'division', name: 'PSAB Air Wing (53 F-16, AWACS)', lat: 24.06, lon: 47.58, sector: 'Prince Sultan AB' },

  // ═══ IRANIAN FORCES ═══
  // IRGC Aerospace Force — Missile Corps
  { id: 'irgc-missile-west', side: 'sideB', unitType: 'artillery', unitSize: 'corps', name: 'IRGC Missile Corps (West)', lat: 34.80, lon: 48.50, sector: 'Kermanshah / Lorestan' },
  { id: 'irgc-missile-central', side: 'sideB', unitType: 'artillery', unitSize: 'division', name: 'IRGC Missile Corps (Central)', lat: 33.50, lon: 52.00, sector: 'Central Plateau' },
  { id: 'irgc-missile-ne', side: 'sideB', unitType: 'artillery', unitSize: 'division', name: 'IRGC Missile Corps (NE)', lat: 36.40, lon: 55.00, sector: 'Shahrud / Semnan' },
  // IRGC Drone Command
  { id: 'irgc-drone', side: 'sideB', unitType: 'infantry', unitSize: 'brigade', name: 'IRGC Drone Command (Shahed)', lat: 33.90, lon: 48.35, sector: 'Western Iran' },
  // IRGC Navy — Hormuz defense
  { id: 'irgc-navy-hormuz', side: 'sideB', unitType: 'marines', unitSize: 'division', name: 'IRGC Navy — Hormuz Force', lat: 26.60, lon: 56.30, sector: 'Strait of Hormuz' },
  { id: 'irgc-navy-west', side: 'sideB', unitType: 'marines', unitSize: 'brigade', name: 'IRGC Navy — Western Gulf', lat: 27.50, lon: 52.50, sector: 'W. Persian Gulf' },
  // Iranian Air Defense — Khatam al-Anbiya
  { id: 'iran-iads-hq', side: 'sideB', unitType: 'artillery', unitSize: 'corps', name: 'Khatam al-Anbiya ADF HQ', lat: 35.72, lon: 51.40, sector: 'Tehran' },
  // IRIAF
  { id: 'iriaf-fighter', side: 'sideB', unitType: 'infantry', unitSize: 'division', name: 'IRIAF Fighter Force', lat: 35.69, lon: 51.31, sector: 'Tehran / Mehrabad' },
  // Artesh — regular army (defensive)
  { id: 'artesh-west', side: 'sideB', unitType: 'mechanized', unitSize: 'corps', name: 'Artesh Ground Forces (West)', lat: 33.30, lon: 46.50, sector: 'Khuzestan / W. Iran border' },
];

// ─── Casualties ───
export const CASUALTIES = {
  sideA: {
    killed: { low: 0, high: 5, label: 'Casualties not yet confirmed' },
    wounded: { low: 0, high: 20, label: 'Injuries at coalition bases from Iranian missile strikes (unconfirmed)' },
    civilian: { killed: 0, label: 'No coalition civilian casualties reported' },
    aircraft: { lost: 0, label: 'No coalition aircraft losses confirmed (fog of war)' },
    source: 'US DOD / IDF (pending confirmation)',
  },
  sideB: {
    killed: { low: 200, high: 800, label: 'Iranian military casualties (fog of war — wide range)' },
    wounded: { low: 500, high: 2000, label: 'Iranian wounded (estimated)' },
    source: 'OSINT / unverified reports',
  },
  civilian: {
    killed: { low: 50, high: 300, label: 'Iranian civilian casualties from strikes near military targets (unverified)' },
    note: 'Coalition claims precision targeting of military/nuclear sites only. Civilian casualty figures highly uncertain in opening hours.',
    source: 'Iranian state media / OSINT (not independently verified)',
  },
  infrastructure: {
    nuclearFacilities: { struck: 4, label: 'Nuclear facilities struck (Natanz, Fordow, Isfahan, Arak)' },
    irgcBases: { struck: 15, label: 'IRGC military installations struck (est.)' },
    airDefense: { struck: 20, label: 'Air defense sites targeted in SEAD/DEAD wave' },
    c2Nodes: { struck: 8, label: 'Command-and-control nodes struck' },
  },
  fogOfWar: 'Extremely high — operations are in early hours. All figures are preliminary estimates subject to major revision.',
  asOf: '28 February 2026 (first hours)',
};

// ─── Equipment ───
export const EQUIPMENT = {
  sideA: {
    deployed: [
      { type: 'B-2A Spirit', count: 6, note: 'Stealth strategic bomber — GBU-57 MOP bunker busters against underground nuclear sites' },
      { type: 'B-1B Lancer', count: 12, note: 'Supersonic bomber — JASSM-ER stand-off cruise missile delivery (24 per aircraft)' },
      { type: 'B-52H Stratofortress', count: 8, note: 'Strategic bomber — CALCM and JDAM delivery' },
      { type: 'F-35A Lightning II', count: 24, note: 'USAF 5th-gen stealth fighter — SEAD/DEAD lead element' },
      { type: 'F-35I Adir', count: '~50', note: 'IAF stealth strike variant — precision strike on hardened targets' },
      { type: 'F-15I Ra\'am', count: '~40', note: 'IAF long-range strike fighter — GBU-28 and Popeye missiles' },
      { type: 'F-15E Strike Eagle', count: 36, note: 'USAF multi-role — deep strike and air superiority' },
      { type: 'F-16I Sufa', count: '~30', note: 'IAF SEAD and precision strike' },
      { type: 'F/A-18E/F Super Hornet', count: '~80', note: 'USN carrier-based strike and air superiority (2 air wings)' },
      { type: 'EA-18G Growler', count: '~12', note: 'Electronic warfare / SEAD — jamming Iranian radar and comms' },
      { type: 'E-2D Advanced Hawkeye', count: 4, note: 'USN AEW&C — airborne early warning and battle management' },
      { type: 'E-3 Sentry AWACS', count: 4, note: 'USAF AEW&C — air battle management and fighter coordination' },
      { type: 'RQ-4 Global Hawk', count: 6, note: 'High-altitude ISR — strategic reconnaissance and BDA' },
      { type: 'MQ-9 Reaper', count: '~20', note: 'Medium-altitude ISR and precision strike' },
      { type: 'KC-46A Pegasus / KC-135', count: '~30', note: 'Aerial refueling — sustaining deep-strike sortie rates' },
      { type: 'Tomahawk Block V', count: '800+', note: 'Ship/sub-launched cruise missiles — opening salvo from DDGs and SSGNs' },
      { type: 'AGM-158B JASSM-ER', count: '400+', note: 'Air-launched stealth cruise missile — 1,000+ km range' },
      { type: 'GBU-57 MOP', count: '~40', note: 'Massive Ordnance Penetrator — 30,000 lb bunker buster for B-2 delivery' },
    ],
    source: 'DOD order of battle / OSINT estimates',
  },
  sideB: {
    preWar: [
      { type: 'Emad MRBM', count: '~200', note: 'Medium-range ballistic missile — 1,700 km range, maneuvering warhead' },
      { type: 'Kheibar Shekan', count: '~150', note: 'Solid-fuel MRBM — 1,450 km range, rapid launch capability' },
      { type: 'Fattah-2 HGV', count: '~30', note: 'Hypersonic glide vehicle — Iran\'s most advanced delivery system' },
      { type: 'Paveh LACM', count: '~100', note: 'Ground-launched cruise missile — 1,650 km range' },
      { type: 'Shahed-136', count: '1,500+', note: 'One-way attack drone — used in saturation attacks' },
      { type: 'Shahed-238', count: '~200', note: 'Jet-powered OWA drone — faster and harder to intercept' },
      { type: 'S-300PMU2', count: '4 battalions', note: 'Russian-supplied long-range SAM — primary strategic air defense' },
      { type: 'Bavar-373', count: 3, note: 'Indigenous long-range SAM — S-300 equivalent' },
      { type: 'Khordad-15', count: '6+', note: 'Mobile medium-range SAM — previously downed US RQ-4' },
      { type: 'Third Khordad', count: '8+', note: 'Medium-range mobile SAM' },
      { type: 'Noor AShM', count: '100+', note: 'Anti-ship cruise missile — C-802 derivative, Strait of Hormuz defense' },
      { type: 'Khalij Fars ASBM', count: '~50', note: 'Anti-ship ballistic missile — targeting coalition naval assets' },
      { type: 'F-14AM Tomcat', count: '~24', note: 'Upgraded F-14 interceptor — limited but defended Tehran airspace' },
      { type: 'MiG-29', count: '~20', note: 'Light fighter — limited capability against 5th gen threats' },
      { type: 'Su-35SE', count: '~12', note: 'Recently delivered Russian 4++ gen fighter (unconfirmed status in combat)' },
    ],
    destroyed: [],
    source: 'IISS Military Balance / OSINT (pre-war inventory)',
  },
  asOf: '28 February 2026',
};

// ─── Command structure ───
export const COMMAND = {
  sideA: {
    title: 'US Central Command / Israel Defense Forces',
    keyCommanders: [
      { name: 'Donald Trump', role: 'Commander-in-Chief, US' },
      { name: 'Lloyd Austin', role: 'Secretary of Defense, US' },
      { name: 'Gen. Michael E. Kurilla', role: 'Commander, US CENTCOM' },
      { name: 'Lt. Gen. Alexus Grynkewich', role: 'Commander, USAFCENT / 9th Air Force' },
      { name: 'VADM George Wikoff', role: 'Commander, US 5th Fleet / NAVCENT' },
      { name: 'Benjamin Netanyahu', role: 'Prime Minister, Israel' },
      { name: 'Yoav Gallant', role: 'Defense Minister, Israel' },
      { name: 'Lt. Gen. Herzi Halevi', role: 'IDF Chief of General Staff' },
      { name: 'Maj. Gen. Tomer Bar', role: 'IAF Commander' },
    ],
    totalPersonnel: '200+ combat aircraft, 2 carrier strike groups, 8+ DDGs, 1 SSGN, ISR/tanker fleet',
  },
  sideB: {
    title: 'Islamic Republic of Iran / IRGC',
    keyCommanders: [
      { name: 'Ayatollah Ali Khamenei', role: 'Supreme Leader / CIC' },
      { name: 'Masoud Pezeshkian', role: 'President' },
      { name: 'Maj. Gen. Hossein Salami', role: 'IRGC Commander-in-Chief' },
      { name: 'Brig. Gen. Amir Ali Hajizadeh', role: 'IRGC Aerospace Force Commander' },
      { name: 'RADM Alireza Tangsiri', role: 'IRGC Navy Commander' },
      { name: 'Brig. Gen. Esmail Qaani', role: 'Quds Force Commander' },
      { name: 'Brig. Gen. Mohammad Reza Ashtiani', role: 'Defense Minister' },
    ],
    totalPersonnel: '~580,000 IRGC + ~350,000 regular military (Artesh)',
  },
};

// ─── War timeline (hour-by-hour opening day) ───
export const WAR_TIMELINE = [
  // H-hour and first wave
  {
    date: '2026-02-28T18:53:00Z',
    event: 'H-HOUR — Operation Iron Resolve begins. 800+ Tomahawk Block V cruise missiles launched from DDGs and SSGN Ohio in Arabian Sea and Persian Gulf, targeting Iranian IADS, C2 nodes, and IRGC bases',
    severity: 5,
    phase: 'opening-strike',
  },
  {
    date: '2026-02-28T18:55:00Z',
    event: 'B-1B Lancers launch JASSM-ER cruise missiles from stand-off range over Iraqi airspace — 288+ missiles targeting nuclear facilities and IRGC infrastructure',
    severity: 5,
    phase: 'opening-strike',
  },
  {
    date: '2026-02-28T19:00:00Z',
    event: 'IAF F-35I Adir stealth package crosses Iraqi airspace en route to Iranian targets — coordinated with USAF SEAD corridor clearance',
    severity: 5,
    phase: 'opening-strike',
  },
  {
    date: '2026-02-28T19:10:00Z',
    event: 'USAF F-35A Lightning II flights lead SEAD/DEAD wave — targeting S-300, Bavar-373, and Khordad-15 sites with AGM-88G AARGM-ER',
    severity: 5,
    phase: 'sead',
  },
  {
    date: '2026-02-28T19:15:00Z',
    event: 'EA-18G Growlers begin electronic warfare operations — jamming Iranian radar frequencies and disrupting IRGC communications',
    severity: 4,
    phase: 'sead',
  },
  {
    date: '2026-02-28T19:30:00Z',
    event: 'First Tomahawk cruise missiles impact Iranian air defense sites across western and central Iran — multiple S-300 radars reported offline',
    severity: 5,
    phase: 'iads-suppression',
  },
  {
    date: '2026-02-28T19:45:00Z',
    event: 'B-2 Spirit bombers en route from Diego Garcia carrying GBU-57 Massive Ordnance Penetrators — targeted at underground Natanz and Fordow enrichment facilities',
    severity: 5,
    phase: 'deep-strike',
  },
  {
    date: '2026-02-28T20:00:00Z',
    event: 'Iran detects incoming strike waves — IRGC Aerospace Force orders retaliatory launch of Emad and Kheibar Shekan ballistic missiles toward Al Udeid, Al Dhafra, and coalition naval positions',
    severity: 5,
    phase: 'retaliation',
  },
  {
    date: '2026-02-28T20:10:00Z',
    event: 'IRGC orders Fattah-2 hypersonic glide vehicle launch toward Israel — Arrow-3 and David\'s Sling systems on high alert',
    severity: 5,
    phase: 'retaliation',
  },
  {
    date: '2026-02-28T20:15:00Z',
    event: 'Carrier air wings launch from USS Lincoln and USS Eisenhower — F/A-18E/F Super Hornets conducting strike sorties against Bandar Abbas naval base and IRGC coastal AShM sites',
    severity: 5,
    phase: 'naval-strike',
  },
  {
    date: '2026-02-28T20:30:00Z',
    event: 'Iranian ballistic missiles intercepted by Patriot PAC-3 batteries at Al Udeid and THAAD systems — some impacts reported near base perimeters, minor damage',
    severity: 4,
    phase: 'retaliation',
  },
  {
    date: '2026-02-28T20:45:00Z',
    event: 'IAF F-35I Adir package strikes Parchin Military Complex and Isfahan nuclear facilities — precision-guided munitions on weapons research buildings',
    severity: 5,
    phase: 'deep-strike',
  },
  {
    date: '2026-02-28T21:00:00Z',
    event: 'IRGC Navy fast-attack boats sortie from Bandar Abbas and Qeshm Island toward Strait of Hormuz — coalition warships at high readiness',
    severity: 4,
    phase: 'naval',
  },
  {
    date: '2026-02-28T21:15:00Z',
    event: 'B-2 Spirit bombers deliver first GBU-57 MOP strikes on Fordow underground enrichment facility — multiple penetrator rounds on tunnel complex',
    severity: 5,
    phase: 'deep-strike',
  },
  {
    date: '2026-02-28T21:30:00Z',
    event: 'Massive Shahed-136 drone swarm launch from western Iran — 200+ OWA drones targeting coalition bases in Iraq and Gulf states',
    severity: 4,
    phase: 'retaliation',
  },
  {
    date: '2026-02-28T21:45:00Z',
    event: 'USAF F-15E Strike Eagles engage Iranian drone swarm with AIM-9X and cannon — C-RAM systems activated at coalition bases',
    severity: 3,
    phase: 'drone-defense',
  },
  {
    date: '2026-02-28T22:00:00Z',
    event: 'B-2 strikes reported on Natanz enrichment facility — seismic monitors detect deep underground detonations consistent with GBU-57 impact',
    severity: 5,
    phase: 'deep-strike',
  },
  {
    date: '2026-02-28T22:30:00Z',
    event: 'IRGC Navy Khalij Fars ASBM launched toward coalition ships in Arabian Sea — engaged by SM-6 and ESSM from Arleigh Burke destroyers',
    severity: 4,
    phase: 'naval',
  },
  {
    date: '2026-02-28T23:00:00Z',
    event: 'Hezbollah declares solidarity with Iran — no rocket launches from Lebanon yet but IDF Northern Command at highest alert',
    severity: 3,
    phase: 'proxy-activation',
  },
  {
    date: '2026-02-28T23:30:00Z',
    event: 'Second coalition cruise missile wave — JASSM-ER salvos from B-1B Lancers targeting IRGC Quds Force headquarters and ballistic missile TEL shelters',
    severity: 5,
    phase: 'deep-strike',
  },
  {
    date: '2026-03-01T00:00:00Z',
    event: 'Houthi forces in Yemen launch anti-ship ballistic missiles toward coalition vessels transiting Red Sea / Bab el-Mandeb — US Navy engages with SM-3',
    severity: 4,
    phase: 'proxy-activation',
  },
  {
    date: '2026-03-01T01:00:00Z',
    event: 'Iran\'s Supreme National Security Council convenes emergency session — Khamenei reportedly moved to hardened command bunker',
    severity: 3,
    phase: 'political',
  },
  {
    date: '2026-03-01T02:00:00Z',
    event: 'UN Security Council emergency session called — Russia and China demand immediate ceasefire; US/UK block resolution',
    severity: 3,
    phase: 'diplomatic',
  },
  {
    date: '2026-03-01T03:00:00Z',
    event: 'Iranian state TV reports "fierce resistance" and claims 3 coalition aircraft shot down — claims unverified by independent sources',
    severity: 3,
    phase: 'information-war',
  },
  {
    date: '2026-03-01T04:00:00Z',
    event: 'Dawn BDA (battle damage assessment) — satellite imagery shows large fires at Natanz, Isfahan, Parchin; Fordow tunnel entrance collapsed',
    severity: 4,
    phase: 'assessment',
  },
  {
    date: '2026-03-01T06:00:00Z',
    event: 'Oil prices surge past $120/barrel — Strait of Hormuz transit insurance rates spike. Global markets in turmoil on war news',
    severity: 3,
    phase: 'economic',
  },
];

// ─── Humanitarian ───
export const HUMANITARIAN = {
  internallyDisplaced: {
    total: 0,
    label: 'Too early to assess — displacement figures will emerge in coming days',
    source: 'OCHA / UNHCR (pending)',
  },
  refugees: {
    total: 0,
    label: 'Border crossings being monitored — Turkey, Iraq, Afghanistan, Pakistan border traffic spiking',
    source: 'UNHCR',
  },
  infrastructureDamage: {
    nuclearFacilities: '4 sites struck (Natanz, Fordow, Isfahan, Arak) — damage assessment ongoing',
    militaryBases: '15+ IRGC installations struck',
    airDefense: '20+ SAM sites targeted in SEAD wave',
    civilianInfrastructure: 'Coalition claims no deliberate civilian targeting — collateral damage reports emerging from Iranian media',
    economicImpact: 'Oil markets in crisis — Strait of Hormuz threat causing shipping insurance spike',
    source: 'OCHA / OSINT / satellite imagery',
  },
  hunger: {
    label: 'Pre-existing sanctions + potential supply chain disruption could worsen food security for 85M Iranians',
    source: 'WFP / FAO',
  },
  straitOfHormuz: {
    status: 'Threatened — IRGC Navy activity elevated; no confirmed minelaying yet. 20% of global oil transits through strait',
    source: 'US 5th Fleet / shipping intelligence',
  },
  asOf: '28 February 2026 (first hours)',
};

// ─── Territorial control / air supremacy status ───
export const TERRITORIAL_CONTROL = {
  airSupremacy: 'Coalition establishing air supremacy — Iranian IADS heavily degraded in opening SEAD/DEAD wave',
  nuclearProgram: 'All 4 major nuclear facilities struck — damage assessment in progress via satellite imagery and SIGINT',
  irgcCapability: 'IRGC retaliatory missile launch capability partially intact — mobile TELs difficult to target',
  straitOfHormuz: 'Contested — IRGC Navy active but coalition naval forces maintaining freedom of navigation',
  iranianAirForce: 'IRIAF largely grounded or destroyed on the ground — limited air opposition to coalition',
  asOf: '28 February 2026 (first hours)',
  source: 'US CENTCOM / OSINT / satellite imagery',
};

// ─── Battle sites ───
export const BATTLE_SITES = [
  {
    id: 'natanz-strike',
    name: 'Natanz Nuclear Strike',
    lat: 33.72, lon: 51.73,
    date: '28 Feb 2026, ~22:00 UTC',
    result: 'Struck — BDA pending',
    note: 'B-2 Spirit delivered multiple GBU-57 Massive Ordnance Penetrators (30,000 lb bunker busters) against deep underground centrifuge halls. Seismic monitors detected impact. Satellite imagery shows fires and collapsed access points.',
    sideACommander: 'USAF Global Strike Command',
    sideBCommander: 'IRGC Air Defense (Natanz sector)',
    sideATroops: '6 B-2A Spirit',
    sideBTroops: 'S-300PMU2 battery + point defense',
    sideAEquipment: 'B-2A, GBU-57 MOP, JDAM',
    sideBEquipment: 'S-300PMU2 (status unknown after SEAD)',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'Unknown — underground facility',
    significance: 'Primary target of the operation — destruction of Iran\'s most important enrichment facility',
  },
  {
    id: 'fordow-strike',
    name: 'Fordow Bunker Strike',
    lat: 34.88, lon: 51.59,
    date: '28 Feb 2026, ~21:15 UTC',
    result: 'Struck — BDA pending',
    note: 'B-2 Spirit delivered GBU-57 MOP against mountain-hardened enrichment facility near Qom. Multiple penetrator rounds targeting tunnel complex. Satellite imagery shows entrance area collapse and fires.',
    sideACommander: 'USAF Global Strike Command',
    sideBCommander: 'IRGC Fordow defense forces',
    sideATroops: 'B-2A Spirit',
    sideBTroops: 'Facility defense garrison',
    sideAEquipment: 'B-2A, GBU-57 MOP',
    sideBEquipment: 'Mountain hardening, point defense',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'Unknown',
    significance: 'Deep underground facility built into mountain — test of GBU-57 penetration capability',
  },
  {
    id: 'isfahan-strike',
    name: 'Isfahan UCF Strike',
    lat: 32.68, lon: 51.66,
    date: '28 Feb 2026, ~20:45 UTC',
    result: 'Struck — major fires observed',
    note: 'IAF F-35I Adir and USAF JASSM-ER cruise missiles struck UCF plant and associated research buildings. Large secondary explosions and fires observed on satellite imagery.',
    sideACommander: 'IAF / USAF combined',
    sideBCommander: 'Isfahan air defense sector',
    sideATroops: 'F-35I Adir + JASSM-ER',
    sideBTroops: 'Air defense + facility security',
    sideAEquipment: 'F-35I, GBU-39 SDB II, JASSM-ER',
    sideBEquipment: 'Third Khordad SAM (status unclear)',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'Reports of casualties among facility staff',
    significance: 'UCF plant destruction eliminates uranium conversion capability',
  },
  {
    id: 'sead-wave',
    name: 'IADS Suppression Wave',
    lat: 33.50, lon: 49.50,
    date: '28 Feb 2026, 19:10-20:00 UTC',
    result: 'Iranian IADS heavily degraded',
    note: 'Coordinated SEAD/DEAD operation using F-35A AARGM-ER, Tomahawk strikes, and EA-18G jamming targeting S-300, Bavar-373, Khordad, and radar sites across western and central Iran. Multiple SAM sites confirmed destroyed.',
    sideACommander: 'USAFCENT / USAF 9th Air Force',
    sideBCommander: 'Khatam al-Anbiya Air Defense HQ',
    sideATroops: 'F-35A, EA-18G, Tomahawks',
    sideBTroops: 'S-300, Bavar-373, Khordad-15, radar units',
    sideAEquipment: 'AGM-88G AARGM-ER, AGM-158 JASSM, Tomahawk Block V',
    sideBEquipment: 'S-300PMU2, Bavar-373, Khordad-15, EW systems',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'Multiple air defense crews killed/wounded (est.)',
    significance: 'Destruction of IADS enables follow-on deep strikes with reduced risk to manned aircraft',
  },
  {
    id: 'parchin-strike',
    name: 'Parchin Complex Strike',
    lat: 35.49, lon: 51.78,
    date: '28 Feb 2026, ~20:45 UTC',
    result: 'Struck — damage under assessment',
    note: 'IAF F-35I Adir delivered precision-guided munitions against weapons research and testing facilities at Parchin. Site suspected of housing nuclear weapons-related research. Fires and secondary explosions reported.',
    sideACommander: 'IAF Strike Command',
    sideBCommander: 'IRGC facility defense',
    sideATroops: 'F-35I Adir',
    sideBTroops: 'Facility defense garrison',
    sideAEquipment: 'F-35I, GBU-31 JDAM, GBU-39 SDB',
    sideBEquipment: 'Point defense systems',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'Reports of casualties at complex',
    significance: 'Targeting suspected weapons research eliminates potential weaponization pathway',
  },
  {
    id: 'bandar-abbas-strike',
    name: 'Bandar Abbas Naval Strike',
    lat: 27.19, lon: 56.28,
    date: '28 Feb 2026, ~20:15 UTC',
    result: 'Major damage to port facilities',
    note: 'F/A-18E/F Super Hornets from USS Eisenhower and Tomahawk missiles targeted IRGC Navy headquarters, fast-attack craft pens, and anti-ship missile storage. Goal: degrade Strait of Hormuz closure capability.',
    sideACommander: 'USN Carrier Air Wing 3 / 5th Fleet',
    sideBCommander: 'IRGC Navy Commander',
    sideATroops: 'F/A-18E/F, Tomahawk',
    sideBTroops: 'IRGC Navy garrison + fast-attack boats',
    sideAEquipment: 'F/A-18E/F, JSOW, Tomahawk',
    sideBEquipment: 'Noor AShM, fast-attack craft',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'Reports of damage to port facilities and vessels',
    significance: 'Degrading IRGC Navy capability to threaten Strait of Hormuz oil transit (20% of global supply)',
  },
  {
    id: 'iran-retaliation-gulf',
    name: 'Iran BM Retaliation (Gulf)',
    lat: 25.12, lon: 51.32,
    date: '28 Feb 2026, ~20:00-20:30 UTC',
    result: 'Mostly intercepted — minor base damage',
    note: 'IRGC launched 100+ Emad and Kheibar Shekan ballistic missiles at Al Udeid (Qatar) and Al Dhafra (UAE). Patriot PAC-3 and THAAD intercepted majority. Some impacts near base perimeters — minor damage, injuries reported.',
    sideACommander: 'US CENTCOM Air Defense',
    sideBCommander: 'IRGC Aerospace Force',
    sideATroops: 'Patriot, THAAD, sensor network',
    sideBTroops: 'IRGC Missile TEL units',
    sideAEquipment: 'Patriot PAC-3, THAAD, Aegis BMD',
    sideBEquipment: 'Emad MRBM, Kheibar Shekan',
    sideACasualties: 'Minor injuries from debris (unconfirmed)',
    sideBCasualties: 'N/A (launch-and-scoot)',
    significance: 'Test of US integrated air and missile defense in theater — mostly successful intercept',
  },
  {
    id: 'iran-retaliation-israel',
    name: 'Fattah-2 Strike on Israel',
    lat: 32.08, lon: 34.78,
    date: '28 Feb 2026, ~20:10 UTC',
    result: 'Interception results pending',
    note: 'IRGC launched Fattah-2 hypersonic glide vehicles and Kheibar Shekan ballistic missiles toward Israel. Arrow-3, Arrow-2, and David\'s Sling engaged. Impact and interception status unconfirmed in fog of war.',
    sideACommander: 'IDF Air Defense Command',
    sideBCommander: 'IRGC Aerospace Force',
    sideATroops: 'Arrow-3, Arrow-2, David\'s Sling, Iron Dome',
    sideBTroops: 'IRGC central TEL units',
    sideAEquipment: 'Arrow-3, Arrow-2, David\'s Sling, Iron Dome',
    sideBEquipment: 'Fattah-2 HGV, Kheibar Shekan, Emad',
    sideACasualties: 'Under assessment',
    sideBCasualties: 'N/A',
    significance: 'First combat use of Fattah-2 hypersonic glide vehicle — tests limits of Israeli multi-layer BMD',
  },
  {
    id: 'hormuz-naval',
    name: 'Hormuz Naval Battle',
    lat: 26.55, lon: 56.25,
    date: '28 Feb 2026, ~21:00 UTC',
    result: 'Ongoing — contested waterway',
    note: 'IRGC Navy fast-attack boats, midget submarines, and AShM batteries activated in Strait of Hormuz. Coalition warships engaging contacts. No confirmed ship sinkings. Shipping traffic halted pending assessment.',
    sideACommander: 'USN 5th Fleet / CSG Lincoln',
    sideBCommander: 'IRGC Navy HQ',
    sideATroops: 'DDGs, CGs, MH-60R ASW',
    sideBTroops: 'Fast-attack boats, Ghadir submarines, coastal defense',
    sideAEquipment: 'SM-6, ESSM, Harpoon, MK-54 torpedo',
    sideBEquipment: 'Noor AShM, Khalij Fars ASBM, mines',
    sideACasualties: 'Under assessment',
    sideBCasualties: 'Under assessment',
    significance: 'Strait of Hormuz control determines whether 20% of global oil supply is disrupted',
  },
];

// ─── Fortification / defense lines ───
// Only 2 clean lines — Hormuz mine danger zone and coalition BMD arc.
// Removed crude IADS perimeter and Tehran SAM ring (looked bad at every zoom level).
export const FORTIFICATION_LINES = [
  {
    id: 'hormuz-mine-zone',
    name: 'Hormuz Mine Danger Zone',
    note: 'IRGC mine warfare threat area — shipping transit halted',
    points: [
      [55.80, 26.00], [56.10, 26.15], [56.35, 26.35], [56.55, 26.60],
      [56.65, 26.85], [56.55, 27.05], [56.35, 27.20], [56.10, 27.30],
      [55.80, 27.25], [55.60, 27.10], [55.50, 26.90], [55.55, 26.60],
      [55.65, 26.30], [55.80, 26.00],
    ],
  },
  {
    id: 'coalition-bmd-arc',
    name: 'Coalition BMD Shield',
    note: 'Patriot PAC-3, THAAD, Aegis BMD coverage arc protecting Gulf basing',
    points: [
      [47.50, 29.50], [48.50, 28.00], [50.00, 26.50], [51.50, 25.50],
      [53.00, 25.00], [55.00, 24.80], [57.00, 25.20], [59.00, 26.00],
      [60.50, 27.50],
    ],
  },
];

// ─── International response ───
export const INTERNATIONAL_RESPONSE = {
  unitedStates: 'President Trump announced Operation Iron Resolve from the White House — stated goal of "permanently ending Iran\'s nuclear threat"',
  israel: 'PM Netanyahu: "Israel and America stand together to ensure Iran never obtains a nuclear weapon"',
  russia: 'Kremlin condemned strikes as "aggressive violation of international law" — Putin convened emergency Security Council meeting',
  china: 'Beijing called for "immediate cessation of hostilities" and warned of "severe consequences for global energy markets"',
  unitedNations: 'Emergency UNSC session convened — Russia/China pushing ceasefire resolution; US/UK vetoing',
  saudiArabia: 'Saudi Arabia granted overflight rights but publicly called for "restraint and de-escalation"',
  uae: 'UAE quietly hosting coalition forces at Al Dhafra but issued statement urging "peaceful resolution"',
  eu: 'EU High Representative called emergency meeting — divided between support for non-proliferation goals and concern over escalation',
  turkey: 'Erdogan condemned strikes, closed airspace to coalition overflights, reinforced border with Iran',
  oilMarkets: 'Brent crude surged past $120/barrel in after-hours trading. Strait of Hormuz threat adds risk premium',
  globalProtests: 'Anti-war protests reported in Tehran, Baghdad, Beirut, London, Berlin, and other major cities',
  asOf: '28 February 2026 (first hours)',
};
