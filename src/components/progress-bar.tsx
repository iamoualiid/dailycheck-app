import { TONES, type Tone } from "@/components/tones";

type Props = { /** 0 to 1 */ value: number; label: string; tone: Tone };

export function ProgressBar({ value, label, tone }: Props) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="block h-2 overflow-hidden rounded-full bg-white/10"
    >
      <span
        className={`block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${TONES[tone].bar}`}
        style={{ width: `${percent}%` }}
      />
    </span>
  );
}
