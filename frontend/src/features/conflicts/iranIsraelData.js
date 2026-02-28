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

// ─── Control zones (strike targets & staging areas) ───
export const CONTROL_ZONES = [
  // === Iranian nuclear facilities ===
  {
    id: 'natanz',
    name: 'Natanz Fuel Enrichment Plant',
    side: 'sideA',
    type: 'strike-target',
    note: 'Primary underground uranium enrichment facility — struck by B-2 GBU-57 MOP bunker busters in opening wave',
    polygon: [[51.70, 33.75], [51.76, 33.75], [51.76, 33.69], [51.70, 33.69], [51.70, 33.75]],
  },
  {
    id: 'fordow',
    name: 'Fordow Enrichment Facility',
    side: 'sideA',
    type: 'strike-target',
    note: 'Deep underground facility built into mountain near Qom — priority B-2 target with GBU-57 penetrators',
    polygon: [[51.56, 34.90], [51.62, 34.90], [51.62, 34.84], [51.56, 34.84], [51.56, 34.90]],
  },
  {
    id: 'isfahan',
    name: 'Isfahan Nuclear Technology Center',
    side: 'sideA',
    type: 'strike-target',
    note: 'UCF plant and associated research facilities — struck by JASSM-ER cruise missiles',
    polygon: [[51.63, 32.72], [51.70, 32.72], [51.70, 32.65], [51.63, 32.65], [51.63, 32.72]],
  },
  {
    id: 'arak',
    name: 'Arak Heavy Water Reactor',
    side: 'sideA',
    type: 'strike-target',
    note: 'IR-40 heavy water reactor complex — cruise missile strikes reported',
    polygon: [[49.22, 34.38], [49.28, 34.38], [49.28, 34.33], [49.22, 34.33], [49.22, 34.38]],
  },
  {
    id: 'parchin',
    name: 'Parchin Military Complex',
    side: 'sideA',
    type: 'strike-target',
    note: 'IRGC weapons development and testing — suspected weapons-related research. Struck by F-35 precision-guided munitions',
    polygon: [[51.75, 35.52], [51.82, 35.52], [51.82, 35.46], [51.75, 35.46], [51.75, 35.52]],
  },
  // === IRGC military bases ===
  {
    id: 'bandar-abbas',
    name: 'Bandar Abbas Naval/IRGC Base',
    side: 'sideB',
    type: 'military-base',
    note: 'IRGC Navy headquarters and fast-attack craft base at the Strait of Hormuz — targeted by Tomahawk strikes',
    polygon: [[56.24, 27.22], [56.32, 27.22], [56.32, 27.16], [56.24, 27.16], [56.24, 27.22]],
  },
  {
    id: 'bushehr',
    name: 'Bushehr Nuclear Power Plant',
    side: 'sideB',
    type: 'nuclear-facility',
    note: 'Russian-built civilian nuclear reactor — reportedly NOT targeted to avoid nuclear contamination',
    polygon: [[50.86, 28.85], [50.92, 28.85], [50.92, 28.79], [50.86, 28.79], [50.86, 28.85]],
  },
  {
    id: 'tabriz-iads',
    name: 'Tabriz Air Defense Node',
    side: 'sideA',
    type: 'strike-target',
    note: 'S-300PMU2 battery and sector IADS command — SEAD/DEAD target in opening wave',
    polygon: [[46.25, 38.10], [46.32, 38.10], [46.32, 38.04], [46.25, 38.04], [46.25, 38.10]],
  },
  // === Coalition staging areas ===
  {
    id: 'al-udeid',
    name: 'Al Udeid Air Base (Qatar)',
    side: 'sideA',
    type: 'coalition-base',
    note: 'USAFCENT / CAOC headquarters — primary coalition air operations center',
    polygon: [[51.30, 25.13], [51.36, 25.13], [51.36, 25.09], [51.30, 25.09], [51.30, 25.13]],
  },
  {
    id: 'al-dhafra',
    name: 'Al Dhafra Air Base (UAE)',
    side: 'sideA',
    type: 'coalition-base',
    note: 'USAF forward operating base — F-35A, KC-135, RQ-4 Global Hawk operations',
    polygon: [[54.53, 24.26], [54.59, 24.26], [54.59, 24.22], [54.53, 24.22], [54.53, 24.26]],
  },
  {
    id: 'diego-garcia',
    name: 'Diego Garcia (BIOT)',
    side: 'sideA',
    type: 'coalition-base',
    note: 'B-2 Spirit forward staging base — 4,000+ km stand-off to Iran targets',
    polygon: [[72.38, -7.30], [72.44, -7.30], [72.44, -7.34], [72.38, -7.34], [72.38, -7.30]],
  },
];

