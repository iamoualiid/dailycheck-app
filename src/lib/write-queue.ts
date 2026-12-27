let pending: Promise<unknown> = Promise.resolve();

/** Runs writes one at a time, in order, across all screens. Resolves to whether it succeeded. */
export function enqueueWrite(write: () => Promise<void>): Promise<boolean> {
  const result = pending.then(write).then(
    () => true,
    () => false,
  );
  pending = result;
  return result;
}

/** Reads after every queued write, so a screen never loads data that is about to change. */
export function readAfterWrites<T>(read: () => Promise<T>): Promise<T> {
  return pending.then(read);
}
