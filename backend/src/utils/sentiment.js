/**
 * Local sentiment/tone scoring utility.
 *
 * Replaces GDELT ToneChart scores with keyword-based analysis on article titles.
 * Returns values on the same scale as GDELT tone: -10 (very negative) to +10 (very positive).
 *
 * GDELT's tone was also keyword-frequency based (on full article text). Since we only
 * have titles, this is a simpler but functionally equivalent approach for headlines.
 */

const POSITIVE_WORDS = new Set([
  'agreement', 'peace', 'growth', 'success', 'victory', 'breakthrough', 'progress',
  'ceasefire', 'recovery', 'cooperation', 'unity', 'alliance', 'partnership', 'support',
  'approve', 'approved', 'boost', 'gain', 'gains', 'improve', 'improved', 'reform',
  'stable', 'stability', 'diplomacy', 'diplomatic', 'negotiate', 'deal', 'accord',
  'liberation', 'freed', 'rescue', 'aid', 'humanitarian', 'rebuild', 'reconstruction',
  'prosper', 'prosperity', 'surge', 'rally', 'optimism', 'hope', 'resolved', 'resolution',
  'strengthen', 'welcome', 'celebrate', 'landmark', 'historic', 'unanimous',
]);

const NEGATIVE_WORDS = new Set([
  'conflict', 'crisis', 'attack', 'sanctions', 'war', 'threat', 'violence', 'killed',
  'dead', 'death', 'deaths', 'bomb', 'bombing', 'strike', 'missile', 'invasion',
  'collapse', 'crash', 'recession', 'inflation', 'tension', 'tensions', 'dispute',
  'protest', 'protests', 'riot', 'unrest', 'coup', 'assassination', 'terror',
  'terrorism', 'extremist', 'militant', 'insurgent', 'genocide', 'famine',
  'catastrophe', 'disaster', 'destruction', 'devastation', 'emergency', 'flee',
  'refugee', 'displacement', 'suffer', 'suffering', 'atrocity', 'massacre',
  'escalation', 'escalate', 'retaliation', 'hostile', 'aggression', 'breach',
  'violation', 'condemn', 'denounce', 'warns', 'warning', 'fear', 'fears',
  'instability', 'chaos', 'siege', 'blockade', 'shutdown', 'failed', 'failure',
]);

/**
 * Compute a tone score for a text string.
 *
 * @param {string} text - Text to analyze (article title, concatenated titles, etc.)
 * @returns {number} Tone score from -10 to +10 (0 = neutral)
 */
export function computeTone(text) {
  if (!text || typeof text !== 'string') return 0;

  const words = text.toLowerCase().replace(/[^a-z\s'-]/g, ' ').split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;

  let positive = 0;
  let negative = 0;

  for (const word of words) {
    if (POSITIVE_WORDS.has(word)) positive++;
    if (NEGATIVE_WORDS.has(word)) negative++;
  }

  const total = positive + negative;
  if (total === 0) return 0;

  // Raw ratio: -1 (all negative) to +1 (all positive)
  const ratio = (positive - negative) / total;

  // Scale to [-10, +10] with dampening — headlines tend to be negative,
  // so we use a moderate multiplier to avoid extreme scores
  const score = ratio * 8;

  return Math.round(score * 10) / 10;
}

/**
 * Compute tone for an array of articles (using titles).
 *
 * @param {Array<{title: string}>} articles - Array of article objects with title field
 * @returns {number} Average tone score from -10 to +10
 */
export function computeToneFromArticles(articles) {
  if (!Array.isArray(articles) || articles.length === 0) return 0;
  const combined = articles.map(a => a.title || '').join(' ');
  return computeTone(combined);
}

/**
 * Classify tone into a label (matches GDELT-era frontend expectations).
 *
 * @param {number} tone - Tone score (-10 to +10)
 * @returns {string} 'positive' | 'negative' | 'neutral'
 */
export function toneToSentiment(tone) {
  if (tone > 1.5) return 'positive';
  if (tone < -1.5) return 'negative';
  return 'neutral';
}

export default { computeTone, computeToneFromArticles, toneToSentiment };
