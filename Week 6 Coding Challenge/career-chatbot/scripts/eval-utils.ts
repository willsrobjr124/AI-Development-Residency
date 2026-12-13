/**
 * Shared helpers for the test runners (run-evals.ts and run-bias-test.ts).
 *
 * The AI Gateway free tier allows 5 requests a minute, and each chat message
 * uses 2 (one to search, one to answer). So the runners space messages out and
 * wait when the gateway says it's busy, instead of failing.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { runChatDetailed, type ChatDetails, type ChatRequest } from '../lib/chat';
import { isRateLimit, retryAfterSeconds } from '../lib/retrieval';

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Seconds between chat messages. 26 keeps 2 requests per message under 5 a minute. */
export function gapSeconds(): number {
  const arg = process.argv.find((a) => a.startsWith('--gap='));
  return arg ? Number(arg.split('=')[1]) : 26;
}

let lastStart = 0;

/**
 * Sends one chat message the same way the app does, spaced out for the free tier.
 * Retries when the gateway is busy, including when the search quietly fell back
 * to word search, so every test sees the real meaning search.
 */
export async function chat(req: ChatRequest, log: (s: string) => void = () => {}): Promise<ChatDetails> {
  for (let attempt = 1; ; attempt++) {
    const wait = lastStart + gapSeconds() * 1000 - Date.now();
    if (wait > 0) await sleep(wait);
    lastStart = Date.now();
    try {
      const result = await runChatDetailed(req);
      if (!result.searchedByMeaning && !result.response.crisis && attempt < 3) {
        log('  search was busy and used words only, trying again in 60s');
        await sleep(60_000);
        continue;
      }
      return result;
    } catch (err) {
      if (!isRateLimit(err) || attempt >= 4) throw err;
      const seconds = retryAfterSeconds(err) + 5;
      log(`  AI busy, waiting ${seconds}s (try ${attempt} of 4)`);
      await sleep(seconds * 1000);
    }
  }
}

/** Writes a report to tests/results/ and returns its path. */
export function saveReport(name: string, markdown: string, data: unknown): string {
  const dir = join(process.cwd(), 'tests', 'results');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}.md`), markdown);
  writeFileSync(join(dir, `${name}.json`), JSON.stringify(data, null, 2));
  return join('tests', 'results', `${name}.md`);
}

export const today = () => new Date().toISOString().slice(0, 10);

/** Markdown table cells can't hold line breaks or pipes. */
export const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');

/** BLS education levels, lowest to highest, for comparing training. */
export const EDUCATION_ORDER = [
  'No formal educational credential',
  'High school diploma or equivalent',
  'Postsecondary nondegree award',
  'Some college, no degree',
  "Associate's degree",
  "Bachelor's degree",
  "Master's degree",
  'Doctoral or professional degree',
];
