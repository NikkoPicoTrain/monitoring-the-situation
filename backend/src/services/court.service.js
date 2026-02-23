/**
 * Court Rulings & Major Legal Cases Service
 * Sources: NewsData.io / Google News RSS / GDELT (3-tier) for court/judicial articles
 *          Static tracked cases reference data
 */

import { cacheService } from './cache.service.js';
import { fetchNews } from './news.client.js';

const CACHE_KEY = 'court:combined';
const CACHE_TTL = 900; // 15 minutes

// Major pending/recent cases to track (static reference data)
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
];

const COURT_QUERIES = [
  '"Supreme Court" ruling OR decision',
  '"court ruling" OR "landmark case" OR "ICC" ruling OR "ICJ" ruling',
  '"antitrust" ruling OR "trade court" OR "sanctions ruling"',
];

async function fetchCourtArticles() {
  const allArticles = [];

  const results = await Promise.allSettled(
    COURT_QUERIES.map(query =>
      fetchNews(query, { maxResults: 25, timespan: '7d', caller: 'Court' })
    )
  );

  results.forEach(r => {
    if (r.status === 'fulfilled') allArticles.push(...r.value);
  });

  // Deduplicate by URL
  const seen = new Set();
  return allArticles
    .filter(article => {
      if (seen.has(article.url)) return false;
      seen.add(article.url);
      return true;
    })
    .slice(0, 50);
}

export const courtService = {
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    const articles = await fetchCourtArticles();

    const result = {
      trackedCases: TRACKED_CASES,
      articles,
      summary: {
        totalTracked: TRACKED_CASES.length,
        totalArticles: articles.length,
      },
      dataSource: {
        trackedCases: 'Static reference data (manually curated)',
        articles: 'NewsData.io / Google News RSS / GDELT (3-tier)',
      },
      lastUpdated: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    return result;
  },
};