// ─── Strike corridors (air approach routes into Iran) ───
export const FRONTLINE_SEGMENTS = [
  {
    id: 'northern-corridor',
    label: 'Northern Strike Corridor (via Iraq)',
    asOf: '2026-02-28',
    status: 'active',
    points: [
      [44.40, 33.30], [45.00, 33.50], [45.60, 33.70], [46.20, 33.85],
      [46.80, 34.00], [47.40, 34.10], [48.00, 34.15], [48.60, 34.10],
      [49.20, 34.00], [49.80, 33.90], [50.40, 33.80], [51.00, 33.70],
    ],
  },
  {
    id: 'gulf-corridor',
    label: 'Persian Gulf Corridor (carrier-based)',
    asOf: '2026-02-28',
    status: 'active',
    points: [
      [50.50, 26.50], [51.00, 26.80], [51.50, 27.10], [52.00, 27.50],
      [52.50, 28.00], [53.00, 28.50], [53.00, 29.00], [52.80, 29.50],
      [52.50, 30.00], [52.00, 30.50], [51.70, 31.00], [51.50, 31.50],
    ],
  },
  {
    id: 'southern-corridor',
    label: 'Southern / Indian Ocean Corridor (B-2 from Diego Garcia)',
    asOf: '2026-02-28',
    status: 'active',
    points: [
      [58.00, 24.00], [57.50, 25.00], [57.00, 26.00], [56.50, 26.50],
      [56.00, 27.00], [55.50, 27.50], [55.00, 28.00], [54.50, 29.00],
      [54.00, 30.00], [53.50, 31.00], [53.00, 32.00], [52.50, 33.00],
    ],
  },
  {
    id: 'tomahawk-corridor',
    label: 'Tomahawk Cruise Missile Flight Path (Arabian Sea CSG)',
    asOf: '2026-02-28',
    status: 'active',
    points: [
      [60.00, 23.50], [59.00, 24.50], [58.00, 25.50], [57.00, 26.50],
      [56.50, 27.50], [56.00, 28.50], [55.50, 29.50], [55.20, 30.50],
      [55.00, 31.50], [54.50, 32.50], [54.00, 33.50], [53.50, 34.00],
    ],
  },
  {
    id: 'iaf-corridor',
    label: 'IAF Strike Package (via Saudi/Jordanian airspace)',
    asOf: '2026-02-28',
    status: 'active',
    points: [
      [35.00, 31.00], [36.50, 31.50], [38.00, 32.00], [39.50, 32.30],
      [41.00, 32.50], [42.50, 32.70], [44.00, 33.00], [45.50, 33.30],
      [47.00, 33.50], [48.50, 33.60], [50.00, 33.70], [51.50, 33.75],
    ],
  },
];

