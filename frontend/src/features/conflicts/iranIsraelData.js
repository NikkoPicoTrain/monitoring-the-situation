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
  operationName: 'Operation Iron Resolve',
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
  phase: 'Regional war — multi-front air/missile/proxy campaign',
  sideA: {
    name: 'Coalition (US/EU/Gulf)', shortName: 'Coalition', color: COALITION_BLUE, flag: '\u{1F1FA}\u{1F1F8}',
    leader: 'Pres. Donald Trump / PM Benjamin Netanyahu',
    description:
      'Multinational coalition executing Operation Iron Resolve — a combined air and cruise-missile campaign targeting Iran\'s nuclear infrastructure, IRGC military assets, IADS, and C2 nodes. The US and Israel lead the operation with UK, France, and Germany providing ISR, logistics, tanker, and naval escort support. Gulf states (Saudi Arabia, UAE, Bahrain, Kuwait, Qatar) provide basing, overflight rights, and integrated air/missile defense. The campaign has expanded from initial strikes into a sustained regional air war with coalition forces engaging Iranian proxy threats across multiple fronts.',
    goals: 'Destroy Iranian nuclear breakout capability, degrade IRGC offensive capacity, neutralize IADS, suppress proxy threats, protect freedom of navigation in Strait of Hormuz and Red Sea',
  },
  sideB: {
    name: 'Iran / Axis of Resistance', shortName: 'Iran', color: IR_GREEN, flag: '\u{1F1EE}\u{1F1F7}',
    leader: 'Supreme Leader Ali Khamenei (unconfirmed status)',
    description:
      'Islamic Republic of Iran, IRGC, and activated Axis of Resistance proxy network. Iran\'s senior IRGC command has been severely degraded by coalition decapitation strikes. Iran is defending with remaining ballistic/cruise missile arsenal, Shahed drone swarms, and IRGC Navy asymmetric forces in the Strait of Hormuz. All proxy forces are now fully active: Hezbollah launching rockets into northern Israel, Houthis attacking Red Sea shipping, Iraqi Shia militias striking coalition bases, and Hamas remnants firing from Gaza.',
    goals: 'Regime survival, inflict maximum coalition casualties, close Strait of Hormuz, overwhelm Israeli missile defense via multi-axis proxy attacks, rally international pressure for ceasefire',
  },
  background:
    'Following months of escalating tensions over Iran\'s nuclear enrichment reaching 83.7% purity, failed JCPOA negotiations, and IAEA non-compliance declarations, the United States and Israel launched a coordinated air campaign on February 28, 2026 at 1:53 PM EST. The operation has since escalated into a full regional war. Coalition decapitation strikes killed or wounded most of Iran\'s senior IRGC command within the first 48 hours. Iran activated all Axis of Resistance proxies in retaliation — Hezbollah opened a northern front against Israel, Houthis intensified Red Sea anti-shipping attacks, Iraqi Shia militias launched rocket and drone barrages at coalition bases, and the IRGC fired hundreds of ballistic missiles at Gulf states and Israel. European powers (UK, France, Germany) joined the coalition with naval, ISR, and logistics support. Gulf states including Saudi Arabia and UAE are now openly participating in integrated air defense and providing expanded basing. The conflict has become the largest Middle Eastern war since 2003.',
  internationalSupport: {
    sideA: 'United States (primary), Israel (co-lead), United Kingdom (RAF ISR/tanker, Royal Navy escort), France (Rafale ISR, Charles de Gaulle CSG), Germany (logistics, Patriot batteries), Saudi Arabia (basing, overflight, IAMD), UAE (Al Dhafra AB, F-35 support), Bahrain (US 5th Fleet HQ), Kuwait (basing), Qatar (Al Udeid CAOC), Jordan (overflight, Muwaffaq al-Salti AB), Australia (P-8 maritime patrol)',
    sideB: 'Hezbollah (active — rocket/missile attacks on Israel), Houthis (active — Red Sea anti-shipping, ASBM), Iraqi Shia militias (active — rocket/drone attacks on coalition bases), Hamas remnants (rocket fire from Gaza), Russia (diplomatic support, arms supply pre-war), China (diplomatic cover, economic support)',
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
  // Retaliation targets
  { id: 'incirlik', name: 'Incirlik / Adana', lat: 37.00, lon: 35.43, country: 'sideA', note: 'Turkey — Incirlik AB, NATO Forward Operating Base (targeted by Iranian drone swarm)' },
  { id: 'akrotiri', name: 'RAF Akrotiri', lat: 34.59, lon: 32.99, country: 'sideA', note: 'Cyprus — RAF Akrotiri SBA (targeted by Iranian cruise missiles)' },
  { id: 'diego-garcia', name: 'Diego Garcia', lat: -7.32, lon: 72.41, country: 'sideA', note: 'BIOT — Diego Garcia USAF/USN base, B-2 staging (targeted by Sejjil-3 IRBM)' },
  { id: 'dhahran', name: 'Dhahran', lat: 26.43, lon: 50.10, country: 'sideA', note: 'Saudi Arabia — Dhahran oil terminal and King Abdulaziz AB (Iranian BM target)' },
  { id: 'al-asad', name: 'Al Asad AB', lat: 33.79, lon: 42.44, country: 'sideA', note: 'Iraq — Al Asad Air Base, major US military hub (IRGC BM target)' },
  { id: 'haifa', name: 'Haifa', lat: 32.82, lon: 34.99, country: 'sideA', note: 'Israel — northern port city under heavy Hezbollah rocket fire' },
  // Regional capitals & strategic cities
  { id: 'ankara', name: 'Ankara', lat: 39.93, lon: 32.85, country: 'neutral', note: 'Turkey — NATO ally capital, Incirlik coordination' },
  { id: 'baghdad', name: 'Baghdad', lat: 33.31, lon: 44.37, country: 'neutral', note: 'Iraq — frontline capital, PMF militia activity, US embassy Green Zone' },
  { id: 'beirut', name: 'Beirut', lat: 33.89, lon: 35.50, country: 'neutral', note: 'Lebanon — Hezbollah stronghold, Israeli airstrikes on southern suburbs' },
  { id: 'damascus', name: 'Damascus', lat: 33.51, lon: 36.29, country: 'neutral', note: 'Syria — IRGC proxy corridor, Israeli strikes on Iranian assets' },
  { id: 'cairo', name: 'Cairo', lat: 30.04, lon: 31.24, country: 'neutral', note: 'Egypt — Suez Canal security, diplomatic mediation' },
  { id: 'muscat', name: 'Muscat', lat: 23.59, lon: 58.54, country: 'neutral', note: 'Oman — Gulf of Oman monitoring, backchannel diplomacy' },
  { id: 'jeddah', name: 'Jeddah', lat: 21.49, lon: 39.19, country: 'sideA', note: 'Saudi Arabia — Red Sea port, Houthi target zone, commercial shipping hub' },
  { id: 'sanaa', name: "Sana'a", lat: 15.37, lon: 44.19, country: 'sideB', note: 'Yemen — Houthi capital, Red Sea blockade command' },
  { id: 'djibouti', name: 'Djibouti', lat: 11.59, lon: 43.15, country: 'sideA', note: 'Djibouti — US Camp Lemonnier, Bab el-Mandeb security' },
  { id: 'basra', name: 'Basra', lat: 30.51, lon: 47.81, country: 'neutral', note: 'Iraq — southern oil hub, Shia militia hotspot' },
  { id: 'mosul', name: 'Mosul', lat: 36.34, lon: 43.12, country: 'neutral', note: 'Iraq — northern strategic city, Kurdish Peshmerga' },
  { id: 'tartus', name: 'Tartus', lat: 34.89, lon: 35.89, country: 'neutral', note: 'Syria — Russian Navy base, 720th logistics facility' },
  { id: 'latakia', name: 'Latakia', lat: 35.52, lon: 35.78, country: 'neutral', note: 'Syria — Russian Khmeimim AB, Su-35/S-400' },
  { id: 'salalah', name: 'Salalah', lat: 17.02, lon: 54.09, country: 'neutral', note: 'Oman — Arabian Sea logistics hub, naval resupply' },
  { id: 'islamabad', name: 'Islamabad', lat: 33.69, lon: 73.04, country: 'neutral', note: 'Pakistan — nuclear neighbor, strategic calculus' },
];

