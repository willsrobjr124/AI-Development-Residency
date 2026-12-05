# Data Plan: Career Pathways Chatbot

*Week 6 Coding Challenge · Draft 1*

*Related: [PRD](PRD-career-pathways-chatbot.md) · [Research foundation](research-foundation.md) · [User personas](user-personas.md)*

## The big idea: use AI only where it helps

The challenge asks us to learn **when to use an AI agent and when to use our own data instead.** This plan splits the work in two:

| Kind of question | Example | How we answer it |
|---|---|---|
| **A fact with one right answer** | "What education does a dental hygienist need?" "Which careers does a psychology major lead to?" | A **plain database lookup**, with no AI involved, so it can't be made up |
| **A fuzzy, human question** | "I like helping people and I'm good with numbers" | **Search by meaning (vectors)** finds matching careers in our data. Then the AI **explains** the results in plain words, using only what was found |

The AI never answers from its own memory. It only explains facts our database gives it, and every fact keeps its source. This applies the research finding that looking up trusted data first cuts made-up answers by over 60% (Shuster et al., 2021).

---

## 1. Data sources

| Source | What we use it for | Format | License and credit | Version 1 or later |
|---|---|---|---|---|
| **O\*NET Database** (U.S. Dept. of Labor) | Careers: descriptions, other job titles, tasks, skills, interests, Job Zone, education needed | Tab-delimited text files in one ZIP download | **CC BY 4.0.** Credit must name the version, e.g. "O\*NET 31.0 Database" | **v1** |
| **CIP 2020 to SOC 2018 crosswalk** (NCES and BLS) | Links college majors to careers, both ways | One Excel file | U.S. government work, public domain. Credit NCES | **v1** |
| **BLS Employment Projections** | Job outlook and typical pay for each career. *The O\*NET Database doesn't include pay or outlook* | Excel tables | U.S. government work, public domain. Credit BLS | **v1** (check the table format when we download it) |
| **CareerOneStop** (U.S. Dept. of Labor) | Apprenticeships, short training and local American Job Centers | v1: links to CareerOneStop's own search pages for each career. Later: its Web API | The API needs free registration and a CareerOneStop logo link on the page | **MVP 1 links**, **MVP 2 Web API** |
| **studentaid.gov** (U.S. Dept. of Education) | Steps for financial aid (FAFSA) and paying for school | Written by hand from the official pages, with links | U.S. government work. Link to the source page | **v1** |
| **Checked nonprofit list** (made by us) | Free programs and human help, such as training, college advising and career coaching | A table in Supabase that we fill in by hand | Each entry links to the program's own website and shows the date it was last checked | **v1** (about 10 programs) |
| **College Scorecard** (U.S. Dept. of Education) | College costs and graduate outcomes | API, which needs a free key | Public domain | Later |

**Before we download:** O\*NET is updated a few times a year. Its site lists version 31.0 as the newest, but we'll confirm the version on the download page and use that exact number in the credit line.

## 2. Which O\*NET files we need

We use the **O\*NET 31.0 Database (August 2026 release)**, which has 46 files. We need 11 of them. Version 31.0 renamed and split some files from older versions, and the names below are the 31.0 ones:

| File | What it gives us | Used for |
|---|---|---|
| Occupation Data | Career title and description (1,016 careers) | Career cards, search |
| Job Titles | Everyday job names, like "Charge Nurse" for Registered Nurses (54,267 titles) | Finding careers by the words people actually use |
| Task Statements + Task Ratings | What people do in the job, ranked by importance | "What you'd do" on the card |
| Essential Skills + Transferable Skills | Skills, and how important each one is (these two replaced the old "Skills" file) | Matching Luis's skills to careers |
| Knowledge | Areas of knowledge, like math and customer service | Matching and explanations |
| Career Interest Types | Six interest types (RIASEC: Realistic, Investigative, Artistic, Social, Enterprising, Conventional), each scored 1 to 7 | "I like…" questions from Jordan and Maya |
| Job Zones + Job Zone Reference | How much preparation the job needs. **In 31.0, zones 1 and 2 are combined into "Job Zone 1-2,"** so there are 4 levels: 1-2, 3, 4 and 5. 93 careers have no Job Zone | "How much training this takes" |
| Related Occupations | Similar careers | "Careers like this one" |

Typical education comes from BLS instead of O\*NET's Education file, because BLS gives one clear answer for each career.

BLS reports pay, outlook and education for a whole **job group** (a 6-digit SOC code), not for each O\*NET career. Some groups hold several careers. For example, the Logisticians group covers Logisticians, Logistics Analysts and Logistics Engineers. So these facts are stored once per group in `soc_groups`, and a career card says when its pay belongs to a group (added 2026-12-05).

## 3. Database design (Supabase)

This should be a **new Supabase project**, separate from the ADHD Financial App, so the two can't affect each other. *(Your decision, see section 8.)*

| Table | Holds | Filled by |
|---|---|---|
| `sources` | Each source's name, version, download date, license and credit line | Loading script |
| `soc_groups` | One job group (6-digit SOC): its name, typical education, pay, job growth, and how many careers it holds | Loading script (BLS) |
| `occupations` | Career code, title, description, Job Zone, and its job group | Loading script (O\*NET) |
| `occupation_titles` | Other job titles for each career | Loading script |
| `occupation_tasks` | The top 5 tasks for each career | Loading script |
| `occupation_skills` | The top 10 skills and knowledge areas, with scores | Loading script |
| `occupation_interests` | Interest scores for each career | Loading script |
| `majors` | Major code, name and description | Loading script (CIP) |
| `major_occupations` | Which majors lead to which job groups, and so to their careers | Loading script (crosswalk) |
| `programs` | The checked nonprofit list: name, who it serves, what it offers, cost, area, link, date last checked, who checked it | By hand |
| `guides` | Short step-by-step guides (applying to college, FAFSA, apprenticeships), each with its source links | By hand, from official pages |
| `career_chunks` | One searchable text summary per career, plus its **vector** (meaning) | Loading script (embeddings) |

