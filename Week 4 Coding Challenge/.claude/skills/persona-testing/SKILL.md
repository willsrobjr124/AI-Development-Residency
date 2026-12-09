---
name: persona-testing
description: How to run, read and report synthetic usability tests with the five ADHD persona subagents (persona-01 to persona-05), and how to turn their findings into tests with real people. Use with the /user-test and /interview-persona commands, whenever a persona subagent is invoked, and before sharing persona results on the blog or with the instructor.
---

# Persona testing

The five persona subagents are AI stand-ins for adults with ADHD. They are fast and cheap, and they are good at catching shaming copy, clutter, slow paths and missing recovery flows **before** a real person sees the screen. They are **not** users.

## What they can and can't tell us

| Good for | Not good for |
|---|---|
| Spotting copy that sounds shaming, parental or like AI filler | Proving a design works for people with ADHD |
| Finding steps that take too long or need mental math | Measuring time on task, success rates or retention |
| Comparing how one screen lands for five different money situations | Speaking for any real group of people |
| Choosing which questions to ask real testers | Replacing the readability jig or real testers |

Why this matters for this project: research on ADHD technology found that most studies asked parents, teachers or doctors instead of people with ADHD (Spiel et al., CHI 2022). Synthetic personas can repeat that mistake if their answers are treated as the users' voice. Use them to prepare for real tests, never instead of them.

## Running a test

1. **Give them real material.** Personas can only read files. Pass the screen's source files and, when possible, phone-width (375 px) screenshots from the built-in browser saved in `docs/user-testing/screens/<YYYY-MM-DD>/`. A persona that only reads code can't judge motion or real color, so the report must say what they saw.
2. **Keep them independent.** Invoke all five in one message so no persona sees another's answer. Give each the same brief and add no opinions of your own.
3. **Ground them.** The app is manual entry only: no bank link, no push notifications and no AI coach. If a persona criticizes a feature that doesn't exist, drop that point from the synthesis and note it.
4. **Don't spend time re-running for a nicer answer.** One run per scenario. Re-run only if a persona broke character or skipped its output format.

## Reading the results

- **3 or more personas agree** → a strong lead, worth fixing or testing next.
- **One persona only** → a lead for that kind of user. Keep it if it matches their stated reality (for example, Priya and irregular pay).
- **Personas disagree** → a design tension. Name both sides, and resolve it with our rules, not with whichever persona was loudest.
- **Our rules win.** Every proposed fix must pass `adhd-ux-guidelines` and `mobile-accessibility`: no streaks, points or badges, no red money, no alarm wording, one main action per screen, calm motion. A persona asking for a dopamine hit gets a calm acknowledgement, never a reward system.
- **Check facts in the code.** If a persona says "it asks for my monthly income," open the file and confirm before reporting it.

## Report layout

Save to `docs/user-testing/<YYYY-MM-DD>-<scenario>.md`:

```markdown
# Synthetic user test: <scenario> (<date>)

**Synthetic test:** these answers come from AI personas, not real users.

- **Screens tested:** <file paths>
- **What the personas saw:** screenshots / source code only
- **Model:** <model the subagents ran on>

## Persona answers
### Marcus (avoidance and shame)
<4-part answer, word for word>
... (all five)

## Synthesis
1. Consensus friction points
2. Design tensions
3. Top 3 fixes (each checked against our ADHD and accessibility rules)
4. Check with real people

## Dropped points
<anything removed because it described a feature the app doesn't have, or broke our rules>
```

## Turning findings into a real test

For each "Check with real people" item, write one task a real tester can do in under 2 minutes, and one question to ask after. Example:

- **Finding:** three personas weren't sure what "safe to spend" includes.
- **Task:** "You want to buy an $85 jacket tonight. Use the app to decide if you can."
- **Question:** "What do you think the big number on the first screen means?"

Aim for 3 to 5 adults with ADHD, with a balanced gender mix (the persona set is 3 men and 2 women, so real testers should even that out). Record what they did, not only what they said. Real results replace synthetic ones on the blog; label any synthetic result that is still shown.

## Privacy

Personas are invented. Never paste a real tester's name, money details or quotes into a persona file or a synthetic report.
