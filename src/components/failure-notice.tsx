import { dangerButtonClass } from "@/components/ui-styles";

type Props = { message: string; onRetry?: () => void };

export function FailureNotice({ message, onRetry }: Props) {
  return (
    <p
      role="alert"
      className="flex min-h-13 items-center justify-between gap-3 rounded-2xl bg-danger-fill/12 py-1 pr-1 pl-4 text-sm font-medium text-danger"
    >
      {message}
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${dangerButtonClass} shrink-0`}>
          Retry
        </button>
      )}
    </p>
  );
}