// ─── Military infrastructure ───
// Iranian targets only — coalition bases/fleet shown via US Installations toggle.
// Sources: ICAO/IATA, Wikipedia, IAEA, NTI, CSIS, FDD, Arms Control Wonk
export const MILITARY_INFRASTRUCTURE = [
  // ══════════════════════════════════════════════════════════════════
  // IRANIAN AIRBASES (IRIAF / IRGC)
  // status: struck = hit by coalition, degraded = partially damaged, active = operational
  // ══════════════════════════════════════════════════════════════════
  { id: 'mehrabad-ab', type: 'airbase', side: 'sideB', name: 'Mehrabad AFB', lat: 35.689, lon: 51.314, status: 'struck', note: 'Tehran — IRIAF F-14AM Tomcat interceptors. Runways cratered by JASSM-ER in opening wave' },
  { id: 'isfahan-ab', type: 'airbase', side: 'sideB', name: 'Isfahan 8th TAB', lat: 32.751, lon: 51.862, status: 'struck', note: 'IRIAF — F-14, Su-24 Fencer. Struck alongside nearby nuclear sites. HAS damaged' },
  { id: 'tabriz-ab', type: 'airbase', side: 'sideB', name: 'Tabriz AFB', lat: 38.134, lon: 46.240, status: 'struck', note: 'IRIAF NW sector — MiG-29, Su-35SE. Runways and shelters targeted by Tomahawk' },
  { id: 'shiraz-ab', type: 'airbase', side: 'sideB', name: 'Shiraz AFB', lat: 29.540, lon: 52.590, status: 'active', note: 'IRIAF — southern tactical fighter base. Not yet targeted — lower priority' },
  { id: 'bushehr-ab', type: 'airbase', side: 'sideB', name: 'Bushehr AB', lat: 28.948, lon: 50.835, status: 'active', note: 'Coastal air defense, maritime patrol. Avoided due to proximity to civilian NPP' },
  { id: 'bandar-ab', type: 'airbase', side: 'sideB', name: 'Bandar Abbas AB', lat: 27.218, lon: 56.168, status: 'struck', note: 'IRIAF/IRGC — Strait of Hormuz air cover. Struck by carrier-based F/A-18E/F' },
  { id: 'dezful-ab', type: 'airbase', side: 'sideB', name: 'Dezful AB', lat: 32.434, lon: 48.398, status: 'struck', note: 'IRIAF — western Iran fighter base. Struck by JASSM-ER to clear IAF corridor' },
  { id: 'nojeh-ab', type: 'airbase', side: 'sideB', name: 'Nojeh AB (Hamadan)', lat: 34.946, lon: 48.652, status: 'struck', note: 'IRIAF — Su-24 Fencer strike base. Runway and shelters targeted' },
  { id: 'omidiyeh-ab', type: 'airbase', side: 'sideB', name: 'Omidiyeh AB', lat: 30.835, lon: 49.536, status: 'degraded', note: 'IRIAF — Khuzestan sector. Partial damage to runway, some aircraft dispersed' },
  { id: 'chahbahar-ab', type: 'airbase', side: 'sideB', name: 'Chahbahar AB', lat: 25.443, lon: 60.382, status: 'active', note: 'IRIAF — Indian Ocean sector. Outside main strike corridor, not yet targeted' },

  // ══════════════════════════════════════════════════════════════════
  // IRANIAN PORTS / NAVAL BASES (IRGC NAVY + IRIN)
  // ══════════════════════════════════════════════════════════════════
  { id: 'bandar-port', type: 'port', side: 'sideB', name: 'Bandar Abbas Naval', lat: 27.183, lon: 56.268, status: 'struck', note: 'IRGC Navy HQ — fast-attack craft pens, AShM batteries struck by F/A-18E/F and Tomahawk. Major damage' },
  { id: 'jask-port', type: 'port', side: 'sideB', name: 'Jask Naval Base', lat: 25.654, lon: 57.770, status: 'struck', note: 'IRGC Navy forward base — AShM launchers targeted. Strait of Hormuz eastern approach' },
  { id: 'chabahar-port', type: 'port', side: 'sideB', name: 'Chabahar Port', lat: 25.296, lon: 60.643, status: 'active', note: 'Indian Ocean strategic port — IRIN. Not yet targeted' },
  { id: 'qeshm-port', type: 'port', side: 'sideB', name: 'Qeshm Island Base', lat: 26.754, lon: 55.902, status: 'struck', note: 'IRGC Navy — fast-attack craft pens and AShM sites struck. Dominates eastern Hormuz' },
  { id: 'abu-musa-port', type: 'port', side: 'sideB', name: 'Abu Musa Island', lat: 25.876, lon: 55.033, status: 'struck', note: 'IRGC Navy — AShM batteries and radar destroyed. Disputed island garrison' },
  { id: 'larak-port', type: 'port', side: 'sideB', name: 'Larak Island Base', lat: 26.858, lon: 56.348, status: 'degraded', note: 'IRGC Navy — Hormuz island chain. Mine warfare staging partially damaged' },
  { id: 'greater-tunb', type: 'port', side: 'sideB', name: 'Greater Tunb', lat: 26.267, lon: 55.282, status: 'active', note: 'IRGC — disputed island garrison. Surveillance outpost, lower priority' },
  { id: 'sirri-island', type: 'port', side: 'sideB', name: 'Sirri Island', lat: 25.910, lon: 54.540, status: 'active', note: 'IRGC Navy — western Gulf outpost. Oil platform defense, not yet targeted' },
  { id: 'bushehr-port', type: 'port', side: 'sideB', name: 'Bushehr Naval', lat: 28.920, lon: 50.820, status: 'active', note: 'IRIN — regular navy facility. Avoided due to civilian NPP proximity' },

  // ══════════════════════════════════════════════════════════════════
  // IRANIAN AIR DEFENSE (S-300, Bavar-373, Khordad, Sayyad)
  // ══════════════════════════════════════════════════════════════════
  { id: 'natanz-ad', type: 'airdefense', side: 'sideB', name: 'Natanz S-300', lat: 33.720, lon: 51.730, status: 'destroyed', rangeKm: 200, note: 'S-300PMU2 — FLAP LID radar destroyed by AARGM-ER in SEAD wave. Launchers intact, radar gone' },
  { id: 'isfahan-ad', type: 'airdefense', side: 'sideB', name: 'Isfahan 8th Shekari', lat: 32.700, lon: 51.650, status: 'destroyed', rangeKm: 200, note: 'S-300PMU2 + Bavar-373 collocated — both radars struck by F-35A AARGM-ER. Inoperable' },
  { id: 'tehran-bavar', type: 'airdefense', side: 'sideB', name: 'Tehran Bavar-373', lat: 35.750, lon: 51.450, status: 'degraded', rangeKm: 200, note: 'Bavar-373 — Meraj-4 AESA radar damaged. Launchers redeployed (Planet Labs imagery). Partial capability' },
  { id: 'tehran-khordad', type: 'airdefense', side: 'sideB', name: 'Tehran Khordad-15', lat: 35.650, lon: 51.250, status: 'struck', rangeKm: 75, note: 'Khordad-15 — TEL struck by Tomahawk. Mobile elements may have dispersed before impact' },
  { id: 'tabriz-ad', type: 'airdefense', side: 'sideB', name: 'Tabriz S-300', lat: 38.060, lon: 46.300, status: 'struck', rangeKm: 200, note: 'S-300PMU2 NW sector — engagement radar targeted by SEAD package. Damage under BDA' },
  { id: 'bushehr-ad', type: 'airdefense', side: 'sideB', name: 'Bushehr Khordad', lat: 28.900, lon: 50.880, status: 'active', rangeKm: 75, note: 'Khordad-15 — protecting civilian NPP. Not targeted to avoid nuclear contamination' },
  { id: 'fordow-ad', type: 'airdefense', side: 'sideB', name: 'Fordow Defense', lat: 34.880, lon: 51.590, status: 'destroyed', rangeKm: 200, note: 'S-300 battery destroyed in SEAD wave before B-2 MOP delivery on Fordow tunnels' },
  { id: 'shiraz-ad', type: 'airdefense', side: 'sideB', name: 'Shiraz Mersad', lat: 29.560, lon: 52.620, status: 'active', rangeKm: 40, note: 'Mersad system — lower priority. MIM-23 Hawk derivative, limited capability vs stealth' },

  // ══════════════════════════════════════════════════════════════════
  // IRANIAN NUCLEAR / MISSILE DEPOTS
  // ══════════════════════════════════════════════════════════════════
  { id: 'natanz-nuke', type: 'depot', side: 'sideB', name: 'Natanz FEP', lat: 33.725, lon: 51.735, status: 'struck', note: 'Underground centrifuge halls — 60% HEU. Hit by GBU-57 MOP. Seismic monitors detected deep detonations' },
  { id: 'fordow-nuke', type: 'depot', side: 'sideB', name: 'Fordow FEP', lat: 34.882, lon: 51.585, status: 'struck', note: 'Mountain facility 80m deep — 83.7% enriched uranium detected (2023). Tunnel entrance collapsed by MOP' },
  { id: 'isfahan-ucf', type: 'depot', side: 'sideB', name: 'Isfahan UCF', lat: 32.680, lon: 51.660, status: 'struck', note: 'UCF plant — UF6 production. Major fires and secondary explosions on satellite imagery' },
  { id: 'arak-reactor', type: 'depot', side: 'sideB', name: 'Arak Heavy Water', lat: 34.380, lon: 49.240, status: 'struck', note: 'IR-40 heavy water reactor — plutonium pathway. Struck by JASSM-ER' },
  { id: 'parchin-depot', type: 'depot', side: 'sideB', name: 'Parchin Complex', lat: 35.490, lon: 51.780, status: 'struck', note: 'Weapons research. Taleghan-2 destroyed by IDF Oct 2024. Struck again by F-35I GBU-31/39' },
  { id: 'ivanaki-depot', type: 'depot', side: 'sideB', name: 'Ivanaki "Rainbow"', lat: 35.300, lon: 52.300, status: 'unknown', note: 'SPND covert site — 1,000 hectares. Tritium/nuclear weapons R&D. Targeting status unclear' },
  { id: 'imam-ali-depot', type: 'depot', side: 'sideB', name: 'Imam Ali Base', lat: 34.500, lon: 45.500, status: 'struck', note: 'IRGC BM storage — underground tunnels. Struck by Tomahawk. TEL dispersal before impact' },
  { id: 'shahrud-depot', type: 'depot', side: 'sideB', name: 'Shahrud Missile Test', lat: 36.420, lon: 55.040, status: 'struck', note: 'IRGC missile development center — test stands and facilities hit by JASSM-ER' },
  { id: 'semnan-depot', type: 'depot', side: 'sideB', name: 'Semnan Space Launch', lat: 35.230, lon: 53.920, status: 'struck', note: 'Space launch / ICBM pathway — launch pads and integration buildings struck' },
  { id: 'saghand-mine', type: 'depot', side: 'sideB', name: 'Saghand Uranium Mine', lat: 32.313, lon: 55.530, status: 'active', note: 'Uranium ore mine — low military priority, not targeted in opening strikes' },
];

