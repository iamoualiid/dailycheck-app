import { inputClass } from "@/components/ui-styles";

type FieldProps = { label: string; value: string; onChange: (value: string) => void };

type TextFieldProps = FieldProps & {
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  error?: string | null;
};

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  required,
  maxLength,
  error,
}: TextFieldProps) {
  return (
    <div>
      <label className="text-sm font-medium">
        {label}
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          className={inputClass}
        />
      </label>
      {error && (
        <p role="alert" className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

type NumberFieldProps = FieldProps & {
  min?: number;
  max: number;
  /** Below 1 allows decimals. */
  step?: number;
};

export function NumberField({ label, value, onChange, min = 0, max, step = 1 }: NumberFieldProps) {
  return (
    <label className="text-sm font-medium">
      {label}
      <input
        type="number"
        inputMode={step < 1 ? "decimal" : "numeric"}
        step={step}
        min={min}
        max={max}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

/** The value is HH:MM. */
export function TimeField({ label, value, onChange }: FieldProps) {
  return (
    <label className="text-sm font-medium">
      {label}
      <input
        type="time"
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

export type Option<T extends string> = { value: T; label: string };

type SelectFieldProps<T extends string> = {
  label: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
};

export function SelectField<T extends string>({ label, value, options, onChange }: SelectFieldProps<T>) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select
        value={value}
        onChange={(event) => {
          const chosen = options.find((option) => option.value === event.target.value);
          if (chosen) onChange(chosen.value);
        }}
        className={inputClass}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

type NameClash = { name: string; existing: readonly { id: string; name: string }[]; ownId?: string };

/** Names are unique per list in the database. Catch a clash before saving. */
export function getNameError({ name, existing, ownId }: NameClash): string | null {
  const isTaken = existing.some((row) => row.id !== ownId && row.name === name.trim());
  return isTaken ? "This name is already used." : null;
}
