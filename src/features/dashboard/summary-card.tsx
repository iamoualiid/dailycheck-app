import Link from "next/link";
import { ModuleIcon } from "@/components/module-icon";
import { ProgressBar } from "@/components/progress-bar";
import { cardClass, secondaryButtonClass } from "@/components/ui-styles";
import type { ModuleSummary } from "@/types/module-summary";

export type QuickAction = {
  label: string;
  /** Says what the label leaves out. */
  description?: string;
  disabled?: boolean;
  onClick: () => void;
};

type Props = ModuleSummary & {
  /** One tap from Today. The rest of the card opens the module. */
  quickAction: QuickAction | null;
};

export function SummaryCard({ title, href, headline, value, detail, bars, quickAction }: Props) {
  return (
    <article
      className={`${cardClass} relative flex flex-col gap-3 transition-colors duration-150 hover:border-white/20 motion-reduce:transition-none`}
    >
      <div className="flex min-h-9 items-center gap-2.5">
        <ModuleIcon href={href} />
        <h2 className="min-w-0 text-sm leading-tight font-semibold">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl">
            {title}
          </Link>
        </h2>
      </div>
      <p>
        {value !== null && (
          <span className="block text-3xl leading-tight font-bold font-stretch-semi-condensed">{value}</span>
        )}
        <span className="text-sm text-secondary">{detail}</span>
      </p>
      {bars.length > 0 && (
        <div className="grid gap-1.5">
          {bars.map((bar) => (
            <ProgressBar key={bar.label} {...bar} />
          ))}
        </div>
      )}
      <p className="line-clamp-2 text-sm wrap-anywhere text-soft">{headline}</p>
      {quickAction && (
        <button
          type="button"
          disabled={quickAction.disabled}
          onClick={quickAction.onClick}
          aria-label={quickAction.description}
          className={`${secondaryButtonClass} relative mt-auto leading-tight`}
        >
          <span className="line-clamp-2 wrap-anywhere">{quickAction.label}</span>
        </button>
      )}
    </article>
  );
}
