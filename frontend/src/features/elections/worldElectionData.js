/**
 * 2026 World Election Data
 * Major & middle-power countries with national elections in 2026
 *
 * Sources: Wikipedia 2026 electoral calendar, CFR, Al Jazeera, IFES Election Guide,
 * Bloomberg, AS/COA Poll Trackers, PolitPro.eu, country-specific polling firms
 *
 * Last verified: 2026-02-24
 */

export const WORLD_ELECTION_LIST = [
  'JP', 'NP', 'HU', 'LB', 'CO', 'ET', 'KR', 'SE', 'RU', 'BR', 'IL', 'DK',
];

export const WORLD_ELECTIONS = {
  // ─── JAPAN ───────────────────────────────────────────────────────────
  JP: {
    country: 'Japan',
    code: 'JP',
    flag: '\u{1F1EF}\u{1F1F5}',
    electionType: 'General Election (House of Representatives)',
    date: '2026-02-08',
    status: 'completed',
    totalSeats: 465,
    majority: 233,
    system: 'Mixed-member: 289 single-member + 176 proportional',
    keyIssues: ['Economy & wages', 'Defense & constitution revision', 'Aging population', 'Energy policy'],
    summary: 'LDP under PM Sanae Takaichi won a historic supermajority (316+ seats), the most ever by a single party in post-war Japan.',
    parties: [
      { name: 'Liberal Democratic Party (LDP)', abbr: 'LDP', leader: 'Sanae Takaichi', color: '#D7342A', ideology: 'Centre-right / Conservative', seats: 316, pct: 53.0, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Liberal_Democratic_Party_(Japan)' },
      { name: 'Constitutional Democratic Party (CDP)', abbr: 'CDP', leader: 'Yoshihiko Noda', color: '#1E4D8C', ideology: 'Centre-left / Liberal', seats: 80, pct: 15.2, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Constitutional_Democratic_Party_of_Japan' },
      { name: 'Nippon Ishin no Kai', abbr: 'Ishin', leader: 'Nobuyuki Baba', color: '#78C850', ideology: 'Right-wing populist / Reform', seats: 30, pct: 8.5, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Nippon_Ishin_no_Kai' },
      { name: 'Komeito', abbr: 'Komeito', leader: 'Keiichi Ishii', color: '#F39800', ideology: 'Centre / Buddhist democratic', seats: 20, pct: 5.8, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Komeito' },
      { name: 'Japanese Communist Party (JCP)', abbr: 'JCP', leader: 'Tomoko Tamura', color: '#BF0000', ideology: 'Left-wing / Communist', seats: 8, pct: 3.8, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Japanese_Communist_Party' },
      { name: 'Democratic Party for the People (DPP)', abbr: 'DPP', leader: 'Yuichiro Tamaki', color: '#FF7F00', ideology: 'Centre / Social liberal', seats: 7, pct: 3.2, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Democratic_Party_for_the_People_(Japan,_2020)' },
    ],
    previousResults: { year: 2024, parties: [
      { abbr: 'LDP', seats: 191, pct: 26.7 },
      { abbr: 'CDP', seats: 148, pct: 22.8 },
      { abbr: 'DPP', seats: 28, pct: 11.3 },
      { abbr: 'Ishin', seats: 38, pct: 13.5 },
      { abbr: 'Komeito', seats: 24, pct: 10.9 },
      { abbr: 'JCP', seats: 8, pct: 6.2 },
    ]},
    marketQueries: ['Japan election 2026', 'Japan LDP', 'Takaichi'],
    newsQueries: ['Japan 2026 election', 'Takaichi', 'LDP Japan'],
  },

  // ─── NEPAL ───────────────────────────────────────────────────────────
  NP: {
    country: 'Nepal',
    code: 'NP',
    flag: '\u{1F1F3}\u{1F1F5}',
    electionType: 'General Election (House of Representatives)',
    date: '2026-03-05',
    status: 'upcoming',
    totalSeats: 275,
    majority: 138,
    system: 'Mixed: 165 FPTP single-member + 110 party-list proportional',
    keyIssues: ['Anti-corruption', 'Youth unemployment', 'Federalism', 'Economic development'],
    summary: 'Early elections after Gen-Z protests toppled PM Oli in Sep 2025. Balen Shah (ex-Kathmandu mayor) emerges as wildcard candidate for PM via RSP.',
    parties: [
      { name: 'CPN (Unified Marxist\u2013Leninist)', abbr: 'CPN-UML', leader: 'KP Sharma Oli', color: '#E8112D', ideology: 'Left-nationalist', polling: 28, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Communist_Party_of_Nepal_(Unified_Marxist%E2%80%93Leninist)' },
      { name: 'Nepali Congress', abbr: 'NC', leader: 'Sher Bahadur Deuba', color: '#0066CC', ideology: 'Centre / Social democratic', polling: 24, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Nepali_Congress' },
      { name: 'Rastriya Swatantra Party', abbr: 'RSP', leader: 'Rabi Lamichhane', color: '#8B5CF6', ideology: 'Anti-establishment / Reform', polling: 18, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Rastriya_Swatantra_Party' },
      { name: 'CPN (Maoist Centre)', abbr: 'CPN-MC', leader: 'Pushpa Kamal Dahal', color: '#CC0000', ideology: 'Left / Maoist', polling: 12, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Communist_Party_of_Nepal_(Maoist_Centre)' },
      { name: 'Rastriya Prajatantra Party', abbr: 'RPP', leader: 'Rajendra Lingden', color: '#FF9933', ideology: 'Right-wing / Hindu nationalist', polling: 5, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Rastriya_Prajatantra_Party' },
    ],
    candidates: [
      { name: 'KP Sharma Oli', party: 'CPN-UML', role: 'Former PM, party chair', polling: 28 },
      { name: 'Sher Bahadur Deuba', party: 'NC', role: 'Former PM, party president', polling: 24 },
      { name: 'Balendra Shah (Balen)', party: 'RSP-backed Independent', role: 'Former Kathmandu mayor, PM candidate', polling: 20 },
      { name: 'Pushpa Kamal Dahal', party: 'CPN-MC', role: 'Former PM', polling: 12 },
    ],
    previousResults: { year: 2022, parties: [
      { abbr: 'CPN-UML', seats: 78, pct: 27.1 },
      { abbr: 'NC', seats: 89, pct: 26.2 },
      { abbr: 'CPN-MC', seats: 32, pct: 11.1 },
      { abbr: 'RSP', seats: 20, pct: 10.5 },
      { abbr: 'RPP', seats: 14, pct: 5.4 },
    ]},
    pollingHistory: {
      'CPN-UML': [32, 30, 29, 28],
      'NC': [26, 25, 24, 24],
      'RSP': [12, 14, 16, 18],
      'CPN-MC': [15, 14, 13, 12],
    },
    marketQueries: ['Nepal election 2026', 'Nepal parliament'],
    newsQueries: ['Nepal 2026 election', 'Balen Shah', 'Nepal parliament vote'],
  },

  // ─── HUNGARY ─────────────────────────────────────────────────────────
  HU: {
    country: 'Hungary',
    code: 'HU',
    flag: '\u{1F1ED}\u{1F1FA}',
    electionType: 'Parliamentary Election (National Assembly)',
    date: '2026-04-12',
    status: 'upcoming',
    totalSeats: 199,
    majority: 100,
    system: 'Mixed: 106 single-member FPTP + 93 party-list proportional',
    keyIssues: ['Corruption & rule of law', 'Economy & cost of living', 'EU relations & frozen funds', 'Ukraine war position'],
    summary: 'Tightest race since 2010. Former Orb\u00e1n ally P\u00e9ter Magyar leads polls with Tisza Party on anti-corruption platform. Fidesz faces erosion after 15+ years.',
    parties: [
      { name: 'Tisza Party', abbr: 'Tisza', leader: 'P\u00e9ter Magyar', color: '#00A3E0', ideology: 'Centre-right / Pro-EU', polling: 48, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/TISZA_%E2%80%93_Respect_and_Freedom_Party' },
      { name: 'Fidesz\u2013KDNP', abbr: 'Fidesz', leader: 'Viktor Orb\u00e1n', color: '#FD8204', ideology: 'Right-wing populist / National conservative', polling: 38, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Fidesz' },
      { name: 'Our Homeland (Mi Haz\u00e1nk)', abbr: 'Mi Haz\u00e1nk', leader: 'L\u00e1szl\u00f3 Toroczkai', color: '#326C1B', ideology: 'Far-right / Nationalist', polling: 5, trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Our_Homeland_Movement' },
      { name: 'Democratic Coalition', abbr: 'DK', leader: 'Ferenc Gyurcs\u00e1ny', color: '#2B57A5', ideology: 'Social-democratic / Liberal', polling: 3, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Democratic_Coalition_(Hungary)' },
      { name: 'Momentum Movement', abbr: 'Momentum', leader: 'Anna Donath', color: '#8D5BB5', ideology: 'Liberal / Progressive', polling: 2, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Momentum_Movement' },
    ],
    candidates: [
      { name: 'Viktor Orb\u00e1n', party: 'Fidesz\u2013KDNP', role: 'Incumbent PM since 2010', polling: 38 },
      { name: 'P\u00e9ter Magyar', party: 'Tisza', role: 'Former Fidesz insider, opposition leader', polling: 48 },
    ],
    previousResults: { year: 2022, parties: [
      { abbr: 'Fidesz', seats: 135, pct: 54.1 },
      { abbr: 'United Opposition', seats: 56, pct: 34.4 },
      { abbr: 'Mi Haz\u00e1nk', seats: 6, pct: 5.9 },
    ]},
    pollingHistory: {
      'Tisza': [35, 40, 44, 48],
      'Fidesz': [44, 42, 40, 38],
      'Mi Haz\u00e1nk': [6, 5, 5, 5],
      'DK': [6, 5, 4, 3],
      'Momentum': [4, 3, 3, 2],
    },
    marketQueries: ['Hungary election 2026', 'Orban', 'Hungary parliament', 'Peter Magyar'],
    newsQueries: ['Hungary 2026 election', 'Orban Magyar', 'Fidesz Tisza'],
  },

  // ─── LEBANON ─────────────────────────────────────────────────────────
  LB: {
    country: 'Lebanon',
    code: 'LB',
    flag: '\u{1F1F1}\u{1F1E7}',
    electionType: 'Parliamentary Election (National Assembly)',
    date: '2026-05-10',
    status: 'upcoming',
    totalSeats: 128,
    majority: 65,
    system: 'Confessional proportional representation (seats allocated by sect)',
    keyIssues: ['Hezbollah disarmament debate', 'Economic recovery & banking crisis', 'Reconstruction', 'Sectarian power-sharing reform'],
    summary: 'First major democratic test for PM Nawaf Salam & President Joseph Aoun. Hezbollah weakened after military losses in 2024 Israel conflict & fall of Assad.',
    parties: [
      { name: 'Free Patriotic Movement', abbr: 'FPM', leader: 'Gebran Bassil', color: '#FF6600', ideology: 'Christian centrist / Aounist', polling: null, trend: 'down', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Free_Patriotic_Movement' },
      { name: 'Lebanese Forces', abbr: 'LF', leader: 'Samir Geagea', color: '#008000', ideology: 'Christian right / Anti-Hezbollah', polling: null, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Lebanese_Forces_(party)' },
      { name: 'Future Movement', abbr: 'FM', leader: 'Saad Hariri', color: '#00BFFF', ideology: 'Sunni centrist / Pro-Western', polling: null, trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Future_Movement' },
      { name: 'Hezbollah', abbr: 'Hezb', leader: 'Hashem Safieddine', color: '#FFCC00', ideology: 'Shia Islamist / Pro-Iran', polling: null, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Hezbollah' },
      { name: 'Amal Movement', abbr: 'Amal', leader: 'Nabih Berri', color: '#006400', ideology: 'Shia centrist', polling: null, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Amal_Movement' },
      { name: 'Progressive Socialist Party', abbr: 'PSP', leader: 'Taymour Jumblatt', color: '#FF0000', ideology: 'Druze / Social democratic', polling: null, trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Progressive_Socialist_Party' },
      { name: 'Change Forces (Oct 17 bloc)', abbr: 'Change', leader: 'Various', color: '#9B59B6', ideology: 'Reform / Anti-establishment', polling: null, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/17_October_Revolution' },
    ],
    previousResults: { year: 2022, parties: [
      { abbr: 'LF', seats: 19 },
      { abbr: 'FPM', seats: 18 },
      { abbr: 'Hezb', seats: 13 },
      { abbr: 'Amal', seats: 15 },
      { abbr: 'FM', seats: 9 },
      { abbr: 'Change', seats: 13 },
    ]},
    marketQueries: ['Lebanon election 2026', 'Lebanon parliament'],
    newsQueries: ['Lebanon 2026 election', 'Hezbollah election', 'Lebanon parliament vote'],
  },

  // ─── COLOMBIA ────────────────────────────────────────────────────────
  CO: {
    country: 'Colombia',
    code: 'CO',
    flag: '\u{1F1E8}\u{1F1F4}',
    electionType: 'Presidential Election',
    date: '2026-05-31',
    runoff: '2026-06-19',
    primaryDate: '2026-03-08',
    status: 'upcoming',
    system: 'Two-round: majority required, runoff between top 2 if no majority in round 1',
    keyIssues: ['Security & drug policy', 'Economy & inequality', 'Peace process implementation', 'Petro legacy'],
    summary: 'Tight race between left and right. Petro (incumbent) constitutionally barred. Cepeda (left) vs De la Espriella (right) statistically tied, with Fajardo (center) distant third.',
    candidates: [
      { name: 'Iv\u00e1n Cepeda', party: 'Pacto Hist\u00f3rico (Historic Pact)', color: '#D32F2F', ideology: 'Left / Progressive', polling: 27, role: 'Senator, Petro coalition candidate' },
      { name: 'Abelardo de la Espriella', party: 'Independent (Right)', color: '#1565C0', ideology: 'Right / Conservative populist', polling: 28, role: 'Lawyer, "El Tigre"' },
      { name: 'Sergio Fajardo', party: 'Centro Esperanza', color: '#43A047', ideology: 'Centre / Social liberal', polling: 9, role: 'Former Antioquia governor, 3rd presidential bid' },
      { name: 'Paloma Valencia', party: 'Centro Democr\u00e1tico', color: '#0D47A1', ideology: 'Right / Uribista', polling: 5, role: 'Senator, Uribe-backed candidate' },
      { name: 'Juan Carlos Pinz\u00f3n', party: 'Independent', color: '#546E7A', ideology: 'Centre-right', polling: 5, role: 'Former defense minister' },
    ],
    parties: [
      { name: 'Pacto Hist\u00f3rico', abbr: 'PH', leader: 'Iv\u00e1n Cepeda', color: '#D32F2F', ideology: 'Left coalition', trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Historic_Pact_for_Colombia' },
      { name: 'Centro Democr\u00e1tico', abbr: 'CD', leader: '\u00c1lvaro Uribe V\u00e9lez', color: '#0D47A1', ideology: 'Right', trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Democratic_Centre_(Colombia)' },
      { name: 'Partido Liberal', abbr: 'PL', leader: 'C\u00e9sar Gaviria', color: '#C62828', ideology: 'Centre-left', trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Colombian_Liberal_Party' },
      { name: 'Partido Conservador', abbr: 'PC', leader: 'Efra\u00edn Cepeda', color: '#1565C0', ideology: 'Centre-right', trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Colombian_Conservative_Party' },
      { name: 'Partido Verde', abbr: 'PV', leader: 'Various', color: '#2E7D32', ideology: 'Centre-left / Green', trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Green_Alliance_(Colombia)' },
    ],
    previousResults: { year: 2022, note: 'Gustavo Petro (Pacto Hist\u00f3rico) won with 50.4% in runoff vs Rodolfo Hern\u00e1ndez (47.3%)' },
    pollingHistory: {
      'Cepeda': [22, 24, 26, 27],
      'Espriella': [20, 23, 26, 28],
      'Fajardo': [12, 11, 10, 9],
    },
    marketQueries: ['Colombia president 2026', 'Colombia election', 'Cepeda Colombia', 'Espriella Colombia'],
    newsQueries: ['Colombia 2026 election', 'Cepeda Espriella', 'Colombia presidential race'],
  },

  // ─── ETHIOPIA ────────────────────────────────────────────────────────
  ET: {
    country: 'Ethiopia',
    code: 'ET',
    flag: '\u{1F1EA}\u{1F1F9}',
    electionType: 'General Election (House of People\'s Representatives)',
    date: '2026-06-01',
    status: 'upcoming',
    totalSeats: 547,
    majority: 274,
    system: 'First-past-the-post in single-member constituencies',
    keyIssues: ['Post-Tigray war reconciliation', 'Security in Oromia & Amhara', 'Economic reform', 'Democratic legitimacy'],
    summary: '7th general election. PM Abiy Ahmed\'s Prosperity Party faces 23 opposition parties. TPLF excluded after losing legal status. Credibility concerns persist.',
    parties: [
      { name: 'Prosperity Party', abbr: 'PP', leader: 'Abiy Ahmed', color: '#00A859', ideology: 'Big-tent / Pan-Ethiopian', polling: null, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Prosperity_Party' },
      { name: 'Ethiopian Citizens for Social Justice (Ezema)', abbr: 'Ezema', leader: 'Various', color: '#FFD700', ideology: 'Pan-Ethiopian / Liberal', polling: null, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Ethiopian_Citizens_for_Social_Justice' },
      { name: 'Oromo Liberation Front', abbr: 'OLF', leader: 'Dawud Ibsa', color: '#FF4500', ideology: 'Oromo nationalist', polling: null, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Oromo_Liberation_Front' },
      { name: 'Oromo Federalist Congress', abbr: 'OFC', leader: 'Merera Gudina', color: '#8B4513', ideology: 'Oromo federalist', polling: null, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Oromo_Federalist_Congress' },
      { name: 'National Movement of Amhara', abbr: 'NaMA', leader: 'Various', color: '#4169E1', ideology: 'Amhara nationalist', polling: null, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/National_Movement_of_Amhara' },
    ],
    candidates: [
      { name: 'Abiy Ahmed', party: 'Prosperity Party', role: 'Incumbent PM, Nobel Peace Prize laureate', polling: null },
    ],
    previousResults: { year: 2021, note: 'Prosperity Party won 410 of 436 contested seats. Election boycotted or delayed in several regions.' },
    marketQueries: ['Ethiopia election 2026', 'Abiy Ahmed'],
    newsQueries: ['Ethiopia 2026 election', 'Abiy Ahmed election', 'Ethiopia parliament vote'],
  },

  // ─── SOUTH KOREA ─────────────────────────────────────────────────────
  KR: {
    country: 'South Korea',
    code: 'KR',
    flag: '\u{1F1F0}\u{1F1F7}',
    electionType: 'Local Elections (Regional governors, mayors, councils)',
    date: '2026-06-03',
    status: 'upcoming',
    system: 'Direct election of governors, mayors, and local councils across 17 metropolitan/provincial governments',
    keyIssues: ['Post-martial law political fallout', 'Democratic norms', 'Cost of living', 'Inter-Korean relations'],
    summary: 'First major vote since Yoon Suk Yeol\'s botched martial law attempt. Seen as referendum on President Lee Jae Myung (DP) who won snap presidential election. DP heavily favored.',
    parties: [
      { name: 'Democratic Party of Korea', abbr: 'DP', leader: 'Lee Jae-myung (President)', color: '#004EA2', ideology: 'Centre-left / Liberal', polling: 44, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Democratic_Party_of_Korea' },
      { name: 'People Power Party', abbr: 'PPP', leader: 'Various (in disarray)', color: '#E61E2B', ideology: 'Centre-right / Conservative', polling: 22, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/People_Power_Party_(South_Korea)' },
      { name: 'Rebuilding Korea Party', abbr: 'RKP', leader: 'Cho Kuk', color: '#00B0F0', ideology: 'Progressive / Reform', polling: 8, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Rebuilding_Korea_Party' },
      { name: 'Reform Party', abbr: 'RP', leader: 'Lee Jun-seok', color: '#F7941D', ideology: 'Conservative / Youth-oriented', polling: 5, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Reform_Party_(South_Korea)' },
    ],
    previousResults: { year: 2022, note: 'PPP won 12 of 17 metropolitan/provincial governor races. DP won 5.' },
    pollingHistory: {
      'DP': [38, 40, 42, 44],
      'PPP': [30, 28, 24, 22],
      'RKP': [6, 7, 8, 8],
    },
    marketQueries: ['South Korea local election 2026', 'Seoul mayor 2026', 'Korea election'],
    newsQueries: ['South Korea 2026 local election', 'Seoul mayor race', 'Korea election DP PPP'],
  },

  // ─── SWEDEN ──────────────────────────────────────────────────────────
  SE: {
    country: 'Sweden',
    code: 'SE',
    flag: '\u{1F1F8}\u{1F1EA}',
    electionType: 'Parliamentary Election (Riksdag)',
    date: '2026-09-13',
    status: 'upcoming',
    totalSeats: 349,
    majority: 175,
    system: 'Open list proportional representation, 4% national threshold (or 12% in a constituency)',
    keyIssues: ['Immigration & integration', 'Crime & gang violence', 'Climate & energy', 'NATO membership & defense', 'Healthcare'],
    summary: 'Social Democrats lead at ~34%, up from 30% in 2022. Incumbent centre-right coalition (Kristersson) losing ground. Liberals at risk of falling below 4% threshold.',
    coalitions: [
      { name: 'Red-Green bloc', color: '#ED1B34', parties: ['S', 'V', 'MP', 'C'] },
      { name: 'Right bloc', color: '#52BDEC', parties: ['M', 'SD', 'KD', 'L'] },
    ],
    parties: [
      { name: 'Social Democrats', abbr: 'S', leader: 'Magdalena Andersson', color: '#ED1B34', ideology: 'Centre-left / Social democratic', polling: 34.4, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Swedish_Social_Democratic_Party' },
      { name: 'Sweden Democrats', abbr: 'SD', leader: 'Jimmie \u00c5kesson', color: '#006AA7', ideology: 'Right-wing populist / National conservative', polling: 21.6, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Sweden_Democrats' },
      { name: 'Moderate Party', abbr: 'M', leader: 'Ulf Kristersson', color: '#52BDEC', ideology: 'Centre-right / Liberal conservative', polling: 17.9, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Moderate_Party' },
      { name: 'Left Party', abbr: 'V', leader: 'Nooshi Dadgostar', color: '#DA291C', ideology: 'Left-wing / Democratic socialist', polling: 7.4, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Left_Party_(Sweden)' },
      { name: 'Green Party', abbr: 'MP', leader: 'Daniel Helld\u00e9n', color: '#53A045', ideology: 'Centre-left / Green', polling: 5.5, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Green_Party_(Sweden)' },
      { name: 'Centre Party', abbr: 'C', leader: 'Muharrem Demirok', color: '#009933', ideology: 'Centre / Agrarian liberal', polling: 4.9, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Centre_Party_(Sweden)' },
      { name: 'Christian Democrats', abbr: 'KD', leader: 'Ebba Busch', color: '#005FAD', ideology: 'Centre-right / Christian democratic', polling: 4.5, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Christian_Democrats_(Sweden)' },
      { name: 'Liberals', abbr: 'L', leader: 'Johan Pehrson', color: '#006AB3', ideology: 'Centre / Liberal', polling: 2.0, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Liberals_(Sweden)' },
    ],
    previousResults: { year: 2022, parties: [
      { abbr: 'S', seats: 107, pct: 30.3 },
      { abbr: 'SD', seats: 73, pct: 20.5 },
      { abbr: 'M', seats: 68, pct: 19.1 },
      { abbr: 'V', seats: 24, pct: 6.7 },
      { abbr: 'C', seats: 24, pct: 6.7 },
      { abbr: 'KD', seats: 19, pct: 5.3 },
      { abbr: 'MP', seats: 18, pct: 5.1 },
      { abbr: 'L', seats: 16, pct: 4.6 },
    ]},
    pollingHistory: {
      'S': [30, 31, 33, 34.4],
      'SD': [22, 22, 21, 21.6],
      'M': [20, 19, 18, 17.9],
      'V': [7, 7, 7, 7.4],
      'MP': [4, 4, 5, 5.5],
      'C': [5, 5, 5, 4.9],
      'KD': [5, 5, 5, 4.5],
      'L': [4, 3, 2, 2.0],
    },
    marketQueries: ['Sweden election 2026', 'Sweden Riksdag', 'Sweden parliament'],
    newsQueries: ['Sweden 2026 election', 'Sweden Social Democrats', 'Sweden Riksdag vote'],
  },

  // ─── RUSSIA ──────────────────────────────────────────────────────────
  RU: {
    country: 'Russia',
    code: 'RU',
    flag: '\u{1F1F7}\u{1F1FA}',
    electionType: 'State Duma Election (Federal Parliament)',
    date: '2026-09-20',
    dateNote: 'Voting September 18\u201320 (3-day)',
    status: 'upcoming',
    totalSeats: 450,
    majority: 226,
    system: 'Mixed: 225 party-list proportional (5% threshold) + 225 single-member FPTP',
    keyIssues: ['Ukraine war & economic sanctions', 'Economic slowdown', 'Mobilization fatigue', 'Post-war veteran politics'],
    summary: 'United Russia expected to retain constitutional majority. First Duma election since full-scale Ukraine invasion. Includes 7 seats from occupied Ukrainian territories. Yabloko is only anti-war party running.',
    parties: [
      { name: 'United Russia', abbr: 'UR', leader: 'Dmitry Medvedev (chair)', color: '#0060A9', ideology: 'Big-tent / Pro-Putin', polling: 48, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/United_Russia' },
      { name: 'LDPR', abbr: 'LDPR', leader: 'Leonid Slutsky', color: '#1C3578', ideology: 'Ultranationalist / Right-wing populist', polling: 10, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Liberal_Democratic_Party_of_Russia' },
      { name: 'Communist Party (CPRF)', abbr: 'CPRF', leader: 'Gennady Zyuganov', color: '#D50000', ideology: 'Left-wing / Communist', polling: 8, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Communist_Party_of_the_Russian_Federation' },
      { name: 'Just Russia \u2014 For Truth', abbr: 'SRZP', leader: 'Sergey Mironov', color: '#FFD700', ideology: 'Centre-left / Social democratic', polling: 5, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/A_Just_Russia_%E2%80%94_For_Truth' },
      { name: 'New People', abbr: 'NL', leader: 'Alexey Nechayev', color: '#00BFA5', ideology: 'Centre / Liberal', polling: 7, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/New_People_(party)' },
      { name: 'Yabloko', abbr: 'YAB', leader: 'Nikolai Rybakov', color: '#00C853', ideology: 'Liberal / Pro-peace', polling: 2, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Yabloko' },
    ],
    previousResults: { year: 2021, parties: [
      { abbr: 'UR', seats: 324, pct: 49.8 },
      { abbr: 'CPRF', seats: 57, pct: 18.9 },
      { abbr: 'LDPR', seats: 21, pct: 7.5 },
      { abbr: 'SRZP', seats: 27, pct: 7.5 },
      { abbr: 'NL', seats: 13, pct: 5.3 },
    ]},
    pollingHistory: {
      'UR': [50, 49, 48, 48],
      'CPRF': [10, 9, 9, 8],
      'LDPR': [9, 10, 10, 10],
      'NL': [5, 6, 6, 7],
    },
    marketQueries: ['Russia Duma 2026', 'Russia election', 'United Russia'],
    newsQueries: ['Russia 2026 Duma election', 'United Russia election', 'Russia parliament vote'],
  },

  // ─── BRAZIL ──────────────────────────────────────────────────────────
  BR: {
    country: 'Brazil',
    code: 'BR',
    flag: '\u{1F1E7}\u{1F1F7}',
    electionType: 'Presidential + Congressional Election',
    date: '2026-10-04',
    runoff: '2026-10-25',
    status: 'upcoming',
    system: 'Two-round presidential: absolute majority needed in round 1, else top-2 runoff. Congress: proportional (Chamber) + majoritarian (Senate)',
    keyIssues: ['Economy & inflation', 'Security & crime', 'US\u2013Brazil relations', 'Deforestation & climate', 'Bolsonaro legacy'],
    summary: 'Lula (PT, incumbent) leads at ~37% but faces tight potential runoffs. Fl\u00e1vio Bolsonaro (PL) endorsed by jailed father Jair. Several governors exploring centrist lane.',
    candidates: [
      { name: 'Luiz In\u00e1cio Lula da Silva', party: 'PT (Workers\' Party)', color: '#CC0000', ideology: 'Left / Social democratic', polling: 37, role: 'Incumbent President, seeking 4th term at age 81' },
      { name: 'Fl\u00e1vio Bolsonaro', party: 'PL (Liberal Party)', color: '#003DA5', ideology: 'Right / Conservative populist', polling: 25, role: 'Senator (Rio), son of Jair Bolsonaro' },
      { name: 'Romeu Zema', party: 'NOVO', color: '#FF6600', ideology: 'Centre-right / Fiscal conservative', polling: 7, role: 'Governor of Minas Gerais' },
      { name: 'Ratinho Junior', party: 'PSD', color: '#00599C', ideology: 'Centre-right', polling: 5, role: 'Governor of Paran\u00e1' },
      { name: 'Ronaldo Caiado', party: 'Uni\u00e3o Brasil', color: '#2E86C1', ideology: 'Centre-right / Agribusiness', polling: 4, role: 'Governor of Goi\u00e1s' },
    ],
    parties: [
      { name: 'PT (Workers\' Party)', abbr: 'PT', leader: 'Gleisi Hoffmann', color: '#CC0000', ideology: 'Left', trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Workers%27_Party_(Brazil)' },
      { name: 'PL (Liberal Party)', abbr: 'PL', leader: 'Valdemar Costa Neto', color: '#003DA5', ideology: 'Right', trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Liberal_Party_(Brazil,_2006)' },
      { name: 'PSD', abbr: 'PSD', leader: 'Gilberto Kassab', color: '#00599C', ideology: 'Centre', trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Social_Democratic_Party_(Brazil,_2011)' },
      { name: 'Uni\u00e3o Brasil', abbr: 'UB', leader: 'Luciano Bivar', color: '#2E86C1', ideology: 'Centre-right', trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Brasil_Union' },
      { name: 'MDB', abbr: 'MDB', leader: 'Baleia Rossi', color: '#00A650', ideology: 'Centre', trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Brazilian_Democratic_Movement' },
      { name: 'NOVO', abbr: 'NOVO', leader: 'Various', color: '#FF6600', ideology: 'Libertarian / Fiscal conservative', trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/New_Party_(Brazil)' },
    ],
    previousResults: { year: 2022, note: 'Lula (PT) won with 50.9% in runoff vs Bolsonaro (PL) 49.1%. Tightest margin since re-democratization.' },
    pollingHistory: {
      'Lula': [42, 40, 38, 37],
      'Bolsonaro': [18, 20, 23, 25],
      'Zema': [5, 6, 7, 7],
    },
    marketQueries: ['Brazil president 2026', 'Brazil election', 'Lula 2026', 'Bolsonaro Brazil'],
    newsQueries: ['Brazil 2026 presidential election', 'Lula Bolsonaro 2026', 'Brazil election polls'],
  },

  // ─── ISRAEL ──────────────────────────────────────────────────────────
  IL: {
    country: 'Israel',
    code: 'IL',
    flag: '\u{1F1EE}\u{1F1F1}',
    electionType: 'Legislative Election (Knesset)',
    date: '2026-10-27',
    dateNote: 'Must be held by Oct 27; could be triggered earlier if budget fails (early as July)',
    status: 'upcoming',
    totalSeats: 120,
    majority: 61,
    system: 'Closed-list proportional representation, 3.25% electoral threshold',
    keyIssues: ['Post-Oct 7 security & Gaza', 'Netanyahu corruption trials', 'Judicial overhaul', 'Iran & regional security', 'Cost of living'],
    summary: 'First election since Oct 7 attacks. Netanyahu\'s Likud leads party polls (~31 seats) but bloc dynamics are fluid. Bennett is main challenger. Neither bloc has clear 61-seat majority.',
    coalitions: [
      { name: 'Netanyahu bloc', color: '#003399', parties: ['Likud', 'Shas', 'UTJ', 'OY'] },
      { name: 'Anti-Netanyahu bloc', color: '#00BFFF', parties: ['B26', 'YA', 'NU', 'HT', "Ra'am"] },
    ],
    parties: [
      { name: 'Likud', abbr: 'Likud', leader: 'Benjamin Netanyahu', color: '#003399', ideology: 'Right-wing / National liberal', polling: 31, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Likud' },
      { name: 'Bennett 2026', abbr: 'B26', leader: 'Naftali Bennett', color: '#00BFFF', ideology: 'Centre-right / National', polling: 18, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Naftali_Bennett' },
      { name: 'Yesh Atid', abbr: 'YA', leader: 'Yair Lapid', color: '#4DC4FF', ideology: 'Centre / Liberal', polling: 12, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Yesh_Atid' },
      { name: 'Shas', abbr: 'Shas', leader: 'Aryeh Deri', color: '#000080', ideology: 'Ultra-Orthodox Sephardi', polling: 9, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Shas' },
      { name: 'United Torah Judaism', abbr: 'UTJ', leader: 'Yitzhak Goldknopf', color: '#1A237E', ideology: 'Ultra-Orthodox Ashkenazi', polling: 7, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/United_Torah_Judaism' },
      { name: 'National Unity', abbr: 'NU', leader: 'Benny Gantz / Gadi Eisenkot', color: '#0097A7', ideology: 'Centre / Security-focused', polling: 6, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/National_Unity_(Israel)' },
      { name: 'Otzma Yehudit', abbr: 'OY', leader: 'Itamar Ben Gvir', color: '#FF8F00', ideology: 'Far-right / Religious Zionist', polling: 5, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Otzma_Yehudit' },
      { name: 'Hadash\u2013Ta\'al', abbr: 'HT', leader: 'Ayman Odeh', color: '#8B0000', ideology: 'Arab / Jewish left', polling: 5, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Hadash' },
      { name: 'Ra\'am', abbr: 'Ra\'am', leader: 'Mansour Abbas', color: '#388E3C', ideology: 'Islamist / Arab pragmatist', polling: 4, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/United_Arab_List' },
    ],
    candidates: [
      { name: 'Benjamin Netanyahu', party: 'Likud', role: 'Incumbent PM', polling: 41 },
      { name: 'Naftali Bennett', party: 'Bennett 2026', role: 'Former PM', polling: 40 },
      { name: 'Gadi Eisenkot', party: 'National Unity', role: 'Former IDF Chief of Staff', polling: 38 },
    ],
    previousResults: { year: 2022, parties: [
      { abbr: 'Likud', seats: 32 },
      { abbr: 'YA', seats: 24 },
      { abbr: 'Shas', seats: 11 },
      { abbr: 'NU', seats: 12 },
      { abbr: 'UTJ', seats: 7 },
      { abbr: 'OY', seats: 7 },
      { abbr: 'HT', seats: 5 },
      { abbr: "Ra'am", seats: 5 },
    ]},
    pollingHistory: {
      'Likud': [28, 29, 30, 31],
      'B26': [12, 14, 16, 18],
      'YA': [16, 14, 13, 12],
      'Shas': [8, 9, 9, 9],
      'NU': [10, 8, 7, 6],
      'OY': [8, 7, 6, 5],
    },
    marketQueries: ['Israel election 2026', 'Netanyahu', 'Israel Knesset', 'Bennett Israel'],
    newsQueries: ['Israel 2026 election', 'Netanyahu election', 'Knesset election polls'],
  },

  // ─── DENMARK ─────────────────────────────────────────────────────────
  DK: {
    country: 'Denmark',
    code: 'DK',
    flag: '\u{1F1E9}\u{1F1F0}',
    electionType: 'Parliamentary Election (Folketing)',
    date: '2026-10-31',
    dateNote: 'Must be held by Oct 31, 2026; PM can call it earlier',
    status: 'upcoming',
    totalSeats: 179,
    majority: 90,
    system: 'Proportional representation with 2% threshold; includes 2 seats for Greenland and 2 for Faroe Islands',
    keyIssues: ['Greenland sovereignty & US pressure', 'Immigration & integration', 'Climate policy', 'EU defense & NATO spending', 'Healthcare'],
    summary: 'PM Mette Frederiksen (Social Democrats) leads broad centrist coalition. Greenland issue has boosted her profile internationally. Liberal Alliance rising on right.',
    coalitions: [
      { name: 'Red bloc', color: '#E32E35', parties: ['A', 'F', '\u00d8'] },
      { name: 'Blue bloc', color: '#0054A6', parties: ['I', 'V', 'O', 'C'] },
      { name: 'Centre', color: '#B48EC9', parties: ['M'] },
    ],
    parties: [
      { name: 'Social Democrats', abbr: 'A', leader: 'Mette Frederiksen', color: '#E32E35', ideology: 'Centre-left / Social democratic', polling: 22, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Social_Democrats_(Denmark)' },
      { name: 'Liberal Alliance', abbr: 'I', leader: 'Alex Vanopslagh', color: '#00ACD7', ideology: 'Classical liberal / Right', polling: 15, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Liberal_Alliance_(Denmark)' },
      { name: 'Venstre (Liberals)', abbr: 'V', leader: 'Troels Lund Poulsen', color: '#0054A6', ideology: 'Centre-right / Liberal', polling: 11, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Venstre_(Denmark)' },
      { name: 'Danish People\'s Party', abbr: 'O', leader: 'Morten Messerschmidt', color: '#003572', ideology: 'Right-wing populist / National conservative', polling: 9, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Danish_People%27s_Party' },
      { name: 'Moderates', abbr: 'M', leader: 'Lars L\u00f8kke Rasmussen', color: '#B48EC9', ideology: 'Centre / Social liberal', polling: 8, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Moderates_(Denmark)' },
      { name: 'SF (Socialist People\'s Party)', abbr: 'F', leader: 'Pia Olsen Dyhr', color: '#E5007D', ideology: 'Left / Democratic socialist', polling: 8, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Socialist_People%27s_Party_(Denmark)' },
      { name: 'Conservative People\'s Party', abbr: 'C', leader: 'Mona Juul', color: '#00583C', ideology: 'Centre-right / Conservative', polling: 6, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Conservative_People%27s_Party_(Denmark)' },
      { name: 'Red\u2013Green Alliance', abbr: '\u00d8', leader: 'Collective', color: '#D0021B', ideology: 'Far-left / Ecosocialist', polling: 6, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Red%E2%80%93Green_Alliance_(Denmark)' },
    ],
    previousResults: { year: 2022, parties: [
      { abbr: 'A', seats: 50, pct: 27.5 },
      { abbr: 'V', seats: 23, pct: 13.3 },
      { abbr: 'M', seats: 16, pct: 9.3 },
      { abbr: 'F', seats: 15, pct: 8.3 },
      { abbr: 'I', seats: 14, pct: 7.9 },
      { abbr: 'O', seats: 5, pct: 2.6 },
      { abbr: 'C', seats: 10, pct: 5.5 },
      { abbr: '\u00d8', seats: 9, pct: 5.1 },
    ]},
    pollingHistory: {
      'A': [24, 23, 22, 22],
      'I': [10, 12, 14, 15],
      'V': [13, 12, 11, 11],
      'O': [5, 7, 8, 9],
      'M': [10, 9, 8, 8],
      'F': [8, 8, 8, 8],
    },
    marketQueries: ['Denmark election 2026', 'Denmark parliament', 'Frederiksen'],
    newsQueries: ['Denmark 2026 election', 'Frederiksen election', 'Denmark Folketing'],
  },
};

/**
 * Get sorted list of elections (by date)
 */
export function getElectionList() {
  return WORLD_ELECTION_LIST.map(code => WORLD_ELECTIONS[code]).sort((a, b) => {
    const da = new Date(a.date);
    const db = new Date(b.date);
    return da - db;
  });
}

/**
 * Get election data for a specific country
 */
export function getWorldElection(code) {
  return WORLD_ELECTIONS[code] || null;
}

/**
 * Days until election
 */
export function daysUntilElection(dateStr) {
  const now = new Date();
  const electionDate = new Date(dateStr);
  const diff = electionDate - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Format date for display
 */
export function formatElectionDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Estimate seat distribution from polling (simple proportional)
 * Uses Sainte-Laguë / Webster method for proportional allocation
 */
export function estimateSeats(parties, totalSeats) {
  if (!totalSeats || totalSeats <= 0) return [];
  const withPolling = parties.filter(p => p.polling > 0);
  if (withPolling.length === 0) return [];

  const totalPolling = withPolling.reduce((s, p) => s + p.polling, 0);
  if (totalPolling <= 0) return [];

  // Sainte-Laguë method
  const quotients = [];
  for (const p of withPolling) {
    for (let d = 1; d <= totalSeats; d += 2) {
      quotients.push({ abbr: p.abbr || p.name, color: p.color, value: p.polling / d });
    }
  }
  quotients.sort((a, b) => b.value - a.value);

  const seatMap = {};
  for (let i = 0; i < totalSeats && i < quotients.length; i++) {
    const k = quotients[i].abbr;
    seatMap[k] = (seatMap[k] || 0) + 1;
  }

  return withPolling.map(p => ({
    abbr: p.abbr || p.name,
    color: p.color,
    seats: seatMap[p.abbr || p.name] || 0,
  }));
}

/**
 * Relative time display ("2h ago", "3d ago")
 */
export function relativeTime(dateStr) {
  if (!dateStr) return '';
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
