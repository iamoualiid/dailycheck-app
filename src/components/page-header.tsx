import type { Route } from "next";
import { ModuleIcon } from "@/components/module-icon";

type Props = { href: Route; title: string; intro: string; action?: React.ReactNode };

export function PageHeader({ href, title, intro, action }: Props) {
  return (
    <header>
      <div className="flex min-h-13 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <ModuleIcon href={href} />
          <h1 className="text-2xl leading-tight font-bold font-stretch-semi-condensed lg:text-3xl">{title}</h1>
        </div>
        {action}
      </div>
      <p className="mt-1.5 text-sm text-secondary">{intro}</p>
    </header>
  );
}
