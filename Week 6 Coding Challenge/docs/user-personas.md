# User Personas: Career Pathways Chatbot

*Week 6 Coding Challenge · Draft 2 (updated with the [research foundation](research-foundation.md))*

These three personas match the three segments in the [PRD](PRD-career-pathways-chatbot.md). Each one is a **proto-persona**: a made-up person built from published research and my own lived experience, not from interviews. Each persona now has a **"What the research says"** section that links its needs to the studies. The names and details are invented. The research numbers are real and linked at the bottom. Before we build, each persona needs checking with 2 or 3 real people (see "Gaps to fill").

---

## 1. Jordan: "Nobody ever showed me how" *(main persona)*

**Who:** 19, finished high school last year and works full-time at a warehouse. Jordan is the first in the family to think about college. Jordan's high school had one counselor for hundreds of students. Across the U.S. it's about 376 students per counselor, and the recommended number is 250. Jordan uses a phone for everything and has a limited data plan, and was diagnosed with ADHD late, in high school.

**Job to be done:** *"Find a career worth working toward, and the first real step to get there, without wasting money I don't have."* Jordan thinks about this late at night after work, in short bursts.

**Top 3 pain points**

1. **Doesn't know what to ask.** Jordan doesn't know which careers exist, what "Associate's," "apprenticeship" or "FAFSA" mean, or that free help is out there. *Severity: high.* It's the reason Jordan hasn't started.
2. **No one to check the information.** Ads for expensive for-profit programs look the same as real options. One bad choice could mean debt with no degree. *Severity: high.*
3. **Stalls at the paperwork.** Even after choosing a path, the steps of applying, financial aid forms and deadlines are where Jordan stops. Long, dense pages assume you already know the system, and with ADHD, Jordan gives up partway through. *Severity: high.*

**Top 3 desired gains**

1. A short list of careers that fit, explained in everyday words.
2. The cheapest realistic path into each one, with free help Jordan can actually reach.
3. One next step at a time. Success looks like knowing exactly what to do tomorrow.

**Unexpected insight:** People with no guidance often ask **very narrow questions**, like "how much do nurses make?" They aren't missing interest. They don't know the bigger question exists. **What it means for the product:** after answering, the chatbot gently offers the next layer: *"Want to see the different ways people become nurses, including ones that take less than a year?"* It also never makes someone feel behind for not knowing a word.

**What the research says**

- **Jordan is who guidance helps most.** A good school counselor raises graduation and college-going, and the effect is largest for low-income students. Counselors help mainly by giving information and help with the steps (Mulhern, 2023). Jordan never got that.
- **The paperwork is where people drop off, and a chatbot can help.** At Georgia State, a chatbot that guided admitted students through aid forms and deadlines helped more of them actually enroll (Page & Gehlbach, 2017). For Jordan, the chatbot should walk through the steps, not just name careers.
- **Jordan can't spot a wrong answer.** Looking up trusted data before answering cuts made-up facts by more than 60% (Shuster et al., 2021). That's why every answer shows its source.

**Product fit**

- ✅ Plain-language career cards, Job Zones turned into "how much training this takes," checked free programs, and step-by-step college and financial aid basics.
- ⚠️ **Friction:** free local help needs a location, but version 1 is national only. Jordan may not trust an AI at first, so sources must be visible on every answer. A limited data plan means the app must be light and fast.

---

## 2. Maya: "I picked a major because I had to pick something"

**Who:** 20, in her second year at a state university, still undecided. Her family wants her to choose nursing or business. Maya has dyslexia, so long course catalogs and dense career pages take her extra time and energy. About 1 in 3 students in bachelor's programs change majors within three years.

**Job to be done:** *"Choose a major that leads somewhere I actually want to go, before it costs me another semester."* She thinks about it most before registration deadlines, under time pressure.

**Top 3 pain points**

1. **Majors and careers live in separate places.** The catalog lists majors and the career site lists jobs, but nothing connects them. *Severity: high.*
2. **Family pressure without facts.** She can't explain why another path could also work out. *Severity: medium to high.*
3. **Reading load.** Walls of small text wear her out, so she skims and misses things. *Severity: medium.*

