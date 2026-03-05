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
  // Iraqi cities — theater of proxy strikes and IRGC-backed militia activity
  { id: 'baghdad', name: 'Baghdad', lat: 33.31, lon: 44.37, country: 'neutral', note: 'Iraq capital — Green Zone, US Embassy under threat. Iranian-backed PMF militia presence' },
  { id: 'mosul', name: 'Mosul', lat: 36.34, lon: 43.15, country: 'neutral', note: 'Northern Iraq — strategic crossroads, IRGC proxy staging area' },
  { id: 'basra', name: 'Basra', lat: 30.51, lon: 47.81, country: 'neutral', note: 'Southern Iraq — oil hub, Kataib Hezbollah activity, near Iranian border' },
  { id: 'kirkuk', name: 'Kirkuk', lat: 35.47, lon: 44.39, country: 'neutral', note: 'Northern Iraq — oil fields, contested Kurdish/Iraqi control' },
  { id: 'tikrit', name: 'Tikrit', lat: 34.60, lon: 43.67, country: 'neutral', note: 'Central Iraq — Saladin province, PMF logistics corridor' },
  { id: 'fallujah', name: 'Fallujah', lat: 33.35, lon: 43.78, country: 'neutral', note: 'Anbar province — western Iraq, strategic highway to Syria/Jordan' },
  { id: 'najaf', name: 'Najaf', lat: 32.00, lon: 44.34, country: 'neutral', note: 'Holy city — Shia seminary, Iranian political influence' },
  { id: 'sulaymaniyah', name: 'Sulaymaniyah', lat: 35.56, lon: 45.44, country: 'neutral', note: 'Iraqi Kurdistan — PUK stronghold, Iranian intelligence activity' },
  { id: 'ramadi', name: 'Ramadi', lat: 33.43, lon: 43.30, country: 'neutral', note: 'Anbar province capital — western Iraq corridor' },
  { id: 'al-asad', name: 'Al Asad AB', lat: 33.78, lon: 42.44, country: 'sideA', note: 'US airbase — targeted by Iranian ballistic missiles in retaliation' },
  // Lebanon / Syria — Hezbollah proxy front and spillover
  { id: 'beirut', name: 'Beirut', lat: 33.89, lon: 35.50, country: 'neutral', note: 'Lebanon capital — Hezbollah stronghold in southern suburbs (Dahieh), rocket threat to Israel' },
  { id: 'damascus', name: 'Damascus', lat: 33.51, lon: 36.29, country: 'neutral', note: 'Syria capital — Iranian IRGC Quds Force logistics hub, weapons transit to Hezbollah' },
  { id: 'aleppo', name: 'Aleppo', lat: 36.20, lon: 37.16, country: 'neutral', note: 'Northern Syria — IRGC-backed militia presence, coalition ISR overflights' },
  { id: 'deir-ez-zor', name: 'Deir ez-Zor', lat: 35.34, lon: 40.14, country: 'neutral', note: 'Eastern Syria — IRGC/Hezbollah forward base, US forces at nearby Al-Omar oil field' },
  { id: 'latakia', name: 'Latakia', lat: 35.52, lon: 35.78, country: 'neutral', note: 'Syria — Russian naval facility at Tartus nearby, Iranian weapons shipments' },
  // Yemen — Houthi Red Sea front
  { id: 'sanaa', name: 'Sanaa', lat: 15.37, lon: 44.19, country: 'sideB', note: 'Houthi capital — IRGC-supplied ballistic missiles and drones targeting Red Sea shipping' },
  { id: 'hodeidah', name: 'Hodeidah', lat: 14.80, lon: 42.95, country: 'sideB', note: 'Yemen Red Sea port — Houthi anti-ship missile launchers, US/UK strikes' },
  { id: 'aden', name: 'Aden', lat: 12.80, lon: 45.04, country: 'neutral', note: 'Southern Yemen — internationally recognized government, strategic Gulf of Aden port' },
  // Israel — additional cities in missile threat envelope
  { id: 'haifa', name: 'Haifa', lat: 32.79, lon: 34.99, country: 'sideA', note: 'Israel — northern port city, Hezbollah rocket range, Iron Dome / David\'s Sling coverage' },
  { id: 'dimona', name: 'Dimona', lat: 31.07, lon: 35.03, country: 'sideA', note: 'Israel — Negev nuclear research center, high-value Iranian target' },
  { id: 'eilat', name: 'Eilat', lat: 29.56, lon: 34.95, country: 'sideA', note: 'Israel — Red Sea port, Houthi drone/missile threat corridor' },
  // Saudi Arabia — expanded coalition depth
  { id: 'jeddah', name: 'Jeddah', lat: 21.54, lon: 39.17, country: 'sideA', note: 'Saudi Arabia — Red Sea coast, commercial shipping hub, IRGC maritime threat' },
  { id: 'dhahran', name: 'Dhahran', lat: 26.27, lon: 50.21, country: 'sideA', note: 'Saudi Arabia — Aramco HQ, THAAD/Patriot BMD site. 2019 Abqaiq attack precedent' },
  { id: 'neom', name: 'NEOM', lat: 28.00, lon: 35.20, country: 'sideA', note: 'Saudi Arabia — NW Red Sea megaproject, Houthi missile threat zone' },
  // Oman — neutral but strategic
  { id: 'muscat', name: 'Muscat', lat: 23.59, lon: 58.54, country: 'neutral', note: 'Oman — Gulf of Oman, neutral mediator, strategic Strait of Hormuz approach' },
  // Turkey — NATO ally, northern flank
  { id: 'incirlik', name: 'Incirlik', lat: 37.00, lon: 35.43, country: 'sideA', note: 'Turkey — NATO/USAF Incirlik AB, B-61 nuclear storage, ISR staging' },
  { id: 'diyarbakir', name: 'Diyarbakir', lat: 37.92, lon: 40.23, country: 'sideA', note: 'SE Turkey — Turkish AF base, coalition overflight coordination, Kurdish region' },
  // Egypt — Suez chokepoint
  { id: 'cairo', name: 'Cairo', lat: 30.04, lon: 31.24, country: 'neutral', note: 'Egypt capital — Suez Canal authority, diplomatic mediation' },
  // Pakistan — nuclear neighbor, escalation watch
  { id: 'islamabad', name: 'Islamabad', lat: 33.69, lon: 73.04, country: 'neutral', note: 'Pakistan capital — nuclear state, Iran border tensions, Baluchistan spillover risk' },
];

