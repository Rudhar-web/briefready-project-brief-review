import { Copy, MessageCircleQuestion } from "lucide-react";
import type { ClarificationQuestion } from "../types";

interface QuestionsPanelProps {
  questions: ClarificationQuestion[];
  onCopy: () => void;
  copied: boolean;
}

export function QuestionsPanel({ questions, onCopy, copied }: QuestionsPanelProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <MessageCircleQuestion className="h-4 w-4 text-indigo-600" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-slate-800">
          3 · Prioritized Client Clarification Questions
        </h2>
        <button
          type="button"
          onClick={onCopy}
          disabled={questions.length === 0}
          className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          {copied ? "Copied!" : "Copy Questions"}
        </button>
      </div>
      <ol className="divide-y divide-slate-100">
        {questions.length === 0 && (
          <li className="px-4 py-6 text-center text-sm italic text-slate-400">
            No open questions — every requirement looks confirmed.
          </li>
        )}
        {questions.map((q) => (
          <li key={q.id} className="flex items-start gap-3 px-4 py-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200">
              {q.priority}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800">{q.question}</p>
              <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${
                    q.basis === "Unclear"
                      ? "bg-amber-50 text-amber-700 ring-amber-200"
                      : "bg-rose-50 text-rose-700 ring-rose-200"
                  }`}
                >
                  {q.basis}
                </span>
                {q.reason}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
