import { ClipboardList, ClipboardPaste, Sparkles } from "lucide-react";
import type { SampleRequest } from "../engine/samples";

interface RequestPanelProps {
  text: string;
  onChange: (value: string) => void;
  samples: SampleRequest[];
  onReset: () => void;
}

export function RequestPanel({ text, onChange, samples, onReset }: RequestPanelProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <ClipboardPaste className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-800">Original Client Request</h2>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-800"
          >
            Reset
          </button>
        </div>
        <textarea
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste the raw client request here…"
          rows={9}
          className="w-full resize-y rounded-b-xl bg-transparent px-4 py-3 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Load Sample Request
          </h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {samples.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onChange(sample.text)}
              className="group rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <span className="block text-sm font-medium text-slate-800 group-hover:text-indigo-700">
                {sample.label}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">{sample.description}</span>
            </button>
          ))}
        </div>
      </div>

      <QuotedOriginal text={text} />
    </section>
  );
}

function QuotedOriginal({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <ClipboardList className="h-4 w-4 text-indigo-600" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-slate-800">Quoted Original Request</h3>
        <span className="ml-auto text-xs text-slate-400">Pinned</span>
      </div>
      <div className="px-4 py-3">
        {text.trim() ? (
          <p
            className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700"
            dangerouslySetInnerHTML={{ __html: highlightHtml(text) }}
          />
        ) : (
          <p className="text-sm italic text-slate-400">
            Paste or load a request to see confirmed phrases in green and vague phrases in amber.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Confirmed phrase
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" />
            Vague / unclear phrase
          </span>
        </div>
      </div>
    </div>
  );
}

import { computeHighlights } from "../engine/highlight";

function highlightHtml(text: string): string {
  return computeHighlights(text).html;
}
