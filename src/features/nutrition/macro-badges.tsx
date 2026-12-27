import { Badge } from "@/components/badge";
import type { Macros } from "@/features/nutrition/progress";

/** Protein and carbs side by side, always in the same two colors. */
export function MacroBadges({ protein_g, carbs_g }: Macros) {
  return (
    <p className="mt-1.5 flex flex-wrap gap-1.5">
      <Badge tone="protein">{protein_g} g protein</Badge>
      <Badge tone="carbs">{carbs_g} g carbs</Badge>
    </p>
  );
}
