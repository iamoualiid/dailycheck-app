import { toDateKey } from "@/lib/dates";
import { requireBrowserClient } from "@/lib/supabase/client";
import { readAfterWrites } from "@/lib/write-queue";
import type { Database } from "@/types/database";

type TableName = keyof Database["public"]["Tables"];

/** Typed so that a new table can't be left out: the typecheck fails until it is listed here. */
const TABLES: Record<TableName, true> = {
  day_logs: true,
  app_settings: true,
  hygiene_items: true,
  hygiene_checks: true,
  projects: true,
  build_sessions: true,
  nutrition_targets: true,
  meal_templates: true,
  meals: true,
  wardrobe_items: true,
  outfit_logs: true,
};

const PAGE_SIZE = 1000;

/** Supabase caps the rows per request, so read until a page comes back empty. */
async function readTable(table: TableName): Promise<unknown[]> {
  const rows: unknown[] = [];
  while (true) {
    const { data, error } = await requireBrowserClient()
      .from(table)
      .select("*")
      .order("id")
      .range(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) throw error;
    if (data.length === 0) return rows;
    rows.push(...data);
  }
}

/** Every row of every table. Row-level security limits this to the signed-in user. */
export async function createBackup() {
  const names = Object.keys(TABLES) as TableName[];
  // All or nothing: a backup with a missing table must never look complete.
  const contents = await readAfterWrites(() => Promise.all(names.map(readTable)));
  const now = new Date();
  const backup = {
    app: "dailycheck",
    version: 1,
    exported_at: now.toISOString(),
    tables: Object.fromEntries(names.map((name, index) => [name, contents[index]])),
  };
  return {
    fileName: `dailycheck-backup-${toDateKey(now)}.json`,
    json: JSON.stringify(backup, null, 2),
    rowCount: contents.reduce((sum, rows) => sum + rows.length, 0),
  };
}

export function downloadJson(fileName: string, json: string): void {
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Give the browser time to start reading the file.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
