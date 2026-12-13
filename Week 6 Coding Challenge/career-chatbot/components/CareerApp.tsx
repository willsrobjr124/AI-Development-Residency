'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import CareerCard, { type Career } from './CareerCard';
import ThisOrThat, { type InterestType, type Scores, describe, scorePick, topInterests } from './ThisOrThat';

type Start = 'no_guidance' | 'undecided_student' | 'career_switcher';
type Source = { tag: string; name: string; url: string };
type Message = {
  id: number;
  role: 'you' | 'guide';
  text: string;
  careers?: Career[];
  sources?: Source[];
  notice?: string;
  quickReplies?: string[];
};
type Pending = { text: string; attempt: number; startedAt: number; expectedMs: number };
type Answer = Omit<Message, 'id' | 'role'>;

const STARTS: { id: Start; title: string; sub: string; first: string; replies: string[] }[] = [
  {
    id: 'no_guidance',
    title: "I don't know where to start",
    sub: "We'll figure it out together",
    first: "Let's start simple. What's something you enjoy doing, at school, at work or for fun? If you'd rather not type, try \"This or that?\" below.",
    replies: ['Try This or that?'],
  },
  {
    id: 'undecided_student',
    title: 'Help me pick a major',
    sub: 'See where each major leads',
    first: 'What subjects or activities do you enjoy most? You can also name a major or a career you\'re curious about.',
    replies: ['Where can a psychology major lead?', 'Try This or that?'],
  },
  {
    id: 'career_switcher',
    title: 'I want to switch careers',
    sub: 'Find careers that use skills you already have',
    first: 'What do you do in a normal week at your current job? Describe a few tasks, and I\'ll find careers that use those skills.',
    replies: ['Try This or that?'],
  },
];