// ─── Occupied territory ───
// Air war — no ground occupation. Null removes the ugly green polygon wash.
export const OCCUPIED_TERRITORY = null;

// ─── Frontline segments ───
// None — air war has no ground frontlines. Removes drawn-on lines.
export const FRONTLINE_SEGMENTS = [];

// ─── Troop positions (NATO symbol overlay) ───
// Iranian forces only — coalition shown via US Installations / Fleet toggle.
export const TROOP_POSITIONS = [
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
    killed: { low: 12, high: 45, label: 'Coalition KIA 12–45 (missile/drone attacks on bases, Hezbollah rocket fire)' },
    wounded: { low: 80, high: 250, label: 'Coalition wounded from Iranian BM strikes on Gulf bases, Hezbollah rockets on northern Israel' },
    civilian: { killed: 35, label: '35+ Israeli civilian deaths from Hezbollah/Iran missile barrages' },
    aircraft: { lost: 2, label: '1 MQ-9 Reaper (IRGC SAM), 1 F/A-18E (operational loss, crew rescued)' },
    source: 'US DOD / IDF / OSINT',
  },
  sideB: {
    killed: { low: 1500, high: 4000, label: 'Iranian military KIA 1,500–4,000 (IRGC, IRIAF, Artesh, proxy forces)' },
    wounded: { low: 3000, high: 8000, label: 'Iranian military wounded (estimated)' },
    source: 'OSINT / satellite BDA / unverified reports',
  },
  civilian: {
    killed: { low: 300, high: 1200, label: 'Iranian civilian deaths 300–1,200 (collateral damage near military sites, proxy crossfire)' },
    note: 'Coalition maintains precision targeting doctrine. Civilian casualties concentrated near dual-use infrastructure and in areas where IRGC positioned assets near population centers. Hezbollah rocket fire has caused 35+ Israeli civilian deaths. Iraqi militia attacks causing civilian casualties in Baghdad.',
    source: 'Iranian Red Crescent / OCHA / OSINT (not independently verified)',
  },
  infrastructure: {
    nuclearFacilities: { struck: 5, label: 'Nuclear facilities struck (Natanz, Fordow, Isfahan, Arak, Parchin)' },
    irgcBases: { struck: 28, label: 'IRGC military installations struck or destroyed' },
    airDefense: { struck: 25, label: 'Air defense sites neutralized in SEAD/DEAD waves' },
    c2Nodes: { struck: 15, label: 'Command-and-control nodes struck (including IRGC senior leadership)' },
  },
  fogOfWar: 'High — conflict in early days. Figures are OSINT estimates subject to revision as BDA continues.',
  asOf: 'Ongoing — auto-updates from OSINT sources',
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
    destroyed: [
      { type: 'S-300PMU2', count: '3 of 4 battalions', note: 'Destroyed in SEAD/DEAD waves — radars hit by AARGM-ER, launchers by Tomahawk' },
      { type: 'Bavar-373', count: '2 of 3', note: 'Meraj-4 AESA radars destroyed. 1 partially operational (Tehran)' },
      { type: 'F-14AM Tomcat', count: '~18', note: 'Destroyed on ground at Mehrabad and Isfahan ABs. Few airborne survivors' },
      { type: 'MiG-29', count: '~14', note: 'Most destroyed in shelters or on runways during opening strikes' },
      { type: 'Su-35SE', count: '~8', note: 'Destroyed or damaged at Tabriz AB. Some may have been evacuated pre-strike' },
      { type: 'Emad MRBM', count: '~60 TELs', note: 'TELs struck in launch positions or destroyed in depots' },
      { type: 'Khordad-15', count: '4 of 6+', note: 'Mobile SAMs struck by Tomahawk. Some may have relocated pre-strike' },
    ],
    source: 'IISS Military Balance / OSINT / Satellite BDA',
  },
  asOf: 'Ongoing — updates from OSINT and BDA',
};

