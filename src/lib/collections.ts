/** Replaces the row with the same id, or appends it. Safe to apply twice. */
export function upsertById<T extends { id: string }>(rows: readonly T[], row: T): T[] {
  const index = rows.findIndex(({ id }) => id === row.id);
  return index === -1 ? [...rows, row] : rows.with(index, row);
}

export function removeById<T extends { id: string }>(rows: readonly T[], id: string): T[] {
  return rows.filter((row) => row.id !== id);
}

/** Progress towards a target, 0 to 1. */
export function getRatio(value: number, target: number): number {
  return target <= 0 ? 1 : Math.min(1, value / target);
}
