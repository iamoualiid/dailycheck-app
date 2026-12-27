import { TONES, type Tone } from "@/components/tones";

type Props = { tone: Tone; children: React.ReactNode };

export function Badge({ tone, children }: Props) {
  return (
    <span className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-semibold ${TONES[tone].badge}`}>
      {children}
    </span>
  );
}
