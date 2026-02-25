/**
 * Court Rulings & Major Legal Cases Service
 * Sources:
 *   - CourtListener REST API v4 (Free Law Project) — live US federal court opinions
 *   - GovInfo API (U.S. GPO) — official Supreme Court decisions
 *   - NewsData.io / Google News RSS / GDELT (3-tier) — legal news articles
 *   - Static tracked cases reference data (manually curated)
 *
 * Two-phase loading:
 *   Phase 1: Return static TRACKED_CASES instantly (always available)
 *   Phase 2: Fetch dynamic data (CourtListener + news) with 8s hard timeout
 */

import { cacheService } from './cache.service.js';
import { fetchNews } from './news.client.js';

const CACHE_KEY = 'court:combined';
const CACHE_TTL = 900; // 15 minutes

const COURTLISTENER_BASE = 'https://www.courtlistener.com/api/rest/v4';
const CL_TIMEOUT = 8_000;
const DYNAMIC_TIMEOUT = 8_000; // Hard cap on all dynamic fetches combined

// ── CourtListener court ID → display name mapping ──

const CL_COURT_MAP = {
  scotus: 'SCOTUS',
  cafc: 'Federal', cadc: 'Federal',
  ca1: 'Federal', ca2: 'Federal', ca3: 'Federal', ca4: 'Federal',
  ca5: 'Federal', ca6: 'Federal', ca7: 'Federal', ca8: 'Federal',
  ca9: 'Federal', ca10: 'Federal', ca11: 'Federal',
};

// ── Major pending/recent cases to track (static reference data) ──