// ─── Military infrastructure ───
// Iranian targets only — coalition bases/fleet shown via US Installations toggle.
// Sources: ICAO/IATA, Wikipedia, IAEA, NTI, CSIS, FDD, Arms Control Wonk
export const MILITARY_INFRASTRUCTURE = [
  // ══════════════════════════════════════════════════════════════════
  // IRANIAN AIRBASES (IRIAF / IRGC)
  // status: struck = hit by coalition, degraded = partially damaged, active = operational
  // Sources: ICAO, Wikipedia, Iranian military open-source references
  // ══════════════════════════════════════════════════════════════════
  { id: 'mehrabad-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Mehrabad AFB (Tehran)', lat: 35.689, lon: 51.314, status: 'struck', note: 'Tehran — IRIAF 1st TFB. F-14AM Tomcat interceptors. Runways cratered by JASSM-ER in opening wave' },
  { id: 'isfahan-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Shahid Babaei AB (Isfahan)', lat: 32.751, lon: 51.862, status: 'struck', note: 'IRIAF 8th TFB — F-14, Su-24 Fencer. Struck alongside nearby nuclear sites. HAS damaged' },
  { id: 'tabriz-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Shahid Fakouri AB (Tabriz)', lat: 38.134, lon: 46.240, status: 'struck', note: 'IRIAF 2nd TFB NW sector — MiG-29, Su-35SE. Runways and shelters targeted by Tomahawk' },
  { id: 'shiraz-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Shahid Doran AB (Shiraz)', lat: 29.540, lon: 52.590, status: 'active', note: 'IRIAF 7th TFB — F-4E Phantom, F-7. Southern tactical fighter base. Not yet targeted — lower priority' },
  { id: 'bushehr-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Bushehr AB', lat: 28.948, lon: 50.835, status: 'active', note: 'IRIAF — coastal air defense, maritime patrol. Avoided due to proximity to civilian NPP' },
  { id: 'bandar-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Havadarya AB (Bandar Abbas)', lat: 27.218, lon: 56.168, status: 'struck', note: 'IRIAF 9th TFB / IRGC Navy air — Strait of Hormuz air cover. Struck by carrier-based F/A-18E/F' },
  { id: 'dezful-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Shahid Vahdati AB (Dezful)', lat: 32.434, lon: 48.398, status: 'struck', note: 'IRIAF 3rd TFB — western Iran fighter base. Struck by JASSM-ER to clear IAF corridor' },
  { id: 'nojeh-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Shahid Nojeh AB (Hamadan)', lat: 34.946, lon: 48.652, status: 'struck', note: 'IRIAF — Su-24MK Fencer strike base. Runway and shelters targeted' },
  { id: 'omidiyeh-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Shahid Lashkari AB (Omidiyeh)', lat: 30.835, lon: 49.536, status: 'degraded', note: 'IRIAF 5th TFB — Khuzestan sector. F-4E/RF-4E. Partial runway damage, some aircraft dispersed' },
  { id: 'chahbahar-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Konarak AB (Chahbahar)', lat: 25.443, lon: 60.382, status: 'active', note: 'IRIAF — Indian Ocean sector. Outside main strike corridor, not yet targeted' },
  { id: 'khatami-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Khatami AB (Isfahan)', lat: 32.750, lon: 51.691, status: 'struck', note: 'IRIAF 10th TFB — Su-24MK/MiG-29. Second Isfahan-area airbase struck by JASSM-ER' },
  { id: 'mashhad-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Shahid Hashemi-Nejad AB (Mashhad)', lat: 36.236, lon: 59.641, status: 'active', note: 'IRIAF 4th TFB — NE Iran, far from strike corridors. F-4E/F-5. Not yet targeted' },
  { id: 'birjand-ab', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'Birjand AB', lat: 32.898, lon: 59.266, status: 'active', note: 'IRIAF — eastern Iran. Minimal strategic value, not targeted' },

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

  // ══════════════════════════════════════════════════════════════════
  // IRAQI THEATER — PMF/IRGC proxy targets struck by coalition
  // ══════════════════════════════════════════════════════════════════
  { id: 'jurf-al-sakhar', type: 'depot', side: 'sideB', name: 'Jurf al-Sakhar Base', lat: 32.94, lon: 44.10, status: 'struck', note: 'Kataib Hezbollah HQ — major IRGC proxy base south of Baghdad. Struck by Tomahawk after attacks on US forces' },
  { id: 'al-qaim-border', type: 'depot', side: 'sideB', name: 'Al-Qaim Border Post', lat: 34.38, lon: 41.04, status: 'struck', note: 'Syria-Iraq border — IRGC weapons transit corridor. Struck to interdict Hezbollah supply line' },
  { id: 'kataib-mosul', type: 'depot', side: 'sideB', name: 'PMF Depot (Mosul)', lat: 36.38, lon: 43.10, status: 'struck', note: 'Kataib Hezbollah weapons cache — Nineveh province. Struck after drone attacks on Erbil AB' },
  { id: 'camp-ashraf', type: 'depot', side: 'sideB', name: 'Camp Ashraf (PMF)', lat: 33.84, lon: 44.85, status: 'struck', note: 'Former MEK site — now PMF/IRGC Quds Force logistics hub. Struck by F-15E' },
  { id: 'al-taji-pmf', type: 'depot', side: 'sideB', name: 'Al-Taji PMF Base', lat: 33.52, lon: 44.26, status: 'struck', note: 'North of Baghdad — PMF command post and rocket launch site. Struck after Green Zone attacks' },
  { id: 'balad-ab', type: 'airbase', side: 'sideA', countryCode: 'US', name: 'Balad AB (Iraq)', lat: 33.94, lon: 44.36, status: 'degraded', note: 'US/Iraqi airbase — targeted by Iranian ballistic missiles in retaliation. Runway cratered, minor US casualties' },

  // ══════════════════════════════════════════════════════════════════
  // SYRIA — IRGC/HEZBOLLAH FORWARD BASES struck by coalition/Israel
  // ══════════════════════════════════════════════════════════════════
  { id: 'deir-ez-zor-irgc', type: 'depot', side: 'sideB', name: 'Deir ez-Zor IRGC Base', lat: 35.30, lon: 40.10, status: 'struck', note: 'IRGC forward operations — Euphrates valley. Struck by F-15E after militia rocket attacks on US Al-Omar garrison' },
  { id: 'al-bukamal', type: 'depot', side: 'sideB', name: 'Al-Bukamal Crossing', lat: 34.46, lon: 40.34, status: 'struck', note: 'Syria-Iraq border — critical IRGC land bridge node. Struck by JASSM-ER to sever Tehran-Beirut corridor' },
  { id: 't4-airbase', type: 'airbase', side: 'sideB', countryCode: 'IR', name: 'T-4 Airbase (Tiyas)', lat: 34.522, lon: 37.627, status: 'struck', note: 'IRGC drone operations — Shahed-136 staging. Struck by IAF F-35I. Previous Israeli strikes in 2018/2024' },
  { id: 'damascus-irgc', type: 'depot', side: 'sideB', name: 'Damascus IRGC Compound', lat: 33.48, lon: 36.32, status: 'struck', note: 'IRGC Quds Force logistics HQ — Sayyida Zeinab district. Struck by IAF airstrike' },
  { id: 'aleppo-irgc-depot', type: 'depot', side: 'sideB', name: 'Aleppo IRGC Depot', lat: 36.18, lon: 37.22, status: 'struck', note: 'IRGC weapons storage — Nairab area. Struck to prevent Hezbollah resupply via northern route' },

  // ══════════════════════════════════════════════════════════════════
  // LEBANON — HEZBOLLAH INFRASTRUCTURE struck by Israel
  // ══════════════════════════════════════════════════════════════════
  { id: 'dahieh-hq', type: 'depot', side: 'sideB', name: 'Dahieh (Hezbollah HQ)', lat: 33.84, lon: 35.50, status: 'struck', note: 'Beirut southern suburbs — Hezbollah command and control. Struck by IAF after rocket barrage on Haifa' },
  { id: 'bekaa-rockets', type: 'depot', side: 'sideB', name: 'Bekaa Valley Arsenal', lat: 33.85, lon: 36.05, status: 'struck', note: 'Hezbollah rocket storage — Baalbek area. Struck by IAF to degrade Radwan Force precision munitions' },

  // ══════════════════════════════════════════════════════════════════
  // YEMEN — HOUTHI TARGETS struck by US/UK
  // ══════════════════════════════════════════════════════════════════
  { id: 'houthi-hodeidah', type: 'depot', side: 'sideB', name: 'Hodeidah AShM Site', lat: 14.82, lon: 42.97, status: 'struck', note: 'Houthi anti-ship missile launchers — struck by USN Tomahawk after Red Sea shipping attacks' },
  { id: 'houthi-sanaa-depot', type: 'depot', side: 'sideB', name: 'Sanaa Drone Base', lat: 15.40, lon: 44.22, status: 'struck', note: 'Houthi Shahed-136 assembly and launch facility — struck by B-2 Spirit (1st use against Yemen)' },
  { id: 'houthi-saada', type: 'depot', side: 'sideB', name: 'Saada Missile Storage', lat: 16.94, lon: 43.76, status: 'struck', note: 'Houthi IRGC-supplied ballistic missile depot — Saada province. Struck by RAF Typhoon/Storm Shadow' },

  // ══════════════════════════════════════════════════════════════════
  // COALITION AIRBASES (US, UK, France, Germany, Israel)
  // ══════════════════════════════════════════════════════════════════
  // US bases
  { id: 'al-udeid-impact', type: 'airbase', side: 'sideA', countryCode: 'US', name: 'Al Udeid AB (Qatar)', lat: 25.117, lon: 51.315, status: 'degraded', note: 'USAF 379th AEW / CAOC HQ — Combined Air Operations Center. Targeted by 12 Emad MRBMs. THAAD/Patriot intercepted 10. Minor infrastructure damage, 3 WIA' },
  { id: 'dhafra-impact', type: 'airbase', side: 'sideA', countryCode: 'US', name: 'Al Dhafra AB (UAE)', lat: 24.248, lon: 54.547, status: 'active', note: 'USAF 380th AEW — F-22, F-35A, U-2, RQ-4 Global Hawk. Also hosts French Air Force contingent. Targeted by Paveh LACM. All intercepted by THAAD. No damage' },
  { id: 'ali-al-salem', type: 'airbase', side: 'sideA', countryCode: 'US', name: 'Ali Al Salem AB (Kuwait)', lat: 29.347, lon: 47.521, status: 'active', note: 'USAF 386th AEW — theater airlift and personnel transit hub. KC-135 tanker operations supporting deep-strike sorties' },
  { id: 'prince-sultan', type: 'airbase', side: 'sideA', countryCode: 'US', name: 'Prince Sultan AB (Saudi)', lat: 24.063, lon: 47.580, status: 'active', note: 'USAF — CAOC alternate. Patriot/THAAD air defense. F-15E Strike Eagle rotational deployment' },
  { id: 'al-asad-ab', type: 'airbase', side: 'sideA', countryCode: 'US', name: 'Al Asad AB (Iraq)', lat: 33.786, lon: 42.441, status: 'degraded', note: 'USAF/USMC — western Iraq. Targeted by Shahed-136 drone swarm. Runway cratered. V-22 and rotary-wing ops continue' },
  { id: 'erbil-ab', type: 'airbase', side: 'sideA', countryCode: 'US', name: 'Erbil AB (Kurdistan)', lat: 36.237, lon: 43.963, status: 'active', note: 'US SOF staging / ISR — Iraqi Kurdistan. Targeted by Kataib Hezbollah drones, intercepted by C-RAM/Coyote' },
  { id: 'incirlik-ab', type: 'airbase', side: 'sideA', countryCode: 'US', name: 'Incirlik AB (Turkey)', lat: 37.002, lon: 35.426, status: 'active', note: 'USAF 39th ABW — strategic NATO base in southern Turkey. KC-135 tanker ops. Turkey closed airspace to strike sorties but allows ISR/tanker missions' },
  // Israeli bases
  { id: 'nevatim-impact', type: 'airbase', side: 'sideA', countryCode: 'IL', name: 'Nevatim AB (Israel)', lat: 31.208, lon: 35.012, status: 'degraded', note: 'IAF — F-35I Adir home base (140 Sqn, 116 Sqn). Targeted by Fattah-2 HGV salvo. Arrow-3 engaged. Taxiway damaged, ops continue' },
  { id: 'hatzerim-ab', type: 'airbase', side: 'sideA', countryCode: 'IL', name: 'Hatzerim AB (Israel)', lat: 31.234, lon: 34.662, status: 'active', note: 'IAF — F-16I Sufa (253 Sqn). Negev Desert. Fully operational, conducting strike sorties into Iran via Jordan corridor' },
  { id: 'ramat-david-ab', type: 'airbase', side: 'sideA', countryCode: 'IL', name: 'Ramat David AB (Israel)', lat: 32.665, lon: 35.179, status: 'active', note: 'IAF — F-16C/D (109/110 Sqn). Northern Israel, within Hezbollah rocket range. Air defense umbrella active' },
  { id: 'ramon-ab', type: 'airbase', side: 'sideA', countryCode: 'IL', name: 'Ramon AB (Israel)', lat: 30.776, lon: 34.667, status: 'active', note: 'IAF — F-15I Ra\'am (69 Sqn). Deep-strike coordination. Southern Negev, dispersal base for long-range operations' },

  // ══════════════════════════════════════════════════════════════════
  // ALLIED COALITION AIRBASES (UK, France, Germany)
  // ══════════════════════════════════════════════════════════════════
  // United Kingdom (Royal Air Force)
  { id: 'raf-akrotiri', type: 'airbase', side: 'sideA', countryCode: 'GB', name: 'RAF Akrotiri (Cyprus)', lat: 34.590, lon: 32.988, status: 'active', note: 'RAF Sovereign Base Area — Typhoon FGR4 (No. 1, 11 Sqn), Voyager tankers, Shadow R1 SIGINT. Primary UK staging base for Middle East operations. Storm Shadow cruise missile launch platform' },
  { id: 'raf-thumrait', type: 'airbase', side: 'sideA', countryCode: 'GB', name: 'RAF Thumrait (Oman)', lat: 17.666, lon: 54.025, status: 'active', note: 'RAF forward operating base — Oman southern desert. Typhoon detachment for Red Sea/Yemen ops. Used for Houthi strikes. UK-Oman defense agreement (2024)' },
  { id: 'raf-duqm', type: 'airbase', side: 'sideA', countryCode: 'GB', name: 'UK Joint Logistics (Duqm, Oman)', lat: 19.500, lon: 57.634, status: 'active', note: 'Port of Duqm — UK Joint Logistics Support Base. RN dry dock, logistics staging. Used by UK P-8A Poseidon maritime patrol for ASW in Gulf of Oman' },
  { id: 'raf-al-udeid', type: 'airbase', side: 'sideA', countryCode: 'GB', name: 'UK Det. Al Udeid (Qatar)', lat: 25.125, lon: 51.330, status: 'degraded', note: 'No. 83 Expeditionary Air Group — RAF Reaper/Protector ISR, C-17 airlift, UK CAOC liaison. Co-located with USAF at Al Udeid' },
  { id: 'raf-minhad', type: 'airbase', side: 'sideA', countryCode: 'GB', name: 'UK Det. Al Minhad (UAE)', lat: 25.027, lon: 55.366, status: 'active', note: 'RAF logistics/transit hub — Al Minhad AB, Dubai. C-17 and A400M airlift. UK staging for Gulf operations' },

  // France (Armée de l'Air et de l'Espace)
  { id: 'faf-dhafra', type: 'airbase', side: 'sideA', countryCode: 'FR', name: 'BA 104 Al Dhafra (UAE)', lat: 24.240, lon: 54.555, status: 'active', note: 'French Air Force Base 104 — Rafale F4 multirole fighters (6-8 aircraft), C-135FR tanker. Co-located with USAF. Part of French Forces in the UAE (FFEAU). Active strike sorties' },
  { id: 'faf-djibouti', type: 'airbase', side: 'sideA', countryCode: 'FR', name: 'BA 188 Djibouti', lat: 11.547, lon: 43.159, status: 'active', note: 'French Air Base 188 (Djibouti-Ambouli) — Rafale, Mirage 2000, C-160 Transall. Largest French overseas military base (~1,500 personnel). Red Sea/Gulf of Aden air cover' },
  { id: 'faf-jordan', type: 'airbase', side: 'sideA', countryCode: 'FR', name: 'French Det. H5 (Jordan)', lat: 32.163, lon: 37.149, status: 'active', note: 'French Rafale detachment at Prince Hassan AB (H5) — northern Jordan. ISR and strike sorties over Iraq/Syria. Part of Opération Chammal anti-ISIS operations, expanded for Iran campaign' },
  { id: 'french-naval-abudhabi', type: 'airbase', side: 'sideA', countryCode: 'FR', name: 'French Naval (Abu Dhabi)', lat: 24.530, lon: 54.650, status: 'active', note: 'French Navy ALINDIEN HQ — Mina Zayed naval facility. Charles de Gaulle CSG coordination when deployed. French frigates with Aster-30 BMD in Gulf' },

  // Germany (Luftwaffe)
  { id: 'gaf-azraq', type: 'airbase', side: 'sideA', countryCode: 'DE', name: 'Luftwaffe Det. Al Azraq (Jordan)', lat: 31.826, lon: 36.789, status: 'active', note: 'Luftwaffe Tornado ECR/IDS electronic warfare and reconnaissance detachment at Muwaffaq al-Salti AB (Al Azraq). Providing SEAD support and tactical reconnaissance. Part of German contribution under Bundeswehr mandate' },
  { id: 'gaf-incirlik', type: 'airbase', side: 'sideA', countryCode: 'DE', name: 'Luftwaffe Det. Incirlik (Turkey)', lat: 37.005, lon: 35.430, status: 'active', note: 'German Luftwaffe A400M transport aircraft and Heron TP drone detachment. Logistics and ISR support. Operating under restrictive Bundestag mandate' },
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
    killed: { low: 6, high: 12, label: '6 US service members confirmed KIA (Balad AB BM strike, Al Asad drone attack); IDF losses unconfirmed' },
    wounded: { low: 45, high: 90, label: 'Injuries at coalition bases from Iranian BM/drone strikes and Hezbollah rockets' },
    civilian: { killed: 0, label: 'No coalition civilian casualties confirmed' },
    aircraft: { lost: 1, label: '1 MQ-9 Reaper lost over central Iran (confirmed); unconfirmed Iranian claims of manned aircraft' },
    source: 'US DOD / IDF (partial confirmation as of Day 5)',
  },
  sideB: {
    killed: { low: 1230, high: 2500, label: 'Iranian military KIA including IRGC, IRIN, IRIAF, and proxy forces — 180+ IRIS Dena crew lost' },
    wounded: { low: 2000, high: 5000, label: 'Iranian wounded (estimated from facility strikes, naval engagements, base attacks)' },
    navalLosses: { sunk: '20+', label: '20+ Iranian naval vessels sunk including IRIS Dena frigate, Ghadir-class SSK, 12+ FACs, and multiple patrol boats' },
    source: 'OSINT / satellite imagery / unverified reports',
  },
  civilian: {
    killed: { low: 150, high: 600, label: 'Iranian civilian casualties from strikes near military targets and proxy areas (unverified)' },
    note: 'Coalition claims precision targeting of military/nuclear sites only. Civilian casualty figures highly uncertain. Iranian state media claims significantly higher numbers.',
    source: 'Iranian state media / OSINT / OHCHR (not independently verified)',
  },
  infrastructure: {
    nuclearFacilities: { struck: 4, label: 'Nuclear facilities struck (Natanz, Fordow, Isfahan, Arak) — all assessed functionally destroyed' },
    irgcBases: { struck: 25, label: 'IRGC military installations struck across Iran, Iraq, Syria, Lebanon, Yemen' },
    airDefense: { struck: 20, label: 'Air defense sites targeted in SEAD/DEAD waves — Iranian IADS assessed 85% degraded' },
    c2Nodes: { struck: 12, label: 'Command-and-control nodes struck including IRGC HQ elements' },
    navalInfra: { struck: 8, label: 'Naval bases and port facilities struck at Bandar Abbas, Jask, Qeshm, Abu Musa' },
  },
  fogOfWar: 'High — Day 5 of operations. Figures are aggregated from OSINT, satellite imagery, and partial official reporting. Subject to major revision.',
  asOf: '5 March 2026 (Day 5)',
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
  // Day 2-5 key events
  {
    date: '2026-03-01T12:00:00Z',
    event: 'IRGC Ghadir-class midget submarine sunk by MH-60R Seahawk in Strait of Hormuz while attempting mine-laying operation',
    severity: 4,
    phase: 'naval',
  },
  {
    date: '2026-03-02T06:00:00Z',
    event: 'IRGC launches Emad MRBM salvo at Dhahran/Aramco oil infrastructure — all intercepted by THAAD/Patriot. 2019 Abqaiq precedent evoked',
    severity: 4,
    phase: 'retaliation',
  },
  {
    date: '2026-03-02T14:00:00Z',
    event: 'P-8A Poseidon detects and neutralizes second Ghadir submarine in Gulf of Oman with Mk-54 torpedo',
    severity: 4,
    phase: 'naval',
  },
  {
    date: '2026-03-02T22:00:00Z',
    event: 'Hezbollah launches 500+ rockets at Upper Galilee — civilian casualties in Kiryat Shmona. IDF retaliates with strikes on Bekaa Valley and Dahieh',
    severity: 5,
    phase: 'proxy-activation',
  },
  {
    date: '2026-03-03T03:00:00Z',
    event: 'Greek-flagged VLCC strikes IRGC-laid mine in central Persian Gulf — hull breach, oil spill. Gulf shipping insurance rates surge 300%',
    severity: 4,
    phase: 'naval',
  },
  {
    date: '2026-03-03T08:00:00Z',
    event: 'Kataib Hezbollah drone strikes Balad AB barracks — 4 US service members KIA, 12 WIA. Deadliest US incident in conflict',
    severity: 5,
    phase: 'proxy-activation',
  },
  {
    date: '2026-03-03T16:00:00Z',
    event: 'Houthi launches 6 AShBMs at CSG Lincoln in southern Red Sea — all intercepted by SM-3/SM-6. Carrier operations continue',
    severity: 4,
    phase: 'proxy-activation',
  },
  {
    date: '2026-03-04T04:00:00Z',
    event: 'USS Missouri (SSN-780) torpedoes and sinks IRIS Dena (Moudge-class frigate) 40 NM south of Galle, Sri Lanka — first US torpedo kill since WWII. 87 killed, 61 missing, 32 rescued',
    severity: 5,
    phase: 'naval',
  },
  {
    date: '2026-03-04T10:00:00Z',
    event: 'Houthi AShM strikes Panamanian-flagged bulk carrier near Bab el-Mandeb — crew evacuated, second merchant vessel lost. Red Sea commercial shipping effectively suspended',
    severity: 4,
    phase: 'proxy-activation',
  },
  {
    date: '2026-03-05T00:00:00Z',
    event: 'Day 5 BDA assessment: All 4 nuclear facilities functionally destroyed, IADS 85% degraded, IRIAF grounded, 20+ IRGC naval vessels sunk. Brent crude at $135/barrel',
    severity: 5,
    phase: 'assessment',
  },
];

