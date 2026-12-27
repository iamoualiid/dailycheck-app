import type { Metadata } from "next";
import { HygieneView } from "@/features/hygiene/hygiene-view";

export const metadata: Metadata = { title: "Hygiene" };

export default function HygienePage() {
  return <HygieneView />;
}