const TRACKED_CASES = [
  {
    id: 'scotus-ieepa-tariffs',
    court: 'SCOTUS',
    title: 'Learning Resources, Inc. v. Trump — IEEPA Tariffs Struck Down',
    status: 'decided',
    category: 'trade',
    impact: 'critical',
    link: 'https://supreme.justia.com/cases/federal/us/607/24-1287/',
    docket: 'No. 24-1287',
    dateFiled: '2024-10-01',
    dateArgued: '2025-11-05',
    dateDecided: '2026-02-20',
    vote: '6-3',
    description: 'The Supreme Court held 6-3 that the International Emergency Economic Powers Act (IEEPA) does not authorize the President to impose tariffs, striking down the sweeping "reciprocal" tariffs imposed on nearly all US trading partners and the fentanyl-related tariffs on China, Canada, and Mexico. The ruling invalidated tariffs that had generated over $160 billion in revenue.',
    opinions: {
      majority: {
        author: 'Chief Justice John Roberts',
        joinedBy: ['Sotomayor', 'Kagan', 'Gorsuch', 'Barrett', 'Jackson'],
        summary: 'Roberts wrote that IEEPA\'s power to "regulate … importation" does not encompass tariff authority. The statute contains no reference to tariffs or duties, no President had ever read IEEPA to confer such power in its half-century of existence, and the government could not identify any statute where Congress used "regulate" to authorize taxation. Interpreting "regulate" to include taxing power would render IEEPA partly unconstitutional, since IEEPA also authorizes regulating exportation but the Constitution bars taxes on exports. Parts I, II-A-1, and II-B are the opinion of the Court (6 justices). Parts II-A-2 and III (major questions doctrine) are a 3-justice plurality (Roberts, Gorsuch, Barrett).',
      },
      concurrences: [
        {
          author: 'Justice Gorsuch',
          pages: 46,
          summary: 'Defended the major questions doctrine framework and non-delegation doctrine principles. Argued that when the executive claims power of vast economic significance, Congress must speak clearly — and IEEPA does not clearly grant tariff authority.',
        },
        {
          author: 'Justice Barrett',
          pages: 4,
          summary: 'Joined the major questions portion but wrote separately to challenge aspects of Gorsuch\'s framing of the doctrine.',
        },
        {
          author: 'Justice Kagan',
          joinedBy: ['Sotomayor', 'Jackson'],
          pages: 7,
          summary: 'Argued that ordinary statutory interpretation is sufficient to conclude IEEPA does not authorize tariffs, without needing to invoke the major questions doctrine.',
        },
        {
          author: 'Justice Jackson',
          pages: 5,
          summary: 'Relied on the legislative record — House and Senate Reports — to anchor the congressional intent when IEEPA was enacted in 1977, standing in methodological tension with Gorsuch\'s caution against legislative history.',
        },
      ],
      dissents: [
        {
          author: 'Justice Kavanaugh',
          joinedBy: ['Thomas', 'Alito'],
          pages: 63,
          summary: 'The longest opinion in the case. Argued that "regulate … importation" has historically encompassed tariffs as a traditional tool of trade regulation, comparable to quotas and embargoes. Warned the government "may be required to refund billions of dollars to importers" and that the refund process will be a "mess." Noted that the decision "might not substantially constrain a President\'s ability to order tariffs going forward" because numerous other statutes authorize presidential tariffs (Section 232, Sections 122/201/301 of the Trade Act of 1974, Section 338 of the Tariff Act of 1930). Wrote: "In essence, the Court today concludes that the President checked the wrong statutory box."',
        },
        {
          author: 'Justice Thomas',
          pages: 18,
          summary: 'Wrote separately to describe historical practice, arguing that "neither statutory text nor the Constitution provide a basis for ruling against the President" and that the long tradition of executive tariff authority supports the president\'s reading of IEEPA.',
        },
      ],
    },
    constitutionalBasis: 'Article I, Section 8 (taxing power vested in Congress); Article I, Section 9 (no tax on exports). The Court held tariffs are "a branch of the taxing power" reserved to Congress, and IEEPA\'s "regulate importation" language does not constitute a clear delegation of that power.',
    practicalEffect: 'Invalidated all IEEPA-based tariffs: the 10% baseline, country-specific reciprocal rates (up to 145% on China), and fentanyl tariffs on Canada/Mexico/China. Over $160 billion collected under IEEPA may be subject to refund claims. Section 232 tariffs (steel, aluminum, autos) and Section 301 tariffs (China) remain unaffected. The administration immediately imposed a 15% global tariff under Section 122 of the Trade Act of 1974 (limited to 150 days) and announced new Section 301 investigations.',
    financialImpact: '$160+ billion in IEEPA tariffs collected may require refunds. Penn Wharton projects up to $175 billion in total refund exposure. Average effective tariff rate dropped from 7.7% to 4.5% — still the highest since 1973.',
  },
  { id: 'icc-netanyahu', court: 'ICC', title: 'ICC Arrest Warrant - Benjamin Netanyahu', status: 'active', category: 'international', impact: 'high', link: 'https://www.icc-cpi.int/situations/palestine', description: 'Arrest warrant issued for alleged war crimes and crimes against humanity in the Palestine situation.' },
  { id: 'icc-putin', court: 'ICC', title: 'ICC Arrest Warrant - Vladimir Putin', status: 'active', category: 'international', impact: 'high', link: 'https://www.icc-cpi.int/situations/ukraine', description: 'Arrest warrant for alleged unlawful deportation of children from Ukraine to Russia.' },
  { id: 'icj-genocide', court: 'ICJ', title: 'ICJ South Africa v. Israel - Application of the Convention on the Prevention and Punishment of the Crime of Genocide in the Gaza Strip', status: 'pending', category: 'international', impact: 'critical', link: 'https://www.icj-cij.org/case/192', description: 'South Africa alleges Israel has violated its obligations under the Genocide Convention in Gaza.' },
  { id: 'scotus-term', court: 'SCOTUS', title: 'United States Supreme Court 2025-26 Term - Major Pending Cases', status: 'active', category: 'domestic', impact: 'high', link: 'https://www.supremecourt.gov/oral_arguments/argument_calendars.aspx', description: 'Key cases on executive power, immigration, gun rights, and environmental regulation.' },
  { id: 'trump-cases', court: 'Federal', title: 'United States v. Donald J. Trump - Federal Criminal Cases (Election Interference & Classified Documents)', status: 'pending', category: 'domestic', impact: 'high', link: 'https://www.courtlistener.com/docket/67656604/united-states-v-trump/', description: 'Federal prosecutions related to 2020 election interference and classified documents retention.' },
  { id: 'tiktok-ban', court: 'SCOTUS', title: 'TikTok Inc. v. Garland - Challenge to Protecting Americans from Foreign Adversary Controlled Applications Act', status: 'decided', category: 'tech', impact: 'moderate', link: 'https://www.supremecourt.gov/search.aspx?filename=/docket/docketfiles/html/public/24-656.html', description: 'Constitutional challenge to the federal law requiring TikTok divestiture or ban.' },
  { id: 'google-antitrust', court: 'Federal', title: 'United States v. Google LLC - Search & Advertising Antitrust Case', status: 'active', category: 'tech', impact: 'high', link: 'https://www.courtlistener.com/docket/16913808/united-states-v-google-llc/', description: 'DOJ antitrust action alleging Google monopolized search and search advertising markets.' },
  { id: 'meta-ftc', court: 'Federal', title: 'Federal Trade Commission v. Meta Platforms Inc. - Social Networking Monopoly Trial', status: 'active', category: 'tech', impact: 'high', link: 'https://www.ftc.gov/legal-library/browse/cases-proceedings/191-0134-facebook-inc-ftc-v', description: 'FTC seeks to unwind Meta acquisitions of Instagram and WhatsApp for illegal monopoly maintenance.' },
  { id: 'wto-ds598', court: 'WTO', title: 'DS598: China — Anti-Dumping and Countervailing Duty Measures on Barley from Australia', status: 'active', category: 'trade', impact: 'high', link: 'https://www.wto.org/english/tratop_e/dispu_e/cases_e/ds598_e.htm', description: 'Australia challenges China\'s anti-dumping and countervailing duties on barley imports, a dispute tied to broader geopolitical tensions between the two nations.' },
  { id: 'echr-klimaseniorinnen', court: 'ECHR', title: 'Verein KlimaSeniorinnen Schweiz v. Switzerland — Climate Change & Human Rights', status: 'decided', category: 'international', impact: 'high', dateFiled: '2020-11-26', dateDecided: '2024-04-09', link: 'https://hudoc.echr.coe.int/eng?i=001-233206', description: 'Landmark Grand Chamber ruling holding that states have a positive obligation under Article 8 (right to private life) to implement adequate measures to combat climate change. First ECHR climate ruling establishing binding obligations.' },
];

