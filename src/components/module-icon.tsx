import type { Route } from "next";
import { Icon } from "@/components/icon";
import { NAV_ITEMS, SECONDARY_ITEMS } from "@/components/nav-items";
import { TONES } from "@/components/tones";

/** A screen's navigation icon on its accent color. */
export function ModuleIcon({ href }: { href: Route }) {
  const item = [...NAV_ITEMS, ...SECONDARY_ITEMS].find((entry) => entry.href === href);
  if (!item) return null;
  return (
    <span
      className={`grid size-9 shrink-0 place-items-center rounded-xl ${
        item.tone ? TONES[item.tone].badge : "bg-nested text-secondary"
      }`}
    >
      <Icon className="size-5">{item.icon}</Icon>
    </span>
  );
}
