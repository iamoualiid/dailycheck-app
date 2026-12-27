import type { Directive } from "@/features/assistant/directive";

/** Null while the day is loading. */
export function DirectiveLine({ directive }: { directive: Directive | null }) {
  return (
    <section
      aria-label="Directive"
      className="relative min-h-14 pl-4 before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-full before:bg-day before:transition-colors before:duration-500 motion-reduce:before:transition-none"
    >
      <p className="text-sm font-medium text-secondary">{directive?.label}</p>
      <p
        aria-live="polite"
        className="mt-0.5 max-w-[40ch] text-xl leading-snug font-bold font-stretch-semi-condensed text-pretty lg:text-2xl"
      >
        {directive?.text}
      </p>
    </section>
  );
}
