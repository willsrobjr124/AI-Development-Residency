---
description: Conduct a deep-dive 1-on-1 qualitative follow-up interview with a single ADHD persona subagent on a specific screen or flow.
argument-hint: [persona-agent-name] [file-path, feature, or question]
---

Invoke **$1** to examine **$2** and conduct a structured 6-question qualitative interview.

Load the `persona-testing` skill first and follow it. If **$2** is a feature or question rather than a file, find the screens that cover it in `ADHDbudget-App/src/app/` and pass their paths (and any screenshots in `docs/user-testing/screens/`) to **$1**.

## Strict Interview Rules
- **$1** must stay 100% in character, answering from past lived habits—never hypothetical optimism ("I would probably...").
- Do NOT praise the design or suggest UX solutions as a designer; react strictly as the user experiencing the screen.

## Interview Question Bank (Answer All 6 in Character)
1. **The "Wall of Awful" Check:** Which exact word, number, color, or icon on this screen makes your chest tighten or triggers avoidance—and why?
2. **The 5-Second Mental Math Test:** Without using a calculator, what do you think you are actually allowed to spend right now based on this screen, and how confident are you?
3. **The "Skip a Week" Reality:** Imagine you ignore this screen for 7 days and come back next Tuesday. What mess are you afraid is waiting for you here?
4. **The Dopamine vs. Noise Trade-Off:** Does this screen give you a quick sense of relief or clarity, or does it feel like homework / sensory clutter?
5. **The Trust & Tone Audit:** Read the microcopy out loud. Does this sound like a calm, non-judgmental ally, a lecturing parent, or generic AI filler?
6. **The One-Tap Survival Rule:** If your meds just wore off and you only had energy for ONE tap on this screen before locking your phone, what would you tap—or is that action missing?

## After the Interview
Save the 6 answers word for word to `docs/user-testing/<YYYY-MM-DD>-interview-<persona short name>.md`, starting with the line "**Synthetic interview:** these answers come from an AI persona, not a real user." Under them, add 2–3 lines on what to confirm with real people. Don't change any app files.
