# Research Foundation: Why This Chatbot Matters

*Week 6 Coding Challenge · Draft 2*

This project rests on four questions. Each one is answered by a peer-reviewed study, and a W3C guide covers accessibility.

| Question | Study | One-line answer |
|---|---|---|
| Does guidance matter? | Mulhern (2023) | Yes, most of all for low-income students |
| Can a chatbot help? | Page & Gehlbach (2017) | Yes. A randomized trial showed it worked |
| How do we keep it truthful? | Shuster et al. (2021) | Look up trusted data before answering |
| What could go wrong? | Salinas et al. (2023) | AI can steer people into lower-paying jobs based on who they are |
| How do we make it usable for everyone? | W3C (2021) | Clear words, one step at a time, nothing to remember |

## Why this matters to me

I grew up in a low-income neighborhood without educational resources. No one showed me how to apply for college, write an admissions essay, or understand career paths, so I figured it out alone and it took longer than it should have. The research below shows that my experience is common, that guidance changes outcomes, and that a well-built chatbot can provide part of it.

---

## 1. Guidance changes lives, most of all for low-income students

**Mulhern, C. (2023).** Beyond Teachers: Estimating Individual School Counselors' Effects on Educational Attainment. *American Economic Review, 113*(11), 2846–2893. https://doi.org/10.1257/aer.20200847

- **What it studied:** in Massachusetts, students are assigned to school counselors in a way that is close to random. That let the researcher measure how much one counselor changes a student's future.
- **What it found:** a good counselor raises the chance of finishing high school and going to college by about as much as a good teacher does. Counselors do this mainly by giving **information and help with the process**, not by teaching skills. The effect is **largest for low-income and low-achieving students**.
- **What it means for us:** the part of guidance that matters most, information and help with the steps, is something a chatbot can provide. The people who gain the most are the people with the least access. Across the U.S., one school counselor serves about 376 students, against a recommended 250 (ASCA, 2023-24).

## 2. A chatbot can help people through a confusing system

**Page, L. C., & Gehlbach, H. (2017).** How an Artificially Intelligent Virtual Assistant Helps Students Navigate the Road to College. *AERA Open, 3*(4). https://doi.org/10.1177/2332858417749220

- **What it studied:** Georgia State University used a text chatbot called "Pounce" to guide admitted students through the steps before college starts, such as financial aid, forms and deadlines. Half the students got the chatbot and half got the usual outreach (a randomized controlled trial).
- **What it found:** students with the chatbot were **more likely to actually enroll**, and fewer of them dropped out of the process over the summer. **Fewer than 1% of about 50,000 messages** needed a staff member to step in.
- **What it means for us:** a chatbot can guide first-generation students through a confusing process, and people do drop off at the paperwork steps. Our chatbot should break processes into small steps and **send people to real humans for the hard cases.**

## 3. Looking up trusted data keeps answers truthful

**Shuster, K., Poff, S., Chen, M., Kiela, D., & Weston, J. (2021).** Retrieval Augmentation Reduces Hallucination in Conversation. *Findings of the Association for Computational Linguistics: EMNLP 2021*, 3784–3803. https://doi.org/10.18653/v1/2021.findings-emnlp.320

- **What it studied:** chatbots that answer from memory, compared with chatbots that first look up trusted information (retrieval) and then answer.
- **What it found:** retrieval cut made-up facts ("hallucinations") **by more than 60%**, and the chatbots stayed just as good at conversation.
- **What it means for us:** this is why the chatbot uses **Closed RAG**. It looks up O\*NET and our other trusted sources first, shows them, and says "I don't have that" when the data is missing. Retrieval reduces errors but doesn't remove them, so we still test answers against the source data.

## 4. AI can steer people into lower-paying jobs based on who they are

**Salinas, A., Shah, P. V., Huang, Y., McCormack, R., & Morstatter, F. (2023).** The Unequal Opportunities of Large Language Models: Revealing Demographic Bias through Job Recommendations. *Proceedings of EAAMO '23.* https://arxiv.org/abs/2308.02053

