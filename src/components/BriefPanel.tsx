import { CheckSquare, Copy, Download, FileText, Square } from "lucide-react";
import type { BriefData } from "../types";

interface BriefPanelProps {
  brief: BriefData;
  onFieldChange: (id: string, value: string) => void;
  onToggleCheck: (id: string) => void;
  onAddChecklistItem: () => void;
  onCopyBrief: () => void;
  onDownload: () => void;
  copied: boolean;
  newChecklistLabel: string;
  onNewChecklistLabelChange: (value: string) => void;
}

export function BriefPanel({
  brief,
  onFieldChange,
  onToggleCheck,
  onAddChecklistItem,
  onCopyBrief,
  onDownload,
  copied,
  newChecklistLabel,
  onNewChecklistLabelChange,
}: BriefPanelProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3">
        <FileText className="h-4 w-4 text-indigo-600" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-slate-800">
          2 · Fact-Only Editable Draft Brief
        </h2>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={onCopyBrief}
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            {copied ? "Copied!" : "Copy Brief"}
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download .txt
          </button>
        </div>
      </div>

      <div className="grid gap-3 px-4 py-4 sm:grid-cols-2">
        {brief.fields.map((field) => (
          <label key={field.id} className="flex flex-col gap-1">
            <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
              {field.label}
              {field.toBeConfirmed && (
                <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 ring-1 ring-amber-200">
                  To be confirmed
                </span>
              )}
            </span>
            <input
              type="text"
              value={field.value}
              onChange={(e) => onFieldChange(field.id, e.target.value)}
              className={`w-full rounded-md border px-3 py-2 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                field.toBeConfirmed
                  ? "border-amber-200 bg-amber-50/50 text-amber-800"
                  : "border-slate-300 bg-white text-slate-800"
              }`}
            />
          </label>
        ))}
      </div>

      <div className="border-t border-slate-200 px-4 py-4">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Deliverables &amp; Definition of Done Checklist
        </h3>
        <ul className="flex flex-col gap-1.5">
          {brief.checklist.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onToggleCheck(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-md border px-3 py-2 text-left text-sm transition ${
                  item.done
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : item.status === "missing"
                      ? "border-rose-100 bg-rose-50/40 text-slate-600 hover:border-rose-200"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/50"
                }`}
              >
                {item.done ? (
                  <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Square className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                )}
                <span className={item.done ? "line-through decoration-emerald-400" : ""}>
                  {item.label}
                </span>
                {item.status === "missing" && !item.done && (
                  <span className="ml-auto rounded-full bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-600 ring-1 ring-rose-200">
                    Unresolved
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newChecklistLabel}
            onChange={(e) => onNewChecklistLabelChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newChecklistLabel.trim()) onAddChecklistItem();
            }}
            placeholder="Add a custom checklist item…"
            className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          />
          <button
            type="button"
            onClick={onAddChecklistItem}
            disabled={!newChecklistLabel.trim()}
            className="rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add
          </button>
        </div>
      </div>
    </section>
  );
}
