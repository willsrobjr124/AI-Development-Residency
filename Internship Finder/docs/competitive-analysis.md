# Competitive Analysis: Internship and Fellowship Finder

*Draft 1 · Researched December 26, 2026*

## The short version

We can't beat Handshake on number of listings. We can be the better choice for one group: **first-generation students in the arts, humanities and social sciences who need paid work that fits around a job.** The best curated site we found, Pathways to Science, is built for STEM. Handshake is large but crowded.

The position: *paid opportunities for your major, checked by a person, with the real cost and the first step explained.*

## Why the need is real

- **First-generation students want internships but get fewer.** 67% of first-gen first-year students expect to do one, against 72% of others. By senior year, 41% have, against 55%. These are two groups surveyed at the same time, not one group followed over time. [1]
- **Some majors get left out.** Arts and humanities, social sciences and business seniors had the lowest participation, at 42% each. [1]
- **Life gets in the way.** In a five-campus study, students who wanted an internship but couldn't take one cited needing to work (60%), course load (56%), too few openings in their field or area (45%) and lack of pay (33%). [2]
- **Competition has jumped.** Handshake postings averaged 109 applications each in 2024–25, up from 43 two years earlier. [3]

## The five main competitors

| | **Handshake** | **WayUp** | **ProFellow** | **Pathways to Science** | **Idealist** |
|---|---|---|---|---|---|
| **What it is** | Job platform used by college career centers | Internship and entry-level job board, owned by Yello | Fellowship and funded graduate study database | Nonprofit database of funded STEM programs | Nonprofit job, internship and volunteer board |
| **Size** | 900+ schools, by its own count | Not found | 3,000+ listings, 380,000+ members, by its own count | 991 programs | Not found |
| **Cost to students** | Free | Free | Free, account needed for the full database | Free to search | Free to search |
| **What works** | Employers recruit there, and schools promote it | Browse by subject without an account. Plain answers to beginner questions | Hand-picked, funded only, covers many fields | Fully funded only. Filters by class year and discipline. Shows when each page was updated | Paid internships only. Filters by cause, job function and pay type |
| **What doesn't** | Reviewers report irrelevant messages, spam and no replies | Pay often missing. A few large employers dominate the first page | Covers every career stage, so students must sift. Its founder suggests scrolling through 100 results | Weak outside STEM. Dated layout. Long descriptions | Nonprofits only. Organized by cause and job function, not major |
| **Threat to us** | High: it's the default | Medium | Medium: strong on fellowships | High in STEM, low elsewhere | Low: could be a source of leads |

**Also in the picture:** LinkedIn, RippleMatch and Simplify. Reviews of RippleMatch and Simplify were too few to judge, and we didn't research LinkedIn. Basta and similar programs coach first-gen students directly, so they're possible partners.

## What we saw when we tried them

- **Pathways to Science:** we searched as a college junior in "Arts & Media (All)". It returned 12 programs, including ocean research, ceramic engineering and natural-hazards engineering. Going by titles and summaries, none was mainly an arts program.
- **Pathways listing page:** pay, housing and travel were all covered, but inside a long paragraph near the bottom. The information exists, but it's hard to find.
- **WayUp:** of the first 12 internships shown, one listed pay and six came from the same company.
- **Not tested:** anything behind a sign-in, including Handshake and ProFellow's database. Idealist's results didn't load for us.

## Main reference: ProFellow

ProFellow is the closest match to the site we want to make. We looked at its public pages on December 26, 2026.

| What ProFellow does | What we'd do |
|---|---|
| Opening the funding database leads to a three-step sign-up form | Let students browse everything without an account |
| Organizes by career level: early career, mid-career, graduate school, scholars | Organize by major, for college students only |
| "Open Calls" page shows deadlines within eight weeks. The first listing we saw was for researchers with doctorates | Keep the "closing soon" page, with only roles undergraduates can get |
| Fellowships, awards and funded graduate programs | Internships as well as fellowships |
| Application tips and interviews with past fellows in a separate articles section | Put the first step and plain-language help on each listing |

Use it as a model for structure. Write our own listings from official pages, and don't copy ProFellow's text, data or design.

## Lessons to copy

1. Funded opportunities only (Pathways, ProFellow, Idealist).
2. Browsing without an account (WayUp, Pathways).
3. Filtering by class year (Pathways).
4. A visible "last updated" date (Pathways).

