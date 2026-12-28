import { useCallback, useEffect, useMemo, useState } from "react";
import { FileCheck2 } from "lucide-react";
import { RequestPanel } from "@/components/RequestPanel";
import { AuditPanel } from "@/components/AuditPanel";
import { BriefPanel } from "@/components/BriefPanel";
import { QuestionsPanel } from "@/components/QuestionsPanel";
import { analyze } from "@/engine/analyze";
import { SAMPLE_REQUESTS } from "@/engine/samples";
import type { BriefData, ChecklistItem, BriefField } from "@/types";

const STORAGE_KEY = "briefready-state-v1";

interface PersistedState {
  requestText: string;
  brief: BriefData | null;
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { requestText: "", brief: null };
    const parsed = JSON.parse(raw) as PersistedState;
    return {
      requestText: typeof parsed.requestText === "string" ? parsed.requestText : "",
      brief: parsed.brief ?? null,
    };
  } catch {
    return { requestText: "", brief: null };
  }
}

function toPlainText(brief: BriefData, requestText: string): string {
  const lines: string[] = ["PROJECT BRIEF", "=============", ""];
  for (const f of brief.fields) {
    lines.push(`${f.label}: ${f.value}`);
  }
  lines.push("", "DELIVERABLES & DEFINITION OF DONE", "--------------------------------");
  for (const c of brief.checklist) {
    lines.push(`[${c.done ? "x" : " "}] ${c.label}`);
  }
  lines.push("", "ORIGINAL CLIENT REQUEST", "-----------------------", requestText.trim());
  return lines.join("\n");
}

function questionsToPlainText(questions: { priority: number; question: string }[]): string {
  return questions.map((q) => `${q.priority}. ${q.question}`).join("\n");
}

function App() {
  const persisted = useMemo(loadPersisted, []);
  const [requestText, setRequestText] = useState(persisted.requestText);
  const [brief, setBrief] = useState<BriefData | null>(persisted.brief);
  const [briefEdited, setBriefEdited] = useState(persisted.brief !== null);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const [newChecklistLabel, setNewChecklistLabel] = useState("");

  const analysis = useMemo(() => analyze({ text: requestText }), [requestText]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ requestText, brief: briefEdited ? brief : null })
        );
      } catch {
        // Storage unavailable (private mode) — autosave silently skipped
      }
    }, 300);
    return () => window.clearTimeout(handle);
  }, [requestText, brief, briefEdited]);

  // Rebuild the brief from the analysis whenever the request text changes,
  // unless the user has manually edited it (then we keep their edits).
  useEffect(() => {
    if (!briefEdited) {
      setBrief(analysis.brief);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysis.brief]);

  const handleTextChange = (value: string) => {
    setRequestText(value);
    setBriefEdited(false);
    setBrief(analyze({ text: value }).brief);
  };

  const handleFieldChange = (id: string, value: string) => {
    setBrief((prev) =>
      prev
        ? {
            ...prev,
            fields: prev.fields.map((f: BriefField) =>
              f.id === id ? { ...f, value, toBeConfirmed: value.trim() === "To be confirmed" ? true : f.toBeConfirmed && value.trim() === "" } : f
            ),
          }
        : prev
    );
    setBriefEdited(true);
  };

  const handleToggleCheck = (id: string) => {
    setBrief((prev) =>
      prev
        ? {
            ...prev,
            checklist: prev.checklist.map((c: ChecklistItem) =>
              c.id === id ? { ...c, done: !c.done } : c
            ),
          }
        : prev
    );
    setBriefEdited(true);
  };

  const handleAddChecklistItem = () => {
    const label = newChecklistLabel.trim();
    if (!label || !brief) return;
    setBrief((prev) =>
      prev
        ? {
            ...prev,
            checklist: [
              ...prev.checklist,
              { id: `chk-custom-${Date.now()}`, label, done: false, status: "confirmed" as const },
            ],
          }
        : prev
    );
    setNewChecklistLabel("");
    setBriefEdited(true);
  };

  const handleReset = () => {
    setRequestText("");
    setBrief(null);
    setBriefEdited(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleCopyBrief = async () => {
    if (!brief) return;
    const text = toPlainText(brief, requestText);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedBrief(true);
    window.setTimeout(() => setCopiedBrief(false), 2000);
  };

  const handleDownload = () => {
    if (!brief) return;
    const blob = new Blob([toPlainText(brief, requestText)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "project-brief.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyQuestions = useCallback(async () => {
    const text = questionsToPlainText(analysis.questions);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedQuestions(true);
    window.setTimeout(() => setCopiedQuestions(false), 2000);
  }, [analysis.questions]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600">
            <FileCheck2 className="h-5 w-5 text-white" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">BriefReady</h1>
            <p className="text-xs text-slate-500">Project Brief Review</p>
          </div>
          <span className="ml-auto hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 sm:inline">
            Runs 100% in your browser
          </span>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:gap-8">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <RequestPanel
            text={requestText}
            onChange={handleTextChange}
            samples={SAMPLE_REQUESTS}
            onReset={handleReset}
          />
        </div>
        <div className="flex flex-col gap-6">
          <AuditPanel items={analysis.items} />
          <BriefPanel
            brief={brief ?? analysis.brief}
            onFieldChange={handleFieldChange}
            onToggleCheck={handleToggleCheck}
            onAddChecklistItem={handleAddChecklistItem}
            onCopyBrief={handleCopyBrief}
            onDownload={handleDownload}
            copied={copiedBrief}
            newChecklistLabel={newChecklistLabel}
            onNewChecklistLabelChange={setNewChecklistLabel}
          />
          <QuestionsPanel
            questions={analysis.questions}
            onCopy={handleCopyQuestions}
            copied={copiedQuestions}
          />
        </div>
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-slate-500 sm:px-6">
          Privacy-first: Processed locally in your browser. Built with AI-assisted UI scaffolding
          (Bolt.new), disclosed per hackathon rules.
        </div>
      </footer>
    </div>
  );
}

export default App;
