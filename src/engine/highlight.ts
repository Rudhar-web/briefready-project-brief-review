import type { HighlightResult, HighlightSpan } from "../types";

interface PatternDef {
  pattern: RegExp;
  reason?: string;
}

/**
 * Deterministic, ordered list of client-side patterns.
 * "unclear" wins over "confirmed" when both match the same text,
 * so vague wording is always surfaced.
 */
const UNCLEAR_PATTERNS: PatternDef[] = [
  { pattern: /\b(?:by|before)\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, reason: "Relative day without exact calendar date" },
  { pattern: /\b(?:next|this|coming)\s+(?:week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, reason: "Relative day without exact calendar date" },
  { pattern: /\b(?:tomorrow|tonight|day after tomorrow)\b/gi, reason: "Relative day without exact calendar date" },
  { pattern: /\bmodern\b/gi, reason: "Subjective visual style" },
  { pattern: /\bquickly\b/gi, reason: "Undefined speed expectation" },
  { pattern: /\bsimple\b/gi, reason: "Subjective scope word" },
  { pattern: /\bclean\b/gi, reason: "Subjective visual style" },
  { pattern: /\basap\b/gi, reason: "No explicit deadline" },
  { pattern: /\bsoon\b/gi, reason: "No explicit deadline" },
  { pattern: /\buser[- ]friendly\b/gi, reason: "Subjective usability claim" },
  { pattern: /\bmaybe\b/gi, reason: "Optional, unconfirmed scope" },
  { pattern: /\bsome\b/gi, reason: "Unquantified amount" },
  { pattern: /\bto be discussed\b/gi, reason: "Deferred decision" },
  { pattern: /\bdiscussed\b/gi, reason: "Deferred decision" },
  { pattern: /\blook\b/gi, reason: "Appearance expectation not specified" },
  { pattern: /\bit['’]?s? easy\b/gi, reason: "Unverified effort assumption" },
];

const CONFIRMED_PATTERNS: PatternDef[] = [
  // Dates: "Jan 20, 2027", "January 20th 2027", "20 Jan 2027", "March 2026"
  {
    pattern:
      /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,)?\s+\d{4}\b/gi,
    reason: "Explicit date",
  },
  {
    pattern:
      /\b\d{1,2}(?:st|nd|rd|th)?\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+\d{4}\b/gi,
    reason: "Explicit date",
  },
  {
    pattern:
      /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+\d{4}\b/gi,
    reason: "Month/year given",
  },
  // Quantified counts and durations
  {
    pattern: /\b\d+\s*[- ]?\s*(?:page|screen|section)s?\b/gi,
    reason: "Quantified scope",
  },
  {
    pattern: /\b\d+\s*(?:day|week|month)s?\b/gi,
    reason: "Quantified timeline",
  },
  {
    pattern: /\$\s?\d[\d,.]*(?:\s*(?:k|usd|dollars?))?/gi,
    reason: "Budget figure given",
  },
  // Technologies and concrete deliverables
  {
    pattern: /\b(?:react|next\.?js|vue|angular|svelte|html|css|typescript|javascript|node\.?js|flutter|swift|kotlin)\b/gi,
    reason: "Technology named",
  },
  {
    pattern: /\b(?:website|web ?site|web ?app|mobile app|ecommerce|e-commerce|landing page|portfolio website|admin panel|dashboard)\b/gi,
    reason: "Deliverable named",
  },
  {
    pattern: /\bpayment gateway\b/gi,
    reason: "Integration named",
  },
  {
    pattern: /\b(?:stripe|paypal|razorpay|square)\b/gi,
    reason: "Provider named",
  },
  {
    pattern: /\bcontact form\b/gi,
    reason: "Feature named",
  },
  {
    pattern: /\bmobile responsiveness\b/gi,
    reason: "Requirement named",
  },
  {
    pattern: /\b(?:logo files?|text|copy|images?|photos?|content)\b/gi,
    reason: "Content ownership stated",
  },
  {
    pattern: /\b(?:we will provide|we provide|we'll provide|client will provide|will supply)\b/gi,
    reason: "Ownership responsibility stated",
  },
  {
    pattern: /\bhosting\b/gi,
    reason: "Hosting mentioned",
  },
  {
    pattern: /\bbudget\b/gi,
    reason: "Budget mentioned",
  },
];

function overlaps(a: HighlightSpan, b: HighlightSpan): boolean {
  return a.start < b.end && b.start < a.end;
}

function collectMatches(text: string, patterns: PatternDef[], kind: HighlightSpan["status"]): HighlightSpan[] {
  const spans: HighlightSpan[] = [];
  for (const { pattern, reason } of patterns) {
    const re = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g");
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      if (match[0].length === 0) {
        re.lastIndex++;
        continue;
      }
      spans.push({ start: match.index, end: match.index + match[0].length, status: kind, reason });
    }
  }
  return spans;
}

/**
 * Deterministic highlighter: unclear phrases take precedence over confirmed ones
 * when they overlap, so vague wording is always surfaced to the user.
 */
export function computeHighlights(text: string): HighlightResult {
  const unclear = collectMatches(text, UNCLEAR_PATTERNS, "unclear");
  const confirmed = collectMatches(text, CONFIRMED_PATTERNS, "confirmed");

  const keptConfirmed = confirmed.filter(
    (c) => !unclear.some((u) => overlaps(u, c) && u.start <= c.start)
  );
  const spans = [...unclear, ...keptConfirmed].sort((a, b) => a.start - b.start || b.end - a.end);

  const merged: HighlightSpan[] = [];
  for (const span of spans) {
    const prev = merged[merged.length - 1];
    if (prev && span.start < prev.end) {
      prev.end = Math.max(prev.end, span.end);
      if (prev.status !== "unclear" && span.status === "unclear") {
        prev.status = "unclear";
        prev.reason = span.reason;
      }
      continue;
    }
    merged.push({ ...span });
  }

  let html = "";
  let cursor = 0;
  const escapeHtml = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  for (const span of merged) {
    html += escapeHtml(text.slice(cursor, span.start));
    const cls =
      span.status === "unclear"
        ? "hl-unclear"
        : "hl-confirmed";
    const tip = span.reason ? ` data-tip="${escapeHtml(span.reason)}"` : "";
    html += `<mark class="${cls}"${tip}>${escapeHtml(text.slice(span.start, span.end))}</mark>`;
    cursor = span.end;
  }
  html += escapeHtml(text.slice(cursor));

  return { html, spans: merged };
}