// ─── Command structure ───
export const COMMAND = {
  sideA: {
    title: 'Coalition Command — US CENTCOM / IDF / Allied Forces',
    keyCommanders: [
      // US
      { name: 'Donald Trump', role: 'Commander-in-Chief, US', status: 'active' },
      { name: 'Pete Hegseth', role: 'Secretary of Defense, US', status: 'active' },
      { name: 'Gen. Michael E. Kurilla', role: 'Commander, US CENTCOM', status: 'active' },
      { name: 'Lt. Gen. Alexus Grynkewich', role: 'Commander, USAFCENT / 9th Air Force', status: 'active' },
      { name: 'VADM George Wikoff', role: 'Commander, US 5th Fleet / NAVCENT', status: 'active' },
      // Israel
      { name: 'Benjamin Netanyahu', role: 'Prime Minister, Israel', status: 'active' },
      { name: 'Yoav Gallant', role: 'Defense Minister, Israel', status: 'active' },
      { name: 'Lt. Gen. Herzi Halevi', role: 'IDF Chief of General Staff', status: 'active' },
      { name: 'Maj. Gen. Tomer Bar', role: 'IAF Commander', status: 'active' },
      // UK
      { name: 'Adm. Sir Tony Radakin', role: 'UK Chief of Defence Staff — RAF ISR/tanker, RN escort ops', status: 'active' },
      // France
      { name: 'Gen. Thierry Burkhard', role: 'French CEMA — Charles de Gaulle CSG, Rafale ISR', status: 'active' },
      // Germany
      { name: 'Gen. Carsten Breuer', role: 'German Inspector General — Patriot batteries, logistics', status: 'active' },
      // Saudi Arabia
      { name: 'Crown Prince Mohammed bin Salman', role: 'Saudi defense lead — IAMD integration, basing', status: 'active' },
    ],
    totalPersonnel: '350+ combat aircraft (USAF, USN, IAF, RAF, AdA), 3 carrier strike groups (CVN-72, CVN-69, CDG R91), 12+ DDGs, 2 SSGNs, ISR/tanker fleet, Gulf state IAMD network',
  },
  sideB: {
    title: 'Iran / IRGC / Axis of Resistance',
    statusNote: 'SEVERE COMMAND DISRUPTION — Coalition decapitation strikes have killed or wounded most senior IRGC leadership within the first 48 hours. Chain of command fractured. Provincial IRGC commanders operating semi-autonomously.',
    keyCommanders: [
      // Status: killed, wounded, unknown, active, in-hiding
      { name: 'Ayatollah Ali Khamenei', role: 'Supreme Leader / CIC', status: 'unknown', note: 'Status unconfirmed — evacuated to hardened bunker before strikes. No public appearance since Feb 28. Unverified OSINT reports suggest may be wounded.' },
      { name: 'Masoud Pezeshkian', role: 'President', status: 'active', note: 'Broadcast defiant address from undisclosed location Mar 1. Civilian government partially functioning.' },
      { name: 'Maj. Gen. Hossein Salami', role: 'IRGC Commander-in-Chief', status: 'killed', note: 'KILLED — IRGC HQ Tehran struck by JASSM-ER in opening wave. Death confirmed by Iranian state media Mar 1.' },
      { name: 'Brig. Gen. Amir Ali Hajizadeh', role: 'IRGC Aerospace Force Commander', status: 'killed', note: 'KILLED — Missile command bunker struck by GBU-57 MOP. Body recovered. Confirmed by multiple OSINT sources.' },
      { name: 'RADM Alireza Tangsiri', role: 'IRGC Navy Commander', status: 'killed', note: 'KILLED — Bandar Abbas Naval HQ struck by Tomahawk/F-18 package. Confirmed by US CENTCOM.' },
      { name: 'Brig. Gen. Esmail Qaani', role: 'Quds Force Commander', status: 'wounded', note: 'WOUNDED — Quds Force HQ struck. Evacuated with critical injuries per Iranian sources. Command transferred to deputy.' },
      { name: 'Brig. Gen. Mohammad Reza Ashtiani', role: 'Defense Minister', status: 'unknown', note: 'Status unknown — MOD building in Tehran struck. No confirmation of death or survival.' },
      { name: 'Brig. Gen. Hamid Vahedi', role: 'IRIAF Commander', status: 'killed', note: 'KILLED — Mehrabad AFB command center destroyed in opening strike. IRIAF effectively leaderless.' },
      { name: 'Brig. Gen. Gholamreza Jalali', role: 'Passive Defense Organization Chief', status: 'killed', note: 'KILLED — Command node destroyed in C2 strike wave.' },
      // Proxy commanders
      { name: 'Hassan Nasrallah', role: 'Hezbollah Secretary-General', status: 'active', note: 'In deep hiding. Ordered full rocket barrage on northern Israel. IDF hunting.' },
      { name: 'Abdul-Malik al-Houthi', role: 'Houthi Leader', status: 'active', note: 'Ordered Red Sea anti-shipping campaign escalation. Operating from Sanaa.' },
      { name: 'Abu Fadak al-Muhammadawi', role: 'PMF Chief of Staff (Iraq)', status: 'active', note: 'Coordinating Iraqi militia rocket/drone attacks on coalition bases in Iraq.' },
    ],
    totalPersonnel: '~580,000 IRGC + ~350,000 Artesh (severely disrupted C2) + ~100,000 Hezbollah + ~30,000 Houthi + ~150,000 Iraqi PMF',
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
    total: 2500000,
    label: '2.5 million+ Iranians internally displaced — fleeing cities near military sites (Isfahan, Tehran suburbs, Bandar Abbas, Tabriz)',
    source: 'OCHA / Iranian Red Crescent (estimates)',
  },
  refugees: {
    total: 350000,
    label: '350,000+ refugees fleeing Iran — primarily to Turkey, Iraq (Kurdistan), Afghanistan, Pakistan',
    topCountries: [
      { country: 'Turkey', count: 150000 },
      { country: 'Iraq (KRG)', count: 80000 },
      { country: 'Pakistan', count: 60000 },
      { country: 'Afghanistan', count: 35000 },
      { country: 'Armenia/Azerbaijan', count: 25000 },
    ],
    source: 'UNHCR',
  },
  infrastructureDamage: {
    nuclearFacilities: '5 sites struck and confirmed damaged/destroyed (Natanz, Fordow, Isfahan, Arak, Parchin)',
    militaryBases: '28+ IRGC/IRIAF installations struck or destroyed',
    airDefense: '25+ SAM sites neutralized across Iran',
    c2Nodes: '15+ command-and-control centers destroyed (including IRGC HQ)',
    civilianInfrastructure: 'Collateral damage to power grid near military sites. Tehran experiencing rolling blackouts. Some water infrastructure affected.',
    israelNorth: '500,000+ Israeli civilians evacuated from northern border communities due to Hezbollah rocket fire',
    economicImpact: 'Oil at $135+/bbl. Strait of Hormuz commercial shipping halted. Global supply chain disruption. G7 releasing strategic reserves.',
    source: 'OCHA / OSINT / satellite imagery',
  },
  hunger: {
    label: 'WFP warning: 85M Iranians at risk of food insecurity as supply chains disrupted. Sanctions + war creating acute shortages in besieged cities.',
    source: 'WFP / FAO',
  },
  straitOfHormuz: {
    status: 'CLOSED to commercial traffic — IRGC mine warfare threat + coalition exclusion zone. Armed escort for essential shipping only. 20% of global oil supply disrupted.',
    source: 'US 5th Fleet / Lloyd\'s Maritime Intelligence',
  },
  asOf: 'Ongoing — auto-updates from OCHA/UNHCR/OSINT',
};