const Chevron = () => (
  <svg className="chevron" width="10" height="16" viewBox="0 0 10 16" aria-hidden="true" focusable="false">
    <path d="M2 2l6 6-6 6" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const WAIT_PANEL_AFTER_MS = 2500;
const MAX_ATTEMPTS = 5;

export default function CareerApp() {
  const [start, setStart] = useState<Start | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState<Pending | null>(null);
  const [showWait, setShowWait] = useState(false);
  const [ready, setReady] = useState<Answer | null>(null);
  const [now, setNow] = useState(Date.now());
  const [scores, setScores] = useState<Scores>({});
  const [picks, setPicks] = useState(0);
  const [pairIndex, setPairIndex] = useState(0);
  const [pickedWhileWaiting, setPickedWhileWaiting] = useState(false);
  const [thisOrThatOpen, setThisOrThatOpen] = useState(false);
  const nextId = useRef(1);
  const lastAnswerRef = useRef<HTMLDivElement>(null);
  const focusAnswer = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = useCallback((m: Omit<Message, 'id'>) => setMessages((prev) => [...prev, { ...m, id: nextId.current++ }]), []);

  // Latest values for async callbacks (a reply can arrive long after it was sent).
  const showWaitRef = useRef(showWait);
  const pickedRef = useRef(pickedWhileWaiting);
  useEffect(() => {
    showWaitRef.current = showWait;
    pickedRef.current = pickedWhileWaiting;
  }, [showWait, pickedWhileWaiting]);

  // Move focus to a newly shown answer only when the person asked for it.
  useEffect(() => {
    if (focusAnswer.current) {
      lastAnswerRef.current?.focus();
      focusAnswer.current = false;
    }
  }, [messages]);

  // Calm progress: updates every 5 seconds while waiting.
  useEffect(() => {
    if (!pending) return;
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, [pending]);

  const deliver = useCallback(
    (answer: Answer, waitedVisibly: boolean) => {
      if (waitedVisibly && pickedRef.current) {
        setReady(answer); // no sudden jump: the person chooses when to see it
      } else {
        add({ role: 'guide', ...answer });
        setShowWait(false);
      }
    },
    [add],
  );

  const send = useCallback(
    async (text: string, attempt = 1, startedAt = Date.now()) => {
      const history = messages.slice(-6).map((m) => ({ role: m.role === 'you' ? 'user' : 'assistant', content: m.text }));
      setPending({ text, attempt, startedAt, expectedMs: 8000 });
      const waitTimer = setTimeout(() => setShowWait(true), WAIT_PANEL_AFTER_MS);
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, history, start, interests: topInterests(scores, picks) }),
        });
        clearTimeout(waitTimer);
        const data = await res.json().catch(() => ({}));
        if (res.status === 503 && data.error === 'busy' && attempt < MAX_ATTEMPTS) {
          // The AI is busy: keep the message in line and resend it on its own.
          const waitS = Number(data.retryAfter) || 60;
          setShowWait(true);
          setPending({ text, attempt, startedAt, expectedMs: Date.now() - startedAt + waitS * 1000 + 6000 });
          setTimeout(() => send(text, attempt + 1, startedAt), waitS * 1000);
          return;
        }
        setPending(null);
        if (!res.ok) {
          const msg =
            data.error === 'limit'
              ? data.message
              : "Something went wrong on our side, and I couldn't answer. Your message is still in the box, so you can send it again.";
          if (data.error !== 'limit') setInput(text);
          deliver({ text: msg }, showWaitRef.current);
          return;
        }
        deliver(
          {
            text: data.reply,
            careers: data.careers,
            sources: data.careers?.length ? data.sources : undefined,
            notice: data.notice,
            quickReplies: data.careers?.length ? ['Show careers that need less school', 'Try This or that?'] : undefined,
          },
          showWaitRef.current,
        );
      } catch {
        clearTimeout(waitTimer);
        setPending(null);
        setInput(text);
        deliver({ text: "I couldn't reach the server. Check your connection. Your message is still in the box, so you can send it again." }, showWaitRef.current);
      }
    },
    [messages, start, scores, picks, deliver],
  );

  const submit = (text: string) => {
    const t = text.trim();
    if (!t || pending || ready) return;
    if (t === 'Try This or that?') {
      setThisOrThatOpen(true);
      return;
    }
    setPickedWhileWaiting(false);
    add({ role: 'you', text: t });
    setInput('');
    void send(t);
  };

  const pick = (choice: 'a' | 'b' | 'both' | 'skip') => {
    setScores((s) => scorePick(s, pairIndex, choice));
    if (choice !== 'skip') setPicks((p) => p + 1);
    setPairIndex((i) => i + 1);
    if (pending || ready) {
      setPickedWhileWaiting(true);
      pickedRef.current = true;
    }
  };

  const showAnswer = () => {
    if (!ready) return;
    focusAnswer.current = true;
    add({ role: 'guide', ...ready });
    setReady(null);
    setShowWait(false);
  };

  const seeCareersFromPicks = async () => {
    const top = topInterests(scores, picks) as InterestType[];
    setThisOrThatOpen(false);
    const { label } = describe(top);
    add({ role: 'you', text: `Show me careers that fit my picks (mostly ${label}).` });
    try {
      const res = await fetch('/api/interests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ interests: top }) });
      const data = await res.json();
      if (!res.ok) throw new Error();
      focusAnswer.current = true;
      add({
        role: 'guide',
        text: `These careers fit people who are mostly ${label} [S1]. Each card shows the training it usually takes and the national median pay [S2]. Next step: choose a career to see how people get there.`,
        careers: data.careers,
        sources: data.sources,
        quickReplies: ['Show careers that need less school'],
      });
    } catch {
      add({ role: 'guide', text: "I couldn't load careers just now. Please try again in a moment." });
    }
  };

  const restart = () => {
    setStart(null);
    setMessages([]);
    setInput('');
    setPending(null);
    setShowWait(false);
    setReady(null);
    setScores({});
    setPicks(0);
    setThisOrThatOpen(false);
  };

  // ---------- Welcome ----------
  if (!start) {
    return (
      <main className="app">
        <div className="page">
          <p className="brand">Career Pathways</p>
          <h1 className="title">Find a career path that fits you</h1>
          <p className="body-secondary">Free help, one step at a time. Every answer shows where its facts come from.</p>
          <h2 className="headline">Where do you want to start?</h2>
          <ul className="list">
            {STARTS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  className="row"
                  onClick={() => {
                    setStart(s.id);
                    add({ role: 'guide', text: s.first, quickReplies: s.replies });
                  }}
                >
                  <span className="row-text">
                    <span className="headline">{s.title}</span>
                    <span className="row-sub">{s.sub}</span>
                  </span>
                  <Chevron />
                </button>
              </li>
            ))}
          </ul>
          <p className="footnote">No account needed. Nothing you type is saved.</p>
          <p className="footnote" style={{ marginTop: 'auto' }}>
            Career facts from the O*NET 31.0 Database (U.S. Department of Labor), BLS Employment Projections and NCES. This is an AI guide, not a
            counselor. It gives information, not financial or legal advice.
          </p>
        </div>
      </main>
    );
  }

  // ---------- This or that? (full view) ----------
  if (thisOrThatOpen) {
    return (
      <main className="app">
        <div className="topbar">
          <h1>This or that?</h1>
          <button type="button" className="link-btn" onClick={() => setThisOrThatOpen(false)}>
            Done
          </button>
        </div>
        <div className="page" style={{ paddingTop: 8 }}>
          <p className="body-secondary">Choose the one that sounds better to you. There are no wrong answers.</p>
          <ThisOrThat pairIndex={pairIndex} scores={scores} picks={picks} onPick={pick} onSeeCareers={seeCareersFromPicks} />
        </div>
      </main>
    );
  }

  // ---------- Chat ----------
  const progress = pending ? Math.min(95, Math.round(((now - pending.startedAt) / pending.expectedMs) * 100 / 10) * 10) : 100;
  const lastGuideId = [...messages].reverse().find((m) => m.role === 'guide')?.id;
  return (
    <main className="app">
      <div className="topbar">
        <h1>Career Pathways</h1>
        <button type="button" className="link-btn" onClick={restart}>
          Start over
        </button>
      </div>

      <div className="log" role="log" aria-label="Conversation">
        {messages.map((m) => (
          <div
            key={m.id}
            ref={m.id === lastGuideId ? lastAnswerRef : undefined}
            tabIndex={m.id === lastGuideId ? -1 : undefined}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            {m.notice && <p className="notice">{m.notice}</p>}
            <p className={`bubble ${m.role === 'you' ? 'bubble-you' : 'bubble-guide'}`}>
              <span className="visually-hidden">{m.role === 'you' ? 'You said: ' : 'Guide: '}</span>
              {m.text}
            </p>
            {m.careers?.map((c) => (
              <CareerCard key={c.code} career={c} onChoose={(career) => submit(`How do people become ${career.title}?`)} />
            ))}
            {m.sources && (
              <p className="sources">
                Pay is the national median for 2025 and can be different where you live. Sources:{' '}
                {m.sources.map((s, i) => (
                  <span key={s.tag}>
                    {i > 0 && '; '}
                    {s.tag}{' '}
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.name}
                    </a>
                  </span>
                ))}
              </p>
            )}
            {m.quickReplies && m.id === lastGuideId && !pending && !ready && (
              <div className="chips">
                {m.quickReplies.map((q) => (
                  <button key={q} type="button" className="chip" onClick={() => submit(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {(showWait || ready) && (
          <section className="panel" aria-labelledby="wait-title">
            <h2 id="wait-title" className="headline" aria-live="polite">
              {ready ? 'Your answer is ready.' : "I'm putting your answer together."}
            </h2>
            <p className="body-secondary" style={{ fontSize: 15 }}>
              {ready ? 'Finish this pair if you like. Choose "Show my answer" when you\'re ready.' : 'It takes about a minute. While you wait, try this or that:'}
            </p>
            <div
              className="progress"
              role="progressbar"
              aria-label="Putting your answer together"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={ready ? 100 : progress}
              aria-valuetext={ready ? 'Ready' : 'About a minute'}
            >
              <div style={{ width: `${ready ? 100 : progress}%` }} />
            </div>
            <ThisOrThat compact pairIndex={pairIndex} scores={scores} picks={picks} onPick={pick} />
            {ready && (
              <button type="button" className="btn-primary" onClick={showAnswer}>
                Show my answer
              </button>
            )}
          </section>
        )}
      </div>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <label htmlFor="message" className="visually-hidden">
          Ask a question
        </label>
        <input
          id="message"
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question…"
          maxLength={1000}
          autoComplete="off"
          aria-describedby="privacy-note"
        />
        <button type="submit" className="send" aria-label="Send" disabled={!input.trim() || Boolean(pending) || Boolean(ready)}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d="M10 17V3M4 9l6-6 6 6" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <p id="privacy-note" className="footnote privacy-note">
          Please don&apos;t share your name or contact details. Chats aren&apos;t saved.
        </p>
      </form>
    </main>
  );
}
