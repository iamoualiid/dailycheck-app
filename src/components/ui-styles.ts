/** Shared looks, so every screen has the same heights, corners and states. */

/** The shape without colors, for a button that has its own. */
export const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none motion-reduce:transition-none";

/** The one main action: Log, Save, Shuffle. */
export const primaryButtonClass = `${buttonClass} bg-primary px-5 font-bold text-on-primary hover:bg-primary-hover disabled:bg-nested disabled:text-muted`;

/** Cancel, Edit and one-tap chips. */
export const secondaryButtonClass = `${buttonClass} border border-line-strong bg-nested px-3.5 font-semibold text-soft hover:bg-nested-hover disabled:text-muted`;

/** Low-key actions inside a row or card. */
export const ghostButtonClass = `${buttonClass} px-3 font-semibold text-secondary hover:bg-nested hover:text-ink disabled:text-muted`;

export const dangerButtonClass = `${buttonClass} px-3 font-semibold text-danger hover:bg-danger-fill/12 disabled:text-muted`;

/** One option of a choice: a label around a hidden input, or a button with aria-pressed. */
export const pillClass =
  "focus-ring-within relative inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center px-3 text-center text-sm font-semibold text-secondary transition-all duration-150 active:scale-[0.98] has-checked:bg-ink has-checked:text-canvas aria-pressed:bg-ink aria-pressed:text-canvas motion-reduce:transition-none";

/** A pill that stands on its own instead of inside a segmented control. */
export const filterPillClass = `${pillClass} rounded-xl border border-line-strong bg-nested`;

const field =
  "min-h-12 w-full border border-line-soft bg-nested text-base text-ink placeholder:text-muted";
export const inputClass = `${field} mt-1.5 block rounded-xl px-4 aria-invalid:border-danger`;
export const pillInputClass = `${field} min-w-0 rounded-full pr-14 pl-5`;

export const cardClass = "rounded-2xl border border-line bg-surface p-4";
export const listClass = "divide-y divide-line rounded-2xl border border-line bg-surface";
export const emptyClass =
  "rounded-2xl border border-dashed border-line-strong px-4 py-6 text-center text-sm text-secondary";
export const sectionTitleClass = "text-sm font-semibold text-secondary";
