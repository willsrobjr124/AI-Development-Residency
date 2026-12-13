# PRD: Career Pathways Chatbot

*Week 6 Coding Challenge · Draft 1 · Working name*

*Related: [Research foundation](research-foundation.md) · [User personas](user-personas.md) · [Competitive analysis](competitive-analysis.md)*

## 1. Summary

An accessible AI chatbot that helps people find a career, and the steps to get there, using only trusted public data. It is built for people who have no one to ask: first-generation and low-income learners, college students unsure about a major, and adults changing careers. It answers from the U.S. Department of Labor's O\*NET data and other trusted sources (Closed RAG), never from guesses, and gives one clear next step at a time.

## 2. Background

**Why this matters to me.** I grew up in a low-income neighborhood where educational resources didn't exist. No one showed me how to apply for college, how to write an admissions essay, or which career paths were out there and what they offered. I had to figure it out alone, and it took longer than it should have. Many people still start from that same place.

**What's in the way today.** The information exists, but it's spread across government sites, school sites and nonprofits. It's written in heavy language and assumes you already know what to ask. General AI chatbots are easy to talk to, but they can invent jobs, pay figures, programs or deadlines. For someone with no one to double-check, a confident wrong answer is worse than no answer.

**What the research says.**

- Good school counselors raise graduation and college-going, most of all for low-income students, mainly by giving information and help with the steps (Mulhern, 2023).
- A chatbot has already done part of this. In a randomized trial, it helped more admitted first-generation students actually enroll (Page & Gehlbach, 2017).
- Looking up trusted data cuts made-up facts by over 60% (Shuster et al., 2021).
- General AI can steer people toward lower-paying jobs based on gender or nationality (Salinas et al., 2023).

See the [research foundation](research-foundation.md).

**Why now.** The Week 6 challenge asks for a Closed RAG chatbot on O\*NET, hosted on Vercel and Supabase. My instructor confirmed I can add other trusted sources. That lets the chatbot go beyond "here's a job" to "here's how you get there, and who can help for free."

## 3. Objective

Help someone with no guidance leave one conversation with a career direction they understand and **one next step they can take this week**, with every fact traceable to a trusted source.

**Key results** *(proposed; see 6.4)*

1. **Accurate:** in a test set of 30 questions, 100% of career facts match the source data, and the chatbot says "I don't have that information" instead of guessing when the data has no answer.
2. **Useful:** at least 2 of 3 testers from each segment can name a next step they'd actually take.
3. **Accessible:** every screen passes WCAG 2.2 AA and works with only a keyboard and with a screen reader.

## 4. Market segments

These are defined by the problem people face, not by age or income.

| Segment | Their problem |
|---|---|
| **A. People with no guidance** (first-generation, low-income or under-resourced) | They don't know what careers exist, what school or training each one needs, or how to apply. They have no one to ask. *This is the main segment.* |
| **B. Undecided college students** | They must pick a major but can't see where each one leads, so they choose late, switch, or pay for courses they don't need. |
| **C. Career switchers** | They want a change but don't know which careers fit the skills they already have, or what the shortest route is. |

**Constraints**

- Many users will be on a phone, low on time, low on data, or new to these words.
- Some will have ADHD, dyslexia or other access needs.
- The chatbot gives information and options, not personal financial, legal or admissions advice.

## 5. Value propositions

**A. People with no guidance**

- **Who:** first-generation and under-resourced learners with no one to ask.
- **Why:** to find a career worth working toward, and learn how to start.
- **What before:** they search alone, get lost in jargon, and give up or take the longest route.
- **How:** a few gentle questions, then careers explained in plain words, each with the education it needs and free programs that help.
- **What after:** a direction, a next step and a list of free help, in one sitting.
- **Alternatives:** school counselors (often missing or overloaded), Google, general AI chatbots (can invent things). We're free, patient, sourced and made for beginners.

> *For people who have no one to guide them, the chatbot is the patient guide they never had: it explains careers in plain words and points to free, real help, using only trusted data.*

**B. Undecided college students**

- **Who:** students choosing or rethinking a major.
- **Why:** to pick a major that leads somewhere they want to go.
- **What before:** course catalogs list majors but not where they lead, and career centers have long waits.
- **How:** it links majors to careers in both directions ("If I like X, which majors fit?"), with each career's outlook and the education it needs.
- **What after:** a short list of majors tied to real careers, and the confidence to choose.
- **Alternatives:** career quizzes (fun, but vague), advisors (limited time). We connect majors and careers with real data.

> *We show undecided students where each major really leads, so they choose with confidence instead of guessing.*

**C. Career switchers**

- **Who:** working adults who want a different career.
- **Why:** to move into a better career without starting over.
- **What before:** job boards show openings, not paths, so it's hard to know which past skills count.
- **How:** it starts from the skills they already have, then shows matching careers and short routes such as apprenticeships, certificates and nonprofit training programs.
- **What after:** a realistic switch plan that uses what they already know.
- **Alternatives:** paid career coaches, bootcamp ads. We're free and neutral.

