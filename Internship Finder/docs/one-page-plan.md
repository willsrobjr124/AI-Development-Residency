# One-Page Plan: Internship Finder

*Draft 3 · December 26, 2026 · Update after the student interviews*

**What it is:** a free website where college students find paid internships, fellowships and scholarships for their major, in the US and internationally, with the real cost shown first.

**Who it's for:** first-generation students in majors where opportunities are hard to find: arts, humanities, social sciences, communications, criminal justice, social work and education.

**Why it's different:** every listing is checked by a person and answers "Can I afford it?" and "Can I apply?" No account needed.

## Version one

| Build now | Wait | Leave out |
|---|---|---|
| Pages for six major groups | Reminders for one saved listing | Automatic applications |
| Listing pages with cost, eligibility and first step | Saved lists | Messages from employers |
| Filters: type, US or abroad, housing, travel, remote, part time, class year | Chat helper | Imported listings nobody has checked |
| "Closing soon" and "Opening next" | More majors | Student accounts |
| "Checked on" date, and closed listings removed automatically | | |
| Weekly email updates, with a confirmed sign-up | | |

**How to build it:** a simple Next.js site on Vercel that reads the listings spreadsheet. There are no accounts. The only personal data is the email list, kept in its own locked database. See [email updates and security](email-updates-security.md). Link to it from Career Pathways.

## International scholarships and opportunities

These join the same database, with the same rule: a person checks the official page first. Seven programs were added on December 26, and six US programs are confirmed to accept international students. We haven't yet found a scholarship for international students. Each one needs four extra details:

- **Type:** internship, fellowship or scholarship
- **Country** where it takes place
- **Who can apply:** citizenship, and any visa needed
- **Extra costs:** flights, visa fees and insurance, or "not stated"

The `opportunity-scout` agent looks for more and saves them to a "needs review" list. A person approves each one.

## Schedule

| Dates | Step | Done when |
|---|---|---|
| Dec 28 – Jan 15 | Invite and interview students | 3 to 5 interviews finished |
| Jan 16 – 17 | Decide what changes | Decision rules applied, plan updated |
| Jan 18 – 24 | Build version one | All pages work on a phone and by keyboard |
| Jan 18 – 31 | Add and recheck listings, including the first international ones | 20 open listings, each opened by a person |
| Jan 25 – 31 | Test with 3 students | Each finds a listing that fits, without help |
| **Feb 1** | **Launch** | Site is live |
| By Feb 12 | Apply to Claude Corps | Application sent |
| Feb 28 | Final deadline | Two weeks of cushion |

Applications are reviewed as they arrive. If yours is ready sooner, send it. The form doesn't ask for a finished project.

## Biggest risks

1. **Listings run out.** Of the 21 ready today, 15 are still open on February 1, and four of those close that day. By February 14, only 8 are left. Add at least 10 new ones in January, and check every week.
2. **Interviews change the plan.** That's their job. Don't start building before three are done.
3. **It takes too long.** If time is short, launch with fewer filters, not fewer checks. Email updates can follow a week later. They shouldn't launch until their security tests pass.

## Stop and rethink if

- Three or more students say existing sites already work well for them, or
- we can't keep 15 open, paid listings.

## Only you can do these

- [ ] Send the interview invitations on December 28
- [ ] Open the official page for every listing before launch
- [ ] Confirm you have the AI Fluency and Claude 101 certificates, which the fellowship requires
- [ ] Write the two 350-word answers in your own words
- [ ] Pick a name for the site
- [ ] Set up a domain, email service, mailing address and separate database for email updates
