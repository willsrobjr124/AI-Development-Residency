# Accessibility Review: Page Sketches

*December 26, 2026 · Six Figma screens: home, results and listing, on computer and phone*
*Checked against WCAG 2.1 AA, plus a stricter goal of 44-pixel tap areas*

[Open the Figma file](https://www.figma.com/design/o2asmsWUOOneRYxmSZuPi7)

## Result

No critical problems. We found eight things to improve and fixed all eight in the design. This is a review of drawings: it can't show that the finished site is accessible.

## Found and fixed

| # | Problem | Who it affects | WCAG | Severity | Fix |
|---|---|---|---|---|---|
| 1 | No keyboard focus style was designed | Keyboard users can't see where they are | 2.4.7 | Major | Dark ring with a white gap, in "Reusable parts" |
| 2 | Program names didn't look like links | Everyone, especially people with low vision | Best practice | Major | Program names are underlined |
| 3 | "Back", "See every listing" and "Pathways to Science" weren't clearly links | People who can't tell the colors apart | 1.4.1, best practice | Major | Underlined |
| 4 | Filter rows were 32 pixels tall, and menu and text links 24 | People with limited hand control, phone users | 2.5.5 (AAA) | Major | At least 44 pixels. Card titles and the footer link weren't resized; see below |
| 5 | No selected style for filters | People who can't tell the colors apart | 1.4.1 | Major | Filled box with a check mark |
| 6 | "Can I apply?" boxes had no instructions | Screen reader users, people new to applying | 3.3.2 | Minor | Added "Check the ones that are true for you" |
| 7 | Card details were 14 pixels | People with low vision | Best practice | Minor | Raised to 16. No text is smaller now |
| 8 | The deadline came before the program name | Screen reader users who jump by heading would miss it | 1.3.2, best practice | Minor | Name now comes first |

## Color contrast

Small text needs at least 4.5 to 1. Large text, icons and outlines need 3 to 1.

| Use | Colors | Ratio | Result |
|---|---|---|---|
| Main text on white | #062B2B on #FFFFFF | 15.1 | Pass |
| Main text on Nile Blue | #062B2B on #C8E7E9 | 11.6 | Pass |
| Pay on Lemon Yellow | #062B2B on #F9EE28 | 12.5 | Pass |
| Secondary text on white | #3B5758 on #FFFFFF | 7.8 | Pass |
| Secondary text on Nile Blue | #3B5758 on #C8E7E9 | 6.0 | Pass |
| Links on white, and button text | #006A63 with #FFFFFF | 6.5 | Pass |
| Links on Nile Blue | #006A63 on #C8E7E9 | 5.0 | Pass |
| Check mark on white | #008E5C on #FFFFFF | 4.2 | Pass (icon) |
| Checkbox outline on white | #009087 on #FFFFFF | 3.9 | Pass (outline) |
| Major button outline on Nile Blue | #009087 on #C8E7E9 | 3.0 | Pass, barely |

**Color rule:** don't use the original Benzol Green or Dull Viridian Green for small text, or put small white text on them. They reach only 3.9 and 4.2. Use the darker #006A63.

## To do when building

1. Make the whole card tappable, while keeping one link per card. Add space around the footer link so it is easy to tap.
2. Include the organization in each card link's name. "Summer Teaching Internship" alone could be anyone's.
3. Use one main heading per page, with headings in order. Pay amounts are styled large but shouldn't be headings.
4. Use real checkboxes, grouped under their filter heading.
5. Announce how many listings are left when a filter changes.
6. Add a "Skip to main content" link.
7. Give the check mark icons no separate label, since the word "Included" is already there.
8. Make the phone menu say whether it's open or closed.

## Can't be tested until it's built

- Using the site with only a keyboard
- Screen readers (NVDA on Windows, VoiceOver on iPhone)
- Zooming to 200% and 400%
- Larger text and spacing settings

Testing with at least one student who uses assistive technology would tell us more than any checklist.
