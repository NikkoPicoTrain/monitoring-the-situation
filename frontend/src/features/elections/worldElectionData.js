/**
 * 2026 World Election Data
 * Major & middle-power countries with national elections in 2026
 *
 * Sources: Wikipedia 2026 electoral calendar, CFR, Al Jazeera, IFES Election Guide,
 * Bloomberg, AS/COA Poll Trackers, PolitPro.eu, country-specific polling firms
 *
 * Last verified: 2026-03-05
 */

export const WORLD_ELECTION_LIST = [
  'JP', 'PT', 'CR', 'TH', 'BD', 'NP', 'SI', 'HU', 'LB', 'CO', 'PE', 'ET', 'AM', 'KR', 'SE', 'MA', 'RU', 'LV', 'BR', 'IL', 'DK', 'BG', 'NZ',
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

  // ─── PORTUGAL ──────────────────────────────────────────────────────
  PT: {
    country: 'Portugal',
    code: 'PT',
    flag: '\u{1F1F5}\u{1F1F9}',
    electionType: 'Presidential Election',
    date: '2026-01-18',
    runoff: '2026-02-08',
    status: 'completed',
    system: 'Two-round: absolute majority required, runoff between top 2 if no majority',
    keyIssues: ['Housing crisis', 'Healthcare system', 'Immigration', 'Cost of living'],
    summary: 'Ant\u00f3nio Jos\u00e9 Seguro (PS) won the runoff 66.2% to 33.8% against Andr\u00e9 Ventura (Chega). Only the second Portuguese presidential runoff in history. Record 61.5% first-round turnout.',
    candidates: [
      { name: 'Ant\u00f3nio Jos\u00e9 Seguro', party: 'Partido Socialista (PS)', color: '#FF66CC', ideology: 'Centre-left', pct: 66.2, role: 'Former PS leader, won runoff' },
      { name: 'Andr\u00e9 Ventura', party: 'Chega', color: '#202056', ideology: 'Right-wing populist', pct: 33.8, role: 'Chega leader, lost runoff' },
      { name: 'Jo\u00e3o Cotrim de Figueiredo', party: 'Iniciativa Liberal', color: '#00BFFF', ideology: 'Liberal', pct: 16.0, role: 'IL leader, 3rd in round 1' },
      { name: 'Henrique Gouveia e Melo', party: 'Independent', color: '#546E7A', ideology: 'Centre', pct: 12.0, role: 'Former vaccine czar, 4th in round 1' },
      { name: 'Lu\u00eds Marques Mendes', party: 'PSD-backed Independent', color: '#FF6600', ideology: 'Centre-right', pct: 11.0, role: 'Former PSD leader, 5th in round 1' },
    ],
    parties: [
      { name: 'Partido Socialista', abbr: 'PS', leader: 'Pedro Nuno Santos', color: '#FF66CC', ideology: 'Centre-left / Social democratic', seats: null, pct: 31.1, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Socialist_Party_(Portugal)' },
      { name: 'Chega', abbr: 'CH', leader: 'Andr\u00e9 Ventura', color: '#202056', ideology: 'Right-wing populist', seats: null, pct: 23.5, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Chega_(political_party)' },
      { name: 'Iniciativa Liberal', abbr: 'IL', leader: 'Jo\u00e3o Cotrim de Figueiredo', color: '#00BFFF', ideology: 'Liberal / Classical liberal', seats: null, pct: 16.0, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Liberal_Initiative' },
      { name: 'Partido Social Democrata', abbr: 'PSD', leader: 'Lu\u00eds Montenegro', color: '#FF6600', ideology: 'Centre-right / Social democratic', seats: null, pct: 11.0, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Social_Democratic_Party_(Portugal)' },
    ],
    previousResults: { year: 2021, note: 'Marcelo Rebelo de Sousa re-elected with 60.7% in first round' },
    marketQueries: ['Portugal president 2026', 'Portugal presidential election'],
    newsQueries: ['Portugal 2026 presidential', 'Seguro president', 'Portugal election runoff'],
  },

  // ─── COSTA RICA ────────────────────────────────────────────────────
  CR: {
    country: 'Costa Rica',
    code: 'CR',
    flag: '\u{1F1E8}\u{1F1F7}',
    electionType: 'General Election (Presidential + Legislative Assembly)',
    date: '2026-02-01',
    status: 'completed',
    totalSeats: 57,
    majority: 29,
    system: 'Presidential: two-round (40% threshold). Legislative: proportional representation in 7 provinces.',
    keyIssues: ['Public security & organised crime', 'Cost of living', 'Fiscal reform', 'Healthcare access'],
    summary: 'Laura Fern\u00e1ndez Delgado (PPSO) won a commanding first-round victory with 48.3%, exceeding the 40% threshold. PPSO captured 31 of 57 legislative seats — the largest single-party majority in over four decades. Second woman elected president of Costa Rica.',
    candidates: [
      { name: 'Laura Fern\u00e1ndez Delgado', party: 'PPSO', color: '#7B1FA2', ideology: 'Conservative populist', pct: 48.3, role: 'Chaves prot\u00e9g\u00e9e, first-round winner' },
      { name: '\u00c1lvaro Ramos Chaves', party: 'PLN', color: '#00A84F', ideology: 'Centre-left', pct: 33.2, role: 'PLN candidate, runner-up' },
    ],
    parties: [
      { name: 'Partido Pueblo Soberano', abbr: 'PPSO', leader: 'Laura Fern\u00e1ndez Delgado', color: '#7B1FA2', ideology: 'Conservative populist', seats: 31, pct: 48.3, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Sovereign_People%27s_Party' },
      { name: 'Partido Liberaci\u00f3n Nacional', abbr: 'PLN', leader: '\u00c1lvaro Ramos Chaves', color: '#00A84F', ideology: 'Centre-left / Social democratic', seats: 17, pct: 33.2, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/National_Liberation_Party_(Costa_Rica)' },
      { name: 'Frente Amplio', abbr: 'FA', leader: 'Various', color: '#FFD600', ideology: 'Left / Progressive', seats: 7, pct: 7.5, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Broad_Front_(Costa_Rica)' },
      { name: 'Partido Unidad Social Cristiana', abbr: 'PUSC', leader: 'Various', color: '#E53935', ideology: 'Centre-right / Christian democratic', seats: 1, pct: 3.2, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Social_Christian_Unity_Party' },
    ],
    previousResults: { year: 2022, note: 'Rodrigo Chaves (PPSD) won runoff with 52.8% vs Figueres (PLN) 47.2%' },
    marketQueries: ['Costa Rica election 2026', 'Costa Rica president'],
    newsQueries: ['Costa Rica 2026 election', 'Laura Fern\u00e1ndez Costa Rica', 'Costa Rica PPSO'],
  },

  // ─── THAILAND ──────────────────────────────────────────────────────
  TH: {
    country: 'Thailand',
    code: 'TH',
    flag: '\u{1F1F9}\u{1F1ED}',
    electionType: 'General Election (House of Representatives)',
    date: '2026-02-08',
    status: 'completed',
    totalSeats: 500,
    majority: 251,
    system: 'Mixed: 400 constituency + 100 party-list proportional',
    keyIssues: ['Economy & cost of living', 'Constitutional reform', 'Military influence', 'Monarchy & lèse-majesté'],
    summary: 'In a "Blue Wave," Bhumjaithai surged from 71 to ~193 seats — first conservative party to win the most seats this century. PM Anutin Charnvirakul returned to power. Pheu Thai collapsed from 141 to ~74 seats.',
    parties: [
      { name: 'Bhumjaithai Party', abbr: 'BJT', leader: 'Anutin Charnvirakul', color: '#1A237E', ideology: 'Conservative / Royalist', seats: 193, pct: 30.2, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Bhumjaithai_Party' },
      { name: 'People\'s Party', abbr: 'PP', leader: 'Natthaphong Ruengpanyawut', color: '#FF6F00', ideology: 'Progressive / Liberal', seats: 118, pct: 24.8, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/People%27s_Party_(Thailand,_2024)' },
      { name: 'Pheu Thai Party', abbr: 'PTP', leader: 'Paetongtarn Shinawatra', color: '#E53935', ideology: 'Populist / Centre-left', seats: 74, pct: 13.1, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Pheu_Thai_Party' },
      { name: 'Kla Tham Party', abbr: 'KT', leader: 'Thamanat Prompow', color: '#8BC34A', ideology: 'Conservative', seats: 58, pct: 8.4, trend: 'up', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Kla_Tham_Party' },
      { name: 'Democrat Party', abbr: 'DP', leader: 'Various', color: '#2196F3', ideology: 'Centre-right / Liberal conservative', seats: 22, pct: 9.3, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Democrat_Party_(Thailand)' },
    ],
    previousResults: { year: 2023, parties: [
      { abbr: 'MFP', seats: 151, pct: 36.2 },
      { abbr: 'PT', seats: 141, pct: 28.8 },
      { abbr: 'BJT', seats: 71, pct: 13.4 },
      { abbr: 'PPRP', seats: 40, pct: 7.6 },
      { abbr: 'UTN', seats: 36, pct: 6.3 },
    ]},
    marketQueries: ['Thailand election 2026', 'Pheu Thai', 'Bhumjaithai'],
    newsQueries: ['Thailand 2026 election', 'Thai parliament vote', 'Anutin Bhumjaithai'],
  },

  // ─── BANGLADESH ────────────────────────────────────────────────────
  BD: {
    country: 'Bangladesh',
    code: 'BD',
    flag: '\u{1F1E7}\u{1F1E9}',
    electionType: 'General Election (Jatiya Sangsad)',
    date: '2026-02-12',
    status: 'completed',
    totalSeats: 300,
    majority: 151,
    system: 'First-past-the-post in 300 single-member constituencies',
    keyIssues: ['Democratic transition', 'Post-Hasina governance', 'Economic recovery', 'Youth-led reform'],
    summary: 'First election since the July 2024 uprising that ousted PM Sheikh Hasina. BNP won a two-thirds supermajority (209 seats). Awami League was banned. Jamaat-e-Islami became main opposition with a record 68 seats. NCP (student-led) debuted with 6 seats. Turnout 59.9%.',
    parties: [
      { name: 'Bangladesh Nationalist Party', abbr: 'BNP', leader: 'Tarique Rahman', color: '#008751', ideology: 'Centre-right / Nationalist', seats: 209, pct: 49.6, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Bangladesh_Nationalist_Party' },
      { name: 'Bangladesh Jamaat-e-Islami', abbr: 'JeI', leader: 'Shafiqur Rahman', color: '#2E7D32', ideology: 'Right / Islamist', seats: 68, pct: 32.0, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Bangladesh_Jamaat-e-Islami' },
      { name: 'Independents', abbr: 'IND', leader: 'Various', color: '#9E9E9E', ideology: 'Various', seats: 7, pct: 5.2, trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/2026_Bangladeshi_general_election' },
      { name: 'National Citizen Party', abbr: 'NCP', leader: 'Nahid Islam', color: '#00BCD4', ideology: 'Centrist / Youth-led reform', seats: 6, pct: 3.1, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/National_Citizen_Party' },
      { name: 'Others', abbr: 'OTH', leader: 'Various', color: '#757575', ideology: 'Various', seats: 7, pct: 10.1, trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/2026_Bangladeshi_general_election' },
    ],
    previousResults: { year: 2024, note: 'Awami League won 224 seats in boycotted election; BNP refused to participate under Hasina government' },
    marketQueries: ['Bangladesh election 2026', 'BNP Bangladesh', 'Bangladesh parliament'],
    newsQueries: ['Bangladesh 2026 election', 'BNP victory', 'Bangladesh Jatiya Sangsad'],
  },

  // ─── SLOVENIA ──────────────────────────────────────────────────────
  SI: {
    country: 'Slovenia',
    code: 'SI',
    flag: '\u{1F1F8}\u{1F1EE}',
    electionType: 'Parliamentary Election (National Assembly)',
    date: '2026-03-22',
    status: 'upcoming',
    totalSeats: 90,
    majority: 46,
    system: 'Proportional representation with 4% threshold in 8 multi-member constituencies + 2 minority seats',
    keyIssues: ['Cost of living', 'Healthcare reform', 'Climate & flooding recovery', 'EU & NATO policy'],
    summary: 'PM Robert Golob\'s Freedom Movement collapsed from 34% to ~20%. SDS (Janša) leads at ~28%. New Demokrati party (Anže Logar) is the kingmaker whose coalition choice decides the next government.',
    parties: [
      { name: 'Slovenian Democratic Party', abbr: 'SDS', leader: 'Janez Janša', color: '#004B87', ideology: 'Centre-right / Conservative', polling: 28, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Slovenian_Democratic_Party' },
      { name: 'Freedom Movement', abbr: 'GS', leader: 'Robert Golob', color: '#00B955', ideology: 'Centre-left / Green liberal', polling: 20, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Freedom_Movement_(Slovenia)' },
      { name: 'Democrats', abbr: 'Demokrati', leader: 'Anže Logar', color: '#1A2B5F', ideology: 'Centre-right / National conservative', polling: 10, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Democrats_(Slovenia)' },
      { name: 'New Slovenia', abbr: 'NSi', leader: 'Jernej Vrtovec', color: '#FFD700', ideology: 'Centre-right / Christian democratic', polling: 8, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/New_Slovenia' },
      { name: 'Social Democrats', abbr: 'SD', leader: 'Matjaž Han', color: '#E30613', ideology: 'Centre-left / Social democratic', polling: 8, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Social_Democrats_(Slovenia)' },
      { name: 'The Left', abbr: 'Levica', leader: 'Luka Mesec', color: '#8B0000', ideology: 'Left / Democratic socialist', polling: 7, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/The_Left_(Slovenia)' },
    ],
    previousResults: { year: 2022, parties: [
      { abbr: 'GS', seats: 41, pct: 34.5 },
      { abbr: 'SDS', seats: 27, pct: 23.5 },
      { abbr: 'NSi', seats: 8, pct: 6.9 },
      { abbr: 'SD', seats: 7, pct: 6.7 },
      { abbr: 'Levica', seats: 5, pct: 4.4 },
    ]},
    pollingHistory: {
      'SDS': [24, 26, 27, 28],
      'GS': [22, 20, 18, 16],
      'NSi': [8, 9, 10, 10],
      'SD': [7, 7, 8, 8],
      'Levica': [6, 6, 6, 6],
    },
    marketQueries: ['Slovenia election 2026', 'Slovenia parliament', 'Golob Janša'],
    newsQueries: ['Slovenia 2026 election', 'SDS Janša', 'Slovenia parliament vote'],
  },

  // ─── PERU ──────────────────────────────────────────────────────────
  PE: {
    country: 'Peru',
    code: 'PE',
    flag: '\u{1F1F5}\u{1F1EA}',
    electionType: 'General Election (Presidential + Congress)',
    date: '2026-04-13',
    runoff: '2026-06-07',
    status: 'upcoming',
    totalSeats: 190,
    majority: 96,
    system: 'Presidential: two-round. Bicameral Congress: 130-seat Chamber of Deputies + 60-seat Senate (first Senate since 1992).',
    keyIssues: ['Crime & public security', 'Political instability', 'Corruption', 'Economy & employment', 'Education'],
    summary: 'Peru\'s 9th president in a decade. Fragmented right-leaning field with ~36% undecided. López Aliaga (Lima mayor) leads at ~15%, Keiko Fujimori at ~10%. Runoff virtually certain. Senate returns for the first time since 1992.',
    candidates: [
      { name: 'Rafael López Aliaga', party: 'Renovación Popular', color: '#61ABD7', ideology: 'Right / Conservative Catholic', polling: 15, role: 'Mayor of Lima' },
      { name: 'Keiko Fujimori', party: 'Fuerza Popular', color: '#FF6F00', ideology: 'Right / Fujimorista', polling: 10, role: '4th presidential bid, 54% anti-vote' },
      { name: 'Alfonso López Chau', party: 'País Para Todos', color: '#C0392B', ideology: 'Centre-left', polling: 5, role: 'Former congressman' },
      { name: 'Carlos Álvarez', party: 'Independent', color: '#546E7A', ideology: 'Outsider / Populist', polling: 5, role: 'Comedian turned candidate' },
      { name: 'César Acuña', party: 'Alianza Para el Progreso', color: '#003DA5', ideology: 'Centre-right', polling: 4, role: 'Businessman, former governor' },
    ],
    parties: [
      { name: 'Renovación Popular', abbr: 'RP', leader: 'Rafael López Aliaga', color: '#61ABD7', ideology: 'Right / Conservative', trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Popular_Renovation' },
      { name: 'Fuerza Popular', abbr: 'FP', leader: 'Keiko Fujimori', color: '#FF6F00', ideology: 'Right / Fujimorista', trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Popular_Force' },
      { name: 'Alianza Para el Progreso', abbr: 'APP', leader: 'César Acuña', color: '#003DA5', ideology: 'Centre-right', trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Alliance_for_Progress_(Peru)' },
      { name: 'Acción Popular', abbr: 'AccP', leader: 'Various', color: '#D32F2F', ideology: 'Centre / Reformist', trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Popular_Action_(Peru)' },
      { name: 'País Para Todos', abbr: 'PPT', leader: 'Alfonso López Chau', color: '#C0392B', ideology: 'Centre-left', trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Now_Nation' },
    ],
    previousResults: { year: 2021, note: 'Pedro Castillo (Perú Libre) won runoff 50.1% vs Keiko Fujimori 49.9%; Castillo later removed by Congress' },
    pollingHistory: {
      'López Aliaga': [12, 13, 14, 15],
      'Fujimori': [8, 9, 10, 10],
      'López Chau': [3, 4, 5, 5],
      'Acuña': [5, 5, 4, 4],
    },
    marketQueries: ['Peru election 2026', 'Peru president', 'Keiko Fujimori 2026', 'López Aliaga'],
    newsQueries: ['Peru 2026 election', 'Peru presidential', 'López Aliaga Fujimori'],
  },

  // ─── ARMENIA ───────────────────────────────────────────────────────
  AM: {
    country: 'Armenia',
    code: 'AM',
    flag: '\u{1F1E6}\u{1F1F2}',
    electionType: 'Parliamentary Election (National Assembly)',
    date: '2026-06-07',
    status: 'upcoming',
    totalSeats: 101,
    majority: 51,
    system: 'Proportional representation with 5% threshold (7% for alliances)',
    keyIssues: ['Nagorno-Karabakh aftermath', 'Peace deal with Azerbaijan', 'Russia relations', 'Democratic reform'],
    summary: 'Despite 13% trust rating, Pashinyan\'s Civil Contract expected to win as opposition is even less trusted (Kocharyan at 4%). 61% trust no political leader. New "Strong Armenia" party (tycoon Samvel Karapetyan) is the wildcard. ~28% plan to spoil ballots or abstain.',
    parties: [
      { name: 'Civil Contract', abbr: 'QP', leader: 'Nikol Pashinyan', color: '#5169B1', ideology: 'Centre / Liberal democratic', polling: 24, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Civil_Contract_(Armenia)' },
      { name: 'Armenia Alliance', abbr: 'HH', leader: 'Robert Kocharyan', color: '#1D2E69', ideology: 'Centre-right / Conservative', polling: 8, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Armenia_Alliance' },
      { name: 'Strong Armenia', abbr: 'SA', leader: 'Samvel Karapetyan', color: '#C0392B', ideology: 'Centre-right / Business-oriented', polling: 6, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Strong_Armenia' },
      { name: 'Prosperous Armenia', abbr: 'BHK', leader: 'Gagik Tsarukyan', color: '#FF8C00', ideology: 'Centre / Populist', polling: 4, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Prosperous_Armenia' },
      { name: 'I Have Honour', abbr: 'PU', leader: 'Serzh Sargsyan', color: '#0D47A1', ideology: 'Right / National conservative', polling: 3, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/I_Have_Honour' },
    ],
    previousResults: { year: 2021, parties: [
      { abbr: 'QP', seats: 71, pct: 53.9 },
      { abbr: 'HH', seats: 29, pct: 21.0 },
      { abbr: 'PU', seats: 7, pct: 5.2 },
    ]},
    pollingHistory: {
      'QP': [35, 30, 26, 24],
      'HH': [10, 9, 8, 8],
      'SA': [0, 2, 4, 6],
      'BHK': [5, 5, 4, 4],
    },
    marketQueries: ['Armenia election 2026', 'Pashinyan', 'Armenia parliament'],
    newsQueries: ['Armenia 2026 election', 'Pashinyan Civil Contract', 'Armenia opposition'],
  },

  // ─── MOROCCO ───────────────────────────────────────────────────────
  MA: {
    country: 'Morocco',
    code: 'MA',
    flag: '\u{1F1F2}\u{1F1E6}',
    electionType: 'Parliamentary Election (House of Representatives)',
    date: '2026-09-08',
    status: 'upcoming',
    totalSeats: 395,
    majority: 198,
    system: 'Mixed proportional: 305 local seats + 90 national list seats. King retains executive authority; PM is head of government.',
    keyIssues: ['Earthquake reconstruction', 'Water scarcity', 'Youth unemployment', 'Western Sahara'],
    summary: 'King Mohammed VI retains ultimate authority. PM Akhannouch\'s RNI-led coalition faces challenges from a resurgent PJD (Islamist) and independents. Earthquake recovery dominates.',
    parties: [
      { name: 'Rassemblement National des Indépendants', abbr: 'RNI', leader: 'Aziz Akhannouch', color: '#00897B', ideology: 'Centre-right / Liberal', polling: 25, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/National_Rally_of_Independents' },
      { name: 'Parti Authenticité et Modernité', abbr: 'PAM', leader: 'Abdellatif Ouahbi', color: '#1565C0', ideology: 'Centre / Liberal', polling: 18, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Authenticity_and_Modernity_Party' },
      { name: 'Istiqlal Party', abbr: 'PI', leader: 'Nizar Baraka', color: '#2E7D32', ideology: 'Centre / Nationalist', polling: 15, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Istiqlal_Party' },
      { name: 'Parti Justice et Développement', abbr: 'PJD', leader: 'Abdelilah Benkirane', color: '#FFD600', ideology: 'Islamist / Social conservative', polling: 14, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Justice_and_Development_Party_(Morocco)' },
      { name: 'Union Socialiste des Forces Populaires', abbr: 'USFP', leader: 'Driss Lachgar', color: '#D32F2F', ideology: 'Centre-left / Social democratic', polling: 8, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Socialist_Union_of_Popular_Forces' },
    ],
    previousResults: { year: 2021, parties: [
      { abbr: 'RNI', seats: 102, pct: 27.2 },
      { abbr: 'PAM', seats: 87, pct: 19.2 },
      { abbr: 'PI', seats: 81, pct: 17.3 },
      { abbr: 'USFP', seats: 34, pct: 8.7 },
      { abbr: 'PJD', seats: 13, pct: 6.1 },
    ]},
    pollingHistory: {
      'RNI': [27, 26, 25, 25],
      'PAM': [17, 18, 18, 18],
      'PI': [16, 15, 15, 15],
      'PJD': [10, 11, 13, 14],
      'USFP': [8, 8, 8, 8],
    },
    marketQueries: ['Morocco election 2026', 'Morocco parliament', 'Akhannouch'],
    newsQueries: ['Morocco 2026 election', 'Morocco parliament', 'PJD Morocco'],
  },

  // ─── LATVIA ────────────────────────────────────────────────────────
  LV: {
    country: 'Latvia',
    code: 'LV',
    flag: '\u{1F1F1}\u{1F1FB}',
    electionType: 'Parliamentary Election (Saeima)',
    date: '2026-10-03',
    status: 'upcoming',
    totalSeats: 100,
    majority: 51,
    system: 'Proportional representation with 5% threshold in 5 multi-member constituencies',
    keyIssues: ['National security & Russia', 'Cost of living', 'Demographics & emigration', 'EU defense spending'],
    summary: 'PM Siliņa\'s New Unity has slipped to third place (~12%). Progressives (~16%) and National Alliance (~15%) surged. Latvia First (Šlesers) at ~14%. Over half of respondents want the coalition replaced.',
    parties: [
      { name: 'The Progressives', abbr: 'PRO', leader: 'Various', color: '#7B2D8E', ideology: 'Centre-left / Progressive', polling: 16, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/The_Progressives_(Latvia)' },
      { name: 'National Alliance', abbr: 'NA', leader: 'Raivis Dzintars', color: '#8B0000', ideology: 'Right / National conservative', polling: 15, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/National_Alliance_(Latvia)' },
      { name: 'Latvia First', abbr: 'LPV', leader: 'Ainārs Šlesers', color: '#1B1B5C', ideology: 'Right-wing populist', polling: 14, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Latvia_First' },
      { name: 'New Unity', abbr: 'JV', leader: 'Evika Siliņa', color: '#0054A6', ideology: 'Centre-right / Liberal conservative', polling: 12, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/New_Unity' },
      { name: 'Union of Greens and Farmers', abbr: 'ZZS', leader: 'Various', color: '#4AA02C', ideology: 'Centre / Agrarian', polling: 11, trend: 'stable', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/Union_of_Greens_and_Farmers' },
      { name: 'For Stability!', abbr: 'S!', leader: 'Various', color: '#808080', ideology: 'Centre-left', polling: 7, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/For_Stability!' },
    ],
    previousResults: { year: 2022, parties: [
      { abbr: 'JV', seats: 26, pct: 19.0 },
      { abbr: 'ZZS', seats: 16, pct: 12.6 },
      { abbr: 'AS', seats: 15, pct: 11.0 },
      { abbr: 'NA', seats: 13, pct: 9.4 },
      { abbr: 'S!', seats: 11, pct: 6.9 },
      { abbr: 'PRO', seats: 10, pct: 6.2 },
      { abbr: 'LPV', seats: 9, pct: 6.3 },
    ]},
    pollingHistory: {
      'PRO': [8, 11, 14, 16],
      'NA': [10, 12, 14, 15],
      'LPV': [8, 10, 12, 14],
      'JV': [20, 17, 14, 12],
      'ZZS': [12, 11, 11, 11],
    },
    marketQueries: ['Latvia election 2026', 'Latvia Saeima', 'Latvia parliament'],
    newsQueries: ['Latvia 2026 election', 'Saeima vote', 'Latvia parliament'],
  },

  // ─── BULGARIA ──────────────────────────────────────────────────────
  BG: {
    country: 'Bulgaria',
    code: 'BG',
    flag: '\u{1F1E7}\u{1F1EC}',
    electionType: 'Snap Parliamentary Election (+ Presidential in fall)',
    date: '2026-04-19',
    status: 'upcoming',
    totalSeats: 240,
    majority: 121,
    system: 'Proportional representation with 4% threshold. Presidential election separate (fall 2026).',
    keyIssues: ['Political stability & governance crisis', 'Corruption & rule of law', 'EU integration (Schengen, eurozone)', 'Russia-Ukraine security', 'Cost of living'],
    summary: 'Bulgaria\'s 7th snap election since 2021. Zhelyazkov government (GERB-BSP-ITN) resigned Dec 2025 after protests. GERB leads at ~20% but far from majority. Revival (pro-Russia) collapsed from 13% to ~7%. Only 4 parties may clear the threshold.',
    parties: [
      { name: 'GERB\u2013SDS', abbr: 'GERB', leader: 'Boyko Borisov', color: '#0B6FC0', ideology: 'Centre-right / Conservative', polling: 20, trend: 'down', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/GERB' },
      { name: 'We Continue the Change', abbr: 'PP', leader: 'Kiril Petkov', color: '#FFC300', ideology: 'Liberal / Anti-corruption', polling: 15, trend: 'up', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/We_Continue_the_Change' },
      { name: 'Movement for Rights and Freedoms', abbr: 'DPS', leader: 'Various (split)', color: '#4572C4', ideology: 'Centre / Ethnic Turkish minority', polling: 12, trend: 'stable', bloc: 'other', wiki: 'https://en.wikipedia.org/wiki/Movement_for_Rights_and_Freedoms' },
      { name: 'Revival', abbr: 'Vazrazhdane', leader: 'Kostadin Kostadinov', color: '#003366', ideology: 'Far-right / Nationalist / Pro-Russia', polling: 7, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Revival_(Bulgarian_political_party)' },
      { name: 'Bulgarian Socialist Party', abbr: 'BSP', leader: 'Various', color: '#CC0000', ideology: 'Centre-left / Social democratic', polling: 4, trend: 'down', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Bulgarian_Socialist_Party' },
    ],
    previousResults: { year: 2024, parties: [
      { abbr: 'GERB', seats: 69, pct: 26.3 },
      { abbr: 'PP-DB', seats: 37, pct: 14.2 },
      { abbr: 'Vazrazhdane', seats: 35, pct: 13.4 },
      { abbr: 'DPS-NB', seats: 30, pct: 11.5 },
      { abbr: 'BSP', seats: 19, pct: 7.0 },
      { abbr: 'ITN', seats: 16, pct: 5.9 },
    ]},
    pollingHistory: {
      'GERB': [24, 22, 21, 20],
      'PP': [12, 13, 14, 15],
      'DPS': [12, 12, 12, 12],
      'Vazrazhdane': [12, 10, 8, 7],
      'BSP': [6, 5, 4, 4],
    },
    marketQueries: ['Bulgaria election 2026', 'Bulgaria parliament', 'GERB Borissov'],
    newsQueries: ['Bulgaria 2026 election', 'Bulgaria parliament vote', 'Borissov GERB'],
  },

  // ─── NEW ZEALAND ───────────────────────────────────────────────────
  NZ: {
    country: 'New Zealand',
    code: 'NZ',
    flag: '\u{1F1F3}\u{1F1FF}',
    electionType: 'General Election (House of Representatives)',
    date: '2026-11-07',
    status: 'upcoming',
    totalSeats: 121,
    majority: 61,
    system: 'Mixed-member proportional (MMP): 72 electorate seats + 49 list seats. 5% party threshold or 1 electorate seat.',
    keyIssues: ['Cost of living & housing', 'Healthcare & public services', 'Crime & policing', 'Climate policy', 'Co-governance & Treaty issues'],
    summary: 'Knife-edge race. National and Labour both polling in low 30s. NZ First surged to ~11% (highest ever). Right bloc (Nat+ACT+NZF) holds a narrow 1-3pt lead over left bloc (Lab+Grn+TPM). Coalition partners will be decisive.',
    parties: [
      { name: 'New Zealand National Party', abbr: 'Nat', leader: 'Christopher Luxon', color: '#00529F', ideology: 'Centre-right / Liberal conservative', polling: 32, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/New_Zealand_National_Party' },
      { name: 'New Zealand Labour Party', abbr: 'Lab', leader: 'Chris Hipkins', color: '#D82A20', ideology: 'Centre-left / Social democratic', polling: 32, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/New_Zealand_Labour_Party' },
      { name: 'Green Party of Aotearoa NZ', abbr: 'Grn', leader: 'Chlöe Swarbrick', color: '#00B235', ideology: 'Left / Green', polling: 13, trend: 'up', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Green_Party_of_Aotearoa_New_Zealand' },
      { name: 'New Zealand First', abbr: 'NZF', leader: 'Winston Peters', color: '#000000', ideology: 'Centre / Populist nationalist', polling: 11, trend: 'up', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/New_Zealand_First' },
      { name: 'ACT New Zealand', abbr: 'ACT', leader: 'David Seymour', color: '#FDE401', ideology: 'Right / Classical liberal', polling: 6, trend: 'down', bloc: 'government', wiki: 'https://en.wikipedia.org/wiki/ACT_New_Zealand' },
      { name: 'Te Pāti Māori', abbr: 'TPM', leader: 'Debbie Ngarewa-Packer', color: '#B2001A', ideology: 'Centre-left / Māori rights', polling: 3, trend: 'stable', bloc: 'opposition', wiki: 'https://en.wikipedia.org/wiki/Te_P%C4%81ti_M%C4%81ori' },
    ],
    previousResults: { year: 2023, parties: [
      { abbr: 'Nat', seats: 48, pct: 38.1 },
      { abbr: 'Lab', seats: 34, pct: 26.9 },
      { abbr: 'Grn', seats: 15, pct: 11.6 },
      { abbr: 'ACT', seats: 11, pct: 8.6 },
      { abbr: 'NZF', seats: 8, pct: 6.1 },
      { abbr: 'TPM', seats: 6, pct: 3.1 },
    ]},
    pollingHistory: {
      'Nat': [35, 33, 32, 32],
      'Lab': [28, 30, 31, 32],
      'Grn': [10, 11, 12, 13],
      'NZF': [7, 8, 10, 11],
      'ACT': [9, 8, 7, 6],
    },
    marketQueries: ['New Zealand election 2026', 'NZ parliament', 'Luxon Hipkins'],
    newsQueries: ['New Zealand 2026 election', 'NZ Labour National', 'New Zealand parliament vote'],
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