**Top 3 desired gains**

1. A clear map of where each major leads, and which majors lead to a career she likes.
2. Real facts on outlook and education that she can show her family.
3. Short, well-spaced text with a readable font. Success means choosing with confidence before the deadline.

**Unexpected insight:** Maya isn't only deciding for herself. She's building a **case to show her family**. The plan she saves needs to be something she can share, and it needs to show its sources. **What it means for the product:** "Save my plan" becomes a short, shareable summary with official sources on it.

**What the research says**

- **General AI may steer her by gender.** When ChatGPT and LLaMA were asked for job ideas, they suggested secretarial roles to women more often (Salinas et al., 2023). Maya needs suggestions based on what *she* likes and is good at. The chatbot never asks for gender, and we test that answers don't change when gender is mentioned.
- **Dyslexia needs clear, short, step-by-step content.** The W3C's guide for cognitive and learning disabilities calls for common words, one step at a time, and nothing to remember (W3C, 2021). That backs up the short answers and the readable text settings from the Readability Jig.
- **She needs facts she can show.** Sources on every answer (Shuster et al., 2021) give Maya proof for her family conversation.

**Product fit**

- ✅ Majors ↔ careers using the official crosswalk, career outlook from O\*NET, and font and spacing settings from the Readability Jig.
- ⚠️ **Friction:** the crosswalk links majors to careers, but not to her own school's course list. Costs and outcomes by school (College Scorecard) come later.

---

## 3. Luis: "I've been a manager for ten years, but my résumé says retail"

**Who:** 34, assistant manager at a retail store, with two kids and unpredictable shifts. He has ADHD and is great in a crisis, but struggles with long forms. He wants steadier hours and better pay. In a 2025 survey, 69% of workers said they had changed or considered changing careers in the past year.

**Job to be done:** *"Move into a better career using what I already know, without starting over at the bottom or quitting my job to study."* He has only short windows of time, after the kids are asleep.

**Top 3 pain points**

1. **He doesn't see his own skills.** He describes his work by job title, not by skills like scheduling, training staff and handling inventory. *Severity: high.*
2. **Every path looks too long or too costly.** Four-year degrees and paid bootcamps don't fit his life. *Severity: high.*
3. **Little time and attention.** Long quizzes and long articles never get finished. *Severity: medium.*

**Top 3 desired gains**

1. Careers that use the skills he already has.
2. Short, low-cost routes such as apprenticeships, certificates and free training, with how long each takes.
3. A plan he can work on in 10-minute pieces. Success means picking a path and taking the first step this month.

**Unexpected insight:** Career switchers often **undersell themselves**. When asked about skills, Luis says "I just work retail." **What it means for the product:** the chatbot asks what he *does* in a normal week, then turns it into O\*NET skills: *"Scheduling 12 people and training new hires: that's staffing and instructing."* Seeing his own skills named is often the turning point.

**What the research says**

- **General AI may steer him toward lower pay.** Asked for job ideas for a laid-off worker, ChatGPT and LLaMA suggested low-paying jobs more often when the worker was described as Mexican (Salinas et al., 2023). If Luis mentions his background, a general chatbot could quietly lower his options. Ours matches only on skills and interests, never on background.
- **Information and help with steps is what moves people forward** (Mulhern, 2023). For Luis, that means the exact route into a career, how long it takes and where free training is, not general encouragement.
- **ADHD and limited time call for small steps and nothing to remember** (W3C, 2021). That's why there are 10-minute pieces and "Save my plan."

**Product fit**

- ✅ Starting from skills, O\*NET skill matching, Job Zones for how long a path takes, CareerOneStop apprenticeships and training, and checked nonprofit programs.
- ⚠️ **Friction:** pay and hours depend on where he lives, and version 1 has no local data. He may need help translating his résumé, which is out of scope for version 1.

---

## What all three need from the chatbot

