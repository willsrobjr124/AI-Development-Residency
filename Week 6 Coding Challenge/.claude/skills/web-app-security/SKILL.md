---
name: web-app-security
description: Required security controls for the Career Pathways web app (Next.js on Vercel, Supabase, Vercel AI Gateway) - secrets, security headers and CSP, API route request checks, rate limits, input validation, Supabase row-level security, error handling, logging and dependency audits. Use before writing or changing any API route, server code, config (next.config.ts, vercel.json), database migration, environment variable or dependency, and when reviewing code for release.
---

# Web app security controls

The app is public, has no accounts, and pays for every AI call. The main risks are someone abusing the chat API (cost and availability), leaking a secret key, and a page or script being injected into the site. These controls are **required**, not later.

## 1. Secrets

- No keys in source code or git. Local values go in `career-chatbot/.env` (git-ignored); `.env.example` lists the names with empty values for anything secret.
- **Server-only by default.** Never prefix a secret with `NEXT_PUBLIC_`: anything with that prefix is copied into the browser bundle. The app reads `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `AI_GATEWAY_API_KEY` on the server only.
- `SUPABASE_SECRET_KEY` (`sb_secret_...`) is for the local loading script only. It never goes into Vercel, and app code never reads it.
- The publishable key is safe to share only because RLS allows reading and nothing else (section 5).
- Before every commit, check the diff for keys: `sb_secret_`, `sk-`, `vck_`, `service_role`, long random strings.

## 2. Security headers

Set in `career-chatbot/next.config.ts` (`headers()`), on every route:

- `Content-Security-Policy`: `default-src 'self'`; `connect-src 'self'` (the browser only talks to our own API); `img-src 'self' data:`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`. Next.js needs `'unsafe-inline'` for its startup scripts and styles; `'unsafe-eval'` is allowed in development only.
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` turning off camera, microphone, geolocation and payment, `Strict-Transport-Security` with a 2-year max-age, `Cross-Origin-Opener-Policy: same-origin`.
- Adding a new outside resource (font, image host, analytics, embed) means updating the CSP on purpose, in the same change, with a reason. Never widen it to `*`.
- Keep `poweredByHeader: false`.

## 3. API route request checks

Every route in `career-chatbot/app/api/` starts with `checkRequest()` from `lib/request-guard.ts`, before any work:

- **JSON only:** `Content-Type: application/json`, or 415. This forces other websites' scripts into a CORS preflight that we never approve.
- **Same site only:** if an `Origin` header is present, it must match the request's own host, or 403. Stops other sites from spending our AI budget through a visitor's browser.
- **Size limit:** bodies over the route's limit (16 KB for chat, 2 KB for interests) get 413, checked on the actual bytes read, not only on `Content-Length`.
- **Rate limit:** every route has a per-visitor limit with its own bucket (`lib/rate-limit.ts`), returning 429 with `Retry-After`. On Vercel the visitor key comes from `x-forwarded-for`, which Vercel sets itself. The in-memory limit is per server instance: fine for this scale; move to a shared store (Upstash, Supabase) before real launch traffic.

**One exception: `GET /api/keep-alive`.** A Vercel cron job (`career-chatbot/vercel.json`, once a day) calls it so the free Supabase project never sits idle long enough to pause, which took the career search down in December 2026. It also wakes the Week 4 budgeting app's project, using that app's public key and a request the database refuses. It takes no input and returns only `{ ok: true }`, so it skips `checkRequest()`, but it keeps its own rate limit. Any other GET route must follow the full rules above.

## 4. Input validation

Treat every field as untrusted, even ones our own page sends:

- Validate shape and type with allow-lists: chat `history` roles must be exactly `user` or `assistant` (anything else, such as `system`, is dropped, so no one can add their own instructions to the AI), `start` must be one of the known starting points, `interests` must be RIASEC names.
- Cap sizes: message length (`MAX_MESSAGE_LENGTH`), number of history turns (6), each turn's length.
- Never build SQL from text. Database access goes through supabase-js filters or Postgres functions with parameters. When user words go into a PostgREST filter string (like `ilike`), keep only letters (see `matchingMajors`).

## 5. Supabase

- RLS on every table. This app's data is public career data: `select` only for `anon`, no insert, update or delete policies. A migration that adds a table must enable RLS, revoke all, grant select and add a read policy in the same file.
- Postgres functions set `search_path = ''`, use fully qualified names, revoke from `public` and grant execute only to the roles that need it.
- If user data is ever stored (feedback, saved careers, accounts), stop and design it with the `ai-chatbot-privacy` skill first: per-user RLS scoped to `auth.uid()`, retention and deletion.

## 6. Errors and logging

- Clients get a short error code (`bad_request`, `limit`, `busy`, `server`), never stack traces, SQL errors or provider messages.
- Server logs may hold the error message only. Never log the person's message, chat history, request body or headers (see `ai-chatbot-privacy`).

## 7. Dependencies

- Pin exact versions (as `package.json` does now). Run `npm audit --omit=dev` before each release and fix high and critical issues in anything the deployed app imports.
- Packages used only by local scripts (`exceljs`, `csv-parse`, `fflate` for loading government data) don't ship in the web app, but keep them updated and only feed them files from the official sources in `scripts/sources.ts`.
- Add new packages only from well-known publishers; check weekly downloads, maintenance and what the package can access.

## Review checklist

- [ ] No secret in the diff, in `NEXT_PUBLIC_*`, or in client components
- [ ] Every API route calls `checkRequest()` and a rate limit before doing work
- [ ] Every request field is validated with an allow-list and a size cap
- [ ] Security headers still applied; any CSP change is deliberate and explained
- [ ] New tables and functions have RLS, revokes and minimal grants
- [ ] Errors return codes only; logs hold no user text
- [ ] `npm audit --omit=dev` has no unfixed high or critical issue in shipped code

## Manual checks before each release

Run against the deployed preview URL:

1. Response headers include the CSP and the other headers in section 2 (browser dev tools, Network tab).
2. A `POST /api/chat` with `Content-Type: text/plain` returns 415, and one with `Origin: https://example.com` returns 403.
3. A chat message with `history` containing a `system` turn is answered normally, with the extra turn ignored.
4. The 21st chat message in an hour returns the friendly "take a break" message.
