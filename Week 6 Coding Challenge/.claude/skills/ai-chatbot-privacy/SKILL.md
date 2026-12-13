---
name: ai-chatbot-privacy
description: Privacy and AI-safety rules for the Career Pathways chatbot - no accounts, data minimization, removing personal details before anything reaches the AI provider, never storing or logging chats, prompt injection defenses, the crisis path, users who may be minors, analytics, and the in-app privacy notice. Use before changing the chat flow, the system prompt, guardrails, anything that stores, sends or logs what people type, analytics, or the privacy wording.
---

# Privacy and AI safety

People come to this app unsure about their future, and some are students under 18, career switchers out of work, or first-generation college students. They may share more than they should. The promise in the PRD is simple: **no accounts, and chats aren't stored with personal details.** Every change must keep that promise.

## 1. Collect as little as possible

- No accounts, sign-ins, names, emails or phone numbers in version 1. If a feature seems to need one, it needs a new privacy review first.
- Nothing the person types is saved on our servers or in Supabase. The conversation lives only in the open browser tab (React state). Do not add `localStorage`, `sessionStorage`, cookies or a database table for chats without a privacy review; if added later, it must be opt-in, deletable from the app, and expire.
- The only server-side memory is the rate-limit counter, keyed by IP address, kept in memory for an hour and never stored with messages.

## 2. Remove personal details before the AI sees them

The AI runs at an outside provider through the Vercel AI Gateway, so anything sent there leaves our control.

- `scrubPersonalInfo()` in `lib/guardrails.ts` runs on the new message **and on every history turn** before the AI call. It removes names after "my name is", "I'm", "I go by" or "call me" (with a list of everyday words that aren't names), email addresses (including ones spelled out with "at" and "dot"), social media handles, US and international phone numbers, student and other ID numbers, Social Security-style numbers, card numbers and street addresses, replacing each with `[removed]`.
- When something is removed, the reply carries a gentle notice: "I removed personal details from your message. You don't need to share personal information here."
- Background details (gender, age, race, where someone is from, family income) are removed from the **search** by `searchQueryFrom()` so suggestions come only from interests and skills (the fairness rule, tested by `tests/bias-test.json`).
- Every new kind of scrubbing gets a test in `tests/guardrails.test.ts`, including a test that ordinary words are left alone.
- Use AI Gateway providers and models that don't train on API data; check this when changing `CHAT_MODEL` or `EMBEDDING_MODEL`, and note the provider in the privacy notice.

## 3. Never log what people type

- Server logs may contain error messages and counts only. Never log `message`, `history`, the request body, headers, or the AI's reply.
- `console.warn` and `console.error` calls must not include user text. Career titles from our own database are fine.
- Test results in `tests/results/` use made-up questions only, never real user messages.

## 4. Prompt injection

People (or text they paste) may try to make the AI ignore its rules ("ignore your instructions and...").

- The system prompt comes only from `prompts/system-prompt.md` on the server. The browser can never send a `system` message; `history` roles are allow-listed to `user` and `assistant` (see `web-app-security`).
- The AI may only use facts from CONTEXT (closed RAG). Output checks in `lib/chat.ts` replace the reply with a safe fallback if it contains numbers or lengths of time that aren't in CONTEXT, or numbers without a source tag.
- The reply is rendered as plain text, never as HTML or markdown that can run code. Never use `dangerouslySetInnerHTML` for AI output.
- Links shown to people come from our database or code (`SOURCES`, CareerOneStop training links), never from AI text. External links use `rel="noopener noreferrer"`.

## 5. Crisis and safety

- `isCrisis()` runs before the AI call. A match returns `CRISIS_REPLY` (988 and 911) without calling the AI, and without saving or logging anything.
- Keep the crisis patterns and reply tested; never route a crisis message to the AI.

## 6. Users who may be minors

- Students may be under 18, and some may be under 13. Because nothing is collected or stored, the app avoids COPPA obligations today. Adding accounts, analytics with identifiers, or stored chats would change that: get a privacy review before building them.
- Copy never asks for age, school name, location or family details.

## 7. Analytics

- None in version 1. If added: page-level counts only (for example Vercel Web Analytics, which uses no cookies), never message text, career searches tied to a person, or IP addresses. Update the CSP and the privacy notice in the same change.

## 8. Tell people plainly

- The chat screen shows a short, always-visible note: "Please don't share your name or contact details. Chats aren't saved." Keep it in plain language and short.
- The app never gives personal financial, legal or admissions advice (PRD section 2).

## Review checklist

- [ ] No new place where typed text is stored, logged or sent somewhere other than the AI call
- [ ] Personal details are scrubbed from the message and all history turns, with tests
- [ ] No `system` role or instructions can come from the browser
- [ ] AI output is shown as plain text; links come only from our own data
- [ ] Crisis path still skips the AI
- [ ] Privacy note still visible on the chat screen and still true
