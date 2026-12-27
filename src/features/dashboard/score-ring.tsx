/** A null score means there is nothing to show yet. */
type Props = { score: number | null; note: string };

export function ScoreRing({ score, note }: Props) {
  return (
    <section className="flex items-center gap-4">
      <div
        role="img"
        aria-label={score === null ? "Daily Execution Score: no data" : `Daily Execution Score: ${score}%`}
        className="relative size-20 shrink-0 lg:size-24"
      >
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill="none" strokeWidth="9" className="stroke-white/10" />
          {/* Left out at zero, where a round cap would still draw a dot. */}
          {score !== null && score > 0 && (
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${score} 100`}
              className="stroke-day transition-[stroke-dasharray,stroke] duration-500 motion-reduce:transition-none"
            />
          )}
        </svg>
        <span className="absolute inset-0 grid place-items-center text-xl font-bold font-stretch-semi-condensed lg:text-2xl">
          {score === null ? "–" : `${score}%`}
        </span>
      </div>
      <div>
        <h2 className="font-semibold">Daily Execution Score</h2>
        <p className="mt-0.5 text-sm text-pretty text-secondary">{note}</p>
      </div>
    </section>
  );
}