// ─── Humanitarian ───
export const HUMANITARIAN = {
  internallyDisplaced: {
    total: 500000,
    label: '~500,000 estimated displaced from strike zones in Isfahan, Tehran outskirts, Kermanshah, and Khuzestan provinces',
    source: 'OCHA / Iranian Red Crescent (preliminary)',
  },
  refugees: {
    total: 50000,
    label: 'Border crossings spiking — Turkey, Iraq, Afghanistan, Pakistan receiving Iranian refugees. Turkish border processing 5,000+/day',
    source: 'UNHCR',
  },
  infrastructureDamage: {
    nuclearFacilities: '4 nuclear sites struck and assessed functionally destroyed (Natanz, Fordow, Isfahan UCF, Arak)',
    militaryBases: '25+ IRGC/IRIAF installations struck across Iran, Iraq, Syria, Lebanon, Yemen',
    airDefense: '20+ SAM sites destroyed/degraded in SEAD waves — Iranian IADS 85% degraded',
    navalBases: '8 naval bases/port facilities struck — 20+ vessels sunk including IRIS Dena frigate',
    civilianInfrastructure: 'Coalition maintains precision targeting of military sites. Iranian media reports collateral damage to residential areas near military targets. Hospital overcrowding in Isfahan and Kerman',
    economicImpact: 'Brent crude $135/barrel. Strait of Hormuz partially denied by mines. Gulf shipping insurance up 300%. Iran internet/telecoms degraded 60%',
    source: 'OCHA / OSINT / satellite imagery / shipping intelligence',
  },
  hunger: {
    label: 'Food supply disruptions reported in western Iran. Pre-existing sanctions compounding conflict-driven shortages. WFP estimates 12M Iranians at risk of food insecurity',
    source: 'WFP / FAO',
  },
  straitOfHormuz: {
    status: 'Partially denied — IRGC mines confirmed in shipping lanes. Mine clearing ongoing. Coalition escort required for transit. Oil tanker struck by mine (3 Mar). 20% of global oil transits through strait',
    source: 'US 5th Fleet / Lloyd\'s / shipping intelligence',
  },
  asOf: '5 March 2026 (Day 5)',
};

