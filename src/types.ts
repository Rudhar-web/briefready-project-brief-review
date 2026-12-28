export type ItemStatus = "confirmed" | "unclear" | "missing";

export interface AuditItem {
  id: string;
  category:
    | "Deliverable"
    | "Feature"
    | "Timeline / Dates"
    | "Content Ownership"
    | "Budget"
    | "Hosting"
    | "Definition of Done";
  status: ItemStatus;
  summary: string;
  quote?: string;
  reason?: string;
}

export interface HighlightSpan {
  start: number;
  end: number;
  status: "confirmed" | "unclear";
  reason?: string;
}

export interface HighlightResult {
  html: string;
  spans: HighlightSpan[];
}

export interface BriefField {
  id: string;
  label: string;
  value: string;
  /** True when the value is a placeholder (either empty or explicitly unresolved). */
  toBeConfirmed: boolean;
  sourceQuote?: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  status: "confirmed" | "missing";
}

export interface BriefData {
  fields: BriefField[];
  checklist: ChecklistItem[];
}

export interface ClarificationQuestion {
  id: string;
  priority: number;
  question: string;
  basis: "Unclear" | "Missing";
  reason: string;
}

export interface AnalysisResult {
  items: AuditItem[];
  highlight: HighlightResult;
  brief: BriefData;
  questions: ClarificationQuestion[];
}
