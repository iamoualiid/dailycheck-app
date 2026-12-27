import { useId } from "react";
import { pillClass } from "@/components/ui-styles";

type Props<T extends string> = {
  legend: string;
  value: T | null;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
  /** As narrow as its labels instead of filling the row. */
  isCompact?: boolean;
};

export function SegmentedControl<T extends string>({
  legend,
  value,
  options,
  onChange,
  disabled,
  isCompact = false,
}: Props<T>) {
  const name = useId();
  return (
    <fieldset
      disabled={disabled}
      className={`grid grid-flow-col gap-1 rounded-xl border border-line-soft bg-nested p-1 ${
        isCompact ? "shrink-0" : "auto-cols-fr"
      }`}
    >
      <legend className="sr-only">{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className={`${pillClass} rounded-lg`}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