// ─── Troop / asset deployments ───
export const TROOP_DEPLOYMENTS = [
  // === Coalition Air ===
  {
    id: 'b2-diego',
    side: 'sideA',
    label: 'USAF B-2 Spirit Det.',
    type: 'air',
    strength: '6 B-2 Spirit stealth bombers',
    lat: -7.32, lon: 72.41,
    note: 'Forward-deployed to Diego Garcia; carrying GBU-57 MOP bunker busters and JDAM-ER for hardened nuclear targets',
  },
  {
    id: 'b1b-udeid',
    side: 'sideA',
    label: 'USAF B-1B Lancer Sqn',
    type: 'air',
    strength: '12 B-1B Lancers',
    lat: 25.12, lon: 51.32,
    note: 'Al Udeid — carrying 288+ JASSM-ER cruise missiles (24 per aircraft)',
  },
  {
    id: 'b52-udeid',
    side: 'sideA',
    label: 'USAF B-52H Stratofortress',
    type: 'air',
    strength: '8 B-52H Stratofortress',
    lat: 25.10, lon: 51.35,
    note: 'Al Udeid — CALCM cruise missile delivery and JDAM strikes on area targets',
  },
  {
    id: 'f35a-dhafra',
    side: 'sideA',
    label: 'USAF F-35A Lightning II',
    type: 'air',
    strength: '24 F-35A',
    lat: 24.25, lon: 54.55,
    note: 'Al Dhafra — stealth SEAD/DEAD and precision strike missions; leading initial IADS suppression',
  },
  {
    id: 'f15e-dhafra',
    side: 'sideA',
    label: 'USAF F-15E Strike Eagle',
    type: 'air',
    strength: '36 F-15E Strike Eagle',
    lat: 24.23, lon: 54.57,
    note: 'Al Dhafra — deep strike, SEAD, and air superiority; carrying SDB II and JDAM',
  },
  {
    id: 'cvn-lincoln',
    side: 'sideA',
    label: 'USS Abraham Lincoln CSG',
    type: 'naval',
    strength: 'CVN-72 + air wing (F/A-18E/F, EA-18G, E-2D)',
    lat: 24.50, lon: 58.00,
    note: 'Arabian Sea — Carrier Air Wing 9; F/A-18E/F Super Hornets, EA-18G Growler EW, E-2D Hawkeye',
  },
  {
    id: 'cvn-eisenhower',
    side: 'sideA',
    label: 'USS Eisenhower CSG',
    type: 'naval',
    strength: 'CVN-69 + air wing (F/A-18E/F, EA-18G, E-2D)',
    lat: 25.80, lon: 52.00,
    note: 'Persian Gulf — Carrier Air Wing 3; CAS and SEAD/DEAD operations',
  },
  {
    id: 'ssgn-ohio',
    side: 'sideA',
    label: 'USS Ohio SSGN',
    type: 'naval',
    strength: 'SSGN-726 (154 Tomahawk cells)',
    lat: 23.00, lon: 59.50,
    note: 'Arabian Sea — 154 Tomahawk Land Attack Missiles for opening-wave cruise missile barrage',
  },
  {
    id: 'ddg-burkes',
    side: 'sideA',
    label: 'DDG-51 Arleigh Burke Destroyers',
    type: 'naval',
    strength: '8 Arleigh Burke DDGs (90+ Tomahawks each)',
    lat: 25.00, lon: 56.00,
    note: 'Distributed across Arabian Sea and Gulf — Tomahawk strike and BMD/air defense coverage',
  },
  {
    id: 'iaf-strike',
    side: 'sideA',
    label: 'IAF Strike Package',
    type: 'air',
    strength: '100+ aircraft (F-35I, F-15I, F-16I)',
    lat: 31.25, lon: 34.78,
    note: 'Launched from Nevatim, Ramon, Hatzerim — F-35I Adir stealth strike, F-15I Ra\'am long-range, F-16I Sufa SEAD',
  },
  {
    id: 'iaf-tanker',
    side: 'sideA',
    label: 'Coalition Tanker/ISR Orbit',
    type: 'air',
    strength: '30+ KC-46/KC-135, 4 E-3 AWACS, 6 RQ-4',
    lat: 28.50, lon: 48.00,
    note: 'Refueling tracks over Iraqi/Saudi airspace — enabling deep-strike sortie generation',
  },
  // === Iranian Defense ===
  {
    id: 'irgc-missile-west',
    side: 'sideB',
    label: 'IRGC Missile Forces (Western Iran)',
    type: 'missile',
    strength: '200+ ballistic missiles (Emad, Kheibar Shekan)',
    lat: 34.80, lon: 48.50,
    note: 'Kermanshah/Lorestan province — retaliatory launch sites targeting coalition bases in Iraq and Gulf',
  },
  {
    id: 'irgc-missile-central',
    side: 'sideB',
    label: 'IRGC Missile Forces (Central Iran)',
    type: 'missile',
    strength: '100+ missiles + Fattah-2 HGV',
    lat: 33.50, lon: 52.00,
    note: 'Central plateau TEL sites — Fattah-2 hypersonic glide vehicles targeting Israel',
  },
  {
    id: 'irgc-drone-west',
    side: 'sideB',
    label: 'IRGC Drone Command (West)',
    type: 'air',
    strength: '500+ Shahed-136/238 OWA drones',
    lat: 33.90, lon: 48.35,
    note: 'Western Iran — one-way attack drones queued for saturation attacks on coalition bases',
  },
  {
    id: 'irgc-navy-hormuz',
    side: 'sideB',
    label: 'IRGC Navy — Strait of Hormuz',
    type: 'naval',
    strength: '200+ fast-attack craft, mines, AShM batteries',
    lat: 26.60, lon: 56.30,
    note: 'Bandar Abbas / Qeshm / Abu Musa — anti-ship missiles (Noor/Khalij Fars), fast boats, mine-laying capability',
  },
  {
    id: 'iran-s300',
    side: 'sideB',
    label: 'S-300PMU2 Air Defense',
    type: 'air-defense',
    strength: '4 S-300PMU2 battalions',
    lat: 32.65, lon: 51.68,
    note: 'Isfahan/Natanz defense — priority SEAD/DEAD targets; some units may have been degraded in opening wave',
  },
  {
    id: 'iran-bavar',
    side: 'sideB',
    label: 'Bavar-373 Air Defense',
    type: 'air-defense',
    strength: '3 Bavar-373 systems',
    lat: 35.70, lon: 51.42,
    note: 'Tehran strategic defense — indigenous long-range SAM, S-300 equivalent capability',
  },
  {
    id: 'iran-khordad',
    side: 'sideB',
    label: 'Khordad-15 / Third Khordad',
    type: 'air-defense',
    strength: '6+ mobile SAM batteries',
    lat: 30.30, lon: 52.00,
    note: 'Mobile medium-range SAM — shot down RQ-4A Global Hawk in 2019; dispersed to avoid SEAD',
  },
  {
    id: 'iriaf',
    side: 'sideB',
    label: 'IRIAF Fighter Force',
    type: 'air',
    strength: 'F-14AM, MiG-29, Su-35SE (limited)',
    lat: 35.68, lon: 51.31,
    note: 'Mehrabad/Isfahan — limited air-to-air capability; most IRIAF assessed as outmatched by coalition stealth aircraft',
  },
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
    name: 'Strike on Natanz Underground Enrichment Facility',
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
    name: 'Strike on Fordow Underground Facility',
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
    name: 'Strike on Isfahan Nuclear Technology Center',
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
    name: 'SEAD/DEAD — Air Defense Suppression Campaign',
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
    name: 'Strike on Parchin Military Complex',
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
    name: 'Strike on Bandar Abbas Naval Complex',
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
    name: 'Iranian Ballistic Missile Retaliation (Gulf Bases)',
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
    name: 'Iranian Fattah-2 / Missile Strikes Toward Israel',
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
    name: 'Strait of Hormuz Naval Engagement',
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
