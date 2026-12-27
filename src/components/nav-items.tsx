import type { Route } from "next";
import type { Tone } from "@/components/tones";

export type NavItem = {
  href: Route;
  label: string;
  icon: React.ReactNode;
  /** The accent of a pillar. Other screens have none. */
  tone?: Tone;
};

/** The daily modules: the sidebar and the mobile tab bar, which has room for five. */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/",
    label: "Today",
    icon: <path d="M20.5 11.5a8.5 8.5 0 1 1-4.3-6.9M8.5 11.5l3 3 8.5-9" />,
  },
  {
    href: "/hygiene",
    label: "Hygiene",
    tone: "hygiene",
    icon: <path d="M12 3s6.5 6.4 6.5 11a6.5 6.5 0 0 1-13 0C5.5 9.4 12 3 12 3Z" />,
  },
  {
    href: "/build",
    label: "Build",
    tone: "build",
    icon: <path d="m7.5 7.5-4.5 4.5 4.5 4.5M16.5 7.5l4.5 4.5-4.5 4.5M13.8 5l-3.6 14" />,
  },
  {
    href: "/fuel",
    label: "Fuel",
    tone: "protein",
    icon: <path d="M7.5 3v18M4 3v5a3.5 3.5 0 0 0 7 0V3M17.5 21V3c-2.4 1.6-3.5 4.7-3.5 9h3.5" />,
  },
  {
    href: "/wardrobe",
    label: "Wardrobe",
    tone: "wardrobe",
    icon: (
      <path d="M9.8 6A2.2 2.2 0 1 1 12 8.2V10m0 0 8.7 6.3a1 1 0 0 1-.6 1.7H3.9a1 1 0 0 1-.6-1.7L12 10Z" />
    ),
  },
];

/** Less frequent screens: the sidebar, and on mobile the top of Today and the page footer. */
export const SECONDARY_ITEMS: readonly NavItem[] = [
  {
    href: "/review",
    label: "Review",
    icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: (
      <path d="M4 7h9m4 0h3M4 17h3m4 0h9M15 4.7a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6ZM9 14.7a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6Z" />
    ),
  },
];
