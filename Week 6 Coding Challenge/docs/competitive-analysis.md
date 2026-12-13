# Competitive Analysis: Career Pathways Chatbot

*Week 6 Coding Challenge · Draft 1 · Researched November 30, 2026*

## The market in short

Career guidance is shifting from quizzes and long web pages to AI chat. The need is real: the average U.S. school counselor serves about 376 students, against a recommended 250. And in a 2025 FlexJobs survey, 69% of workers said they had changed or considered changing careers in the past year.

The tools fall into three groups:

1. **Free public tools** with trusted data but no conversation: My Next Move and BigFuture.
2. **AI coaches** that talk but are general or paid: ChatGPT, Khanmigo, and résumé tools like Kickresume and Careerflow.
3. **One equity-focused AI coach:** CareerVillage's Coach, our closest competitor.

**What wins in this market:** people trust it, it's free, it's easy to start, and it leads to a real next step.

## The 5 main competitors

| | **CareerVillage Coach** | **ChatGPT and other general AI chatbots** | **Khanmigo** (Khan Academy) | **BigFuture** (College Board) | **My Next Move** (U.S. Dept. of Labor) |
|---|---|---|---|---|---|
| **What it is** | A nonprofit AI career coach launched in 2024 for underrepresented youth and adults | Any general AI chatbot asked about careers | An AI tutor with a career-coaching activity | Career search and college planning tied to students' test scores | A free government career site with the Interest Profiler quiz |
| **Who it's for** | Students and adults, often through schools and partners | Everyone | Mostly K-12 students | High school students heading to college | Anyone exploring careers |
| **Price** | Free to learners. Schools and agencies may pay | Free and paid tiers | About $4 a month for learners | Free | Free |
| **Scale** | 150,000+ users in 120 countries | Huge | Large, through Khan Academy | Very large, through the SAT | Widely used by schools and job centers |
| **Strengths** | Built for equity. Résumés, cover letters, mock interviews and career exploration as guided activities | Always available, easy to talk to, knows a bit about everything | Trusted brand, built for students, low price | 1,000 careers, personalized with local job data, free | Official O\*NET data for 900+ careers, with tasks, skills and pay |
| **Weaknesses and gaps for our users** | Strongest at getting job-ready (résumés and interviews). We couldn't confirm that it shows sources or links free training programs | Can invent jobs, pay, programs or deadlines, with no sources. Not designed for beginners or ADHD | Aimed at younger students. Careers are one feature among many. Costs money | Built around the SAT and going to college. Leaves out apprenticeships and working adults. We found no AI chat | No conversation, so you must know what to search for. Long pages of text |
| **Threat to us** | **High.** Same mission, free, and already in schools | **High.** It's the default people already use | Medium | Medium, for students | Low. It's our data source, not a rival |

**Adjacent tools (not direct rivals):** Kickresume, Teal and Careerflow have AI career coaches, but they're mainly paid job-search and résumé tools for people who already know their target role. Reviewers note they fit poorly when the question is "which career should I pursue?"

## Where the gaps are

Across all five, no tool does all of these at once:

1. **Shows a source for every fact.** General AI guesses, and the public tools have the facts but don't talk.
2. **Is built for people starting from zero.** Most tools assume you know the words, the college process, or your target job.
3. **Connects the whole path in one place:** career → major or training → free nonprofit help → one next step. Today these live on separate sites.
4. **Is designed for ADHD and dyslexia.** None of them advertise short answers, one step at a time, or readable text settings.
5. **Serves all three of our audiences.** BigFuture and Khanmigo focus on students, and résumé tools focus on job seekers. Career switchers and adults with no guidance fall between them.

## What our chatbot does differently and better

