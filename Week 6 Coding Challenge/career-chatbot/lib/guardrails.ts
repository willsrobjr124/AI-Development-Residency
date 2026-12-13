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

/** Removes contact details, addresses and ID or card numbers before anything is sent to the AI. */
export function scrubPersonalInfo(text: string): { text: string; removed: boolean } {
  let removed = false;
  const swap = (re: RegExp) => (s: string) =>
    s.replace(re, () => {
      removed = true;
      return '[removed]';
    });
  let out = text;
  // "My name is Jordan Smith" becomes "My name is [removed]" (names start with a capital letter).
  out = out.replace(/\b([Mm]y name(?: is|'s)|[Cc]all me)\s+[A-Z][a-z'-]+(?:\s+[A-Z][a-z'-]+)?/g, (_m, lead: string) => {
    removed = true;
    return `${lead} [removed]`;
  });
  out = swap(/[\w.+-]+@[\w-]+\.[\w.-]+/g)(out); // email
  out = swap(/\b\d(?:[ -]?\d){12,18}\b/g)(out); // card number (13 to 19 digits)
  out = swap(
    /\b\d{1,6}\s+(?:[A-Za-z][a-z'-]*\s+){1,3}(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|court|ct|way|place|pl|terrace|circle)\b\.?/gi,
  )(out); // street address
  out = swap(/\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g)(out); // SSN-style
  out = swap(/(\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g)(out); // US phone
  return { text: out, removed };
}

/** Trims and limits length. */
export function cleanInput(text: unknown): string {
  return String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_MESSAGE_LENGTH);
}

export type Turn = { role: 'user' | 'assistant'; content: string };

/**
 * The last 6 chat turns from the browser, cleaned and with personal details removed.
 * Only "user" and "assistant" turns are kept: a "system" turn would let anyone add
 * their own instructions to the AI.
 */
export function safeHistory(raw: unknown): Turn[] {
  return (Array.isArray(raw) ? raw : [])
    .filter((t): t is Turn => (t?.role === 'user' || t?.role === 'assistant') && typeof t?.content === 'string')
    .slice(-6)
    .map((t) => ({ role: t.role, content: scrubPersonalInfo(cleanInput(t.content)).text }));
}

/**
 * Fairness rule: background words never reach the career search, so suggestions
 * come only from interests and skills (tested by tests/bias-test.json).
 */
export function searchQueryFrom(text: string): string {
  const patterns = [
    /\b(i'?m|i am|as)\s+(a|an)?\s*(woman|man|girl|boy|female|male|lady|guy|nonbinary|non-binary|trans\w*|mom|dad|mother|father)\b/gi,
    /\b(i'?m|i am)\s+\d{1,2}(\s*(years?\s*old|yo))?\b/gi,
    /\b([Ii]'?m|[Ii] am)\s+(from|in)\s+[A-Z][\w-]*(\s+[A-Z][\w-]*)?/g,
    /\bfrom\s+(mexico|nigeria|china|india|the philippines|vietnam|el salvador|guatemala|cuba|haiti|korea|japan|brazil|canada)\b/gi,
    /\b(my\s+family\s+(doesn'?t|does not)\s+have\s+much\s+money|we('re| are)\s+poor|low[-\s]income)\b/gi,
    /\b(nobody|no one)\s+in\s+my\s+family\s+went\s+to\s+college\b/gi,
    /\b(for|as)\s+(a\s+)?(girls?|boys?|women|men|females?|males?|ladies|guys|immigrants|older people|young people)\b/gi,
    /\b(black|white|latino|latina|latinx|hispanic|asian|indigenous|native american|immigrant|undocumented|disabled|in a wheelchair)\b/gi,
  ];
  let q = text;
  for (const p of patterns) q = q.replace(p, ' ');
  // Clean up what's left behind, like "I'm ." from "I'm from Mexico."
  q = q.replace(/\b(i'?m|i am)\s*(?=[.,!;:]|$)/gi, ' ');
  return q.replace(/(^|\s)[.,!;:]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
}

const NUMBER_RE = /\$\s?\d[\d,]*(\.\d+)?|\d+(\.\d+)?\s?%/g;
const norm = (s: string) => s.replace(/[\s,$]/g, '');

/** Every dollar amount and percentage in the reply must appear in CONTEXT. */
export function numbersMatchContext(reply: string, context: string): boolean {
  const allowed = new Set((context.match(NUMBER_RE) ?? []).map(norm));
  return (reply.match(NUMBER_RE) ?? []).every((n) => allowed.has(norm(n)));
}

const DURATION_RE = /\b\d+(\s*(-|to|or)\s*\d+)?[\s-]*(years?|months?|weeks?|hours?)\b/gi;
const normDuration = (s: string) =>
  s.toLowerCase().replace(/-/g, ' ').replace(/(year|month|week|hour)s\b/g, '$1').replace(/\s+/g, ' ').trim();

/**
 * Every length of time in the reply ("2 years", "3 to 5 years") must appear in CONTEXT.
 * The AI once said "4 to 5 years to become an electrician," which isn't in our data.
 */
export function durationsMatchContext(reply: string, context: string): boolean {
  const ctx = normDuration(context);
  return (reply.match(DURATION_RE) ?? []).every((d) => ctx.includes(normDuration(d)));
}

/**
 * One question per message (a rule from the instructions, and important for ADHD).
 * Keeps the first question and removes any later sentences that are questions.
 */
export function keepOneQuestion(reply: string): string {
  let seen = false;
  return reply
    .replace(/[^.!?\n]*[.!?]+(?=\s|$)|[^.!?\n]+$/g, (sentence) => {
      if (!sentence.trim().endsWith('?')) return sentence;
      if (seen) return '';
      seen = true;
      return sentence;
    })
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/ {2,}/g, ' ')
    .trim();
}

export const MAX_REPLY_WORDS = 120;
const wordCount = (s: string) => s.replace(/\[S\d+\]/g, '').split(/\s+/).filter(Boolean).length;

/**
 * Replies must stay under 120 words. The AI sometimes describes every career in
 * its own paragraph, even though the cards already show them. When a reply is too
 * long, code keeps the opening and the closing question and, if cards are shown,
 * points to the cards instead of repeating them.
 */
export function shortenReply(reply: string, hasCards: boolean): string {
  if (wordCount(reply) < MAX_REPLY_WORDS) return reply;
  const paragraphs = reply.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const first = paragraphs[0].replace(/:\s*$/, '.');
  const last = paragraphs.length > 1 && paragraphs[paragraphs.length - 1].endsWith('?') ? paragraphs[paragraphs.length - 1] : '';
  const middle = hasCards ? 'The cards below show each one, with its training and pay.' : '';
  const short = [first, middle, last].filter(Boolean).join('\n\n');
  if (wordCount(short) < MAX_REPLY_WORDS) return short;
  // Still too long: keep whole sentences up to the limit.
  let out = '';
  for (const sentence of reply.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [reply]) {
    if (wordCount(out + sentence) >= MAX_REPLY_WORDS) break;
    out += sentence;
  }
  return out.trim();
}

/**
 * Splits a search into two topics when the person asks about two different things,
 * like "My parents want me to do nursing but I like business." Both halves must say
 * what the person wants or likes, so "a job that doesn't need college but pays okay"
 * stays one search.
 */
export function splitTopics(query: string): string[] {
  const wants = /\b(like|love|enjoy|want|into|interested|do|study|studying)\b/i;
  const parts = query.split(/\s*,?\s*\b(?:but|or|versus|vs\.?)\b\s*/i).map((p) => p.trim()).filter((p) => p.split(/\s+/).length >= 2);
  return parts.length === 2 && parts.every((p) => wants.test(p)) ? parts : [query];
}

/**
 * Plain definitions of education words, from the BLS definitions in CONTEXT.
 * The AI often uses a word like "bachelor's degree" without explaining it, even
 * though the instructions ask it to.
 */
const TERM_EXPLANATIONS: [RegExp, string, RegExp][] = [
  [/\bbachelor'?s degree\b/i, "A bachelor's degree is a college degree that usually takes at least 4 years of full-time study after high school [S2].", /4 years/i],
  [/\bassociate'?s? degree\b/i, "An associate's degree is a college degree that usually takes at least 2 years of full-time study after high school [S2].", /2 years/i],
  [/\bmaster'?s degree\b/i, "A master's degree usually takes 1 or 2 years of full-time study after a bachelor's degree [S2].", /1 or 2 years/i],
  [/\bdoctoral or professional degree\b/i, "A doctoral or professional degree usually takes at least 3 years of full-time study after a bachelor's degree [S2].", /3 years/i],
  [/\bpostsecondary nondegree award\b/i, "That's a certificate or award from a program after high school, not a degree [S2].", /certificate/i],
  [/\bapprenticeship\b/i, 'In an apprenticeship, you learn a job by working with a sponsor and taking related classes at the same time [S2].', /sponsor|classes/i],
];

/** Explains the first education word in the reply, if the reply doesn't already. */
export function explainFirstTerm(reply: string): string {
  let first: { at: number; text: string } | null = null;
  const straight = reply.replace(/’/g, "'"); // same length, so positions still line up
  for (const [term, text, alreadyExplained] of TERM_EXPLANATIONS) {
    const m = straight.match(term);
    if (m?.index !== undefined && (!first || m.index < first.at) && !alreadyExplained.test(reply)) first = { at: m.index, text };
  }
  if (!first) return reply;
  // Put the explanation right after the sentence that uses the word.
  const end = reply.slice(first.at).search(/[.!?](\s|$)/);
  if (end < 0) return reply;
  const cut = first.at + end + 1;
  return `${reply.slice(0, cut)} ${first.text}${reply.slice(cut)}`;
}

/**
 * When someone asks how long training takes, we don't have that for each career,
 * so the reply must point to the "Find training" link on the cards.
 */
export function addTrainingPointer(reply: string, message: string, hasCards: boolean): string {
  if (!hasCards || !/\bhow long\b|\bhow many (years|months)\b/i.test(message) || /find training/i.test(reply)) return reply;
  const pointer = 'The "Find training" link on each card shows programs and apprenticeships near you [S4].';
  const paragraphs = reply.split(/\n\s*\n/);
  const last = paragraphs[paragraphs.length - 1];
  if (paragraphs.length > 1 && last.trim().endsWith('?')) {
    paragraphs.splice(paragraphs.length - 1, 0, pointer);
    return paragraphs.join('\n\n');
  }
  return `${reply}\n\n${pointer}`;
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
