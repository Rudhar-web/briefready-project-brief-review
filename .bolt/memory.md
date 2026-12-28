# Project memory

## Product intent & audience

- **BriefReady — Project Brief Review**: turns a raw client project request into an editable, fact-only project brief without assumptions. Built as a hackathon entry (Bolt.new AI-assisted scaffolding disclosed per rules).
- No login/sign-up wall — app opens directly to the working workspace.
- Core flow: paste client request → deterministic client-side parser classifies requirements (Confirmed / Unclear / Missing) → editable fact-only brief + checklist → prioritized clarification questions.
- Strict fact-only policy: brief fields contain only confirmed facts; anything unresolved is labeled "To be confirmed" — never guessed.
- Privacy-first stance: all parsing and persistence local in browser; no external/paid APIs or keys.

## Brand personality & voice

- Professional, precise, audit-like: the product's value is rigor (quoting exact phrases, flagging vagueness with reasons).
- UI copy is plain and functional; badges and labels carry meaning (Confirmed/Unclear/Missing, "To be confirmed").
- Avoid marketing fluff in-app; trust comes from accuracy and transparency.

## Visual design & UX direction

- Clean, high-contrast light-mode SaaS UI; palette: slate (neutrals), indigo (primary), emerald (confirmed), amber (unclear), rose (missing).
- Two-panel layout: left = input + pinned "Quoted Original Request" highlight box; right = three sections (Requirement Classification, Editable Brief + Deliverables/DoD checklist, Prioritized Clarification Questions).
- Inline phrase highlighting in the quoted request (green = confirmed, amber = vague) with a legend.
- Interactive patterns: click-to-edit brief fields, checkboxes with add-custom-item support, one-click copy buttons (brief, questions), Download .txt, Reset.
- Footer note required verbatim: privacy-first local processing + Bolt.new disclosure per hackathon rules.
- Responsive behavior expected (desktop two-panel; stack on narrow screens) — verify in preview.

## Decisions, constraints & rationale

- Framework: Vite + React + Tailwind; lucide-react icons only; `@/` path alias for `src/`; no extra UI/icon packages unless requested (per `.bolt/prompt`).
- Parsing engine is deterministic client-side JS — instant results for any custom text, no server or API keys.
- Three hardcoded sample requests (Vague / Partially Detailed / Complex App) as one-click loaders for demo and testing; "Partially Detailed" exercises the richest confirmed/missing mix.
- Vague-word flagging keyed on terms like "modern", "quickly", "simple", "clean", "ASAP", "soon", "user-friendly" — each flagged with exact quote and why clarification is needed.
- Classification categories: Deliverables, Features, Timeline/Dates, Content Ownership, Budget, Hosting, Definition of Done.
- Clarification questions: 5–7, numbered, prioritized, derived from Unclear + Missing items.
- User edits auto-save to browser localStorage; Reset clears state.

## Open questions & assumptions

- Live interactive behavior not yet click-verified by the assistant; manual testing of sample loads, editing, copy/download, and reset is pending.
- Assumed localStorage is the sole persistence layer (no backend/DB); confirm no multi-session or sharing needs emerge.
- Responsive/mobile layout of the two-panel workspace not yet visually confirmed.
- Parser coverage for arbitrary custom text beyond the three samples is heuristic; edge cases (unusual phrasing, multi-request text) may need tuning.
- No auth or secure-storage requirements surfaced so far; if added later, keep credentials out of memory.