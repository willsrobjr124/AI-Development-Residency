/** "See careers that fit" after "This or that?": database only, no AI. */
import { SOURCES, careerFacts, careersByInterests } from '@/lib/retrieval';

const RIASEC = ['Realistic', 'Investigative', 'Artistic', 'Social', 'Enterprising', 'Conventional'];

export async function POST(request: Request) {
  let types: string[] = [];
  try {
    const body = (await request.json()) as { interests?: unknown };
    types = Array.isArray(body.interests) ? body.interests.filter((t): t is string => typeof t === 'string' && RIASEC.includes(t)).slice(0, 2) : [];
  } catch {
    return Response.json({ error: 'bad_request' }, { status: 400 });
  }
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
