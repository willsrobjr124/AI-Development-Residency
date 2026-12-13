import { runChat, type ChatRequest } from '@/lib/chat';
import { allowMessage } from '@/lib/rate-limit';
import { checkRequest, visitorKey } from '@/lib/request-guard';
import { isRateLimit, retryAfterSeconds } from '@/lib/retrieval';

const MAX_BODY_BYTES = 16 * 1024;

export async function POST(request: Request) {
  const limit = allowMessage(`chat:${visitorKey(request)}`);
  if (!limit.ok) {
    return Response.json(
      { error: 'limit', message: "You've sent a lot of messages this hour. Please take a break and come back a little later." },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    );
  }

  const checked = await checkRequest(request, MAX_BODY_BYTES);
  if ('error' in checked) return checked.error;
  const body = checked.body as ChatRequest;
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
