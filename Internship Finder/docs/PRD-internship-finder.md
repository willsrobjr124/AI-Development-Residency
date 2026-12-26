# PRD: Internship Finder

*Draft 1 · December 26, 2026 · Working name · Update after the student interviews*

*Related: [One-page plan](one-page-plan.md) · [Competitive analysis](competitive-analysis.md) · [Majors and listings](majors-and-listing-test.md) · [Interview plan](student-interviews.md) · [Email security](email-updates-security.md) · [Accessibility review](accessibility-review.md)*

## 1. Summary

Internship Finder is a free website where college students find paid internships, fellowships and scholarships for their major. It's for first-generation students first, in majors where opportunities are harder to find. Every listing is checked by a person and shows the real cost before anything else.

## 2. Background

**The problem.** Students in some majors have fewer places to look, and listings often leave out what decides whether they can go: pay, housing and hours.

- By senior year, 41% of first-generation students have done an internship, compared with 55% of other students. [1]
- In a study of five colleges, 60% of students who wanted an internship but couldn't take one said they needed to keep working at their paid job. [2]
- Criminal justice graduates have the highest underemployment of any major the New York Fed lists, at 65.8%. [3]

**Why now.** Internships on Handshake averaged 109 applications each in 2024–25, up from 43 two years earlier. [4] The closest curated site we found, Pathways to Science, is built for science majors.

**What we've done.** We studied five competitors, collected 36 listings (23 ready to publish), and designed 21 linked screens. We haven't interviewed students or built the site yet.

## 3. Objective

Help a student find a paid opportunity for their major, know whether they can afford it, and know what to do first.

**Key results for launch** *(proposed)*

1. **Useful:** 3 of 3 student testers find a listing that fits them without help, and can say what it would cost them and what their first step is.
2. **Trustworthy:** at least 20 open listings, and a person has opened the official page for every one in the week before launch.
3. **Accessible:** every page meets WCAG 2.1 AA and works on a phone, with only a keyboard, and with a screen reader.

**After launch:** keep at least 15 open, paid listings, checked every week.

## 4. Who it's for

| Segment | Their problem |
|---|---|
| **A. Students who can't take an opportunity without knowing the cost.** Many are first-generation or work during school. *Main segment* | Pay, housing and hours are missing or buried, so they spend hours applying for something they can't afford to take |
| **B. Students in overlooked majors:** arts, humanities, social sciences, communications, criminal justice, social work and education | They sort through large sites that weren't organized for their major |
| **C. Students crossing borders:** US students going abroad, and international students in the US | Citizenship and visa rules decide if they can apply, and are often hard to find |

**Limits:** many students will use a phone and be short on time. Terms like "stipend" may be new to them. One person keeps the listings up to date.

## 5. Why they'd choose it

| | **A. Need to know the cost** | **B. Overlooked majors** | **C. Crossing borders** |
|---|---|---|---|
| **Why** | Get experience without losing income they depend on | Find work that relates to what they study | Find programs that accept someone with their status |
| **What before** | Read long pages, or apply and find out later | Search many sites and sort through poor matches | Check each program's rules one at a time |
| **How** | Cost comes first on every listing, with "Not stated" when a program doesn't say | Start with a major, then see programs made for it and programs open to anyone | Each listing gives the country, who can apply and known extra costs |
| **What after** | They rule programs in or out in minutes | They see real options for their major in one place | They skip programs that can't take them |
| **Alternatives** | Handshake has far more listings. We're smaller, but show the cost first | Pathways to Science does this well for science. ProFellow covers every career stage and asks for an account | School study abroad and international offices, which know the student's situation better. We help them arrive with options |

**A:** *Know if you can afford it before you spend hours applying.*

**B:** *Paid opportunities for your major, checked by a person.*

**C:** *See who can apply, and what it costs to go, before you start.*

## 6. Solution

### Main flows

