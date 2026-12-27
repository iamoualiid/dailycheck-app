import type { Metadata } from "next";
import { BuildView } from "@/features/education/build-view";

export const metadata: Metadata = { title: "Build" };

export default function BuildPage() {
  return <BuildView />;
}
