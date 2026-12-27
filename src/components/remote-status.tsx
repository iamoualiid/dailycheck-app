import { FailureNotice } from "@/components/failure-notice";
import { emptyClass } from "@/components/ui-styles";
import { isSupabaseConfigured } from "@/lib/env";
import type { RemoteSource } from "@/lib/use-remote-data";

type Props = { sources: readonly RemoteSource[] };

/** Failed saves and loads, with Retry. */
export function RemoteFailures({ sources }: Props) {
  const failedSaves = sources.filter(({ saveFailed }) => saveFailed);
  const failedLoads = sources.filter(({ loadFailed }) => loadFailed);

  if (failedSaves.length > 0) {
    const retries = failedSaves.flatMap(({ retrySave }) => (retrySave ? [retrySave] : []));
    return (
      <FailureNotice
        message="That wasn't saved. Check your connection and try again."
        onRetry={retries.length > 0 ? () => retries.forEach((retry) => retry()) : undefined}
      />
    );
  }
  if (failedLoads.length > 0) {
    const isMissing = failedLoads.some(({ data }) => data === null);
    return (
      <FailureNotice
        message={
          isMissing ? "Couldn't load. Check your connection." : "Couldn't refresh. This may be out of date."
        }
        onRetry={() => failedLoads.forEach(({ refresh }) => void refresh())}
      />
    );
  }
  return null;
}

/** Everything a screen shows about its data besides the data: local mode, failures, loading. */
export function RemoteStatus({ sources }: Props) {
  if (!isSupabaseConfigured) {
    return <p className={emptyClass}>Connect Supabase to use this screen. The steps are in README.md.</p>;
  }
  const isLoading = sources.some(({ data, loadFailed }) => data === null && !loadFailed);
  return (
    <>
      <RemoteFailures sources={sources} />
      {isLoading && <p className="text-secondary">Loading…</p>}
    </>
  );
}