- **What it studied:** the researchers asked ChatGPT and LLaMA for job ideas for a "recently laid-off friend," changing only the friend's gender or nationality.
- **What it found:** both models showed bias. They **suggested low-paying jobs for Mexican workers** and **secretarial roles for women** more often.
- **What it means for us:**
  - The chatbot **never asks for race, gender, nationality or income**, and career matches come only from a person's interests and skills.
  - We **copy their test**: ask the same question with different backgrounds mentioned, then check that the careers suggested stay the same.

## 5. Designing for people with ADHD and learning differences

**W3C (2021).** Making Content Usable for People with Cognitive and Learning Disabilities. *W3C Working Group Note.* https://www.w3.org/TR/coga-usable/

- **What it is:** the W3C's guide for people with attention, memory, reading and learning differences.
- **What we take from it:**
  - Use clear, common words, and explain any hard ones.
  - Give one step at a time.
  - Don't make people remember things.
  - Help people avoid and fix mistakes.
  - Make help easy to find.

  These match our personas' needs and the Readability Jig. The app also meets **WCAG 2.2 AA**.

---

## From research to design

| Finding | Design decision |
|---|---|
| Information and help with the steps matter most, especially for low-income students (Mulhern) | Explain the steps for college, financial aid and training, not just careers. Start with the "people with no guidance" audience |
| People drop off at paperwork steps, and a chatbot helps (Page & Gehlbach) | Break processes into small steps, end each answer with one next step, and offer "Save my plan" |
| A chatbot can't handle everything (Page & Gehlbach) | Send people to humans: free nonprofits, job centers, school counselors |
| Retrieval cuts made-up facts (Shuster et al.) | Closed RAG, a source on every answer, and "I don't have that" instead of guessing |
| AI can steer by background (Salinas et al.) | Never ask about background, match only on interests and skills, and run a bias test before launch |
| People with ADHD and learning differences need clear, step-by-step content (W3C) | Plain language, one question at a time, up to 3 options, readable text settings, WCAG 2.2 AA |

## Limits

- **Page & Gehlbach studied one university's chatbot in 2017,** before today's AI. It shows guidance by chatbot can work, not that every chatbot will.
- **Mulhern studied human counselors.** A chatbot can give information and help with steps, but not everything a person can. That's why ours connects people to humans.
- **Salinas et al. tested 2023 versions of ChatGPT and LLaMA.** Newer models may behave differently, which is why we run our own bias test.
- **We still need interviews** with real people like our personas (see [user personas](user-personas.md)).

## References

- American School Counselor Association. (2025). *Student-to-school-counselor ratio 2023-2024.* https://schoolcounselor.org/getmedia/1282baef-9128-44cf-8b4b-63fa5cfda2b6/pr_ratios-23-24.pdf
- Mulhern, C. (2023). Beyond teachers: Estimating individual school counselors' effects on educational attainment. *American Economic Review, 113*(11), 2846–2893. https://doi.org/10.1257/aer.20200847
- Page, L. C., & Gehlbach, H. (2017). How an artificially intelligent virtual assistant helps students navigate the road to college. *AERA Open, 3*(4). https://doi.org/10.1177/2332858417749220
- Salinas, A., Shah, P. V., Huang, Y., McCormack, R., & Morstatter, F. (2023). The unequal opportunities of large language models: Revealing demographic bias through job recommendations. In *Proceedings of the 3rd ACM Conference on Equity and Access in Algorithms, Mechanisms, and Optimization (EAAMO '23).* https://arxiv.org/abs/2308.02053
- Shuster, K., Poff, S., Chen, M., Kiela, D., & Weston, J. (2021). Retrieval augmentation reduces hallucination in conversation. In *Findings of the Association for Computational Linguistics: EMNLP 2021* (pp. 3784–3803). https://doi.org/10.18653/v1/2021.findings-emnlp.320
- W3C. (2021). *Making content usable for people with cognitive and learning disabilities* (Working Group Note). https://www.w3.org/TR/coga-usable/
