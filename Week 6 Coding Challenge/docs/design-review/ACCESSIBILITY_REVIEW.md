# Accessibility Review: Career Pathways Mockups

*Week 6 Coding Challenge · December 5, 2026 · Reviewer: the project's accessibility reviewer subagent (WCAG 2.2 AA, plus the 44pt tap-target rule and the ADHD rules)*

**Screens reviewed:** [Figma file](https://www.figma.com/design/aYGhBQbE6Kf0nbaaDuWa7K?node-id=3-63), with images in [screens/](screens/): 01 Welcome · 02 Chat career answer · 03 This or that? · 04 While you wait · 05 Answer ready.

**Status: Issues found.** Nothing blocks the design. Every text color passes contrast. The problems are faint control outlines, one selected state shown only by color, the message field's label, and the size of the top-bar links.

Contrast ratios were calculated from the exact Figma color values, and I spot-checked them separately.

## What already works

- **All text passes 4.5:1:**
  - Black on #F2F2F7: 18.8:1
  - White on #0066CC: 5.57:1
  - #0066CC on white: 5.57:1, and on #F2F2F7: 4.99:1
  - #6D6D72 on white: 5.15:1, and on #F2F2F7: 4.61:1
  - #0066CC on #E0EDFA: 4.68:1
- **Targets are big:** start rows 72pt, buttons 50pt, choice cards 96pt, chips and send 44pt.
- **The wait time is in words** ("about a minute"), so the progress bar isn't the only signal.
- **"Show my answer" waits for the person** instead of jumping the page.
- **The ADHD rules hold:** no timers, scores or streaks, calm wording and no alarm red.
- **Each screen has one main action**, and every fact shows its source.

## Fixes, most serious first

### WCAG failures, or very likely failures

| # | Screens | Issue | WCAG | Fix |
|---|---|---|---|---|
| 1 | 02 | The message field's outline is nearly invisible: #F2F2F7 on white is 1.12:1, and 3:1 is needed | 1.4.11 Non-text Contrast | Add a 1px **#8A8A8E** border (3.44:1) |
| 2 | 02 | The message field has no real label. Placeholder text doesn't count | 3.3.2 Labels or Instructions; 4.1.2 Name, Role, Value | Add a `<label>` "Ask a question" (it can be visually hidden). Give the send button the name "Send" |
| 3 | 04, 05 | The selected chip is shown mostly by color. Its fill is 1.19:1 against white | 1.4.1 Use of Color | Add a checkmark or a 2px border. In code, build the chips as tabs (`role="tab"`, `aria-selected`) |
| 4 | 02–05 | "Start over" and "Done" are about 22px tall to tap | 2.5.8 Target Size (Minimum); project rule (44pt) | Give each link a 44×44 tap area with padding. The look doesn't change |
| 5 | 02, 05 | The bars fixed at the bottom could cover keyboard focus | 2.4.11 Focus Not Obscured (Minimum) | Add `scroll-padding-bottom` equal to the bar's height |

### Best-practice improvements

| # | Screens | Issue | Fix |
|---|---|---|---|
| 6 | 02–05 | Choice card and chip borders (#C6C6C8) are 1.71:1, and the Both/Skip fill is 1.12:1. Hard to see as buttons with low vision | Use **#8A8A8E** borders (3.44:1), and add the same border to Both and Skip |
| 7 | 02 | Career cards don't look tappable, even though the text says "tap a career" | Add a chevron, and make each whole card one link or button |
| 8 | 01, 04, 05 | Chevrons (#C4C4C7) are 1.74:1 | Mark them as decoration (`aria-hidden`), or use #8A8A8E |
| 9 | 04, 05 | The kit's progress bar is about 3:1, which is borderline | Use #0066CC for the fill. Give it `role="progressbar"` and a name |
| 10 | 04 | A bar moving for a minute next to things people can click | Move it in a few calm steps, and show it still when reduced motion is on (2.2.2 risk) |
| 11 | 01 | "Career Pathways" in blue looks like a link | Make it black, or make it a real link home |
| 12 | All | "Tap" wording leaves out keyboard and voice users | Say "Choose" instead |

## What changed in Figma (December 5, 2026)

| # | Fix | Status |
|---|---|---|
| 1 | Message field has a 1px #8A8A8E border | **Done** |
| 2 | Label "Ask a question" and "Send" name | Noted on the layers. **Code fix** in the build |
| 3 | Selected chip has a checkmark and a 2px border | **Done** |
| 4 | "Start over" and "Done" have 44×44 tap areas | **Done** |
| 5 | Scroll padding for the bottom bars | **Code fix**, listed in the build notes in Figma |
| 6 | Choice cards, chips, and Both/Skip use #8A8A8E borders (new reusable color "Control border (AA)") | **Done** |
| 7 | Career cards have a chevron | **Done** |
| 8 | Chevrons use #8A8A8E | **Done** |
| 9 | Progress bar fill uses #0066CC | **Done**. Role and name are a code fix |
| 10 | Calm-step motion, still with reduced motion | **Code fix** |
| 11 | "Career Pathways" on the welcome screen is black | **Done** |
| 12 | "Tap" changed to "Choose" in the copy | **Done** |

## What can't be judged from images (check during the build)

- [ ] Reading and focus order match the visual order. The chat uses `role="log"`.
- [ ] Every interactive item has a visible focus ring with 3:1 contrast, including on blue buttons (a 2px outline with an offset).
- [ ] No keyboard traps, especially in the wait panel and "This or that?".
- [ ] One `h1` per view, with section labels as `h2`.
- [ ] "Your answer is ready" and "So far…" are announced politely (`aria-live="polite"`) without moving focus.
- [ ] The answer gets focus only after "Show my answer" is pressed.
- [ ] The view works at 200% zoom and 320px width with no sideways scrolling, and long career names wrap.
- [ ] Text spacing (1.4.12) doesn't clip chips, tags or cards. Use `min-height`, not a fixed height.
- [ ] Animations respect `prefers-reduced-motion`.
- [ ] "This or that?" uses native buttons, and "or" is plain text.
- [ ] Source tags are plain text, not buttons, and "O*NET · BLS" reads sensibly aloud.
- [ ] `lang="en"` is set, and the page title changes per view.

## Testing for the build

- **eslint-plugin-jsx-a11y**, using the `strict` preset.
- **@axe-core/react** in development, and **@axe-core/playwright** in end-to-end tests. Run them on every view, including the wait and answer-ready states.
- **Playwright keyboard tests:** focus is visible and never hidden behind the bottom bar.
- **Manual checks:** VoiceOver on iOS Safari and TalkBack on Android Chrome, plus 200% zoom and a 320px width.
- **Lighthouse** in CI as a backstop.