// Single combined query instead of 3 separate queries (cuts worst-case latency by ~2/3)
const COURT_QUERY = '"Supreme Court" OR "court ruling" OR "ICC ruling" OR "ICJ" OR "antitrust ruling" OR "WTO dispute" OR "ECHR ruling"';

// ── Helpers ──

function getDateNDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

function stripTags(html) {
  return html.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/gi, ' ').trim();
}

function buildStaticSummary() {
  return {
    totalTracked: TRACKED_CASES.length,
    totalRulings: 0,
    totalNews: 0,
    active: TRACKED_CASES.filter(c => c.status === 'active').length,
    pending: TRACKED_CASES.filter(c => c.status === 'pending').length,
    decided: TRACKED_CASES.filter(c => c.status === 'decided').length,
    criticalImpact: TRACKED_CASES.filter(c => c.impact === 'critical').length,
  };
}

// ── CourtListener API: fetch recent federal court opinions ──

async function fetchCourtListenerOpinions() {
  const token = process.env.COURTLISTENER_API_TOKEN;
  if (!token) {
    console.warn('[Court] COURTLISTENER_API_TOKEN is empty — set it in .env to enable live court opinions (free at courtlistener.com/register)');
    return [];
  }

  try {
    console.log(`[Court] Fetching CourtListener opinions (token: ${token.slice(0, 4)}...)`);
    const filedAfter = getDateNDaysAgo(30);
    const url = `${COURTLISTENER_BASE}/search/?type=o&order_by=dateFiled+desc&filed_after=${filedAfter}&page_size=20`;

    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        Authorization: `Token ${token}`,
      },
      signal: AbortSignal.timeout(CL_TIMEOUT),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.warn(`[Court] CourtListener returned ${res.status}: ${body.slice(0, 200)}`);
      if (res.status === 401 || res.status === 403) {
        console.warn('[Court] Token may be invalid or expired — check COURTLISTENER_API_TOKEN in .env');
      }
      return [];
    }

    const data = await res.json();
    const results = (data.results || []).slice(0, 15);
    console.log(`[Court] CourtListener returned ${results.length} opinions`);
    return results.map(op => ({
      id: `cl-${op.id || op.cluster_id || ''}`,
      court: CL_COURT_MAP[op.court] || CL_COURT_MAP[op.court_id] || 'Federal',
      title: op.caseName || op.case_name || 'Unnamed Case',
      status: 'decided',
      category: (op.court === 'scotus' || op.court_id === 'scotus') ? 'scotus' : 'federal',
      impact: (op.court === 'scotus' || op.court_id === 'scotus') ? 'high' : 'moderate',
      link: op.absolute_url ? `https://www.courtlistener.com${op.absolute_url}` : '',
      description: stripTags(op.snippet || ''),
      dateDecided: op.dateFiled || op.date_filed || '',
      docket: op.docketNumber || op.docket_number || '',
      source: 'CourtListener',
    }));
  } catch (err) {
    console.error('[Court] CourtListener fetch failed:', err.message);
    return [];
  }
}

