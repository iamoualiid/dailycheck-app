import { TONES, type Tone } from "@/components/tones";

type Props = { checked: boolean; onChange: (checked: boolean) => void; tone: Tone };

/** Place it inside a label, which makes the whole row tappable. */
export function Checkbox({ checked, onChange, tone }: Props) {
  return (
    <span className="relative grid size-7 shrink-0 place-items-center">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className={`peer absolute inset-0 cursor-pointer appearance-none rounded-lg border-2 border-control bg-nested transition-colors duration-150 motion-reduce:transition-none ${TONES[tone].check}`}
      />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="pointer-events-none relative size-5 scale-50 text-canvas opacity-0 transition-all duration-200 [stroke-dashoffset:1] peer-checked:scale-100 peer-checked:opacity-100 peer-checked:[stroke-dashoffset:0] motion-reduce:transition-none"
      >
        <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} />
      </svg>
    </span>
  );
}
