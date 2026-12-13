/**
 * Checks every API request before any work is done (web-app-security skill, section 3):
 * JSON only, same site only, and a size limit. Returns the parsed body, or a
 * Response to send back right away.
 */
export async function checkRequest(request: Request, maxBytes: number): Promise<{ body: unknown } | { error: Response }> {
  // JSON only: other websites can't send this without a CORS preflight, which we never approve.
  const type = request.headers.get('content-type') ?? '';
  if (!/^application\/json\b/i.test(type)) return { error: Response.json({ error: 'bad_request' }, { status: 415 }) };

  // Same site only: a browser always sends Origin on cross-site POSTs.
  const origin = request.headers.get('origin');
  if (origin) {
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    let originHost: string | null = null;
    try {
      originHost = new URL(origin).host;
    } catch {
      // A malformed Origin is treated as another site.
    }
    if (!host || originHost !== host) return { error: Response.json({ error: 'forbidden' }, { status: 403 }) };
  }

  // Size limit, checked on the bytes actually read (Content-Length can be missing or wrong).
  const tooLarge = Response.json({ error: 'too_large' }, { status: 413 });
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes) return { error: tooLarge };
  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBytes) return { error: tooLarge };

  try {
    return { body: JSON.parse(text) as unknown };
  } catch {
    return { error: Response.json({ error: 'bad_request' }, { status: 400 }) };
  }
}

/** The visitor key for rate limits. On Vercel, x-forwarded-for is set by Vercel itself. */
export function visitorKey(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
}
