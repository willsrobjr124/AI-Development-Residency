'use client';

import data from '@/content/this-or-that.json';

export type InterestType = keyof typeof data.types;
export type Scores = Partial<Record<InterestType, number>>;

const PAIRS = data.pairs;

/** The top one or two interest types once there are 3 or more picks. */
export function topInterests(scores: Scores, picks: number): InterestType[] {
  if (picks < 3) return [];
  const sorted = (Object.entries(scores) as [InterestType, number][]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (sorted.length === 0) return [];
  const top = [sorted[0][0]];
  if (sorted[1] && sorted[1][1] >= sorted[0][1] - 0.5) top.push(sorted[1][0]);
  return top;
}

export function describe(types: InterestType[]): { label: string; line: string } {
  const plain = types.map((t) => data.types[t].plain);
  return { label: plain.join(' and '), line: data.types[types[0]].describe };
}

type Props = {
  pairIndex: number;
  scores: Scores;
  picks: number;
  onPick: (choice: 'a' | 'b' | 'both' | 'skip') => void;
  compact?: boolean;
  onSeeCareers?: () => void;
};

/**
 * "This or that?": O*NET example activities, one pair at a time. Optional, no
 * timer, no score, no points. Answers stay in this conversation only.
 */
export default function ThisOrThat({ pairIndex, scores, picks, onPick, compact, onSeeCareers }: Props) {
  const pair = PAIRS[pairIndex % PAIRS.length];
  const top = topInterests(scores, picks);
  const result = top.length ? describe(top) : null;
  return (
    <div className="choices" role="group" aria-label="This or that? Choose the activity that sounds better to you">
      <button type="button" className={`choice${compact ? '' : ' large'}`} onClick={() => onPick('a')}>
        {pair.a.text}
      </button>
      <p className="or" aria-hidden="true">or</p>
      <button type="button" className={`choice${compact ? '' : ' large'}`} onClick={() => onPick('b')}>
        {pair.b.text}
      </button>
      <div className="pair-actions">
        <button type="button" className="btn-secondary" onClick={() => onPick('both')}>
          Both
        </button>
        <button type="button" className="btn-secondary" onClick={() => onPick('skip')}>
          Skip
        </button>
      </div>
      <p className="footnote">
        {compact ? 'Your choices help suggest careers. Nothing is saved.' : 'Choose as many as you like. Your choices help suggest careers. Nothing is saved.'}
      </p>
      <div aria-live="polite">
        {result && (
          <div className="sofar">
            <p className="headline">So far: mostly {result.label}</p>
            <p className="body-secondary" style={{ fontSize: 15 }}>{result.line}</p>
            <span className="tag">Interest types from O*NET</span>
          </div>
        )}
      </div>
      {!compact && result && onSeeCareers && (
        <button type="button" className="btn-primary" onClick={onSeeCareers}>
          See careers that fit
        </button>
      )}
    </div>
  );
}

export function scorePick(scores: Scores, pairIndex: number, choice: 'a' | 'b' | 'both' | 'skip'): Scores {
  const pair = PAIRS[pairIndex % PAIRS.length];
  const next = { ...scores };
  const add = (t: InterestType, n: number) => (next[t] = (next[t] ?? 0) + n);
  if (choice === 'a') add(pair.a.type as InterestType, 1);
  if (choice === 'b') add(pair.b.type as InterestType, 1);
  if (choice === 'both') {
    add(pair.a.type as InterestType, 0.5);
    add(pair.b.type as InterestType, 0.5);
  }
  return next;
}