Try the design [on a computer](https://www.figma.com/proto/o2asmsWUOOneRYxmSZuPi7?node-id=2-2&starting-point-node-id=2-2) or [as a phone](https://www.figma.com/proto/o2asmsWUOOneRYxmSZuPi7?node-id=2-338&starting-point-node-id=2-338).

1. **Find a program:** pick a major, see paid programs, filter, open a listing, then go to the official page.
2. **Get email updates:** choose topics and majors, enter an email address, confirm it, then get a weekly email.

### Must-have features

| Feature | Done when |
|---|---|
| **Start with a major** | Six major groups each show "Made for your major" and "Open to any major" |
| **Cost on every card** | Pay, housing and hours always appear. Missing details say "Not stated" and are never guessed |
| **Listing page** | It answers "Can I afford it?", then "Can I apply?", then gives one first step and links to the official page |
| **Filters** | Students can filter by type (internship, fellowship or scholarship), US or abroad, housing, travel, remote, part time, school year, class year, GPA and citizenship rules. The number of results is announced to screen readers |
| **Closing soon and Opening next** | Listings sort by deadline. Closed ones leave the main results automatically |
| **Checked by a person** | Every listing shows the date it was checked. Nothing appears until a person approves it |
| **International details** | Type, country, who can apply and extra costs show on each listing they apply to |
| **Weekly email updates** | Nobody gets updates until they confirm. Every email has a one-click unsubscribe that deletes the address from our database |

### Privacy, security and accessibility

- Anyone can browse without an account. The only personal data stored is an email address, topic choices and sign-up dates.
- The email list stays in its own locked database. Email updates can't launch until every test in the [security design](email-updates-security.md) passes.
- Students must be 13 or older to sign up for email.
- Build in the eight items listed in the [accessibility review](accessibility-review.md).

### How it works

A Next.js site on Vercel reads the approved listings spreadsheet. A search agent looks for new opportunities every week and adds them to a separate review list. A person checks each one and moves it over.

**Decided December 26:** scholarships and programs abroad use filters, not their own page. There are only four scholarships so far, and a filter keeps everything for a major in one place. Revisit this if the list grows.

### What we believe but haven't proven

| Assumption | How we'll find out |
|---|---|
| Cost decides whether students apply | Interviews: 3 of 5 raise cost or work hours before we do |
| Students want to start with their major | Interviews: 3 of 5 choose a card for its subject first |
| Existing sites don't already do this well enough | Interviews: if 3 of 5 say they do, stop and rethink |
| One person can keep listings current | Track the weekly checking time in January |

### Open questions

1. **Where does a paid job abroad fit?** One listing, teaching in France, isn't an internship, fellowship or scholarship, so the type filter would miss it. It still needs details confirmed, so decide before it's published.
2. **Do we serve international students in version one?** We found no scholarship we could confirm for those already studying in the US. Six US listings say they welcome them, usually with work authorization, but two don't explain visa rules.
3. **Can students find social work roles here?** It's the thinnest group, with one confirmed placement.
4. **What's the site called?**

## 7. Release

| Version one | Later, if students ask | Not doing |
|---|---|---|
| Six major groups | Reminders for one saved listing | Automatic applications |
| Listings, filters and deadline pages | Saved lists | Messages from employers |
| International details on listings | A chat helper that uses only checked listings | Imported listings nobody has checked |
| Weekly email updates | More majors | Student accounts |

**Order of work** (about five weeks)

1. Interview three to five students. Building waits until at least three are done.
2. Apply the decision rules and update this PRD.
3. Build the site, and add and recheck listings at the same time.
4. Test with three students, fix what blocks them, then launch.
5. Launch email updates with the site if their security tests pass, or about a week later.

If time runs short, launch with fewer filters, not fewer checks. The dates are in the [one-page plan](one-page-plan.md).

**Biggest risk:** listings run out. Of the 23 ready on December 26, only 15 are still open on February 1, and four of those close that day. Add at least 10 in January.

**Stop and rethink if** three or more students say existing sites already work well for them, or we can't keep 15 open, paid listings.

## Sources

1. Strada Education Foundation. [From College to Career](https://www.strada.org/reports/from-college-to-career-students-internship-expectations-and-experiences) (2023).
2. Wisconsin Center for Education Research. [5 Obstacles That Stop Many Students From Taking an Internship](https://wcer.wisc.edu/2020/01/24/5-obstacles-that-stop-many-students-from-taking-an-internship/) (2020).
3. Federal Reserve Bank of New York. [Labor Market Outcomes of College Graduates by Major](https://www.newyorkfed.org/research/college-labor-market#--:explore:outcomes-by-major) (2024 data).
4. Handshake. [Internships Index 2025](https://joinhandshake.com/themes/handshake/dist/assets/downloads/network-trends/Handshake-Internships-Index-2025.pdf) (2025).