| Need | Who | Chatbot behavior | Research |
|---|---|---|---|
| Don't assume they know the words | Jordan, Maya, Luis | Explain any term the first time it's used, in one short line | W3C (2021) |
| Answer the question, then offer the next layer | Jordan | Give a short answer, then one optional "Want to see…?" follow-up | Lived experience |
| Every fact shows its source | Jordan, Maya | Each card or answer lists its source, such as O\*NET or CareerOneStop. Say "I don't have that" instead of guessing | Shuster et al. (2021) |
| Help with the steps, not just information | Jordan, Luis | Break applying, financial aid and training into small steps | Mulhern (2023); Page & Gehlbach (2017) |
| Never let background narrow the options | Maya, Luis, Jordan | Never ask for race, gender, nationality or income. Match only on interests and skills, and test for bias | Salinas et al. (2023) |
| Small pieces, one step at a time | Jordan, Luis | Up to 3 options at a time, one question per message, skip always allowed | W3C (2021) |
| Easy to read | Maya, Jordan | Short lines, spacing and font choices informed by the Readability Jig | W3C (2021) |
| Turn real life into skills | Luis | Ask "what do you do in a normal week?", not "list your skills" | Advising practice |
| Something to keep or share | Maya, Luis | "Save my plan": a short summary with sources and one next step | W3C (2021): don't rely on memory |
| Connect to real people | Jordan, Luis | Point to free nonprofits, job centers and counselors for anything the chatbot can't do | Page & Gehlbach (2017) |
| Never shame, never pressure | Jordan, Luis | Calm, kind tone, with no "you should have…" and no urgency tricks | Lived experience |
| Light and fast | Jordan | Works on a phone with a weak connection | Lived experience |

## Gaps to fill

- **No interviews yet.** Talk to 2 or 3 people for each persona, such as first-generation learners, undecided students and career switchers. Check the pain points and the unexpected insights.
- **Check the "narrow question" and "underselling skills" insights.** They come from my own experience and common advising patterns, not from a study.
- **Location:** find out how much local help (ZIP-based) matters to people. It could change the version 1 scope.
- **Trust in AI:** ask how people feel about getting career guidance from a chatbot, and what would make them trust it.

## Sources

**Research foundation** (full summaries in [research-foundation.md](research-foundation.md))

- Mulhern, C. (2023). [Beyond teachers: Estimating individual school counselors' effects on educational attainment](https://doi.org/10.1257/aer.20200847). *American Economic Review, 113*(11), 2846–2893.
- Page, L. C., & Gehlbach, H. (2017). [How an artificially intelligent virtual assistant helps students navigate the road to college](https://doi.org/10.1177/2332858417749220). *AERA Open, 3*(4).
- Shuster, K., et al. (2021). [Retrieval augmentation reduces hallucination in conversation](https://doi.org/10.18653/v1/2021.findings-emnlp.320). *Findings of EMNLP 2021.*
- Salinas, A., et al. (2023). [The unequal opportunities of large language models: Revealing demographic bias through job recommendations](https://arxiv.org/abs/2308.02053). *EAAMO '23.*
- W3C. (2021). [Making content usable for people with cognitive and learning disabilities](https://www.w3.org/TR/coga-usable/).

**Background statistics**

- American School Counselor Association. [Student-to-School-Counselor Ratio 2023-2024](https://schoolcounselor.org/getmedia/1282baef-9128-44cf-8b4b-63fa5cfda2b6/pr_ratios-23-24.pdf) (376:1 nationally; 250:1 recommended) and [School Counselor Roles & Ratios](https://www.schoolcounselor.org/role).
- National Center for Education Statistics (2017). [Beginning College Students Who Change Their Majors Within 3 Years of Enrollment](https://nces.ed.gov/pubs2018/2018434/) (NCES 2018-434).
- FlexJobs (2025). [Nearly 7 in 10 Workers Changed or Considered Changing Careers in Past Year](https://www.flexjobs.com/blog/post/flexjobs-report-workers-considering-career-change).
- NASPA Center for First-generation Student Success. [National Data Fact Sheets on First-generation College Students](https://firstgen.naspa.org/journal-and-research/national-data-fact-sheets-on-first-generation-college-student-in-2020) (background for Jordan; definitions vary by edition).
