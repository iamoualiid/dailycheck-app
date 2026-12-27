"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icon";
import type { NavItem } from "@/components/nav-items";

const STYLES = {
  tabs: {
    list: "mx-auto grid max-w-lg grid-cols-5",
    link: "min-h-16 flex-col justify-center gap-1 text-xs active:scale-[0.98]",
    icon: "rounded-full px-4 py-1 transition-colors duration-150 group-aria-[current=page]:bg-white/15 motion-reduce:transition-none",
  },
  sidebar: {
    list: "grid gap-1",
    link: "min-h-11 gap-3 rounded-xl px-3 hover:bg-nested hover:text-ink aria-[current=page]:bg-nested",
    icon: "",
  },
  footer: {
    list: "flex",
    link: "min-h-11 gap-2 rounded-xl px-3 text-sm hover:text-ink",
    icon: "",
  },
  icons: {
    list: "flex",
    link: "size-11 justify-center rounded-xl hover:bg-nested hover:text-ink active:scale-[0.98]",
    icon: "",
  },
};

type Props = { items: readonly NavItem[]; variant: keyof typeof STYLES };

export function NavLinks({ items, variant }: Props) {
  const pathname = usePathname();
  const styles = STYLES[variant];

  return (
    <ul className={styles.list}>
      {items.map(({ href, label, icon }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={`group flex items-center font-medium text-secondary transition-all duration-150 aria-[current=page]:font-semibold aria-[current=page]:text-ink motion-reduce:transition-none ${styles.link}`}
          >
            <span className={styles.icon}>
              <Icon>{icon}</Icon>
            </span>
            <span className={variant === "icons" ? "sr-only" : undefined}>{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
