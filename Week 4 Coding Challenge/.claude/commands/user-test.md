---
description: Run all 5 ADHD user persona subagents in parallel against a screen, flow, or Vercel URL with optional stress-test scenarios.
argument-hint: [file-path or URL] [--scenario=onboarding | impulse-buy | 7-day-gap | irregular-pay | sensory-check]
---

Run a parallel synthetic usability test on **$ARGUMENTS** using all 5 user persona subagents:
1. `persona-01-marcus-avoider`
2. `persona-02-devon-impulsive`
3. `persona-03-priya-variable-income`
4. `persona-04-elena-audhd-sensory`
5. `persona-05-sam-abandoner`

Load the `persona-testing` skill first and follow it.

## Scenario Context (Apply if `--scenario` is specified, otherwise run general first-impression audit)
- **`onboarding`**: You just downloaded this app at 9:45 PM after feeling guilty about money. Test how fast you reach real value before executive dysfunction makes you close it.
- **`impulse-buy`**: It is 11:30 PM. You have an $85 non-essential item in your cart and open the app to check if you can afford it in under 5 seconds.
- **`7-day-gap`**: You completely forgot this app existed for 7 days and missed logging ~18 transactions. Open it now and see if you feel safe catching up or overwhelmed by a backlog wall.
- **`irregular-pay`**: A freelance check for $3,200 just hit your account today, following a dry month. Figure out how much is truly safe to spend after upcoming bills and taxes.
- **`sensory-check`**: Your nervous system is already overstimulated after a loud, exhausting day. Evaluate visual noise, color contrast, competing badges, and motion physics.

## What Each Persona Looks At
The personas can only read files, so give them something real to read:
- **Default target by scenario** (when **$ARGUMENTS** names no file):
  - `onboarding` → `ADHDbudget-App/src/app/welcome.tsx`, `sign-up.tsx`, then `setup/*.tsx` in order (payday, balance, bills, savings, ready)
  - `impulse-buy` → `ADHDbudget-App/src/app/index.tsx` (Home), `breakdown.tsx`, `add-expense.tsx`
  - `7-day-gap` → `ADHDbudget-App/src/app/fresh-start.tsx`, `fresh-start-balance.tsx`, `fresh-start-done.tsx`, `index.tsx`
  - `irregular-pay` → `setup/payday.tsx`, `setup/balance.tsx`, `edit-balance.tsx`, `edit-payday.tsx`, `index.tsx`, `bills.tsx`
  - `sensory-check` → `index.tsx`, `src/components/buckets.tsx`, `src/components/ui.tsx`, `src/theme.ts`
- **Screenshots make it real.** Before invoking the personas, take phone-width (375 px) screenshots of the target screens with the built-in browser and save them to `docs/user-testing/screens/<YYYY-MM-DD>/`. Use the local preview for screens behind sign-in; the live site (https://aidevelopmentresidency.vercel.app) only for screens that need no sign-in. Pass each persona the image paths **and** the source file paths. If screenshots aren't possible, say so in the report and let the personas read the source only.
- **If $ARGUMENTS is a URL:** capture screenshots of that URL as above (there is no `agent-browser` here). Never sign in to the live site with a real account.

## Execution Instructions
- Invoke all 5 subagents **in parallel** (one message, five Agent calls) so each evaluates **$ARGUMENTS** independently without seeing the others' answers.
- Give every persona the same brief: the scenario text, the file and screenshot paths, and the line "Stay in character and use your 4-part output format." Don't add your own opinions of the screen to the brief.
- Each subagent must strictly obey its persona constraints and 4-part output format.

## Final Synthesis (After All 5 Respond)
Provide a concise executive readout organized into:
1. **Consensus Friction Points:** Issues flagged by 3 or more personas.
2. **Design Tensions (Persona Conflicts):** Places where solving for one persona harms another (e.g., Devon wanting dopamine novelty vs. Elena needing sensory calm).
3. **Top 3 High-Leverage Fixes:** Specific copy, layout, or interaction changes to ship next. Check each fix against `adhd-ux-guidelines` and `mobile-accessibility`; drop or rework any fix that breaks them (for example, a streak or a points reward for Devon), and say so.
4. **Check with real people:** The 2–3 findings that most need confirming with real adults with ADHD, each written as a task or question to use in a real test.

## Save the Report
Write the 5 persona answers word for word, then the synthesis, to `docs/user-testing/<YYYY-MM-DD>-<scenario or "first-look">.md`, using the report layout in the `persona-testing` skill. Start it with the line: "**Synthetic test:** these answers come from AI personas, not real users." Don't change any app files.
