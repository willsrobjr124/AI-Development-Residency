/**
 * Daily keep-alive, called by a Vercel cron job (vercel.json). Supabase's free plan
 * pauses a project after about a week with no database activity, which took the
 * career search down in December 2026. This runs one tiny read so that never happens.
 *
 * It takes no input and returns no data, so it skips checkRequest() (which is for
 * POST requests with a JSON body), but it still has its own rate limit
 * (web-app-security skill, section 3).
 */
import { allowMessage } from '@/lib/rate-limit';
import { visitorKey } from '@/lib/request-guard';
import { db } from '@/lib/retrieval';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const limit = allowMessage(`keep-alive:${visitorKey(request)}`);
  if (!limit.ok) return Response.json({ error: 'limit' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } });

  try {
    const { error } = await db().from('job_zones').select('zone').limit(1);
    if (error) throw new Error(error.message);
    return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('Keep-alive failed:', err instanceof Error ? err.message : err);
    return Response.json({ error: 'server' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
