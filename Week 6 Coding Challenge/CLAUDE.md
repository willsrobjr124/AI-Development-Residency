# Career Pathways Chatbot: Week 6

A free, accessible career guidance web app. People find careers, majors and training that fit them, and every fact comes from public government data (O*NET, BLS, NCES, CareerOneStop).

- **App code:** `career-chatbot/` (Next.js on Vercel, Supabase, Vercel AI Gateway).
- **Product docs:** `docs/` (PRD, personas, guardrails, data plan).

## Security and privacy (required)

The app is public, has no accounts and pays for every AI call. People may be students under 18. Use these skills before changing the related code:

- **`web-app-security`:** before any API route, server code, config, migration, environment variable or dependency change, and before a release. Every API route calls `checkRequest()` (`lib/request-guard.ts`) and a rate limit first.
- **`ai-chatbot-privacy`:** before changing the chat flow, system prompt, guardrails, anything that stores, sends or logs what people type, analytics, or the privacy note.

Before finishing any change, check it against both skills' review checklists and say which controls it touches.
