"use client";

import { useState } from "react";
import { dangerButtonClass } from "@/components/ui-styles";

type Props = { label: string; confirmLabel: string; disabled?: boolean; onConfirm: () => void };

/** For deletions that can't be undone: the first tap asks, the second one acts. */
export function ConfirmButton({ label, confirmLabel, disabled, onConfirm }: Props) {
  const [isAsking, setIsAsking] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => (isAsking ? onConfirm() : setIsAsking(true))}
      onBlur={() => setIsAsking(false)}
      className={`${dangerButtonClass} ${isAsking ? "bg-danger-fill/12" : ""}`}
    >
      {isAsking ? confirmLabel : label}
    </button>
  );
}