> *We help career switchers see which careers already fit their skills, and the shortest free or low-cost way in.*

## 6. Solution

### 6.1 Key flow

1. **Choose a starting point:** "I don't know where to start," "Help me pick a major," or "I want to switch careers."
2. Answer **3 to 5 short questions**, one at a time, with skip always available.
3. See **up to 3 careers**, each as a short card: what you'd do, outlook, education needed, and the source.
4. Tap a career to see **pathways**: majors, training and free programs.
5. **Save my plan:** one next step, plus links, to keep or share.

### 6.2 Key features (first version)

- **Closed RAG chat:** answers come only from the stored data, and every answer shows its sources. If the data doesn't cover something, the chatbot says so.
- **Fair by design:**
  - The chatbot never asks for race, gender, nationality or income, and matches only on interests and skills.
  - Before launch, a bias test asks the same questions with different backgrounds mentioned, and the suggested careers must stay the same (method from Salinas et al., 2023).
- **Career cards from O\*NET and BLS:** tasks, skills and Job Zone from O\*NET, plus outlook and pay from BLS Employment Projections (how much preparation is needed), in plain words.
- **Majors ↔ careers:** from the official CIP-to-SOC crosswalk, which matches majors to careers.
- **Training and free help:** apprenticeships, short training and local job centers from CareerOneStop. A **checked nonprofit list**, where each entry has a source link and the date it was last checked.
- **"Getting into college" basics:** steps for applying, financial aid (FAFSA) and essays, from trusted guides such as studentaid.gov, plus links to free nonprofit help. It explains the process but **does not write admissions essays** for people.
- **ADHD- and access-friendly by design:**
  - Short answers, one idea at a time, with one next step.
  - Plain language, written for a 5th-grade reading level.
  - Large tap targets, works with a keyboard and a screen reader, and has calm motion.
  - Text size and font choices informed by the Readability Jig.
- **"While you wait" panel:**
  - When the AI is busy, the message waits in line and sends on its own.
  - Meanwhile, the person can answer "This or that?" interest questions that improve their results.
  - It uses app content and database lookups only, with no AI calls, no timers and no points.
  - "Careers from your words" and "Words to know" come later.
- **Save my plan:** a simple summary the person can copy, so nothing has to be remembered.

### 6.3 Technology

- **App:** Next.js on Vercel, so the AI key stays on the server.
- **AI:** Vercel AI Gateway.
- **Data and search:** Supabase Postgres with pgvector, so careers can be found by meaning.
- **Sources:** O\*NET (CC BY 4.0, credited in the app), CIP-to-SOC crosswalk (NCES), BLS Employment Projections, CareerOneStop, studentaid.gov, College Scorecard (later), and a hand-checked nonprofit table.
- **Privacy:** no accounts in version 1. Chats aren't stored with personal details.

### 6.4 Assumptions and open questions

- **Assumption:** the key results in section 3 are a starting point. *Check them against the instructor's grading criteria.*
- **Assumption:** about one week to build. *Confirm the due date.*
- **Open:** CareerOneStop and College Scorecard need free API registration, which you would do yourself. If that's slow, version 1 uses downloaded data files instead.
- **Open:** which nonprofits go on the list. Start with about 10 national programs, each checked by hand.
- **Open:** whether to show local programs, which needs a ZIP code. Version 1 may stay national.
- **Assumption:** testers can be found for each segment, including first-generation learners.

## 7. Release

**Version 1 (this challenge):**

- The three starting points.
- O\*NET career cards.
- Majors ↔ careers.
- CareerOneStop training links.
- The checked nonprofit list.
- College-application basics.
- Save my plan.
- Live on Vercel.

**Later:**

- **MVP 2: switch the AI model to Claude Haiku** (`anthropic/claude-haiku-5.5`). Version 1 uses Google's free Gemini 2.5 Flash Lite. In testing it followed the instructions only some of the time and answered differently from run to run, so the most important rules had to move into code. Claude Haiku follows detailed instructions much better, but it needs paid AI Gateway credit. Rerun the test scripts after switching to confirm the change helps.
- A "Report a problem" link on answers. Left out of MVP 1 because nothing is stored. It needs a place for reports to go first, such as GitHub Issues or a form.
- Local programs by ZIP code.
- College costs and outcomes from College Scorecard.
- Spanish and other languages.
- Saved accounts.

**Not doing:**

- Writing essays or applications for people.
- Financial, legal or admissions advice.
- Job listings.
- Any facts the AI makes up.
- Collecting personal details.

**Timeline (relative):**

- About 1 day for data loading.
- 2 to 3 days for chat and retrieval.
- 1 to 2 days for UI and accessibility.
- 1 day for testing and launch.