// ── News articles from 3-tier client (single query, not 3) ──

async function fetchCourtArticles() {
  try {
    const articles = await fetchNews(COURT_QUERY, {
      maxResults: 40,
      timespan: '7d',
      caller: 'Court',
    });
    return articles;
  } catch {
    return [];
  }
}

// ── Build full result from fetched data ──

function buildResult(articles, clOpinions, partial = false) {
  return {
    trackedCases: TRACKED_CASES,
    recentRulings: clOpinions,
    recentNews: articles.map(a => ({
      id: a.id,
      title: a.title,
      link: a.url,
      source: a.source,
      date: a.date,
      summary: a.summary || '',
      sentiment: a.sentiment || null,
    })),
    summary: {
      ...buildStaticSummary(),
      totalRulings: clOpinions.length,
      totalNews: articles.length,
    },
    hasCourtListenerToken: !!process.env.COURTLISTENER_API_TOKEN,
    partial,
    lastUpdated: new Date().toISOString(),
  };
}

// ── Service ──

export const courtService = {
  async getCombinedData() {
    // Check cache first
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    // Two-phase approach: race dynamic fetches against a hard timeout.
    // If APIs are slow, return static data with partial=true so the panel
    // renders instantly instead of hanging for 30-40 seconds.
    let articles = [];
    let clOpinions = [];
    let partial = false;

    try {
      const dynamicFetch = Promise.allSettled([
        fetchCourtArticles(),
        fetchCourtListenerOpinions(),
      ]);

      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), DYNAMIC_TIMEOUT)
      );

      const results = await Promise.race([dynamicFetch, timeout]);

      articles = results[0].status === 'fulfilled' ? results[0].value : [];
      clOpinions = results[1].status === 'fulfilled' ? results[1].value : [];
    } catch {
      // Hard timeout hit — return static data only
      partial = true;
      console.warn(`[Court] Dynamic fetch timed out after ${DYNAMIC_TIMEOUT}ms — returning static data`);
    }

    const result = buildResult(articles, clOpinions, partial);

    // Only cache if we got full data (don't cache partial results)
    if (!partial) {
      await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    }

    return result;
  },
};