// ─── Territorial control / air supremacy status ───
export const TERRITORIAL_CONTROL = {
  airSupremacy: 'Coalition air supremacy achieved — Iranian IADS 85% degraded, IRIAF effectively grounded',
  nuclearProgram: 'All 4 nuclear facilities assessed functionally destroyed — Natanz/Fordow underground halls collapsed by GBU-57 MOP, Isfahan UCF burned out, Arak reactor breached',
  irgcCapability: 'IRGC retaliatory missile launch capability significantly degraded but not eliminated — mobile TELs continue sporadic launches. Estimated 60% of pre-war BM inventory expended or destroyed',
  straitOfHormuz: 'Contested — IRGC mine warfare partially denied the strait. Coalition MCM clearing in progress. Escort convoy system active. 20+ IRGC naval vessels sunk. IRIS Dena frigate torpedoed in Indian Ocean',
  iranianAirForce: 'IRIAF destroyed as effective fighting force — multiple airbases cratered, aircraft destroyed on ground. No confirmed IRIAF sorties since Day 2',
  proxyFronts: 'Hezbollah: 800+ rockets launched at northern Israel, degraded by IAF counter-strikes. PMF: rocket/drone attacks on US bases in Iraq, 4 US KIA at Balad. Houthis: 2 merchant vessels struck in Red Sea, ASBM attacks on carrier group intercepted',
  navalSituation: 'IRGC Navy effectively neutralized — 20+ vessels sunk, submarine threat cleared. IRIS Dena sinking (4 Mar) was first US torpedo kill since WWII. Mine threat remains in Gulf shipping lanes',
  asOf: '5 March 2026 (Day 5)',
  source: 'US CENTCOM / OSINT / satellite imagery / naval intelligence',
};

