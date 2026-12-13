export type Career = {
  code: string;
  title: string;
  task: string | null;
  training: string | null;
  pay: string | null;
  payGroup: string | null;
  growth: string | null;
  trainingUrl: string;
};

const Chevron = () => (
  <svg className="chevron" width="10" height="16" viewBox="0 0 10 16" aria-hidden="true" focusable="false">
    <path d="M2 2l6 6-6 6" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** One career in plain words. Facts come straight from the database, never from the AI. */
export default function CareerCard({ career, onChoose }: { career: Career; onChoose: (c: Career) => void }) {
  return (
    <article className="card" aria-label={career.title}>
      <button type="button" className="card-main" onClick={() => onChoose(career)}>
        <span className="card-title">
          <span>{career.title}</span>
          <Chevron />
        </span>
        {career.task && <span className="card-task">{career.task}</span>}
        <dl className="facts">
          {career.training && (
            <>
              <dt>Training</dt>
              <dd>{career.training}</dd>
            </>
          )}
          {career.pay && (
            <>
              <dt>Pay (2025)</dt>
              <dd>{career.pay}</dd>
            </>
          )}
        </dl>
        {career.pay && career.payGroup && (
          <span className="facts-note">BLS reports this pay for all {career.payGroup} jobs together.</span>
        )}
        <span className="visually-hidden">Choose to see how people get there.</span>
      </button>
      <div className="card-foot">
        <span className="tag">O*NET · BLS</span>
        <a href={career.trainingUrl} target="_blank" rel="noopener noreferrer">
          Find training<span className="visually-hidden"> for {career.title} on CareerOneStop (opens a new tab)</span>
        </a>
      </div>
    </article>
  );
}