## Proposed features

### Build first

| Feature | Problem it solves | Who does it now |
|---|---|---|
| **1. Start with your major.** Pick a major, then see "made for your major" and "open to any major". Each listing says in one line why it fits. | Broad categories give poor matches. Strict filters hide good options. | WayUp and Pathways filter by subject. We saw none explain the match |
| **2. The real money, on every card.** Pay, housing, travel and any fees, with "not stated" shown when the program doesn't say. | Pay is missing or buried. | The facts are sometimes there, but not up front |
| **3. "Fits my life" filters.** Remote, part-time, during the school year, near me. | 60% of students who missed out needed to keep working. | Partly: Idealist filters by remote, ProFellow by keyword |
| **4. Checked by a person.** "Checked on" date on every card. Expired listings leave the main results. | Out-of-date and untrustworthy postings. | Pathways shows a date on the detail page |
| **5. What you need and your first step.** A short checklist with terms like "stipend" and "letter of recommendation" explained. | First-gen students may have no one to ask. | WayUp and ProFellow have general articles. We saw none do it per listing |

**Best single differentiator:** features 2 and 3 together, answering *"Can I afford to do this?"* We didn't find a competitor that answers it directly.

### Add later, if students ask

- Deadline reminders by email
- A yearly calendar by class year
- Saved lists
- A chat helper that answers only from checked listings

### Leave out

- **Automatic applications:** they add to the crowding students already face.
- **Employer messages:** the source of Handshake's spam complaints.
- **Thousands of imported listings:** we couldn't check them, and checking is the point.

## Recommended focus

Start with **arts, humanities and social sciences**, plus three groups that also struggle: **communications and media, criminal justice, and social work and education**. The evidence and first listings are in [majors-and-listing-test.md](majors-and-listing-test.md). Send STEM students to Pathways to Science.

## Risks

- **Upkeep:** listings go stale. Claude can flag changed pages, but a person must approve updates every week.
- **Too few listings:** part-time, paid, arts opportunities may be scarce. Try to find 15 before building anything.
- **Being copied:** any competitor could add these features. Our edge is focus and trust, not technology.
- **Unproven demand:** the evidence shows a need. It doesn't show that students would use this site. Interview three to five first.

## How sure we are

- Competitor sizes are the companies' own claims.
- Handshake complaints come from app-store and Trustpilot reviews, which attract unhappy users. We later read a sample of the App Store reviews directly. The app is rated 4.9 out of 5 overall.
- We left out a Kent State student magazine survey that is harshly critical of Handshake. Its percentages suggest only about 14 people answered.
- "We found none" means none in a one-day search.
- The figures from source 3 were checked in the original report. The 60% figure from source 2 was too. Check the other source 2 figures before quoting them.

## Sources

1. [Strada, From College to Career (2023)](https://www.strada.org/reports/from-college-to-career-students-internship-expectations-and-experiences)
2. [University of Wisconsin–Madison, Five obstacles to internships](https://wcer.wisc.edu/news/detail/5-obstacles-that-stop-many-students-from-taking-an-internship)
3. [Handshake, Internships Index 2025 (PDF)](https://joinhandshake.com/themes/handshake/dist/assets/downloads/network-trends/Handshake-Internships-Index-2025.pdf)
4. Handshake: [About page](https://joinhandshake.com/about/), [App Store reviews](https://apps.apple.com/app/id1220620171), [Trustpilot reviews](https://nl-be.trustpilot.com/review/app.joinhandshake.com?page=3)
5. [WayUp internships page](https://www.wayup.com/s/internships/) and [ownership](https://en.wikipedia.org/wiki/WayUp)
6. ProFellow: [home page](https://www.profellow.com/), [founder's database guide](https://www.profellow.com/tips/secrets-to-using-the-profellow-database-2026-with-founder-dr-vicki-johnson/)
7. Pathways to Science: [program search](https://www.pathwaystoscience.org/programs.aspx), [example listing](https://www.pathwaystoscience.org/programhub.aspx?sort=SUM-URochester-CompMusicMedia)
8. Idealist: [paid-only policy](https://www.idealist.org/help/what-is-idealists-stance-on-unpaid-internships), [internship search](https://www.idealist.org/en/internships?q=)
