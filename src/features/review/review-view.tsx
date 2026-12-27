"use client";

import { cardClass, emptyClass } from "@/components/ui-styles";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import { RemoteStatus } from "@/components/remote-status";
import { loadReview } from "@/features/review/data";
import { getWeeklyReview } from "@/features/review/weekly-review";
import { useToday } from "@/lib/use-now";
import { useRemoteData } from "@/lib/use-remote-data";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });
const formatDate = (dateKey: string) => dateFormat.format(new Date(`${dateKey}T12:00:00`));

export function ReviewView() {
  const remote = useRemoteData(useToday(), loadReview);
  const review = remote.data && getWeeklyReview(remote.data);

  return (
    <div className="grid gap-5">
      <PageHeader
        href="/review"
        title="Weekly review"
        intro={
          review
            ? review.dayCount === 1
              ? `Only ${formatDate(review.from)} so far. Today counts once it's over.`
              : `${formatDate(review.from)} to ${formatDate(review.to)}. Today counts once it's over.`
            : "Your last seven finished days."
        }
      />
      <RemoteStatus sources={[remote]} />
      {remote.data && !review && <p className={emptyClass}>No finished days yet. Come back tomorrow.</p>}
      {review && (
        <>
          <section className={cardClass}>
            <div className="relative pl-4 before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-full before:bg-primary">
              <h2 className="text-sm font-medium text-secondary">Focus for next week</h2>
              <p className="mt-0.5 max-w-[40ch] text-xl leading-snug font-bold font-stretch-semi-condensed text-pretty lg:text-2xl">
                {review.focus}
              </p>
            </div>
          </section>

          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            <Stat label="Average score" value={`${review.averageScore}%`} />
            <Stat label="Built" value={`${review.totalMinutes} min`} />
            <Stat label="Protein hit" value={`${review.proteinHits} of ${review.dayCount} days`} />
            <Stat label="Carbs hit" value={`${review.carbsHits} of ${review.dayCount} days`} />
          </dl>

          <div className="grid items-start gap-5 lg:grid-cols-2">
            <section className={cardClass}>
              <h2 className="font-semibold">Minutes per project</h2>
              {review.minutesByProject.length > 0 ? (
                <ul className="mt-3 grid gap-3">
                  {review.minutesByProject.map(({ id, name, minutes }) => (
                    <li key={id} className="grid gap-1.5">
                      <div className="flex justify-between gap-3 text-sm">
                        <span className="wrap-anywhere">{name}</span>
                        <span className="shrink-0 font-medium">{minutes} min</span>
                      </div>
                      <ProgressBar
                        value={minutes / review.totalMinutes}
                        label={`${name}, share of build time`}
                        tone="build"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-secondary">No sessions logged.</p>
              )}
            </section>
            <section className={cardClass}>
              <h2 className="font-semibold">Most missed hygiene item</h2>
              <p className="mt-1 text-sm text-secondary">
                {review.mostMissed
                  ? `${review.mostMissed.name}: missed ${review.mostMissed.missed} of ${review.mostMissed.due} times it was due.`
                  : "Nothing missed."}
              </p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={cardClass}>
      <dt className="text-sm text-secondary">{label}</dt>
      <dd className="mt-1 text-2xl leading-tight font-bold font-stretch-semi-condensed">{value}</dd>
    </div>
  );
}
