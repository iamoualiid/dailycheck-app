"use client";

import { useState } from "react";
import { cardClass, primaryButtonClass } from "@/components/ui-styles";
import { createBackup, downloadJson } from "@/features/settings/backup";

type Status = { kind: "idle" | "working" | "failed" } | { kind: "done"; text: string };

export function BackupPanel() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleClick() {
    setStatus({ kind: "working" });
    try {
      const { fileName, json, rowCount } = await createBackup();
      downloadJson(fileName, json);
      setStatus({ kind: "done", text: `Saved ${rowCount} rows to ${fileName}.` });
    } catch {
      setStatus({ kind: "failed" });
    }
  }

  return (
    <section className={`${cardClass} grid gap-3`}>
      <div>
        <h2 className="font-semibold">Backup</h2>
        <p className="mt-0.5 text-sm text-secondary">
          Everything you have logged, in one JSON file. Supabase&apos;s free plan makes no backups, so
          download one regularly and keep it private.
        </p>
      </div>
      <button
        type="button"
        disabled={status.kind === "working"}
        onClick={() => void handleClick()}
        className={`${primaryButtonClass} justify-self-start`}
      >
        {status.kind === "working" ? "Preparing…" : "Download backup"}
      </button>
      <p role="status" className="text-sm font-medium empty:hidden">
        {status.kind === "done" && status.text}
        {status.kind === "failed" && (
          <span className="text-danger">No file was saved. Check your connection and try again.</span>
        )}
      </p>
    </section>
  );
}