// ─── Territorial control / air supremacy status ───
export const TERRITORIAL_CONTROL = {
  airSupremacy: 'Coalition has achieved air supremacy over Iran — Iranian IADS destroyed or severely degraded. No effective air opposition.',
  nuclearProgram: 'All 5 major nuclear facilities struck and confirmed damaged/destroyed via satellite BDA. Natanz and Fordow tunnel complexes collapsed. Iran\'s nuclear breakout capability assessed as eliminated for years.',
  irgcCapability: 'IRGC command decapitated — most senior leadership killed. Remaining mobile TELs conducting sporadic ballistic missile launches but diminishing in frequency. Drone swarm capability partially intact.',
  straitOfHormuz: 'Contested — IRGC Navy fast-attack craft and mine warfare capabilities partially degraded but still dangerous. Coalition maintaining armed escort for essential shipping. Commercial transit halted.',
  iranianAirForce: 'IRIAF effectively destroyed — 80%+ of combat aircraft destroyed on ground in opening strikes. No air opposition to coalition since Day 1.',
  northernFront: 'ACTIVE — Hezbollah-Israel front fully engaged. IDF conducting operations in southern Lebanon. Heavy rocket/missile exchanges daily.',
  redSea: 'CONTESTED — Houthi anti-shipping attacks ongoing. USN/RN conducting daily intercepts. Commercial shipping diverted.',
  iraqFront: 'ACTIVE — PMF militia attacks on coalition bases daily. C-RAM and point defense systems engaged.',
  asOf: 'Ongoing — auto-updates from OSINT',
  source: 'US CENTCOM / OSINT / satellite imagery / GDELT',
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
    id: 'saudi-retaliation',
    name: 'Iran BM Strike on Saudi Arabia',
    lat: 24.71, lon: 46.68,
    date: '1 Mar 2026, ~03:00 UTC',
    result: 'Mostly intercepted — oil terminal fire',
    note: 'IRGC launched Emad and Sejjil BMs at Prince Sultan AB (Riyadh) and Dhahran oil terminal. Saudi Patriot PAC-3 intercepted most. One impact near Dhahran caused minor oil terminal fire, rapidly contained.',
    sideACommander: 'Saudi Royal Air Defense',
    sideBCommander: 'IRGC Aerospace Force',
    sideATroops: 'Patriot PAC-3 MSE, Aegis ships',
    sideBTroops: 'IRGC Missile TEL units',
    sideAEquipment: 'Patriot PAC-3 MSE',
    sideBEquipment: 'Emad MRBM, Sejjil-2',
    sideACasualties: '3 injured (debris)',
    sideBCasualties: 'N/A',
    significance: 'Iran targeting Saudi oil infrastructure threatens global energy supply',
  },
  {
    id: 'bahrain-retaliation',
    name: 'Iran BM Strike on Bahrain',
    lat: 26.23, lon: 50.59,
    date: '1 Mar 2026, ~02:45 UTC',
    result: 'Intercepted — minor debris',
    note: 'Fateh-110 and Khalij Fars AShBMs targeting US 5th Fleet HQ at NSA Bahrain. SM-3 and Patriot intercepted all inbound. Debris caused minor damage to port facilities.',
    sideACommander: 'USN 5th Fleet / NAVCENT',
    sideBCommander: 'IRGC Aerospace Force',
    sideATroops: 'Aegis BMD, Patriot',
    sideBTroops: 'IRGC coastal TELs',
    sideAEquipment: 'SM-3, Patriot PAC-3',
    sideBEquipment: 'Fateh-110, Khalij Fars ASBM',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'N/A',
    significance: 'Attack on US 5th Fleet HQ directly challenges US naval presence in the Gulf',
  },
  {
    id: 'turkey-drone-strike',
    name: 'Shahed Drone Swarm — Turkey',
    lat: 37.00, lon: 35.43,
    date: '1 Mar 2026, ~06:00 UTC',
    result: 'Mostly intercepted — 3 impacts',
    note: '50+ Shahed-136 one-way drones launched from NW Iran targeting Incirlik AB. Turkish F-16s and Korkut CIWS intercepted most. 3 impacts on base perimeter — limited structural damage, 2 injuries.',
    sideACommander: 'Turkish Air Force / NATO',
    sideBCommander: 'IRGC Drone Command',
    sideATroops: 'F-16 CAP, Korkut SPAAG, HAWK',
    sideBTroops: 'IRGC Drone Corps',
    sideAEquipment: 'F-16C/D, Korkut, MIM-23 HAWK',
    sideBEquipment: 'Shahed-136 OWA drones',
    sideACasualties: '2 injured',
    sideBCasualties: 'N/A',
    significance: 'Iran strikes NATO territory — Article 5 consultation triggered',
  },
  {
    id: 'jordan-retaliation',
    name: 'Iran BM Strike on Jordan',
    lat: 32.35, lon: 36.78,
    date: '1 Mar 2026, ~03:30 UTC',
    result: 'Intercepted — debris damage',
    note: 'Fateh-313 and Zolfaghar BMs targeting Muwaffaq al-Salti AB. US Patriot and Jordanian NASAMS intercepted. Debris impacted near runway — operations resumed within hours.',
    sideACommander: 'RJAF / US CENTCOM',
    sideBCommander: 'IRGC Aerospace Force',
    sideATroops: 'Patriot, NASAMS',
    sideBTroops: 'IRGC western TELs',
    sideAEquipment: 'Patriot PAC-3, NASAMS',
    sideBEquipment: 'Fateh-313, Zolfaghar',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'N/A',
    significance: 'Jordan staging area targeted to disrupt coalition F-15E deep strike corridor',
  },
  {
    id: 'cyprus-cruise',
    name: 'Cruise Missile Strike — Cyprus',
    lat: 34.59, lon: 32.99,
    date: '1 Mar 2026, ~05:00 UTC',
    result: 'Intercepted — Royal Navy engagement',
    note: 'Soumar/Hoveyzeh cruise missiles launched via Syrian airspace at RAF Akrotiri. HMS Diamond (Type 45) Sea Viper and RAF Typhoons intercepted all. UK invoked mutual defense commitments.',
    sideACommander: 'Royal Navy / RAF',
    sideBCommander: 'IRGC Aerospace Force',
    sideATroops: 'HMS Diamond, RAF Typhoons',
    sideBTroops: 'IRGC cruise missile TELs',
    sideAEquipment: 'Sea Viper, AMRAAM, Aster-30',
    sideBEquipment: 'Soumar LACM, Hoveyzeh LACM',
    sideACasualties: 'None',
    sideBCasualties: 'N/A',
    significance: 'First Iranian attack on European sovereign territory — major escalation',
  },
  {
    id: 'diego-garcia-irbm',
    name: 'Sejjil-3 Strike — Diego Garcia',
    lat: -7.32, lon: 72.41,
    date: '1 Mar 2026, ~04:15 UTC',
    result: 'Intercepted at midcourse',
    note: 'Long-range Sejjil-3 IRBM salvo from southern Iran targeting B-2 staging at Diego Garcia. USS Shiloh Aegis BMD and SM-3 Block IIA intercepted at midcourse. Demonstrates IRGC extended-range capability.',
    sideACommander: 'USN Aegis BMD',
    sideBCommander: 'IRGC Aerospace Force',
    sideATroops: 'USS Shiloh CG-67, SM-3 Block IIA',
    sideBTroops: 'IRGC southern TELs',
    sideAEquipment: 'SM-3 Block IIA, Aegis BMD',
    sideBEquipment: 'Sejjil-3 IRBM (~4,000 km range)',
    sideACasualties: 'None',
    sideBCasualties: 'TEL units targeted in counter-fire',
    significance: 'Longest-range Iranian strike attempt — shows IRBM capability threatening Indian Ocean',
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
// None — drawn-on lines looked crude at every zoom level.
export const FORTIFICATION_LINES = [];

// ─── Attack vectors (strike corridors) ───
// Coordinates are start/end (or start/waypoints/end) — great-circle arcs
// are generated automatically in the overlay using d3-geo geoInterpolate.
export const ATTACK_VECTORS = [
  {
    id: 'av-tomahawk-arabian',
    label: 'Tomahawk Salvo — Arabian Sea',
    type: 'cruise-missile',
    coordinates: [[62.0, 22.5], [51.73, 33.72]],   // Arabian Sea → Natanz
    note: '800+ Tomahawk Block V from DDGs and SSGN Ohio — primary opening salvo targeting IADS and C2',
  },
  {
    id: 'av-b2-diego',
    label: 'B-2 Spirit — Diego Garcia',
    type: 'bomber',
    coordinates: [[72.41, -7.32], [60.0, 20.0], [51.59, 34.88]],  // Diego Garcia → Arabian Sea waypoint → Fordow
    note: 'B-2A stealth bombers carrying GBU-57 MOP bunker busters — targeting underground nuclear facilities',
  },
  {
    id: 'av-iaf-f35',
    label: 'IAF F-35I Adir Corridor',
    type: 'stealth-strike',
    coordinates: [[35.18, 31.25], [42.0, 33.5], [51.78, 35.49]],  // Nevatim → Iraqi airspace → Parchin
    note: 'IAF F-35I package via Jordanian/Iraqi airspace — precision strike on nuclear and weapons research sites',
  },
  {
    id: 'av-carrier-lincoln',
    label: 'CSG Lincoln — Carrier Strike',
    type: 'naval-air',
    coordinates: [[58.5, 23.0], [56.27, 27.19]],   // Arabian Sea → Bandar Abbas
    note: 'F/A-18E/F Super Hornets from CVN-72 — strikes on IRGC Navy HQ and Strait of Hormuz AShM sites',
  },
  {
    id: 'av-b1b-jassm',
    label: 'B-1B JASSM-ER Corridor',
    type: 'cruise-missile',
    coordinates: [[44.0, 33.5], [51.66, 32.68]],    // Iraqi airspace → Isfahan UCF
    note: 'B-1B Lancers launching 288+ JASSM-ER stand-off cruise missiles from Iraqi airspace',
  },
  {
    id: 'av-irgc-retaliation',
    label: 'IRGC BM Retaliation',
    type: 'ballistic-retaliation',
    coordinates: [[48.50, 34.80], [51.32, 25.12]],  // Kermanshah → Al Udeid
    note: 'IRGC retaliatory ballistic missile salvo — Emad and Kheibar Shekan toward coalition bases in Gulf',
  },
  {
    id: 'av-b52-calcm',
    label: 'B-52H CALCM — Al Udeid',
    type: 'bomber',
    coordinates: [[51.32, 25.12], [50.0, 29.5], [52.0, 33.7]],  // Al Udeid → waypoint → central Iran
    note: 'B-52H Stratofortress launching CALCM and JDAM from stand-off range over the Persian Gulf',
  },
  {
    id: 'av-slcm-gulf',
    label: 'SSN SLCM — Persian Gulf',
    type: 'cruise-missile',
    coordinates: [[52.0, 26.5], [51.73, 33.72]],  // Persian Gulf → Natanz
    note: 'Virginia-class SSN Tomahawk submarine-launched cruise missiles from Persian Gulf station',
  },
  {
    id: 'av-irgc-bm-israel',
    label: 'IRGC BM — Toward Israel',
    type: 'ballistic-retaliation',
    coordinates: [[52.0, 33.5], [42.0, 33.0], [34.78, 32.08]],  // Central Iran → Iraq → Tel Aviv
    note: 'IRGC Fattah-2 HGV and Kheibar Shekan salvo toward Israel — Arrow-3 engagement',
  },
  {
    id: 'av-shahed-swarm',
    label: 'Shahed-136 Drone Swarm',
    type: 'cruise-missile',
    coordinates: [[48.35, 33.90], [44.5, 33.0], [47.99, 29.38]],  // W. Iran → Iraq → Kuwait
    note: '200+ Shahed-136 one-way attack drones targeting coalition bases in Iraq and Gulf states',
  },
  {
    id: 'av-f15e-jordan',
    label: 'F-15E — Muwaffaq al-Salti',
    type: 'stealth-strike',
    coordinates: [[36.78, 32.35], [42.0, 33.5], [51.73, 33.72]],  // Jordan → Iraq → Natanz
    note: 'F-15E Strike Eagles from Muwaffaq al-Salti AB Jordan — deep strike with GBU-28',
  },
  // ═══════════════════════════════════════
  // IRANIAN RETALIATION — strikes on 11 countries
  // ═══════════════════════════════════════
  {
    id: 'av-irgc-bm-saudi',
    label: 'IRGC BM — Riyadh / Dhahran',
    type: 'ballistic-retaliation',
    coordinates: [[52.0, 33.5], [49.0, 28.0], [46.68, 24.71]],  // Central Iran → waypoint → Riyadh PSAB
    note: 'Emad and Sejjil BMs targeting Prince Sultan AB and Dhahran oil terminal — Saudi Patriot engaged, some impacts near oil infra',
  },
  {
    id: 'av-irgc-bm-bahrain',
    label: 'IRGC BM — Bahrain 5th Fleet',
    type: 'ballistic-retaliation',
    coordinates: [[52.0, 27.5], [50.59, 26.23]],  // Southern Iran → Manama
    note: 'Fateh-110 and Khalij Fars AShBMs targeting US 5th Fleet HQ NSA Bahrain — Patriot and ship-based SM-3 intercepts',
  },
  {
    id: 'av-irgc-bm-uae',
    label: 'IRGC BM — Al Dhafra AB',
    type: 'ballistic-retaliation',
    coordinates: [[55.0, 27.0], [54.65, 24.45]],  // Strait area → Abu Dhabi
    note: 'Kheibar Shekan and Emad targeting Al Dhafra AB and Jebel Ali port — THAAD and Patriot intercepts, minor damage',
  },
  {
    id: 'av-irgc-drone-turkey',
    label: 'Shahed Swarm — SE Turkey',
    type: 'cruise-missile',
    coordinates: [[45.0, 37.0], [39.0, 37.5], [35.43, 37.0]],  // NW Iran → waypoint → Incirlik area
    note: 'Shahed-136 one-way attack drones targeting Incirlik AB and Diyarbakir — Turkish F-16 and Korkut CIWS intercepts, some impacts',
  },
  {
    id: 'av-irgc-bm-jordan',
    label: 'IRGC BM — Jordan ABs',
    type: 'ballistic-retaliation',
    coordinates: [[48.35, 33.90], [42.0, 33.0], [36.78, 32.35]],  // Kermanshah → Iraq → Muwaffaq al-Salti
    note: 'Fateh-313 and Zolfaghar targeting Muwaffaq al-Salti AB — Patriot intercepts, limited debris damage',
  },
  {
    id: 'av-irgc-cruise-cyprus',
    label: 'Cruise Missiles — RAF Akrotiri',
    type: 'cruise-missile',
    coordinates: [[45.0, 35.5], [38.0, 35.0], [32.99, 34.59]],  // W Iran → Med → Cyprus
    note: 'Soumar/Hoveyzeh cruise missiles via Syrian airspace targeting RAF Akrotiri — Royal Navy and RAF Typhoon intercepts',
  },
  {
    id: 'av-irgc-bm-diego',
    label: 'Sejjil-3 — Diego Garcia',
    type: 'ballistic-retaliation',
    coordinates: [[57.5, 25.5], [65.0, 10.0], [72.41, -7.32]],  // Jask → Indian Ocean → Diego Garcia
    note: 'Long-range Sejjil-3 IRBM salvo targeting B-2 staging at Diego Garcia — SM-3 Block IIA Aegis engagement at midcourse',
  },
  {
    id: 'av-irgc-bm-iraq',
    label: 'IRGC BM — Erbil / Al Asad',
    type: 'ballistic-retaliation',
    coordinates: [[48.5, 34.8], [44.01, 36.19]],  // Kermanshah → Erbil
    note: 'Fateh-313 and Qiam targeting US forces at Erbil and Al Asad AB — C-RAM and Patriot intercepts, some impacts',
  },
  // ─── Proxy attack corridors ───
  {
    id: 'av-hezbollah-barrage',
    label: 'Hezbollah Rocket Barrage',
    type: 'ballistic-retaliation',
    coordinates: [[35.5, 33.85], [35.0, 33.0], [34.78, 32.08]],  // S Lebanon → N Israel → Tel Aviv area
    note: '2,000+ rockets since Day 1 — Fateh-110 PGMs, Burkan-3, Zelzal toward Haifa, Safed, Tiberias, and deep strikes at Tel Aviv',
  },
  {
    id: 'av-houthi-asbm',
    label: 'Houthi AShBM — Red Sea',
    type: 'ballistic-retaliation',
    coordinates: [[44.21, 15.35], [42.5, 18.0], [40.5, 14.5]],  // Sana'a → Red Sea → Bab el-Mandeb
    note: 'Houthi anti-ship ballistic missiles and cruise missiles targeting coalition naval vessels and commercial shipping in Red Sea',
  },
];

// ─── International response ───
export const INTERNATIONAL_RESPONSE = {
  unitedStates: 'President Trump: "Operation Iron Resolve will permanently end Iran\'s nuclear threat and the Axis of Resistance." US deploying 3rd carrier strike group. Congress briefed under War Powers Act.',
  israel: 'PM Netanyahu: "This is a war for Israel\'s survival." IDF Northern Command engaged in full-scale combat with Hezbollah. Arrow-3 intercepting Iranian BMs daily.',
  unitedKingdom: 'UK joined coalition with RAF Voyager tankers, Rivet Joint ISR, and Royal Navy escorts in Persian Gulf. PM authorized combat support under AUKUS/bilateral agreements.',
  france: 'France deployed Charles de Gaulle carrier strike group to eastern Mediterranean. Rafale fighters conducting ISR missions. Macron: "We stand with our allies against nuclear proliferation."',
  germany: 'Germany deploying additional Patriot air defense batteries to Gulf states. Bundeswehr logistics support authorized. Scholz: "We will not allow Iran to destabilize the region."',
  saudiArabia: 'Saudi Arabia now openly participating — integrated air/missile defense with US THAAD/Patriot. Granted full basing and overflight. Crown Prince MBS: "Iran\'s aggression threatens all Gulf states."',
  uae: 'UAE providing Al Dhafra AB as major coalition hub. UAE air defense integrated with coalition network. Deployed F-35 support infrastructure.',
  russia: 'Kremlin condemned strikes as "act of aggression" — Putin convened emergency Security Council. Deployed additional naval assets to eastern Mediterranean. Warned of "unpredictable consequences."',
  china: 'Beijing demanding immediate ceasefire. Evacuating Chinese nationals from Iran. Warned of "catastrophic impact on global energy supply." Diplomatic efforts at UN ongoing.',
  unitedNations: 'Multiple UNSC emergency sessions — Russia/China ceasefire resolutions vetoed by US/UK/France. UNHCR activating regional refugee response. IAEA unable to access struck nuclear sites.',
  turkey: 'Erdogan condemned strikes, closed Turkish airspace to coalition overflights, reinforced Iranian border. 50,000+ Iranian refugees arriving at Turkish border crossings.',
  hezbollah: 'ACTIVE — Hezbollah launched 2,000+ rockets and missiles at northern Israel since Mar 1. IDF conducting counter-battery operations in southern Lebanon.',
  houthis: 'ACTIVE — Intensified Red Sea anti-shipping campaign. Multiple AShBM launches at coalition vessels and commercial shipping in Bab el-Mandeb.',
  iraqiMilitias: 'ACTIVE — IRGC-backed PMF launching daily rocket and drone attacks at coalition bases in Iraq (Al Asad, Erbil, Ain al-Assad).',
  oilMarkets: 'Brent crude at $135+/barrel and rising. Strait of Hormuz shipping halted. Global recession fears mounting. G7 coordinating strategic petroleum reserve release.',
  globalProtests: 'Massive anti-war protests worldwide — Tehran (millions), Baghdad, Beirut, Istanbul, London, Berlin, Paris, New York, Jakarta. Pro-coalition rallies in Tel Aviv, Riyadh.',
  asOf: 'Ongoing',
};

// ─── Contested zones (strategic chokepoints under threat) ───
export const CONTESTED_ZONES = [
  {
    id: 'hormuz-strait',
    name: 'Strait of Hormuz',
    label: 'CONTESTED',
    note: 'Critical oil transit chokepoint — IRGC Navy deploying fast-attack craft, mines, and AShM batteries',
    coordinates: [
      [55.5, 26.8],
      [56.8, 26.8],
      [57.1, 26.2],
      [56.7, 25.6],
      [56.0, 25.4],
      [55.2, 25.8],
      [55.0, 26.3],
      [55.5, 26.8],
    ],
  },
];

// ─── Exclusion zones (declared military zones) ───
export const EXCLUSION_ZONES = [
  {
    id: 'maritime-exclusion-pg',
    name: 'Maritime Exclusion Zone',
    type: 'maritime',
    label: 'MARITIME EXCLUSION',
    note: 'Coalition-declared maritime exclusion zone — all non-coalition shipping warned to divert',
    coordinates: [
      [49.0, 28.5], [56.5, 28.5], [57.5, 26.0], [56.5, 24.5],
      [54.0, 24.0], [50.0, 24.5], [49.0, 26.5], [49.0, 28.5],
    ],
  },
  {
    id: 'no-fly-zone-iran',
    name: 'No-Fly Zone — Iran',
    type: 'nofly',
    label: 'NO-FLY ZONE',
    note: 'Coalition-enforced no-fly zone over Iranian territory — all non-coalition aircraft prohibited',
    coordinates: [
      [44.0, 39.8], [48.5, 39.8], [55.0, 38.0], [61.0, 37.0],
      [63.0, 34.0], [63.0, 27.0], [57.5, 25.3], [54.0, 24.8],
      [50.5, 25.5], [48.5, 27.5], [45.0, 31.0], [44.0, 35.5],
      [44.0, 39.8],
    ],
  },
];

// ─── CAP orbits (airborne command / refueling / ISR patterns) ───
export const CAP_ORBITS = [
  { id: 'awacs-e3-iraq', name: 'E-3 AWACS', type: 'awacs', center: [44.5, 33.0], radiusKm: 120, note: 'Air battle management over Iraq' },
  { id: 'tanker-kc46-saudi', name: 'KC-46 Tanker', type: 'tanker', center: [46.0, 27.5], radiusKm: 150, note: 'Aerial refueling — sustaining deep-strike sorties' },
  { id: 'e2d-arabian', name: 'E-2D Hawkeye', type: 'awacs', center: [59.0, 22.0], radiusKm: 100, note: 'Carrier AEW&C — CSG Lincoln coordination' },
  { id: 'reaper-isr', name: 'MQ-9 Reaper ISR', type: 'isr', center: [52.5, 33.0], radiusKm: 60, note: 'Persistent ISR over central Iran' },
];

// ─── Proxy threat activation markers ───
export const PROXY_THREATS = [
  {
    id: 'proxy-hezbollah',
    name: 'Hezbollah',
    subtitle: 'ACTIVE — 2,000+ rockets fired',
    lat: 33.85, lon: 35.5,
    threatTarget: [34.78, 32.08],
    status: 'active',
    note: 'FULLY ACTIVE — Hezbollah launched 2,000+ rockets and missiles at northern Israel since Mar 1. Precision-guided Fateh-110 and Burkan missiles targeting Haifa, Safed, Tiberias. IDF conducting counter-battery and airstrikes in southern Lebanon. 500,000+ Israeli civilians evacuated from north.',
  },
  {
    id: 'proxy-houthi',
    name: 'Houthi Forces',
    subtitle: 'ACTIVE — Red Sea blockade',
    lat: 15.35, lon: 44.21,
    threatTarget: [42.5, 14.5],
    status: 'active',
    note: 'FULLY ACTIVE — Intensified Red Sea anti-shipping campaign. AShBM and cruise missile launches at coalition warships and commercial vessels in Bab el-Mandeb. Multiple ships damaged. USN/RN engaging with SM-6 and ESSM. Commercial shipping diverted around Cape of Good Hope.',
  },
  {
    id: 'proxy-iraqi-militia',
    name: 'Iraqi Shia Militias (PMF)',
    subtitle: 'ACTIVE — daily attacks',
    lat: 33.3, lon: 44.4,
    threatTarget: [47.99, 29.38],
    status: 'active',
    note: 'FULLY ACTIVE — Kata\'ib Hezbollah, Asa\'ib Ahl al-Haq, and other IRGC-backed PMF factions launching daily rocket and one-way drone attacks at coalition bases (Al Asad, Erbil, Ain al-Assad). Coalition C-RAM and Iron Dome batteries intercepting most attacks. Iraqi government unable to restrain militias.',
  },
  {
    id: 'proxy-hamas',
    name: 'Hamas — Gaza',
    subtitle: 'ACTIVE — rocket fire',
    lat: 31.5, lon: 34.47,
    threatTarget: [34.78, 31.8],
    status: 'active',
    note: 'ACTIVE — Hamas remnants launching rockets from Gaza at southern Israel. Iron Dome intercepting. IDF conducting strikes on launch sites. Low-intensity compared to Hezbollah front but forcing IDF to maintain southern deployments.',
  },
  {
    id: 'proxy-syria-militias',
    name: 'Syrian IRGC Proxies',
    subtitle: 'ACTIVE — Golan attacks',
    lat: 33.5, lon: 36.3,
    threatTarget: [35.8, 32.8],
    status: 'active',
    note: 'IRGC-affiliated militias in Syria launching rockets and drones at Israeli Golan Heights positions. IDF and coalition striking launch sites in eastern Syria.',
  },
];

// ─── Carrier strike groups and naval task forces ───
export const CARRIER_GROUPS = [
  {
    id: 'csg-lincoln',
    name: 'CSG LINCOLN',
    fullName: 'USS Abraham Lincoln (CVN-72) CSG',
    lat: 23.0, lon: 58.5,
    type: 'carrier',
    country: 'us',
    note: 'Carrier Strike Group 3 — F/A-18E/F, E-2D, CG-52 escorts, 3x DDG',
  },
  {
    id: 'csg-eisenhower',
    name: 'CSG IKE',
    fullName: 'USS Dwight D. Eisenhower (CVN-69) CSG',
    lat: 21.5, lon: 62.0,
    type: 'carrier',
    country: 'us',
    note: 'Carrier Strike Group 2 — Arabian Sea reserve, Tomahawk strike capability',
  },
  {
    id: 'ssgn-ohio',
    name: 'SSGN OHIO',
    fullName: 'USS Ohio (SSGN-726)',
    lat: 22.0, lon: 60.0,
    type: 'submarine',
    country: 'us',
    note: 'Guided-missile submarine — 154 Tomahawk TLAM tubes, covert strike platform',
  },
  {
    id: 'ess-bataan',
    name: 'ESG BATAAN',
    fullName: 'USS Bataan (LHD-5) ESG',
    lat: 25.8, lon: 52.5,
    type: 'amphibious',
    country: 'us',
    note: 'Expeditionary Strike Group — 26th MEU embarked, MV-22 Osprey, AH-1Z',
  },
  // ── French Marine Nationale ──
  {
    id: 'csg-cdg',
    name: 'CSG CDG',
    fullName: 'FS Charles de Gaulle (R91) CSG',
    lat: 34.2, lon: 33.5,
    type: 'carrier',
    country: 'fr',
    note: 'Carrier Strike Group — Rafale-M, E-2C Hawkeye, Horizon-class escorts (Chevalier Paul, Forbin), FREMM Aquitaine',
  },
  {
    id: 'fns-alsace',
    name: 'FNS ALSACE',
    fullName: 'FS Alsace (D656) FREMM',
    lat: 26.0, lon: 54.0,
    type: 'frigate',
    country: 'fr',
    note: 'FREMM multi-mission frigate — Aster-15/30, Exocet MM40, Persian Gulf escort duties',
  },
  // ── Royal Navy ──
  {
    id: 'hms-qe',
    name: 'HMS QE CSG',
    fullName: 'HMS Queen Elizabeth (R08) CSG',
    lat: 33.8, lon: 32.0,
    type: 'carrier',
    country: 'uk',
    note: 'Carrier Strike Group — F-35B Lightning II, Merlin HM2, Type 45 (HMS Defender) and Type 23 escorts',
  },
  {
    id: 'hms-diamond',
    name: 'HMS DIAMOND',
    fullName: 'HMS Diamond (D34) Type 45',
    lat: 34.5, lon: 33.2,
    type: 'destroyer',
    country: 'uk',
    note: 'Type 45 destroyer — Sea Viper / Aster-30, intercepted Iranian cruise missiles targeting RAF Akrotiri',
  },
  {
    id: 'hms-astute',
    name: 'HMS ASTUTE',
    fullName: 'HMS Astute (S119) SSN',
    lat: 27.0, lon: 57.5,
    type: 'submarine',
    country: 'uk',
    note: 'Astute-class SSN — Tomahawk TLAM, Spearfish torpedoes, Strait of Hormuz patrol',
  },
];

// ─── Strategic chokepoints ───
export const STRATEGIC_CHOKEPOINTS = [
  { id: 'hormuz', name: 'Strait of Hormuz', lat: 26.6, lon: 56.3, note: '21M bbl/day — ~20% global oil transit. IRGC mine threat + fast-attack boats. Partially contested' },
  { id: 'bab-el-mandeb', name: 'Bab el-Mandeb', lat: 12.6, lon: 43.3, note: '4.8M bbl/day. Houthi AShBM/drone attacks on commercial shipping. Insurance rates 10x' },
  { id: 'suez', name: 'Suez Canal', lat: 30.58, lon: 32.35, note: '~12% global trade. Major rerouting via Cape of Good Hope due to Red Sea threat' },
  { id: 'bosphorus', name: 'Turkish Straits', lat: 41.07, lon: 29.05, note: 'Russian Black Sea Fleet transit point. Montreux Convention restricts warship passage' },
];

// ─── Oil/energy infrastructure ───
export const ENERGY_INFRASTRUCTURE = [
  { id: 'ras-tanura', name: 'Ras Tanura', lat: 26.64, lon: 50.17, status: 'at-risk', note: "Saudi Arabia's largest oil terminal — ~6.5M bbl/day capacity. In Iranian BM range" },
  { id: 'kharg-island', name: 'Kharg Island', lat: 29.23, lon: 50.33, status: 'operational', note: "Iran's primary oil export terminal — ~90% of Iranian exports. Coalition has not targeted (civilian)" },
  { id: 'abqaiq', name: 'Abqaiq', lat: 25.94, lon: 49.68, status: 'at-risk', note: "World's largest oil processing facility. Previously targeted by Houthis in 2019" },
  { id: 'fujairah', name: 'Fujairah', lat: 25.12, lon: 56.33, status: 'operational', note: 'UAE — oil storage hub, bunkering port. Alternative to Strait of Hormuz routing' },
];

// ─── GPS interference / jamming zones ───
// Sources: OPSGROUP GPS spoofing reports, NBAA advisories, Eurocontrol GPS outage areas
export const GPS_INTERFERENCE_ZONES = [
  {
    id: 'gps-jam-iran-central',
    name: 'IRGC GPS Denial Zone — Central Iran',
    type: 'jamming',
    center: [52.0, 33.5],
    radiusKm: 350,
    note: 'IRGC electronic warfare — GPS L1/L2 jamming from mobile EW platforms. Affecting coalition JDAM/GPS-guided munitions accuracy. Coalition switching to INS/terrain-matching backup.',
    status: 'active',
  },
  {
    id: 'gps-jam-hormuz',
    name: 'Strait of Hormuz GPS Spoofing',
    type: 'spoofing',
    center: [56.2, 26.5],
    radiusKm: 180,
    note: 'IRGC Navy GPS spoofing — maritime vessels reporting false position data. Ships diverted into Iranian waters. Coalition vessels using MILS/INS navigation.',
    status: 'active',
  },
  {
    id: 'gps-jam-west-iran',
    name: 'Western Iran EW Corridor',
    type: 'jamming',
    center: [47.5, 34.0],
    radiusKm: 200,
    note: 'IRGC electronic warfare blocking GPS over Kermanshah–Kurdistan launch corridor. Attempting to degrade coalition precision strike capability.',
    status: 'degraded',
  },
  {
    id: 'gps-jam-tehran',
    name: 'Tehran GPS Denial Bubble',
    type: 'jamming',
    center: [51.4, 35.7],
    radiusKm: 120,
    note: 'Dense GPS jamming around Tehran — protecting leadership bunkers and remaining C2 infrastructure. Coalition using SAR-guided weapons as countermeasure.',
    status: 'active',
  },
];

// ─── NOTAM / Airspace closure areas ───
export const AIRSPACE_CLOSURES = [
  { id: 'notam-iran', code: 'OIXX', name: 'Iran FIR', status: 'closed', note: 'NOTAM A0147/26 — Iranian airspace CLOSED to all civil traffic. Coalition no-fly zone enforced', since: '2026-02-28T19:00:00Z' },
  { id: 'notam-iraq-w', code: 'ORBB', name: 'Baghdad FIR (West)', status: 'restricted', note: 'NOTAM A0198/26 — Western Iraqi airspace restricted FL000-UNL. Active military corridor', since: '2026-02-28T18:55:00Z' },
  { id: 'notam-gulf', code: 'OBBB', name: 'Bahrain FIR', status: 'restricted', note: 'NOTAM A0062/26 — Persian Gulf upper airspace restricted. Missile defense operations', since: '2026-02-28T20:00:00Z' },
  { id: 'notam-oman', code: 'OOMM', name: 'Muscat FIR', status: 'restricted', note: 'NOTAM A0034/26 — Gulf of Oman airspace partially restricted. Military ISR operations', since: '2026-02-28T21:00:00Z' },
  { id: 'notam-med', code: 'LCCC', name: 'Nicosia FIR', status: 'restricted', note: 'NOTAM A0089/26 — Eastern Mediterranean restricted areas active. RAF Akrotiri defense zone', since: '2026-03-01T05:00:00Z' },
];

// ─── Satellite ISR passes ───
export const ISR_ASSETS = [
  { id: 'sat-kh11-1', name: 'KH-11 Block V', type: 'satellite', orbit: 'LEO', alt: '250 km', revisit: '~2 hr', note: 'NRO electro-optical — 10cm resolution. Real-time BDA over Iran' },
  { id: 'sat-lacrosse', name: 'Lacrosse/Onyx SAR', type: 'satellite', orbit: 'LEO', alt: '700 km', revisit: '~4 hr', note: 'NRO synthetic aperture radar — all-weather imaging through clouds/smoke' },
  { id: 'sat-mentor', name: 'Mentor/Orion SIGINT', type: 'satellite', orbit: 'GEO', alt: '36,000 km', revisit: 'continuous', note: 'NRO SIGINT — intercepting Iranian military communications and radar emissions' },
  { id: 'rq4-global-hawk', name: 'RQ-4 Global Hawk', type: 'hale-uav', orbit: 'HALE', alt: '18 km', revisit: '24+ hr loiter', note: 'USAF HALE ISR — persistent EO/IR/SAR surveillance over Iranian theater' },
  { id: 'sat-planet', name: 'Planet SkySat', type: 'commercial', orbit: 'LEO', alt: '500 km', revisit: '~6 hr', note: 'Commercial — OSINT analysts using for independent BDA verification' },
];
