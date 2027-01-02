/**
 * Daily keep-alive, called by a Vercel cron job (vercel.json). Supabase's free plan
 * pauses a project after about a week with no database activity, which took the
 * career search down in December 2026. This runs one tiny read so that never happens.
 *
 * It also wakes the Week 4 budgeting app's project. That app can't run its own job:
 * Vercel doesn't allow spaces in a function's path, and its folder name has them.
 *
 * It takes no input and returns no data, so it skips checkRequest() (which is for
 * POST requests with a JSON body), but it still has its own rate limit
 * (web-app-security skill, section 3).
 */
import { allowMessage } from '@/lib/rate-limit';
import { visitorKey } from '@/lib/request-guard';
import { db } from '@/lib/retrieval';

export const dynamic = 'force-dynamic';

// Both are public by design: the budgeting app ships them to every browser.
const BUDGET_APP_URL = 'https://wobccsyesydhwmycpsdz.supabase.co';
const BUDGET_APP_PUBLISHABLE_KEY = 'sb_publishable_xQljE67MGgu_UQH9qgr2Vw_VwVyip6W';
const PERMISSION_DENIED = '42501';

async function checkCareerData() {
  const { error } = await db().from('job_zones').select('zone').limit(1);
  if (error) throw new Error(error.message);
}

/** Asks as a signed-out visitor. The database must refuse, which proves it is awake without reading anyone's data. */
async function checkBudgetApp() {
  const response = await fetch(`${BUDGET_APP_URL}/rest/v1/user_settings?select=user_id&limit=1`, {
    headers: { apikey: BUDGET_APP_PUBLISHABLE_KEY },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  const body = await response.json();
  if (body?.code !== PERMISSION_DENIED) throw new Error(`unexpected answer, status ${response.status}`);
}

export async function GET(request: Request) {
  const limit = allowMessage(`keep-alive:${visitorKey(request)}`);
  if (!limit.ok) return Response.json({ error: 'limit' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } });

  // Run both even if one fails, so one paused project can't stop the other's wake-up call.
  const [career, budget] = await Promise.allSettled([checkCareerData(), checkBudgetApp()]);
  for (const [name, result] of [['career data', career], ['budgeting app', budget]] as const) {
    if (result.status === 'rejected') {
      console.error(`Keep-alive failed (${name}):`, result.reason instanceof Error ? result.reason.message : result.reason);
    }
  }

  const ok = career.status === 'fulfilled' && budget.status === 'fulfilled';
  return Response.json(ok ? { ok } : { error: 'server' }, { status: ok ? 200 : 500, headers: { 'Cache-Control': 'no-store' } });
}
