import type { WardrobeCategory } from "@/types/database";

const ICONS: Record<WardrobeCategory, string> = {
  top: "M8.5 4 4 6 2.5 10.5l3 1V20h13v-8.5l3-1L20 6l-4.5-2a3.5 3.5 0 0 1-7 0Z",
  bottom: "M7 3h10l1.5 18h-4.5L12 10l-2 11H5.5L7 3ZM6.7 6.5h10.6",
  outerwear: "M9 3 4.5 5 3 20h4M15 3l4.5 2L21 20h-4M7 10v11h10V10M9 3l3 5 3-5M12 8v13",
  shoes: "M3 7v9.5h18V15c0-1.8-1.3-2.5-3.5-3-2.3-.5-4-1.8-5-4.5L9 9C7 9.8 4.5 9 3 7ZM3 19.5h18",
};

/** Rough perceived brightness, to keep the icon readable on any color. */
function isLight(hex: string): boolean {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  return red * 0.299 + green * 0.587 + blue * 0.114 > 140;
}

type Props = { category: WardrobeCategory; color: string | null };

/** Category icon on the item's color. A null color is an empty slot. */
export function Swatch({ category, color }: Props) {
  return (
    <span
      className={`grid size-12 shrink-0 place-items-center rounded-xl ${
        color === null
          ? "border border-dashed border-control text-muted"
          : `ring-1 ring-white/35 ring-inset ${isLight(color) ? "text-canvas" : "text-white"}`
      }`}
      style={color === null ? undefined : { backgroundColor: color }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-7"
      >
        <path d={ICONS[category]} />
      </svg>
    </span>
  );
}