// ─── Battle sites ───
export const BATTLE_SITES = [
  // ══════════════════════════════════════════════════════════════════
  // COALITION STRIKES (blue on map)
  // ══════════════════════════════════════════════════════════════════
  {
    id: 'natanz-strike',
    name: 'Natanz Nuclear Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 33.72, lon: 51.73,
    date: '28 Feb 2026, ~22:00 UTC',
    result: 'Struck — BDA pending',
    note: 'B-2 Spirit delivered multiple GBU-57 Massive Ordnance Penetrators against deep underground centrifuge halls. Seismic monitors detected impact.',
    sideACommander: 'USAF Global Strike Command',
    sideBCommander: 'IRGC Air Defense (Natanz sector)',
    sideATroops: '6 B-2A Spirit',
    sideBTroops: 'S-300PMU2 battery + point defense',
    sideAEquipment: 'B-2A, GBU-57 MOP, JDAM',
    sideBEquipment: 'S-300PMU2',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'Unknown — underground facility',
    significance: 'Primary target — destruction of Iran\'s most important enrichment facility',
  },
  {
    id: 'fordow-strike',
    name: 'Fordow Bunker Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 34.88, lon: 51.59,
    date: '28 Feb 2026, ~21:15 UTC',
    result: 'Struck — BDA pending',
    note: 'B-2 Spirit delivered GBU-57 MOP against mountain-hardened enrichment facility. Satellite imagery shows entrance collapse.',
    sideACommander: 'USAF Global Strike Command',
    sideATroops: 'B-2A Spirit',
    sideAEquipment: 'B-2A, GBU-57 MOP',
    sideACasualties: 'None confirmed',
    significance: 'Deep underground facility — test of GBU-57 penetration capability',
  },
  {
    id: 'isfahan-strike',
    name: 'Isfahan UCF Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 32.68, lon: 51.66,
    date: '28 Feb 2026, ~20:45 UTC',
    result: 'Struck — major fires observed',
    note: 'IAF F-35I and USAF JASSM-ER struck UCF plant. Large secondary explosions on satellite imagery.',
    sideACommander: 'IAF / USAF combined',
    sideATroops: 'F-35I Adir + JASSM-ER',
    sideAEquipment: 'F-35I, GBU-39 SDB II, JASSM-ER',
    sideACasualties: 'None confirmed',
    significance: 'UCF plant destruction eliminates uranium conversion capability',
  },
  {
    id: 'sead-wave',
    name: 'SEAD/DEAD Wave',
    side: 'coalition', battleType: 'SEAD',
    lat: 33.50, lon: 49.50,
    date: '28 Feb 2026, 19:10-20:00 UTC',
    result: 'Iranian IADS heavily degraded',
    note: 'Coordinated suppression of enemy air defenses using F-35A AARGM-ER, Tomahawk strikes, and EA-18G Growler jamming across western and central Iran.',
    sideACommander: 'USAFCENT / 9th Air Force',
    sideATroops: 'F-35A, EA-18G, Tomahawks',
    sideAEquipment: 'AGM-88G AARGM-ER, JASSM, Tomahawk Block V',
    sideBTroops: 'S-300, Bavar-373, Khordad-15',
    sideACasualties: 'None confirmed',
    sideBCasualties: 'Multiple AD crews KIA (est.)',
    significance: 'IADS destruction enables follow-on deep strikes with reduced risk to manned aircraft',
  },
  {
    id: 'parchin-strike',
    name: 'Parchin Complex Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 35.49, lon: 51.78,
    date: '28 Feb 2026, ~20:45 UTC',
    result: 'Struck — damage under assessment',
    note: 'IAF F-35I struck weapons research and testing facilities at Parchin. Previously struck by IDF in Oct 2024.',
    sideACommander: 'IAF Strike Command',
    sideATroops: 'F-35I Adir',
    sideAEquipment: 'F-35I, GBU-31 JDAM, GBU-39 SDB',
    sideACasualties: 'None confirmed',
    significance: 'Targeting suspected weapons research eliminates weaponization pathway',
  },
  {
    id: 'bandar-abbas-strike',
    name: 'Bandar Abbas Naval Strike',
    side: 'coalition', battleType: 'Naval Airstrike',
    lat: 27.19, lon: 56.28,
    date: '28 Feb 2026, ~20:15 UTC',
    result: 'Major damage to port facilities',
    note: 'F/A-18E/F and Tomahawks targeted IRGC Navy HQ, fast-attack craft pens, and AShM storage at Strait of Hormuz.',
    sideACommander: 'USN CVW-3 / 5th Fleet',
    sideATroops: 'F/A-18E/F, Tomahawk',
    sideAEquipment: 'F/A-18E/F, JSOW, Tomahawk',
    sideBTroops: 'IRGC Navy garrison',
    sideBEquipment: 'Noor AShM, fast-attack craft',
    sideACasualties: 'None confirmed',
    significance: 'Degrading IRGC ability to close Strait of Hormuz (20% of global oil transit)',
  },
  {
    id: 'arak-strike',
    name: 'Arak Reactor Strike',
    side: 'coalition', battleType: 'Cruise Missile',
    lat: 34.38, lon: 49.24,
    date: '28 Feb 2026, ~21:30 UTC',
    result: 'Struck — fires observed',
    note: 'JASSM-ER cruise missiles struck IR-40 heavy water reactor — plutonium production pathway. Reactor containment breached.',
    sideACommander: 'USAF bomber force',
    sideATroops: 'B-1B Lancer',
    sideAEquipment: 'JASSM-ER',
    sideACasualties: 'None',
    significance: 'Elimination of plutonium pathway to nuclear weapon',
  },
  {
    id: 'shahrud-strike',
    name: 'Shahrud Missile Center Strike',
    side: 'coalition', battleType: 'Cruise Missile',
    lat: 36.42, lon: 55.04,
    date: '1 Mar 2026, ~02:00 UTC',
    result: 'Struck — test stands destroyed',
    note: 'JASSM-ER strikes on IRGC missile development center. Test stands and integration facilities destroyed.',
    sideACommander: 'USAFCENT',
    sideATroops: 'B-1B',
    sideAEquipment: 'JASSM-ER',
    significance: 'Degrading Iran\'s missile development infrastructure',
  },
  {
    id: 'qeshm-strike',
    name: 'Qeshm Island Strike',
    side: 'coalition', battleType: 'Naval Airstrike',
    lat: 26.75, lon: 55.90,
    date: '28 Feb 2026, ~20:30 UTC',
    result: 'AShM sites destroyed',
    note: 'F/A-18E/F struck IRGC Navy fast-attack craft pens and coastal AShM batteries on Qeshm Island, eastern Hormuz approach.',
    sideACommander: 'USN 5th Fleet',
    sideATroops: 'F/A-18E/F',
    sideACasualties: 'None',
    significance: 'Clearing IRGC naval threat in eastern Strait of Hormuz',
  },
  {
    id: 'deir-ez-zor-strike',
    name: 'Deir ez-Zor IRGC Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 35.30, lon: 40.10,
    date: '1 Mar 2026, ~04:00 UTC',
    result: 'IRGC forward base destroyed',
    note: 'F-15E Strike Eagles struck IRGC forward operations base in Euphrates valley after militia rocket attacks on US Al-Omar garrison.',
    sideACommander: 'USAFCENT',
    sideATroops: 'F-15E Strike Eagle',
    sideAEquipment: 'GBU-38 JDAM, GBU-39 SDB',
    significance: 'Disrupting IRGC command presence in eastern Syria',
  },
  {
    id: 'al-bukamal-strike',
    name: 'Al-Bukamal Border Strike',
    side: 'coalition', battleType: 'Cruise Missile',
    lat: 34.46, lon: 40.34,
    date: '1 Mar 2026, ~03:00 UTC',
    result: 'Border crossing destroyed',
    note: 'JASSM-ER strikes on Syria-Iraq border crossing — critical IRGC land bridge node severed, cutting Tehran-Beirut corridor.',
    sideACommander: 'USAFCENT',
    sideATroops: 'Stand-off cruise missiles',
    significance: 'Severing IRGC land bridge supply line to Hezbollah',
  },
  {
    id: 't4-airbase-strike',
    name: 'T-4 Airbase Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 34.52, lon: 37.63,
    date: '1 Mar 2026, ~05:00 UTC',
    result: 'Drone operations disrupted',
    note: 'IAF F-35I struck T-4/Tiyas airbase — major IRGC Shahed-136 staging point. Previous Israeli strikes in 2018/2024.',
    sideACommander: 'IAF',
    sideATroops: 'F-35I Adir',
    significance: 'Destroying IRGC drone operations hub in central Syria',
  },
  {
    id: 'dahieh-strike',
    name: 'Dahieh (Beirut) Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 33.84, lon: 35.50,
    date: '1 Mar 2026, ~06:00 UTC',
    result: 'Hezbollah C2 struck',
    note: 'IAF struck Hezbollah command infrastructure in Beirut southern suburbs after Radwan Force rocket barrage on Haifa.',
    sideACommander: 'IAF',
    sideATroops: 'F-35I, F-15I',
    significance: 'Decapitation strike on Hezbollah command and control',
  },
  {
    id: 'hodeidah-strike',
    name: 'Hodeidah Port Strike',
    side: 'coalition', battleType: 'Airstrike / Cruise Missile',
    lat: 14.82, lon: 42.97,
    date: '1 Mar 2026, ~08:00 UTC',
    result: 'AShM launchers destroyed',
    note: 'USN Tomahawk and B-2 strikes on Houthi anti-ship missile launchers and radar at Hodeidah after attacks on Red Sea shipping.',
    sideACommander: 'USN / USAF',
    sideATroops: 'Tomahawk, B-2A',
    significance: 'Degrading Houthi anti-shipping capability in Red Sea',
  },
  {
    id: 'sanaa-drone-strike',
    name: 'Sanaa Drone Base Strike',
    side: 'coalition', battleType: 'Strategic Bombing',
    lat: 15.40, lon: 44.22,
    date: '1 Mar 2026, ~09:00 UTC',
    result: 'Shahed assembly facility destroyed',
    note: 'B-2 Spirit struck Houthi Shahed-136 drone assembly and launch facility — first B-2 use against Yemen.',
    sideACommander: 'USAF Global Strike Command',
    sideATroops: 'B-2A Spirit',
    sideAEquipment: 'JDAM, GBU-31',
    significance: 'Eliminating Houthi drone production capability',
  },
  {
    id: 'jurf-al-sakhar-strike',
    name: 'Jurf al-Sakhar Strike',
    side: 'coalition', battleType: 'Cruise Missile',
    lat: 32.94, lon: 44.10,
    date: '1 Mar 2026, ~10:00 UTC',
    result: 'Kataib Hezbollah HQ destroyed',
    note: 'Tomahawk strikes on Kataib Hezbollah headquarters south of Baghdad after militia attacks on US forces.',
    sideACommander: 'USCENTCOM',
    sideATroops: 'Tomahawk',
    significance: 'Decapitation of major Iran-backed militia headquarters in Iraq',
  },
  // ══════════════════════════════════════════════════════════════════
  // AXIS / IRANIAN STRIKES (red on map)
  // ══════════════════════════════════════════════════════════════════
  {
    id: 'iran-retaliation-gulf',
    name: 'Iran BM Salvo — Gulf Bases',
    side: 'axis', battleType: 'Ballistic Missile',
    lat: 25.12, lon: 51.32,
    date: '28 Feb 2026, ~20:00-20:30 UTC',
    result: 'Mostly intercepted — minor base damage',
    note: 'IRGC launched 100+ Emad and Kheibar Shekan BMs at Al Udeid and Al Dhafra. THAAD/Patriot intercepted majority. Minor infrastructure damage.',
    sideACommander: 'US CENTCOM Air Defense',
    sideBCommander: 'IRGC Aerospace Force',
    sideATroops: 'Patriot PAC-3, THAAD',
    sideBTroops: 'IRGC Missile TEL units',
    sideBEquipment: 'Emad MRBM, Kheibar Shekan',
    sideACasualties: 'Minor injuries (unconfirmed)',
    significance: 'Test of US integrated missile defense — mostly successful intercept',
  },
  {
    id: 'iran-retaliation-israel',
    name: 'Fattah-2 Strike — Israel',
    side: 'axis', battleType: 'Hypersonic / Ballistic Missile',
    lat: 32.08, lon: 34.78,
    date: '28 Feb 2026, ~20:10 UTC',
    result: 'Interception results pending',
    note: 'IRGC launched Fattah-2 hypersonic glide vehicles and Kheibar Shekan BMs toward Israel. Arrow-3, Arrow-2, David\'s Sling engaged.',
    sideBCommander: 'IRGC Aerospace Force',
    sideATroops: 'Arrow-3, Arrow-2, David\'s Sling',
    sideBEquipment: 'Fattah-2 HGV, Kheibar Shekan, Emad',
    sideACasualties: 'Under assessment',
    significance: 'First combat use of Fattah-2 hypersonic glide vehicle',
  },
  {
    id: 'shahed-swarm-iraq',
    name: 'Shahed Drone Swarm — Iraq/Kuwait',
    side: 'axis', battleType: 'Drone Swarm',
    lat: 33.78, lon: 42.44,
    date: '1 Mar 2026, ~01:00 UTC',
    result: 'Partial intercept — Al Asad AB damaged',
    note: '200+ Shahed-136 OWA drones launched from western Iran targeting coalition bases in Iraq and Kuwait. Several penetrated AD. Al Asad AB runway cratered.',
    sideBCommander: 'IRGC Drone Command',
    sideBTroops: 'Shahed-136 launch units',
    sideBEquipment: '200+ Shahed-136 OWA drones',
    sideATroops: 'CRAM, Patriot, SHORAD',
    sideACasualties: 'Minor casualties at Al Asad',
    significance: 'Mass drone saturation attack testing coalition low-altitude air defense',
  },
  {
    id: 'hezbollah-rockets-haifa',
    name: 'Hezbollah Rocket Barrage — Haifa',
    side: 'axis', battleType: 'Rocket Barrage',
    lat: 32.79, lon: 34.99,
    date: '1 Mar 2026, ~03:00 UTC',
    result: 'Partially intercepted by Iron Dome',
    note: 'Hezbollah\'s Radwan Force launched 300+ rockets and precision munitions from southern Lebanon toward Haifa and northern Israel.',
    sideBCommander: 'Hezbollah Radwan Force',
    sideBTroops: 'Rocket units in S. Lebanon',
    sideBEquipment: 'Fateh-110, Fadi rockets, Zelzal',
    sideATroops: 'Iron Dome, David\'s Sling',
    sideACasualties: 'Multiple civilian injuries',
    significance: 'Proxy front activation — Hezbollah enters the war',
  },
  {
    id: 'houthi-red-sea-ashm',
    name: 'Houthi AShM Attack — Red Sea',
    side: 'axis', battleType: 'Anti-Ship Missile',
    lat: 14.50, lon: 42.50,
    date: '1 Mar 2026, ~07:00 UTC',
    result: 'Missiles intercepted by USN escorts',
    note: 'Houthis launched anti-ship ballistic missiles toward coalition vessels transiting Bab el-Mandeb strait. All intercepted by SM-6.',
    sideBCommander: 'Houthi naval forces',
    sideBEquipment: 'AShBM, C-802 derivatives',
    sideATroops: 'USN DDGs (SM-6)',
    sideACasualties: 'None',
    significance: 'Red Sea shipping lane threat from Houthi proxy forces',
  },
  {
    id: 'pmf-rocket-greenzone',
    name: 'PMF Rocket Attack — Baghdad Green Zone',
    side: 'axis', battleType: 'Rocket Attack',
    lat: 33.31, lon: 44.37,
    date: '1 Mar 2026, ~02:00 UTC',
    result: 'US Embassy C-RAM engaged — limited damage',
    note: 'Iranian-backed Popular Mobilization Forces (Kataib Hezbollah) launched 107mm rockets at Baghdad Green Zone / US Embassy compound.',
    sideBCommander: 'Kataib Hezbollah',
    sideBTroops: 'PMF rocket teams',
    sideBEquipment: '107mm / 122mm rockets',
    sideATroops: 'C-RAM (Phalanx), quick reaction force',
    sideACasualties: 'No US casualties confirmed',
    significance: 'Proxy attack on US diplomatic/military presence in Iraq',
  },
  {
    id: 'irgc-balad-missile',
    name: 'IRGC BM Strike — Balad AB',
    side: 'axis', battleType: 'Ballistic Missile',
    lat: 33.94, lon: 44.36,
    date: '1 Mar 2026, ~01:30 UTC',
    result: 'Runway cratered — minor US casualties',
    note: 'Iranian ballistic missiles struck Balad AB in Iraq. Runway cratered, 3 hangars damaged. Minor US/Iraqi casualties.',
    sideBCommander: 'IRGC Aerospace Force',
    sideBEquipment: 'Fateh-313 SRBM',
    sideACasualties: 'Minor casualties reported',
    significance: 'Direct Iranian retaliation against US presence in Iraq',
  },
  // ══════════════════════════════════════════════════════════════════
  // NAVAL BATTLES (orange/contested on map)
  // ══════════════════════════════════════════════════════════════════
  {
    id: 'hormuz-naval',
    name: 'Battle of the Strait of Hormuz',
    side: 'contested', battleType: 'Naval Battle',
    lat: 26.55, lon: 56.25,
    date: '28 Feb 2026, ~21:00 UTC',
    result: 'Ongoing — contested waterway',
    note: 'IRGC Navy fast-attack boats, Ghadir midget subs, and AShM batteries activated. Coalition warships engaging contacts. Multiple IRGC FACs sunk. Shipping traffic halted.',
    sideACommander: 'USN 5th Fleet',
    sideBCommander: 'IRGC Navy HQ',
    sideATroops: 'DDGs, CGs, MH-60R ASW',
    sideBTroops: 'Fast-attack craft, Ghadir submarines',
    sideAEquipment: 'SM-6, ESSM, Harpoon, MK-54 torpedo',
    sideBEquipment: 'Noor AShM, Khalij Fars ASBM, mines',
    significance: 'Strait of Hormuz control — 20% of global oil supply at stake',
  },
  {
    id: 'torpedo-kill-indian-ocean',
    name: 'Sinking of IRIS Dena — Indian Ocean',
    side: 'coalition', battleType: 'Torpedo / ASW',
    lat: 5.40, lon: 80.20,
    date: '4 Mar 2026',
    result: 'IRIS Dena (Moudge-class frigate) sunk by MK-48 torpedo',
    note: 'USS Missouri (SSN-780, Virginia-class) detected and engaged IRIS Dena, an IRIN Moudge-class frigate (1,500t), with an MK-48 ADCAP heavyweight torpedo approximately 40 NM south of Galle, Sri Lanka. The frigate was operating in the Indian Ocean attempting to interdict coalition logistics shipping along the sea lines of communication between Diego Garcia and the Persian Gulf. The torpedo struck amidships, breaking the keel. The vessel sank within 18 minutes. This is the first confirmed US submarine torpedo kill on a surface warship since WWII (1945). Sri Lankan Navy and Indian Navy vessels assisted in rescue operations.',
    sideACommander: 'USS Missouri (SSN-780) CO',
    sideBCommander: 'IRIN Surface Fleet Command',
    sideATroops: 'USS Missouri (SSN-780, Virginia-class SSN)',
    sideBTroops: 'IRIS Dena (Moudge-class frigate, hull 78)',
    sideAEquipment: 'MK-48 Mod 7 ADCAP heavyweight torpedo',
    sideBEquipment: 'Moudge-class: Noor AShM, Fajr-27 torpedo, Kamand CIWS',
    sideACasualties: 'None',
    sideBCasualties: '87 killed, 61 missing (presumed dead), 32 rescued by Sri Lankan/Indian Navy',
    significance: 'First US submarine torpedo kill since WWII — sinking of IRIS Dena marks a historic naval engagement and demonstrates Virginia-class submarine lethality against Iranian surface combatants operating beyond the Persian Gulf',
  },
  {
    id: 'gulf-oman-asw',
    name: 'Gulf of Oman ASW Engagement',
    side: 'coalition', battleType: 'ASW',
    lat: 24.50, lon: 59.50,
    date: '2 Mar 2026',
    result: 'IRGC Ghadir-class sub neutralized',
    note: 'P-8A Poseidon detected IRGC Ghadir-class midget submarine attempting to mine approaches to Gulf of Oman. MH-60R helicopter dropped Mk-54 lightweight torpedo.',
    sideACommander: 'USN Task Force 54',
    sideATroops: 'P-8A Poseidon, MH-60R Seahawk',
    sideAEquipment: 'Mk-54 torpedo, sonobuoys',
    sideBTroops: 'IRGC Ghadir-class SSK',
    sideACasualties: 'None',
    significance: 'Clearing Iranian submarine threat from Gulf of Oman shipping lanes',
  },
  {
    id: 'irgc-fac-swarm',
    name: 'IRGC Fast-Attack Craft Swarm',
    side: 'contested', battleType: 'Naval Surface',
    lat: 26.80, lon: 55.80,
    date: '1 Mar 2026, ~05:00 UTC',
    result: '12+ IRGC FACs sunk/disabled',
    note: 'IRGC Navy launched mass fast-attack craft swarm toward coalition vessels near Qeshm Island. Coalition DDGs and helicopter gunships engaged, sinking 12+ FACs.',
    sideACommander: 'USN 5th Fleet',
    sideBCommander: 'IRGC Navy Hormuz Force',
    sideATroops: 'DDGs, MH-60R, AH-1Z',
    sideBTroops: '30+ Peykaap-class FACs',
    sideAEquipment: 'Griffin missile, .50 cal, 25mm',
    sideBEquipment: 'C-701/C-704 AShM, RPGs',
    sideACasualties: 'Minor damage to 1 DDG',
    sideBCasualties: '12+ craft sunk, dozens KIA',
    significance: 'Defeat of IRGC swarm tactics in Strait of Hormuz',
  },
  {
    id: 'mine-clearing-hormuz',
    name: 'Mine Clearing — Eastern Hormuz',
    side: 'coalition', battleType: 'Mine Warfare',
    lat: 26.30, lon: 56.60,
    date: '2-4 Mar 2026',
    result: 'Ongoing — mines detected and cleared',
    note: 'USN MCM units and Avenger-class minesweepers clearing IRGC-laid mines in Strait of Hormuz approaches. Multiple contact and influence mines discovered.',
    sideACommander: 'USN Mine Division',
    sideATroops: 'Avenger-class MCM, MH-53E',
    sideAEquipment: 'AN/SQQ-32 sonar, mine neutralizers',
    significance: 'Reopening Strait of Hormuz for global shipping',
  },
  {
    id: 'houthi-ashm-container',
    name: 'Houthi Strike — Container Ship',
    side: 'axis', battleType: 'Anti-Ship Missile',
    lat: 13.50, lon: 43.00,
    date: '2 Mar 2026',
    result: 'Container vessel hit — crew evacuated',
    note: 'Houthi forces struck a Liberian-flagged container ship with C-802 derivative AShM in southern Red Sea near Bab el-Mandeb. Ship ablaze, crew rescued by coalition warship.',
    sideBCommander: 'Houthi naval forces',
    sideBEquipment: 'C-802 derivative AShM',
    sideACasualties: 'Crew rescued, ship damaged',
    significance: 'Continued Houthi threat to international shipping in Red Sea',
  },
  {
    id: 'irgc-mine-persian-gulf',
    name: 'IRGC Mine-Laying — Persian Gulf',
    side: 'axis', battleType: 'Mine Warfare',
    lat: 27.00, lon: 52.50,
    date: '1 Mar 2026',
    result: 'Coalition tanker damaged',
    note: 'IRGC Navy conducted covert mine-laying in Persian Gulf shipping lanes. Coalition-escorted tanker struck mine, sustaining hull damage. No casualties.',
    sideBCommander: 'IRGC Navy',
    sideBEquipment: 'EM-52 bottom mines, contact mines',
    significance: 'Iran executing Strait of Hormuz closure strategy via mine warfare',
  },
  {
    id: 'bekaa-strike',
    name: 'Bekaa Valley Arsenal Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 33.85, lon: 36.05,
    date: '1 Mar 2026, ~07:00 UTC',
    result: 'Hezbollah rocket storage destroyed',
    note: 'IAF struck Hezbollah Radwan Force precision munitions depot in Bekaa Valley near Baalbek. Secondary explosions observed.',
    sideACommander: 'IAF',
    sideATroops: 'F-35I, F-15I Ra\'am',
    significance: 'Degrading Hezbollah rocket arsenal threatening northern Israel',
  },
  {
    id: 'saada-strike',
    name: 'Saada Missile Storage Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 16.94, lon: 43.76,
    date: '2 Mar 2026',
    result: 'Missile depot destroyed',
    note: 'RAF Typhoons with Storm Shadow cruise missiles struck Houthi IRGC-supplied ballistic missile depot in Saada province.',
    sideACommander: 'RAF / UKMOD',
    sideATroops: 'RAF Typhoon FGR4',
    sideAEquipment: 'Storm Shadow cruise missile',
    significance: 'UK contribution to coalition strike campaign against Houthi missile threat',
  },
  {
    id: 'iran-bm-nevatim',
    name: 'IRGC BM Salvo — Nevatim AB',
    side: 'axis', battleType: 'Ballistic Missile',
    lat: 31.21, lon: 35.01,
    date: '1 Mar 2026, ~04:00 UTC',
    result: 'Arrow-3 engaged — taxiway damaged',
    note: 'Second IRGC ballistic missile salvo targeting IAF Nevatim AB (F-35I home base) using Fattah-2 HGV. Arrow-3 engaged. Taxiway damaged, operations continue.',
    sideBCommander: 'IRGC Aerospace Force',
    sideBEquipment: 'Fattah-2, Kheibar Shekan',
    sideATroops: 'Arrow-3, Arrow-2, David\'s Sling',
    significance: 'Continued Iranian retaliation against IAF main strike base',
  },
  {
    id: 'kataib-erbil-drone',
    name: 'PMF Drone Attack — Erbil AB',
    side: 'axis', battleType: 'Drone Attack',
    lat: 36.19, lon: 44.01,
    date: '1 Mar 2026, ~06:00 UTC',
    result: 'Drones intercepted by C-RAM',
    note: 'Kataib Hezbollah launched multiple Ababil-type drones at US Erbil Air Base in Iraqi Kurdistan. C-RAM and Coyote interceptors engaged.',
    sideBCommander: 'Kataib Hezbollah',
    sideBEquipment: 'Ababil-type UAV, Qasef-1',
    sideATroops: 'C-RAM, Coyote Block 2',
    sideACasualties: 'None',
    significance: 'Proxy threat to US forces in Iraqi Kurdistan',
  },
  {
    id: 'damascus-irgc-strike',
    name: 'Damascus IRGC Compound Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 33.48, lon: 36.32,
    date: '1 Mar 2026, ~05:30 UTC',
    result: 'IRGC Quds Force logistics HQ struck',
    note: 'IAF airstrike on IRGC Quds Force logistics compound in Sayyida Zeinab district, Damascus. Intelligence and weapons distribution hub destroyed.',
    sideACommander: 'IAF',
    sideATroops: 'F-35I',
    significance: 'Disrupting IRGC command presence in Syria',
  },
  // ══════════════════════════════════════════════════════════════════
  // ADDITIONAL ENGAGEMENTS — Days 2-5 (sourced from OSINT research)
  // ══════════════════════════════════════════════════════════════════
  {
    id: 'semnan-strike',
    name: 'Semnan Space Launch Center Strike',
    side: 'coalition', battleType: 'Cruise Missile',
    lat: 35.23, lon: 53.92,
    date: '1 Mar 2026, ~14:00 UTC',
    result: 'Launch pads and integration buildings destroyed',
    note: 'JASSM-ER strikes destroyed Semnan space launch center — dual-use ICBM/SLV facility. Launch pads, integration buildings, and propellant storage hit.',
    sideACommander: 'USAFCENT',
    sideATroops: 'B-1B Lancer',
    sideAEquipment: 'JASSM-ER',
    sideACasualties: 'None',
    significance: 'Eliminating Iranian ICBM development pathway',
  },
  {
    id: 'dezful-ab-strike',
    name: 'Dezful Airbase Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 32.43, lon: 48.40,
    date: '28 Feb 2026, ~19:45 UTC',
    result: 'Runways cratered, aircraft shelters destroyed',
    note: 'JASSM-ER strikes cratered runways and destroyed hardened aircraft shelters at Dezful AB — western Iran fighter base cleared for IAF corridor.',
    sideACommander: 'USAFCENT',
    sideATroops: 'JASSM-ER stand-off',
    sideACasualties: 'None',
    significance: 'Clearing western Iran air corridor for IAF deep strike packages',
  },
  {
    id: 'tabriz-ab-strike',
    name: 'Tabriz Airbase Strike',
    side: 'coalition', battleType: 'Cruise Missile',
    lat: 38.13, lon: 46.24,
    date: '28 Feb 2026, ~19:30 UTC',
    result: 'Runway cratered, MiG-29/Su-35 shelters hit',
    note: 'Tomahawk strikes on Tabriz AFB — IRIAF NW sector base housing MiG-29 and Su-35SE fighters. Multiple aircraft destroyed on the ground.',
    sideACommander: 'USN DDG force',
    sideATroops: 'Tomahawk Block V',
    sideBTroops: 'IRIAF MiG-29, Su-35SE',
    sideBCasualties: 'Aircraft destroyed on ground',
    significance: 'Destroying IRIAF NW sector air defense capability',
  },
  {
    id: 'nojeh-ab-strike',
    name: 'Nojeh Airbase (Hamadan) Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 34.95, lon: 48.65,
    date: '1 Mar 2026, ~00:30 UTC',
    result: 'Su-24 Fencer strike aircraft destroyed',
    note: 'JASSM-ER and Tomahawk strikes on Nojeh/Hamadan AB. Su-24 Fencer tactical bombers destroyed in shelters. Runway unusable.',
    sideACommander: 'USAFCENT',
    sideATroops: 'B-1B, Tomahawk',
    sideBTroops: 'IRIAF Su-24 Fencer',
    significance: 'Eliminating Iranian tactical strike aircraft capability',
  },
  {
    id: 'abu-musa-strike',
    name: 'Abu Musa Island Strike',
    side: 'coalition', battleType: 'Naval Airstrike',
    lat: 25.88, lon: 55.03,
    date: '1 Mar 2026, ~02:00 UTC',
    result: 'IRGC AShM batteries and radar destroyed',
    note: 'F/A-18E/F strikes destroyed IRGC Navy AShM batteries and surveillance radar on Abu Musa Island, a disputed island in the central Gulf controlling western Hormuz approaches.',
    sideACommander: 'USN CVW / 5th Fleet',
    sideATroops: 'F/A-18E/F Super Hornet',
    sideAEquipment: 'JSOW, HARM',
    sideBTroops: 'IRGC garrison',
    sideACasualties: 'None',
    significance: 'Clearing IRGC naval threat from central Gulf islands',
  },
  {
    id: 'jask-naval-strike',
    name: 'Jask Naval Base Strike',
    side: 'coalition', battleType: 'Cruise Missile',
    lat: 25.65, lon: 57.77,
    date: '1 Mar 2026, ~01:00 UTC',
    result: 'AShM launchers and fast-attack pens destroyed',
    note: 'Tomahawk strikes destroyed IRGC Navy forward base at Jask — AShM launchers and fast-attack craft pens. Eastern Strait of Hormuz approach secured.',
    sideACommander: 'USN 5th Fleet',
    sideATroops: 'Tomahawk Block V',
    sideBTroops: 'IRGC Navy garrison',
    sideACasualties: 'None',
    significance: 'Degrading IRGC ability to threaten shipping in eastern Gulf of Oman',
  },
  {
    id: 'imam-ali-base-strike',
    name: 'Imam Ali Missile Base Strike',
    side: 'coalition', battleType: 'Cruise Missile',
    lat: 34.50, lon: 45.50,
    date: '1 Mar 2026, ~03:30 UTC',
    result: 'Underground BM storage tunnels collapsed',
    note: 'Tomahawk and JASSM-ER strikes on IRGC ballistic missile storage tunnels at Imam Ali Base. Multiple TEL shelters and tunnel entrances destroyed. Some TELs dispersed before impact.',
    sideACommander: 'USCENTCOM',
    sideATroops: 'Tomahawk, JASSM-ER',
    sideBTroops: 'IRGC Missile Corps',
    significance: 'Degrading IRGC BM launch and reload capability',
  },
  {
    id: 'al-taji-pmf-strike',
    name: 'Al-Taji PMF Base Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 33.52, lon: 44.26,
    date: '2 Mar 2026',
    result: 'PMF command post and rocket launch site destroyed',
    note: 'F-15E strikes destroyed PMF/Kataib Hezbollah command post north of Baghdad after continued rocket and drone attacks on Green Zone.',
    sideACommander: 'USAFCENT',
    sideATroops: 'F-15E Strike Eagle',
    sideAEquipment: 'GBU-38 JDAM',
    sideBTroops: 'Kataib Hezbollah / PMF',
    significance: 'Decapitating PMF command structure near Baghdad',
  },
  {
    id: 'aleppo-irgc-strike',
    name: 'Aleppo IRGC Depot Strike',
    side: 'coalition', battleType: 'Airstrike',
    lat: 36.18, lon: 37.22,
    date: '2 Mar 2026',
    result: 'IRGC weapons storage destroyed',
    note: 'IAF/USAF strikes on IRGC weapons storage depot in Nairab area near Aleppo — preventing Hezbollah resupply via northern Syria route.',
    sideACommander: 'IAF / USAFCENT',
    sideATroops: 'F-35I, F-15E',
    significance: 'Interdicting IRGC weapons supply to Hezbollah via northern Syria',
  },
  {
    id: 'iran-bm-al-asad',
    name: 'IRGC BM Salvo — Al Asad AB',
    side: 'axis', battleType: 'Ballistic Missile',
    lat: 33.78, lon: 42.44,
    date: '1 Mar 2026, ~01:00 UTC',
    result: 'Runway cratered, 2 US KIA',
    note: 'IRGC launched Fateh-313 SRBMs at Al Asad AB in western Iraq. Patriot engaged most but several impacted, cratering runway and destroying 2 hangars. 2 US service members killed, 8 wounded.',
    sideBCommander: 'IRGC Aerospace Force',
    sideBEquipment: 'Fateh-313 SRBM',
    sideATroops: 'Patriot PAC-3',
    sideACasualties: '2 KIA, 8 WIA',
    significance: 'First confirmed US combat deaths in the conflict',
  },
  {
    id: 'hormuz-patrol-sinking',
    name: 'Hormuz Patrol Boat Engagement',
    side: 'contested', battleType: 'Naval Surface',
    lat: 26.40, lon: 56.50,
    date: '2 Mar 2026',
    result: '4 IRGC patrol boats sunk, 1 USN DDG minor damage',
    note: 'IRGC Navy Peykaap-II patrol boats armed with C-704 AShMs engaged a USN destroyer group near eastern Hormuz. USN DDGs returned fire with 25mm and helicopter-launched Hellfire missiles. 4 patrol boats sunk. One DDG sustained minor shrapnel damage from near-miss AShM.',
    sideACommander: 'USN Task Force 55',
    sideBCommander: 'IRGC Navy Hormuz Force',
    sideATroops: 'DDG(s), MH-60R',
    sideBTroops: '6 Peykaap-II FACs',
    sideAEquipment: '25mm Bushmaster, AGM-114 Hellfire',
    sideBEquipment: 'C-704 AShM, DShK HMG',
    sideACasualties: 'Minor damage to DDG',
    sideBCasualties: '4 boats sunk, ~25 KIA',
    significance: 'Continued attrition of IRGC Navy asymmetric forces in Strait of Hormuz',
  },
  {
    id: 'hezbollah-galilee-rockets',
    name: 'Hezbollah Rocket Barrage — Upper Galilee',
    side: 'axis', battleType: 'Rocket Barrage',
    lat: 33.05, lon: 35.50,
    date: '2 Mar 2026',
    result: 'Partially intercepted — civilian casualties in Kiryat Shmona',
    note: 'Hezbollah launched 500+ rockets including Burkan and Falaq heavy rockets toward Upper Galilee. Iron Dome and David\'s Sling intercepted majority. Civilian casualties reported in Kiryat Shmona area.',
    sideBCommander: 'Hezbollah Radwan Force',
    sideBEquipment: 'Burkan, Falaq, Fajr-5, Zelzal',
    sideATroops: 'Iron Dome, David\'s Sling',
    sideACasualties: 'Civilian casualties (unconfirmed)',
    significance: 'Escalation of Hezbollah proxy front — second major barrage',
  },
  {
    id: 'houthi-asbm-uss-carrier',
    name: 'Houthi ASBM Attack — Carrier Group',
    side: 'axis', battleType: 'Anti-Ship Ballistic Missile',
    lat: 13.80, lon: 42.80,
    date: '3 Mar 2026',
    result: 'All missiles intercepted by SM-3 and SM-6',
    note: 'Houthis launched 6 anti-ship ballistic missiles toward CSG Lincoln operating in the southern Red Sea. SM-3 and SM-6 intercepted all inbound missiles at various altitudes. No damage to carrier group.',
    sideBCommander: 'Houthi missile command',
    sideBEquipment: 'AShBM (Iranian-supplied)',
    sideATroops: 'CSG Lincoln escorts — DDGs with SM-3/SM-6',
    sideACasualties: 'None',
    significance: 'Houthi anti-ship ballistic missile threat to carrier operations in Red Sea',
  },
  {
    id: 'irgc-tanker-mine',
    name: 'Mine Strike — Oil Tanker (Persian Gulf)',
    side: 'axis', battleType: 'Mine Warfare',
    lat: 26.80, lon: 52.00,
    date: '3 Mar 2026',
    result: 'Greek-flagged VLCC struck mine — hull breach, no sinking',
    note: 'A Greek-flagged VLCC struck an IRGC-laid influence mine in the central Persian Gulf shipping lane. Hull breach caused oil leak; vessel towed to UAE port. Crew safe. Insurance rates for Gulf transit surged 300%.',
    sideBCommander: 'IRGC Navy mine warfare unit',
    sideBEquipment: 'EM-52 rising mine',
    sideACasualties: 'No casualties; vessel damaged, environmental spill',
    significance: 'Mine warfare threatening global oil supply — Strait of Hormuz partially denied',
  },
  {
    id: 'mehrabad-airfield-strike',
    name: 'Mehrabad AFB Strike',
    side: 'coalition', battleType: 'Cruise Missile',
    lat: 35.69, lon: 51.31,
    date: '28 Feb 2026, ~19:30 UTC',
    result: 'Runways cratered, F-14 shelters destroyed',
    note: 'JASSM-ER strikes cratered runways and destroyed hardened aircraft shelters housing IRIAF F-14AM Tomcat interceptors at Mehrabad AFB, Tehran.',
    sideACommander: 'USAFCENT',
    sideATroops: 'B-1B Lancer',
    sideAEquipment: 'JASSM-ER',
    sideBTroops: 'IRIAF F-14AM wing',
    sideBCasualties: 'Multiple F-14s destroyed on ground',
    significance: 'Neutralizing IRIAF interceptor force protecting Tehran airspace',
  },
  {
    id: 'irgc-shahed-wave2',
    name: 'Shahed-238 Jet Drone Wave — Gulf Bases',
    side: 'axis', battleType: 'Drone Swarm',
    lat: 29.38, lon: 47.99,
    date: '2 Mar 2026, ~22:00 UTC',
    result: 'Most intercepted — Camp Arifjan minor damage',
    note: 'IRGC launched second-generation Shahed-238 jet-powered drones at coalition bases in Kuwait. The faster jet-powered variant proved more difficult to intercept. SHORAD and Coyote systems engaged. Minor damage at Camp Arifjan.',
    sideBCommander: 'IRGC Drone Command',
    sideBEquipment: 'Shahed-238 jet OWA drones',
    sideATroops: 'SHORAD, Coyote Block 2+, C-RAM',
    sideACasualties: 'Minor infrastructure damage',
    significance: 'First combat use of Shahed-238 jet variant — increased threat to coalition base defense',
  },
  {
    id: 'ghadir-sub-hormuz',
    name: 'Ghadir-class Sub Engagement — Hormuz',
    side: 'coalition', battleType: 'ASW',
    lat: 26.60, lon: 56.80,
    date: '1 Mar 2026, ~12:00 UTC',
    result: 'IRGC midget submarine sunk',
    note: 'MH-60R Seahawk helicopter from DDG escort detected IRGC Ghadir-class midget submarine (120t) attempting to mine the eastern approach to Strait of Hormuz. Mk-54 lightweight torpedo dropped — submarine destroyed.',
    sideACommander: 'USN Task Force 55',
    sideATroops: 'MH-60R Seahawk, DDG',
    sideAEquipment: 'Mk-54 torpedo, dipping sonar',
    sideBTroops: 'IRGC Ghadir-class midget SSK',
    sideBCasualties: 'All crew lost (~18)',
    significance: 'Clearing IRGC submarine mine-laying threat from Hormuz approaches',
  },
  {
    id: 'pmf-balad-drone',
    name: 'PMF Drone Attack — Balad AB (Day 3)',
    side: 'axis', battleType: 'Drone Attack',
    lat: 33.94, lon: 44.36,
    date: '3 Mar 2026',
    result: '4 US KIA in barracks strike',
    note: 'Kataib Hezbollah launched Ababil-series drones with improved guidance at Balad AB. One drone struck a temporary barracks structure, killing 4 US service members and wounding 12. Deadliest single incident for US forces.',
    sideBCommander: 'Kataib Hezbollah',
    sideBEquipment: 'Ababil-T drone (Iranian-supplied)',
    sideATroops: 'C-RAM, Coyote Block 2',
    sideACasualties: '4 KIA, 12 WIA',
    significance: 'Deadliest attack on US forces — prompted expanded strikes on PMF/IRGC targets in Iraq',
  },
  {
    id: 'irgc-dhow-attack',
    name: 'IRGC Explosive Dhow Attack — Gulf of Oman',
    side: 'axis', battleType: 'Naval / Asymmetric',
    lat: 25.20, lon: 58.50,
    date: '3 Mar 2026',
    result: 'Dhow intercepted and destroyed before reaching target',
    note: 'IRGC attempted to use an explosives-laden dhow (WBIED) against a coalition supply vessel in the Gulf of Oman. P-8A Poseidon detected the approaching craft. USN helicopter engaged with Hellfire, detonating the vessel at safe distance.',
    sideACommander: 'USN Task Force 51',
    sideATroops: 'P-8A Poseidon, MH-60R',
    sideAEquipment: 'AGM-114 Hellfire',
    sideBTroops: 'IRGC Navy — WBIED dhow',
    sideACasualties: 'None',
    significance: 'IRGC asymmetric waterborne IED tactic — reminiscent of USS Cole threat',
  },
  {
    id: 'iran-bm-dhahran',
    name: 'IRGC BM Salvo — Dhahran/Aramco',
    side: 'axis', battleType: 'Ballistic Missile',
    lat: 26.27, lon: 50.21,
    date: '2 Mar 2026, ~06:00 UTC',
    result: 'THAAD/Patriot intercepted — no damage to Aramco',
    note: 'IRGC launched Emad MRBMs at Dhahran/Aramco oil infrastructure in Saudi Arabia, echoing the 2019 Abqaiq attack. THAAD and Patriot PAC-3 batteries successfully intercepted all inbound missiles. No damage to oil facilities.',
    sideBCommander: 'IRGC Aerospace Force',
    sideBEquipment: 'Emad MRBM',
    sideATroops: 'THAAD, Patriot PAC-3 (Saudi/US)',
    sideACasualties: 'None',
    significance: 'Attempted Iranian strike on Saudi oil infrastructure — THAAD proven in combat',
  },
  {
    id: 'houthi-bab-shipping',
    name: 'Houthi Attack — Bulk Carrier (Bab el-Mandeb)',
    side: 'axis', battleType: 'Anti-Ship Missile',
    lat: 12.60, lon: 43.30,
    date: '4 Mar 2026',
    result: 'Bulk carrier struck — crew evacuated, vessel adrift',
    note: 'Houthi forces struck a Panamanian-flagged bulk carrier with an AShM near Bab el-Mandeb strait. Ship sustained serious damage and was abandoned by crew. Coalition warship rescued 22 crew members. Vessel adrift and listing.',
    sideBCommander: 'Houthi naval forces',
    sideBEquipment: 'C-802 derivative AShM',
    sideACasualties: 'Crew rescued; vessel lost',
    significance: 'Second merchant vessel struck — Red Sea shipping effectively suspended',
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
    subtitle: '150,000+ rockets',
    lat: 33.85, lon: 35.5,
    threatTarget: [34.78, 32.08],
    status: 'standby',
    note: 'Hezbollah declares solidarity — IDF Northern Command at highest alert. No launches yet.',
  },
  {
    id: 'proxy-houthi',
    name: 'Houthi Forces',
    subtitle: 'AShBM Threat',
    lat: 15.35, lon: 44.21,
    threatTarget: [42.5, 14.5],
    status: 'active',
    note: 'Anti-ship ballistic missiles launched toward coalition vessels in Red Sea / Bab el-Mandeb',
  },
  {
    id: 'proxy-iraqi-militia',
    name: 'Iraqi Shia Militias',
    subtitle: 'Rocket/drone attacks',
    lat: 33.3, lon: 44.4,
    threatTarget: [47.99, 29.38],
    status: 'active',
    note: 'IRGC-backed militia rocket and drone attacks on coalition bases in Iraq',
  },
  {
    id: 'proxy-hamas',
    name: 'Hamas — Gaza',
    subtitle: 'Rocket standby',
    lat: 31.5, lon: 34.47,
    threatTarget: [34.78, 31.8],
    status: 'standby',
    note: 'Hamas monitoring situation — potential rocket attacks on southern Israel',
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
    note: 'Carrier Strike Group 3 — F/A-18E/F, E-2D, CG-52 escorts, 3x DDG',
  },
  {
    id: 'csg-eisenhower',
    name: 'CSG IKE',
    fullName: 'USS Dwight D. Eisenhower (CVN-69) CSG',
    lat: 21.5, lon: 62.0,
    type: 'carrier',
    note: 'Carrier Strike Group 2 — Arabian Sea reserve, Tomahawk strike capability',
  },
  {
    id: 'ssgn-ohio',
    name: 'SSGN OHIO',
    fullName: 'USS Ohio (SSGN-726)',
    lat: 22.0, lon: 60.0,
    type: 'submarine',
    note: 'Guided-missile submarine — 154 Tomahawk TLAM tubes, covert strike platform',
  },
  {
    id: 'ess-bataan',
    name: 'ESG BATAAN',
    fullName: 'USS Bataan (LHD-5) ESG',
    lat: 25.8, lon: 52.5,
    type: 'amphibious',
    note: 'Expeditionary Strike Group — 26th MEU embarked, MV-22 Osprey, AH-1Z',
  },
];
