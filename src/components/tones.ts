/** Accent colors. Each pillar keeps its own, so a color always means the same thing. */
export const TONES = {
  hygiene: {
    badge: "bg-hygiene/12 text-hygiene",
    bar: "bg-hygiene",
    check: "checked:border-hygiene checked:bg-hygiene",
  },
  build: {
    badge: "bg-build/12 text-build",
    bar: "bg-build",
    check: "checked:border-build checked:bg-build",
  },
  protein: {
    badge: "bg-protein/12 text-protein",
    bar: "bg-protein",
    check: "checked:border-protein checked:bg-protein",
  },
  carbs: {
    badge: "bg-carbs/12 text-carbs",
    bar: "bg-carbs",
    check: "checked:border-carbs checked:bg-carbs",
  },
  wardrobe: {
    badge: "bg-wardrobe/12 text-wardrobe",
    bar: "bg-wardrobe",
    check: "checked:border-wardrobe checked:bg-wardrobe",
  },
};

export type Tone = keyof typeof TONES;
