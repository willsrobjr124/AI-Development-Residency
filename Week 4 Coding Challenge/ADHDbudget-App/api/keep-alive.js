/**
 * Daily keep-alive, called by a Vercel cron job (vercel.json). Supabase's free plan
 * pauses a project after about a week with no database activity, which breaks sign-in.
 *
 * It asks for one row as a signed-out visitor. The database must refuse (Postgres error
 * 42501, permission denied), which proves it is awake without reading anyone's data.
 * It takes no input. The URL and key are the same public ones as src/data/supabase.ts.
 */
const SUPABASE_URL = 'https://wobccsyesydhwmycpsdz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_xQljE67MGgu_UQH9qgr2Vw_VwVyip6W';
const PERMISSION_DENIED = '42501';

export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/user_settings?select=user_id&limit=1`, {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
      signal: AbortSignal.timeout(8000),
    });
    const body = await response.json();
    if (body?.code !== PERMISSION_DENIED) throw new Error('unexpected database answer');
    return Response.json({ ok: true }, { headers });
  } catch {
    return Response.json({ error: 'server' }, { status: 500, headers });
  }
}
