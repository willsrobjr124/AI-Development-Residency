import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { generateText } from 'ai';

import {
  CRISIS_REPLY,
  cleanInput,
  durationsMatchContext,
  fixCareerNames,
  hasSourceTagIfNeeded,
  isCrisis,
  keepOneQuestion,
  numbersMatchContext,
  scrubPersonalInfo,
  searchQueryFrom,
  shortenReply,
  stripUnknownTags,
} from './guardrails';
import { SOURCES, type Career, type Facts, buildContext, careerFacts, matchingMajors, searchCareers } from './retrieval';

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

/** What happened behind one chat turn. Used by the test runner (scripts/run-evals.ts). */
export type ChatDetails = {
  response: ChatResponse;
  /** The facts sent to the AI, in shortlist order. */
  facts: Facts[];
  context: string;
  /** False when the meaning search was busy and word search was used instead. */
  searchedByMeaning: boolean;
  /** True when an output check replaced the AI's reply with the safe fallback. */
  usedFallback: boolean;
};

/** Runs one chat turn. Throws rate-limit errors so the route can ask the browser to wait. */
export async function runChat(req: ChatRequest): Promise<ChatResponse> {
  return (await runChatDetailed(req)).response;
}

export async function runChatDetailed(req: ChatRequest): Promise<ChatDetails> {
  const raw = cleanInput(req.message);
  const { text: message, removed } = scrubPersonalInfo(raw);
  const notice = removed ? "I removed contact details from your message. You don't need to share personal information here." : undefined;
  const sources = Object.values(SOURCES).map(({ tag, name, url }) => ({ tag, name, url }));

  if (isCrisis(message)) {
    const response = { reply: CRISIS_REPLY, careers: [], sources: [], crisis: true, notice };
    return { response, facts: [], context: '', searchedByMeaning: false, usedFallback: false };
  }

  const interests = (req.interests ?? []).filter((i) => RIASEC.includes(i)).slice(0, 2);
  const history = (req.history ?? []).slice(-6).map((t) => ({ role: t.role, content: scrubPersonalInfo(cleanInput(t.content)).text }));

  // Search only with interests and skills, never background words (fairness rule).
  const lastUser = [...history].reverse().find((t) => t.role === 'user')?.content ?? '';
  const query = searchQueryFrom(`${message} ${message.split(' ').length < 6 ? lastUser : ''}`).trim();
  const { codes, usedMeaning } = await searchCareers(query, 10);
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
  // One question per message.
  reply = keepOneQuestion(reply);
  // Output checks: no numbers or lengths of time that aren't in CONTEXT, and numbers must carry a source.
  const usedFallback = !numbersMatchContext(reply, context) || !durationsMatchContext(reply, context) || !hasSourceTagIfNeeded(reply);
  if (usedFallback) {
    reply = facts.length
      ? `Here are careers that match what you shared ${SOURCES.onet.tag}. Each card shows the training it usually takes and the national median pay ${SOURCES.bls.tag}. Next step: choose a career to see how people get there.`
      : "I don't have that information. A school counselor or an American Job Center can help in person. Next step: tell me something you enjoy doing, and I'll show careers that fit.";
  }

  // Show cards when the reply is about them (it cites a source or names one of the
  // careers), or when the person asked for careers and the AI didn't decline.
  // The AI sometimes asks a follow-up question without naming the careers it was
  // given; the cards still answer what the person asked. Refusals show no cards.
  const lower = reply.toLowerCase();
  const namesCareer = facts.some((f) => f.career.title.toLowerCase().split(/[^a-z]+/).some((w) => w.length >= 5 && lower.includes(w)));
  const asksForCareers = /\b(jobs?|careers?|majors?|work|fit me)\b/i.test(message);
  const declines = /\bI (don'?t have information|can'?t|cannot|won'?t)\b/i.test(reply);
  const showCards = !hideCards && (/\[S\d+\]/.test(reply) || namesCareer || (asksForCareers && !declines));
  // Under 120 words: long replies point to the cards instead of repeating them.
  reply = shortenReply(reply, showCards && facts.length > 0);
  const response = { reply, careers: showCards ? facts.map((f) => f.career) : [], sources, notice };
  return { response, facts, context, searchedByMeaning: usedMeaning, usedFallback };
}