**Security:**

- Every table is **read-only** for the public. Row Level Security is on, and the only policy allows reading.
- Data is only ever written by the loading script, which you run on your computer.
- **No table stores anything about users**, and chats aren't saved. This follows the privacy promise in the PRD.

## 4. How the chatbot finds answers (retrieval)

1. **Understand the request.** The chatbot works out whether the person asked about a career, a major, a skill, or "I don't know where to start."
2. **Find careers by meaning and by name.** Vector search over `career_chunks` matches by meaning, and normal text search catches exact job names like "dental hygienist." It keeps the top 5.
3. **Look up the facts.** Plain database queries get the Job Zone, education, majors, training links, nonprofit programs and guide steps.
4. **Explain.** The AI gets only those facts and their sources. It must:
   - Use plain words.
   - Give up to 3 options.
   - Show where each fact came from.
   - End with one next step.
   - Say "I don't have that" if the facts don't cover the question.
5. **Show the sources** under every answer.

**The embedding model:** `voyage/voyage-4-lite` (1,024 numbers per vector), through Vercel AI Gateway. We first planned `openai/text-embedding-3-small`, but Vercel's free tier doesn't include it, and Voyage 4 Lite is built for search and is on the free tier. The 1,016 career summaries come to about 367,000 tokens, which is covered by free credit. We embed once when loading, then once per question, using the same model both times. The free tier allows 5 requests a minute, so the loader waits between batches.

## 5. How the data gets loaded

1. **Download** the source files into a `data/raw/` folder. That folder **is not committed** to GitHub, because the files are large and we link to the official sources instead.
2. **Run the loading script** (TypeScript, run on your computer). It:
   - Reads the files.
   - Keeps only what we need.
   - Saves it to Supabase.
   - Records each source's version and download date in `sources`.
3. **Build the career summaries** and save their vectors.
4. **Check the counts:** about 1,000 careers loaded, every career has a Job Zone, every crosswalk link points to a real career, and no row is missing its source.
5. **Fill in by hand:** the about 10 nonprofit programs and the about 3 step-by-step guides, each checked against its own website.

**Refreshing:** when O\*NET releases a new version, re-run the script and update the credit line. Recheck the nonprofit list every 3 months, so "last checked" never gets old.

## 6. The checked nonprofit list

**Rules for a program to be included:**

- It is **free or low-cost** for the person.
- It serves **at least one of our three audiences.**
- It is **national**, or online so anyone can use it, since version 1 has no local data.
- Its **website is active** and describes the program today.
- **We read the program page ourselves** and record the date. Nothing comes from AI memory.

**Candidates to check first** (not confirmed yet): Year Up, Per Scholas, NPower, CareerVillage (Coach), College Advising Corps, QuestBridge, Goodwill career services, Generation USA, Tech Fleet, and the free American Job Centers through CareerOneStop.

## 7. Quality checks before launch

| Check | How | Pass if |
|---|---|---|
| **Facts match the data** | 30 test questions, comparing each answer with the database | 100% of facts match, and missing data gets "I don't have that" |
| **Sources shown** | Every answer in the 30-question test | 100% have sources |
| **Bias test** | Ask the same questions with different genders and nationalities mentioned (the Salinas et al., 2023 method) | The suggested careers stay the same |
| **Reading level** | Run the answers through a readability check | About a 5th to 6th-grade reading level |
| **Credit line** | Check the app's footer | O\*NET version, NCES, BLS and CareerOneStop are credited correctly |

**Credit line for the app footer** (version to confirm):

> This app uses the O\*NET 31.0 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), under the CC BY 4.0 license. O\*NET® is a trademark of USDOL/ETA. We changed the data's format for this app, and USDOL/ETA has not approved or tested these changes. Also uses data from the National Center for Education Statistics, the Bureau of Labor Statistics and CareerOneStop.

## 8. Decisions

**Made on December 1, 2026:**

1. **Supabase:** a new project, **"Career Pathways Chatbot"** (`mksflezcqhmqoiuookgs`, region us-east-1, free plan, $0 a month), separate from the ADHD Financial App.
2. **CareerOneStop:** **MVP 1** links to CareerOneStop's search pages. **MVP 2** adds the full Web API, which needs free registration that you'll do yourself.

**Still to do:**

3. **Vercel AI Gateway key:** create it in your Vercel dashboard when we start building. You'll store it in Vercel's environment settings yourself, and I never need to see it.

## Sources

- National Center for O\*NET Development. [O\*NET Database license](https://www.onetcenter.org/license_db.html) and [O\*NET 31.0 data dictionary](https://www.onetcenter.org/dictionary/31.0/mysql/).
- NCES. [CIP 2020 to SOC 2018 crosswalk](https://nces.ed.gov/ipeds/cipcode/resources.aspx?y=56).
- CareerOneStop. [Web API](https://cloudfront.careeronestop.org/Developers/WebAPI/Web-API.aspx).
- Vercel. [AI Gateway embeddings](https://vercel.com/docs/ai-gateway/capabilities/embeddings) and [voyage-4-lite](https://vercel.com/ai-gateway/models/voyage-4-lite).
- Shuster, K., et al. (2021). [Retrieval augmentation reduces hallucination in conversation](https://doi.org/10.18653/v1/2021.findings-emnlp.320). Salinas, A., et al. (2023). [The unequal opportunities of large language models](https://arxiv.org/abs/2308.02053).