| We do this | Why it matters | Who doesn't |
|---|---|---|
| **Closed RAG with sources on every answer.** It only answers from O\*NET and other trusted data, and says "I don't have that" instead of guessing | Someone with no one to double-check can trust it | ChatGPT; we couldn't confirm for Coach |
| **Starts from zero.** It explains each term the first time, answers the question asked, then gently offers the next layer | Jordan doesn't know what to ask, and this teaches the bigger question | All five assume some prior knowledge |
| **One complete path:** career → majors (official crosswalk) → apprenticeships and training (CareerOneStop) → checked free nonprofit programs | Saves people from hunting across many sites | Each competitor covers only part of it |
| **Checked nonprofit list,** with a source link and a "last checked" date for each program | No made-up or closed programs, which matters most when money is tight | None show this |
| **Designed for ADHD and dyslexia:** up to 3 options, one question at a time, short text, Readability Jig settings, WCAG 2.2 AA | People who give up on long pages can finish | None put this first |
| **Turns real life into skills:** "What do you do in a normal week?" becomes O\*NET skills | Career switchers like Luis discover they already have skills that count | Résumé tools assume you can list your skills |
| **Free, no account, no personal data stored** | Low barrier and private | Khanmigo and résumé tools cost money or need sign-up |

## Positioning

> **For people who have no one to guide them, the Career Pathways Chatbot is a free, patient career guide that explains every step in plain words and connects careers to real education and free programs. Unlike general AI chatbots, every answer comes from trusted public data, with the source shown.**

- **Focus on:** people with no guidance (the main audience), plus undecided students and career switchers.
- **Avoid:** résumé writing, job listings and admissions essays. Others already do these, or they're out of scope.
- **Be honest about scale:** as a student project, we can't compete with CareerVillage's reach. We should treat Coach as an **ally**, and add it to the checked nonprofit list as a place to get résumé and interview help.

## Risks to watch

- **General AI keeps improving.** If ChatGPT adds reliable sources, "we cite sources" stands out less. Our lasting edge is the beginner-first, ADHD-friendly design and the checked free programs.
- **The big players add AI chat.** College Board and the Department of Labor could add chat to BigFuture or My Next Move.
- **Our data goes stale.** Nonprofit programs change, so the "last checked" dates have to stay current.

## Sources

- CareerVillage. [Coach launch press release](https://prnewswire.com/news-releases/careervillage-launches-coach-first-of-its-kind-ai-career-development-tool-built-for-equity-and-measurable-results-302219163.html), [Impact](https://www.careervillage.org/impact), and a partner page from [Athens State University](https://www.athens.edu/resources/student-services/career/your-career-with-coach).
- WorkShift. [New AI tool aims to even the playing field of career advice](https://workshift.org/new-ai-tool-aims-to-even-the-playing-field-of-career-advice/).
- Khan Academy. [AI-Powered Career Coach Khanmigo](https://blog.khanacademy.org/?p=15043) and [How AI Can Help You Grow Your Professional and Academic Careers](https://blog.khanacademy.org/how-ai-can-help-you-grow-your-professional-and-academic-careers/).
- College Board. [Does College Board offer a career exploration tool?](https://bigfuture.collegeboard.org/help-center/does-college-board-offer-career-exploration-tool) and [Career Insights in BigFuture](https://bigfuture.collegeboard.org/communities-events/for-parents/explore-careers/career-insights).
- National Center for O\*NET Development. [About My Next Move](https://mynextmove.org/help/about).
- Kickresume. [5 best AI career coaches](https://kickresume.com/en/help-center/5-best-ai-career-coaches/). Toolworthy. [8 Best AI Career Coach Tools 2026](https://www.toolworthy.ai/blog/best-ai-career-coach-tools).
- ASCA. [Student-to-School-Counselor Ratio 2023-2024](https://schoolcounselor.org/getmedia/1282baef-9128-44cf-8b4b-63fa5cfda2b6/pr_ratios-23-24.pdf). FlexJobs. [2025 career change report](https://www.flexjobs.com/blog/post/flexjobs-report-workers-considering-career-change).

*Note: competitor features were checked through their own pages and news coverage, not by using each product. Before publishing, test CareerVillage Coach and a general chatbot with the same 5 questions to confirm the gaps.*
