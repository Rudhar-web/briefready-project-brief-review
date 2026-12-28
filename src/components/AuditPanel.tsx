import { AlertTriangle, CheckCircle2, HelpCircle, ListChecks, XCircle } from "lucide-react";
import type { AuditItem, ItemStatus } from "../types";

const CATEGORY_ORDER: AuditItem["category"][] = [
  "Deliverable",
  "Feature",
  "Timeline / Dates",
  "Content Ownership",
  "Budget",
  "Hosting",
  "Definition of Done",
];

const STATUS_META: Record<ItemStatus, { label: string; badge: string; icon: typeof CheckCircle2 }> = {
  confirmed: {
    label: "Confirmed",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    icon: CheckCircle2,
  },
  unclear: {
    label: "Unclear",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    icon: AlertTriangle,
  },
  missing: {
    label: "Missing",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    icon: XCircle,
  },
};

interface AuditPanelProps {
  items: AuditItem[];
}

export function AuditPanel({ items }: AuditPanelProps) {
  const sorted = [...items].sort(
    (a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <ListChecks className="h-4 w-4 text-indigo-600" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-slate-800">
          1 · Requirement Classification
        </h2>
        <span className="ml-auto text-xs text-slate-400">
          {items.filter((i) => i.status === "confirmed").length} confirmed ·{" "}
          {items.filter((i) => i.status === "unclear").length} unclear ·{" "}
          {items.filter((i) => i.status === "missing").length} missing
        </span>
      </div>
      <ul className="divide-y divide-slate-100">
        {sorted.length === 0 && (
          <li className="px-4 py-6 text-center text-sm italic text-slate-400">
            Paste a request to classify its requirements.
          </li>
        )}
        {sorted.map((item) => {
          const meta = STATUS_META[item.status];
          const Icon = meta.icon;
          return (
            <li key={item.id} className="px-4 py-3">
              <div className="flex flex-wrap items-start gap-x-2 gap-y-1">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${meta.badge}`}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {meta.label}
                </span>
                <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  {item.category}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-800">{item.summary}</p>
              {item.quote && (
                <p className="mt-1 text-xs italic text-slate-500">
                  Quoted from request: <span className="text-slate-700">&ldquo;{item.quote}&rdquo;</span>
                </p>
              )}
              {item.reason && (
                <p className="mt-1 flex items-start gap-1.5 text-xs text-amber-700">
                  <HelpCircle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  {item.reason}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
