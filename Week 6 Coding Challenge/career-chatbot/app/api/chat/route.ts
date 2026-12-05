import { runChat, type ChatRequest } from '@/lib/chat';
import { allowMessage } from '@/lib/rate-limit';
import { isRateLimit, retryAfterSeconds } from '@/lib/retrieval';

export async function POST(request: Request) {
  const visitor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const limit = allowMessage(visitor);
  if (!limit.ok) {
    return Response.json(
      { error: 'limit', message: "You've sent a lot of messages this hour. Please take a break and come back a little later." },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    );
  }

  let body: ChatRequest;
  try {
    body = (await request.json()) as ChatRequest;
  } catch {
    return Response.json({ error: 'bad_request' }, { status: 400 });
  }
  if (!body?.message || typeof body.message !== 'string') return Response.json({ error: 'bad_request' }, { status: 400 });

  try {
    return Response.json(await runChat(body));
  } catch (err) {
    if (isRateLimit(err)) {
      // The AI Gateway free tier is busy: the browser keeps the message in line and resends it.
      const wait = retryAfterSeconds(err);
      return Response.json({ error: 'busy', retryAfter: wait }, { status: 503, headers: { 'Retry-After': String(wait) } });
    }
    console.error('Chat failed:', err instanceof Error ? err.message : err); // never logs the message itself
    return Response.json({ error: 'server' }, { status: 500 });
  }
}
