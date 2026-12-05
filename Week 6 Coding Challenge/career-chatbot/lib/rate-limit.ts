/**
 * Per-visitor message limit (about 20 an hour). Counts live in memory only and
 * are never saved with messages. On Vercel each server instance keeps its own
 * count, which is fine for an assignment-sized app.
 */
const WINDOW_MS = 60 * 60 * 1000;
const LIMIT = 20;
const hits = new Map<string, number[]>();

export function allowMessage(visitor: string): { ok: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const recent = (hits.get(visitor) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(visitor, recent);
    return { ok: false, retryAfterSeconds: Math.ceil((WINDOW_MS - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(visitor, recent);
  if (hits.size > 5000) hits.clear(); // keep memory small
  return { ok: true, retryAfterSeconds: 0 };
}
