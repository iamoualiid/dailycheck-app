"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { cardClass, pillInputClass, secondaryButtonClass } from "@/components/ui-styles";
import { ask, type Answer } from "@/features/assistant/ask";
import type { DayState } from "@/features/assistant/day-state";
import { MAX_MESSAGE_LENGTH } from "@/features/assistant/protocol";
import { parseQuickLog, type QuickLog } from "@/features/assistant/quick-log";
import { describeMacros } from "@/features/nutrition/progress";

const PROMPTS = ["What should I do now?", "Fast meal for my gap", "Pick my outfit"];

type Props = {
  state: DayState;
  /** False while the day is still loading: answers would miss data. */
  isReady: boolean;
  /** Resolves to whether it was saved. */
  onLog: (log: Exclude<QuickLog, { kind: "unclear" }>) => Promise<boolean>;
};

function describeLog(log: Exclude<QuickLog, { kind: "unclear" }>): string {
  switch (log.kind) {
    case "template":
      return `Logged ${log.template.name}: ${describeMacros(log.template) ?? "no macros"}.`;
    case "meal":
      return `Logged ${log.name}: ${describeMacros(log.macros) ?? "no macros"}.`;
    case "session":
      return `Logged ${log.session.minutes} min${log.projectName ? ` on ${log.projectName}` : ""}.`;
    case "hygiene":
      return `Checked off ${log.item.name}.`;
  }
}

/** Questions go to Gemini. "log ..." is handled by the app itself. */
export function AskBar({ state, isReady, onLog }: Props) {
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  async function getAnswer(text: string): Promise<{ answer: Answer; isDone: boolean }> {
    const log = parseQuickLog(text, state);
    if (!log) return { answer: await ask(text, state), isDone: true };
    if (log.kind === "unclear") return { answer: { text: log.hint, note: null }, isDone: false };
    const isSaved = await onLog(log);
    return {
      answer: { text: isSaved ? describeLog(log) : "That wasn't saved. Try again.", note: null },
      isDone: isSaved,
    };
  }

  async function submit(text: string) {
    if (!text || isBusy || !isReady) return;
    setIsBusy(true);
    const result = await getAnswer(text);
    setAnswer(result.answer);
    // Keep the text when it needs a correction or another try.
    if (result.isDone) setMessage("");
    setIsBusy(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit(message.trim());
  }

  return (
    <section aria-labelledby="assistant-title" className={`${cardClass} grid gap-3`}>
      <h2 id="assistant-title" className="font-semibold">
        Ask your assistant
      </h2>
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          aria-label="Ask or log something"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder='Ask, or "log tuna"'
          maxLength={MAX_MESSAGE_LENGTH}
          enterKeyHint="send"
          autoComplete="off"
          className={pillInputClass}
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={isBusy || !isReady || !message.trim()}
          className="absolute inset-y-0.5 right-0.5 grid w-11 place-items-center rounded-full bg-primary text-on-primary transition-all duration-150 hover:bg-primary-hover active:scale-[0.98] disabled:pointer-events-none disabled:bg-nested-hover disabled:text-muted motion-reduce:transition-none"
        >
          <Icon className="size-5">
            <path d="M12 19V5m-6 6 6-6 6 6" />
          </Icon>
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isBusy || !isReady}
            onClick={() => void submit(prompt)}
            className={secondaryButtonClass}
          >
            {prompt}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="empty:hidden">
        {isBusy && <p className="text-secondary">Thinking…</p>}
        {!isBusy && answer && (
          <>
            <p className="font-medium wrap-anywhere whitespace-pre-line">{answer.text}</p>
            {answer.note && <p className="mt-1 text-xs text-muted">{answer.note}</p>}
          </>
        )}
      </div>
    </section>
  );
}
