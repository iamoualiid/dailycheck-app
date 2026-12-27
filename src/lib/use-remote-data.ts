"use client";

import { useCallback, useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { onForeground } from "@/lib/on-foreground";
import { enqueueWrite, readAfterWrites } from "@/lib/write-queue";

export type Remote<T> = { data: T | null; loadFailed: boolean };

/** What a screen needs to report on a data source, whatever its type. */
export type RemoteSource = Remote<unknown> & {
  saveFailed: boolean;
  /** Null when the failed save came from a form, which keeps its input for another try. */
  retrySave: (() => void) | null;
  refresh: () => Promise<void>;
};

type State<T> = Remote<T> & { key: string };
type Change<T> = { key: string | null; update: (data: T) => T };

export type SaveOptions<T> = {
  /** Shows the result immediately. Undone automatically if the write fails. */
  update?: (data: T) => T;
  /** Offer a Retry button on failure. Turn off for forms that stay open. */
  canRetry?: boolean;
};

/**
 * Loads data for a key (usually a date) and keeps it fresh: on mount, when the key changes and when
 * the app returns to the foreground. Stays empty in local mode unless `worksLocally` is set.
 */
export function useRemoteData<T>(
  requestedKey: string | null,
  load: (key: string) => Promise<T>,
  { worksLocally = false } = {},
) {
  const key = isSupabaseConfigured || worksLocally ? requestedKey : null;
  const [state, setState] = useState<State<T> | null>(null);
  const [failedSaves, setFailedSaves] = useState<{ retries: (() => void)[] } | null>(null);
  const [isSaving, startTransition] = useTransition();
  const latestLoad = useRef(0);

  const [shown, applyChange] = useOptimistic(
    state,
    (current: State<T> | null, { key: changedKey, update }: Change<T>) =>
      current && current.data !== null && current.key === changedKey
        ? { ...current, data: update(current.data) }
        : current,
  );
  const current = shown?.key === key ? shown : null;

  const refresh = useCallback((): Promise<void> => {
    if (!key) return Promise.resolve();
    const loadId = ++latestLoad.current;
    const isLatest = () => loadId === latestLoad.current;

    return readAfterWrites(() => load(key)).then(
      (loaded) => {
        if (isLatest()) setState({ key, data: loaded, loadFailed: false });
      },
      () => {
        if (!isLatest()) return;
        // Keep showing what we had for this key.
        setState((previous) => ({
          key,
          data: previous?.key === key ? previous.data : null,
          loadFailed: true,
        }));
      },
    );
  }, [key, load]);

  // A save can finish after the key changed. It must then reload the current key, not its own.
  const currentRefresh = useRef(refresh);
  useEffect(() => {
    currentRefresh.current = refresh;
    void refresh();
    return onForeground(() => void refresh());
  }, [refresh]);

  /** Runs a write, then reloads. Resolves to whether it was saved. */
  function save(write: () => Promise<void>, options: SaveOptions<T> = {}): Promise<boolean> {
    const { update, canRetry = true } = options;
    setFailedSaves(null);
    return new Promise((resolve) => {
      startTransition(async () => {
        if (update) applyChange({ key, update });
        const isSaved = await enqueueWrite(write);
        if (!isSaved) {
          setFailedSaves((failed) => ({
            retries: [
              ...(failed?.retries ?? []),
              ...(canRetry ? [() => void save(write, options)] : []),
            ],
          }));
        }
        await currentRefresh.current();
        resolve(isSaved);
      });
    });
  }

  const retries = failedSaves?.retries ?? [];

  return {
    data: current?.data ?? null,
    loadFailed: current?.loadFailed ?? false,
    saveFailed: failedSaves !== null,
    retrySave: retries.length > 0 ? () => retries.forEach((retry) => retry()) : null,
    isSaving,
    refresh,
    save,
  };
}

/** Short card text for data that isn't there yet. */
export function getMissingDataLabel({ loadFailed }: Remote<unknown>): string {
  if (!isSupabaseConfigured) return "Needs Supabase";
  return loadFailed ? "Couldn't load" : "Loading…";
}
