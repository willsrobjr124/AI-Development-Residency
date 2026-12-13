/** "See careers that fit" after "This or that?": database only, no AI. */
import { allowMessage } from '@/lib/rate-limit';
import { checkRequest, visitorKey } from '@/lib/request-guard';
import { SOURCES, careerFacts, careersByInterests } from '@/lib/retrieval';

const RIASEC = ['Realistic', 'Investigative', 'Artistic', 'Social', 'Enterprising', 'Conventional'];
const MAX_BODY_BYTES = 2 * 1024;

export async function POST(request: Request) {
  const limit = allowMessage(`interests:${visitorKey(request)}`);
  if (!limit.ok) return Response.json({ error: 'limit' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } });

  const checked = await checkRequest(request, MAX_BODY_BYTES);
  if ('error' in checked) return checked.error;
  const body = checked.body as { interests?: unknown } | null;
  const types = Array.isArray(body?.interests)
    ? body.interests.filter((t): t is string => typeof t === 'string' && RIASEC.includes(t)).slice(0, 2)
    : [];
  if (types.length === 0) return Response.json({ error: 'bad_request' }, { status: 400 });
  try {
    const facts = await careerFacts(await careersByInterests(types, 3));
    return Response.json({
      careers: facts.map((f) => f.career),
      sources: [SOURCES.onet, SOURCES.bls, SOURCES.cos].map(({ tag, name, url }) => ({ tag, name, url })),
    });
  } catch (err) {
    console.error('Interest search failed:', err instanceof Error ? err.message : err);
    return Response.json({ error: 'server' }, { status: 500 });
  }
}
