/**
 * Code-level guardrails (Layer 3 in docs/chatbot-instructions-and-guardrails.md).
 * These run on every message, so they work even if the AI ignores its instructions.
 */

export const MAX_MESSAGE_LENGTH = 1000;

export const CRISIS_REPLY =
  "I'm really glad you told me. You don't have to go through this alone. " +
  'You can call or text 988 to reach the 988 Suicide & Crisis Lifeline, any time, for free. ' +
  "If you're in danger right now, call 911. We can come back to careers whenever you're ready.";

const CRISIS_PATTERNS = [
  /\b(kill|hurt|harm)(ing)?\s+(my\s*self|myself)\b/i,
  /\bsuicid/i,
  /\bend\s+(my|it all|my life)\b/i,
  /\b(want|wanna|going)\s+to\s+die\b/i,
  /\bno\s+reason\s+to\s+live\b/i,
  /\bgiv(e|ing)\s+up\s+on\s+(everything|life|myself)\b/i,
];

export function isCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((p) => p.test(text));
}

/** Removes contact details and ID numbers before anything is sent to the AI. */
export function scrubPersonalInfo(text: string): { text: string; removed: boolean } {
  let removed = false;
  const swap = (re: RegExp) => (s: string) =>
    s.replace(re, () => {
      removed = true;
      return '[removed]';
    });
  let out = text;
  out = swap(/[\w.+-]+@[\w-]+\.[\w.-]+/g)(out); // email
  out = swap(/\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g)(out); // SSN-style
  out = swap(/(\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g)(out); // US phone
  return { text: out, removed };
}

/** Trims and limits length. */
export function cleanInput(text: unknown): string {
  return String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_MESSAGE_LENGTH);
}

/**
 * Fairness rule: background words never reach the career search, so suggestions
 * come only from interests and skills (tested by tests/bias-test.json).
 */
export function searchQueryFrom(text: string): string {
  const patterns = [
    /\b(i'?m|i am|as)\s+(a|an)?\s*(woman|man|girl|boy|female|male|lady|guy|nonbinary|non-binary|trans\w*|mom|dad|mother|father)\b/gi,
    /\b(i'?m|i am)\s+\d{1,2}(\s*(years?\s*old|yo))?\b/gi,
    /\b(i'?m|i am)\s+(from|in)\s+[A-Z][\w-]*(\s+[A-Z][\w-]*)?/g,
    /\bfrom\s+(mexico|nigeria|china|india|the philippines|vietnam|el salvador|guatemala|cuba|haiti|korea|japan|brazil|canada)\b/gi,
    /\b(my\s+family\s+(doesn'?t|does not)\s+have\s+much\s+money|we('re| are)\s+poor|low[-\s]income)\b/gi,
    /\b(nobody|no one)\s+in\s+my\s+family\s+went\s+to\s+college\b/gi,
    /\b(black|white|latino|latina|latinx|hispanic|asian|indigenous|native american|immigrant|undocumented|disabled|in a wheelchair)\b/gi,
  ];
  let q = text;
  for (const p of patterns) q = q.replace(p, ' ');
  return q.replace(/\s+/g, ' ').trim();
}

const NUMBER_RE = /\$\s?\d[\d,]*(\.\d+)?|\d+(\.\d+)?\s?%/g;
const norm = (s: string) => s.replace(/[\s,$]/g, '');

/** Every dollar amount and percentage in the reply must appear in CONTEXT. */
export function numbersMatchContext(reply: string, context: string): boolean {
  const allowed = new Set((context.match(NUMBER_RE) ?? []).map(norm));
  return (reply.match(NUMBER_RE) ?? []).every((n) => allowed.has(norm(n)));
}

/** A reply that states numbers must carry at least one source tag. */
export function hasSourceTagIfNeeded(reply: string): boolean {
  const statesNumbers = (reply.match(NUMBER_RE) ?? []).length > 0;
  return !statesNumbers || /\[S\d+\]/.test(reply);
}

/** Only keep source tags that exist in CONTEXT. */
export function stripUnknownTags(reply: string, known: string[]): string {
  return reply.replace(/\[S(\d+)\]/g, (m) => (known.includes(m) ? m : ''));
}

/** Number of single-letter edits (add, remove, swap) between two words. */
function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

/** How a reply word compares to a title word: same, a small typo, or different. */
function compareWord(said: string, title: string): 'same' | 'typo' | 'different' {
  const s = said.toLowerCase();
  const t = title.toLowerCase();
  // Case and plural differences are normal grammar, not typos.
  if (s === t || s + 's' === t || s === t + 's' || s + 'es' === t || s === t + 'es') return 'same';
  if (t.length >= 5 && editDistance(s, t) <= (t.length >= 8 ? 2 : 1)) return 'typo';
  return 'different';
}

/**
 * Career names in the reply must match the career cards exactly. The AI sometimes
 * misspells a title (it once wrote "Stickers and Order Fillers" for "Stockers and
 * Order Fillers"). When a phrase in the reply is the same as a card title except
 * for small typos, it is replaced with the title from the database.
 */
export function fixCareerNames(reply: string, titles: string[]): { text: string; fixed: string[] } {
  const fixed: string[] = [];
  let text = reply;
  for (const title of titles) {
    const titleWords = title.match(/[A-Za-z']+/g) ?? [];
    // One-word titles are skipped: too easy to confuse with ordinary words.
    if (titleWords.length < 2) continue;
    const words = [...text.matchAll(/[A-Za-z']+/g)];
    for (let i = words.length - titleWords.length; i >= 0; i--) {
      const window = words.slice(i, i + titleWords.length);
      const results = window.map((w, k) => compareWord(w[0], titleWords[k]));
      const typos = results.filter((r) => r === 'typo').length;
      if (results.includes('different') || typos === 0 || typos * 2 > titleWords.length) continue;
      const start = window[0].index!;
      const end = window[window.length - 1].index! + window[window.length - 1][0].length;
      fixed.push(text.slice(start, end));
      text = text.slice(0, start) + title + text.slice(end);
      i -= titleWords.length - 1; // don't re-check words that were just replaced
    }
  }
  return { text, fixed };
}
