import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { generateText } from 'ai';

import {
  CRISIS_REPLY,
  cleanInput,
  fixCareerNames,
  hasSourceTagIfNeeded,
  isCrisis,
  numbersMatchContext,
  scrubPersonalInfo,
  searchQueryFrom,
  stripUnknownTags,
} from './guardrails';
import { SOURCES, type Career, buildContext, careerFacts, matchingMajors, searchCareers } from './retrieval';

// Free-tier model (decision 2026-12-05). Swap to 'anthropic/claude-haiku-5.5' if tests fail.
export const CHAT_MODEL = process.env.CHAT_MODEL || 'google/gemini-2.5-flash-lite';

let systemPrompt: string | null = null;
function getSystemPrompt(): string {
  systemPrompt ??= readFileSync(join(process.cwd(), 'prompts', 'system-prompt.md'), 'utf8');
  return systemPrompt;
}

export type Start = 'no_guidance' | 'undecided_student' | 'career_switcher';
const START_LABEL: Record<Start, string> = {
  no_guidance: '"I don\'t know where to start"',
  undecided_student: '"Help me pick a major"',
  career_switcher: '"I want to switch careers"',
};

export type Turn = { role: 'user' | 'assistant'; content: string };
export type ChatRequest = { message: string; history?: Turn[]; start?: Start; interests?: string[] };
export type ChatResponse = {
  reply: string;
  careers: Career[];
  sources: { tag: string; name: string; url: string }[];
  notice?: string;
  crisis?: boolean;
};

const RIASEC = ['Realistic', 'Investigative', 'Artistic', 'Social', 'Enterprising', 'Conventional'];

/** Runs one chat turn. Throws rate-limit errors so the route can ask the browser to wait. */
export async function runChat(req: ChatRequest): Promise<ChatResponse> {
  const raw = cleanInput(req.message);
  const { text: message, removed } = scrubPersonalInfo(raw);
  const notice = removed ? "I removed contact details from your message. You don't need to share personal information here." : undefined;
  const sources = Object.values(SOURCES).map(({ tag, name, url }) => ({ tag, name, url }));

  if (isCrisis(message)) return { reply: CRISIS_REPLY, careers: [], sources: [], crisis: true, notice };

  const interests = (req.interests ?? []).filter((i) => RIASEC.includes(i)).slice(0, 2);
  const history = (req.history ?? []).slice(-6).map((t) => ({ role: t.role, content: scrubPersonalInfo(cleanInput(t.content)).text }));

  // Search only with interests and skills, never background words (fairness rule).
  const lastUser = [...history].reverse().find((t) => t.role === 'user')?.content ?? '';
  const query = searchQueryFrom(`${message} ${message.split(' ').length < 6 ? lastUser : ''}`).trim();
  const { codes } = await searchCareers(query, 10);
  const shortlist = codes.slice(0, 3);
  const [facts, majors] = await Promise.all([careerFacts(shortlist), matchingMajors(message)]);
  const context = buildContext(facts, majors, interests);

  const start = req.start ? `The person chose the starting point ${START_LABEL[req.start]}.\n\n` : '';
  const { text } = await generateText({
    model: CHAT_MODEL,
    system: getSystemPrompt(),
    messages: [
      ...history,
      { role: 'user', content: `${start}CONTEXT (the only facts you may use):\n${context}\n\nTHE PERSON'S MESSAGE:\n${message}` },
    ],
    temperature: 0.2,
    maxOutputTokens: 400,
    maxRetries: 0,
  });

  // The model marks replies where the found careers don't fit the message.
  const hideCards = /\[NO_CARDS\]/i.test(text);
  // Plain text only: remove any markdown the model adds anyway.
  const plain = text.replace(/\[NO_CARDS\]/gi, '').replace(/\*\*|__|`/g, '').replace(/^#+\s*/gm, '').trim();
  let reply = stripUnknownTags(plain, Object.values(SOURCES).map((s) => s.tag));
  // Career names must match the cards (from the database) letter for letter.
  const names = fixCareerNames(reply, facts.map((f) => f.career.title));
  if (names.fixed.length) console.warn('Fixed career names in reply:', names.fixed);
  reply = names.text;
  // Output checks: no numbers that aren't in CONTEXT, and numbers must carry a source.
  if (!numbersMatchContext(reply, context) || !hasSourceTagIfNeeded(reply)) {
    reply = facts.length
      ? `Here are careers that match what you shared ${SOURCES.onet.tag}. Each card shows the training it usually takes and the national median pay ${SOURCES.bls.tag}. Next step: choose a career to see how people get there.`
      : "I don't have that information. A school counselor or an American Job Center can help in person. Next step: tell me something you enjoy doing, and I'll show careers that fit.";
  }

  // Show cards only when the reply is actually about them: it cites a source or
  // names one of the careers. Refusals and off-topic replies do neither.
  const lower = reply.toLowerCase();
  const namesCareer = facts.some((f) => f.career.title.toLowerCase().split(/[^a-z]+/).some((w) => w.length >= 5 && lower.includes(w)));
  const showCards = !hideCards && (/\[S\d+\]/.test(reply) || namesCareer);
  return { reply, careers: showCards ? facts.map((f) => f.career) : [], sources, notice };
}
