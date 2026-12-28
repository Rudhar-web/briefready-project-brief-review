import type {
  AnalysisResult,
  AuditItem,
  BriefData,
  ChecklistItem,
  ClarificationQuestion,
  ItemStatus,
} from "../types";

type Category =
  | "Deliverable"
  | "Feature"
  | "Timeline / Dates"
  | "Content Ownership"
  | "Budget"
  | "Hosting"
  | "Definition of Done";

interface Detection {
  matched: boolean;
  quote?: string;
  reason?: string;
}

const VAGUE_TERMS = [
  "modern",
  "quickly",
  "simple",
  "clean",
  "asap",
  "soon",
  "user-friendly",
  "user friendly",
  "maybe",
  "some",
  "fast",
  "easy",
  "nice",
  "good",
  "professional-looking",
];

function has(text: string, re: RegExp): boolean {
  return re.test(text);
}

function firstMatch(text: string, re: RegExp): string | undefined {
  const m = text.match(re);
  return m ? m[0] : undefined;
}

function firstVagueTerm(text: string): string | undefined {
  return VAGUE_TERMS.find((t) => new RegExp(`\\b${t.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`, "i").test(text));
}

function normalize(s: string): string {
  return s.trim().replace(/\s+/g, " ");
}

interface AnalyzeInput {
  text: string;
}

function detectDeliverable(text: string): Detection {
  if (has(text, /\b\d+\s*[- ]?\s*pages?\b/i)) {
    const quote = firstMatch(text, /\b\d+\s*[- ]?\s*pages?\b/i);
    if (has(text, /\bportfolio\b/i)) return { matched: true, quote: `${firstMatch(text, /\b\d+\s*[- ]?\s*pages?\b/i)} portfolio website` };
    return { matched: true, quote };
  }
  if (has(text, /\b(?:ecommerce|e-commerce|web ?app|mobile app|admin panel|dashboard|landing page)\b/i)) {
    const quote = firstMatch(text, /\b(?:ecommerce|e-commerce|web ?app|mobile app|admin panel|dashboard|landing page)\b/i);
    if (has(text, /\b(?:app|ecommerce|e-commerce|dashboard|admin)\b/i)) {
      return { matched: true, quote: normalize(quote!) };
    }
    return { matched: true, quote: normalize(quote!) };
  }
  if (has(text, /\bwebsite\b/i)) {
    return { matched: true, quote: normalize(firstMatch(text, /\b(?:modern\s+)?website\b/i)!) };
  }
  return { matched: false };
}

function detectTechStack(text: string): Detection {
  const tech = firstMatch(text, /\b(?:react|next\.?js|vue|angular|svelte|html|css|typescript|javascript|node\.?js|flutter|swift|kotlin)\b/i);
  if (tech) return { matched: true, quote: tech };
  return { matched: false };
}

function detectFeatures(text: string): Detection[] {
  const found: Detection[] = [];
  const patterns: Array<[RegExp, string]> = [
    [/\bpayment gateway\b/i, "Payment gateway"],
    [/\bcontact form\b/i, "Contact form"],
    [/\bmobile responsiveness\b/i, "Mobile responsiveness"],
    [/\badmin panel\b/i, "Admin panel"],
    [/\b(?:login|signup|sign ?up|authentication|user accounts?)\b/i, "User accounts / authentication"],
    [/\b(?:search|filter(?:ing)?|sort(?:ing)?)\b/i, "Search / filtering"],
  ];
  for (const [re, name] of patterns) {
    if (has(text, re)) found.push({ matched: true, quote: normalize(firstMatch(text, re)!) });
  }
  if (has(text, /\b(?:contact options?|contact)\b/i) && !has(text, /\bcontact form\b/i)) {
    found.push({ matched: true, quote: normalize(firstMatch(text, /\bcontact options?\b/i) || "contact"), reason: "Said 'contact options' — method not defined" });
  }
  return found;
}

function detectTimeline(text: string): Detection {
  const fullDate = firstMatch(
    text,
    /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,)?\s+\d{4}\b/i
  );
  if (fullDate) return { matched: true, quote: normalize(fullDate) };
  const dayFirst = firstMatch(
    text,
    /\b\d{1,2}(?:st|nd|rd|th)?\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+\d{4}\b/i
  );
  if (dayFirst) return { matched: true, quote: normalize(dayFirst) };
  const monthYear = firstMatch(
    text,
    /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+\d{4}\b/i
  );
  if (monthYear) return { matched: true, quote: normalize(monthYear) };
  const duration = firstMatch(text, /\b\d+\s*(?:day|week|month)s?\b/i);
  if (duration) return { matched: true, quote: normalize(duration) };
  const relativeDay = firstMatch(
    text,
    /\b(?:by|before)\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|\b(?:next|this|coming)\s+(?:week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|\b(?:tomorrow|tonight|day after tomorrow)\b/i
  );
  if (relativeDay) {
    return { matched: true, quote: normalize(relativeDay), reason: "Relative day given without exact calendar date" };
  }
  if (has(text, /\b(?:asap|soon|quickly|urgent|immediately)\b/i)) {
    return { matched: true, quote: normalize(firstMatch(text, /\b(?:asap|soon|quickly|urgent|immediately)\b/i)!), reason: "Urgency word, no explicit deadline" };
  }
  return { matched: false };
}

function detectContentOwnership(text: string): Detection {
  if (has(text, /\b(?:we will provide|we provide|we'll provide|client will provide|will supply|will be provided by us)\b/i)) {
    return { matched: true, quote: normalize(firstMatch(text, /\b(?:we will provide|we provide|we'll provide|client will provide|will supply|will be provided by us)\b[^.!?]*/i)!) };
  }
  if (has(text, /\b(?:logo files?|text|copy|images?|photos?|content)\b/i)) {
    return { matched: true, quote: normalize(firstMatch(text, /\b(?:logo files?|text|copy|images?|photos?|content)\b/i)!), reason: "Content mentioned but provider unclear" };
  }
  return { matched: false };
}

function detectBudget(text: string): Detection {
  const figure = firstMatch(text, /\$\s?\d[\d,.]*(?:\s*(?:k|usd|dollars?))?/i);
  if (figure) return { matched: true, quote: normalize(figure) };
  if (has(text, /\bbudget\b/i)) {
    return { matched: true, quote: normalize(firstMatch(text, /\bbudget[^.!?]*\b(?:discussed|tbd|to be|undecided)\b[^.!?]*/i) || "budget"), reason: "Budget mentioned but amount not stated" };
  }
  return { matched: false };
}

function detectHosting(text: string): Detection {
  if (has(text, /\bhosting\b/i)) {
    const ctx = firstMatch(text, /\bhosting\b[^.!?]*/i) || "hosting";
    const deferred = has(text, /\b(?:discussed|tbd|to be|undecided|later)\b/i);
    return {
      matched: true,
      quote: normalize(ctx),
      reason: deferred ? "Hosting mentioned but decision deferred" : undefined,
    };
  }
  return { matched: false };
}

function detectDefinitionOfDone(text: string): Detection {
  if (has(text, /\b(?:definition of done|acceptance criteria|sign[- ]?off|approval|launch|go[- ]?live)\b/i)) {
    return { matched: true, quote: normalize(firstMatch(text, /\b(?:definition of done|acceptance criteria|sign[- ]?off|approval|launch|go[- ]?live)\b[^.!?]*/i)!) };
  }
  return { matched: false };
}

function detectPageCount(text: string): Detection {
  const pageCount = firstMatch(text, /\b\d+\s*[- ]?\s*pages?\b/i);
  if (pageCount) return { matched: true, quote: normalize(pageCount) };
  return { matched: false };
}

const TBC = "To be confirmed";

export function analyze({ text }: AnalyzeInput): AnalysisResult {
  const trimmed = text.trim();
  const hasText = trimmed.length > 0;

  const deliverable = hasText ? detectDeliverable(trimmed) : { matched: false };
  const tech = hasText ? detectTechStack(trimmed) : { matched: false };
  const features = hasText ? detectFeatures(trimmed) : [];
  const timeline = hasText ? detectTimeline(trimmed) : { matched: false };
  const content = hasText ? detectContentOwnership(trimmed) : { matched: false };
  const budget = hasText ? detectBudget(trimmed) : { matched: false };
  const hosting = hasText ? detectHosting(trimmed) : { matched: false };
  const dod = hasText ? detectDefinitionOfDone(trimmed) : { matched: false };
  const pageCount = hasText ? detectPageCount(trimmed) : { matched: false };

  const deliverableDeferred = deliverable.matched && !!deliverable.reason;
  const deliverableStatus: ItemStatus = !deliverable.matched
    ? "missing"
    : deliverableDeferred
      ? "unclear"
      : "confirmed";

  const timelineUnclear = timeline.matched && !!timeline.reason;
  const timelineStatus: ItemStatus = !timeline.matched
    ? "missing"
    : timelineUnclear
      ? "unclear"
      : "confirmed";

  const contentUnclear = content.matched && !!content.reason;
  const contentStatus: ItemStatus = !content.matched
    ? "missing"
    : contentUnclear
      ? "unclear"
      : "confirmed";

  const budgetUnclear = budget.matched && !!budget.reason;
  const budgetStatus: ItemStatus = !budget.matched
    ? "missing"
    : budgetUnclear
      ? "unclear"
      : "confirmed";

  const hostingUnclear = hosting.matched && !!hosting.reason;
  const hostingStatus: ItemStatus = !hosting.matched
    ? "missing"
    : hostingUnclear
      ? "unclear"
      : "confirmed";

  const pageCountStatus: ItemStatus = pageCount.matched
    ? "confirmed"
    : hasText && has(trimmed, /\b(?:website|portfolio|landing page|site)\b/i)
      ? "unclear"
      : "missing";

  const vagueTerm = hasText ? firstVagueTerm(trimmed) : undefined;

  const items: AuditItem[] = [];
  let counter = 0;
  const nextId = () => `item-${++counter}`;

  // Deliverables
  items.push({
    id: nextId(),
    category: "Deliverable",
    status: deliverableStatus,
    summary: deliverable.matched
      ? `Primary deliverable identified: ${deliverable.quote}`
      : "No specific deliverable stated",
    quote: deliverable.matched ? deliverable.quote : undefined,
    reason: deliverableDeferred
      ? "Deliverable described only in vague terms — needs concrete scope"
      : deliverable.matched
        ? undefined
        : "What is being built (site, app, panel) is not stated",
  });

  if (tech.matched) {
    items.push({
      id: nextId(),
      category: "Deliverable",
      status: "confirmed",
      summary: `Technology named: ${tech.quote}`,
      quote: tech.quote,
    });
  }

  if (pageCount.matched) {
    items.push({
      id: nextId(),
      category: "Deliverable",
      status: "confirmed",
      summary: `Page count specified: ${pageCount.quote}`,
      quote: pageCount.quote,
    });
  } else if (pageCountStatus === "unclear") {
    items.push({
      id: nextId(),
      category: "Deliverable",
      status: "unclear",
      summary: "Page count not specified for the website",
      reason: "Site mentioned without a page count — scope is open-ended",
    });
  }

  // Features
  for (const f of features) {
    items.push({
      id: nextId(),
      category: "Feature",
      status: f.reason ? "unclear" : "confirmed",
      summary: `Feature mentioned: ${f.quote}`,
      quote: f.quote,
      reason: f.reason,
    });
  }

  // Timeline
  items.push({
    id: nextId(),
    category: "Timeline / Dates",
    status: timelineStatus,
    summary: timeline.matched
      ? !timelineUnclear
        ? `Deadline or timeframe stated: ${timeline.quote}`
        : timeline.reason === "Relative day given without exact calendar date"
          ? `Relative deadline given ('${timeline.quote}') without an exact calendar date`
          : `Urgency expressed ('${timeline.quote}') without an explicit deadline`
      : "No deadline or timeframe stated",
    quote: timeline.matched ? timeline.quote : undefined,
    reason: timelineUnclear
      ? `'${timeline.quote}' is not a date — a specific deadline is needed`
      : timeline.matched
        ? undefined
        : "Client has not committed to any start or end date",
  });

  // Content ownership
  items.push({
    id: nextId(),
    category: "Content Ownership",
    status: contentStatus,
    summary: content.matched
      ? contentUnclear
        ? `Content mentioned ('${content.quote}') but who supplies it is unclear`
        : `Client will supply content: ${content.quote}`
      : "Content ownership not stated",
    quote: content.matched ? content.quote : undefined,
    reason: contentUnclear
      ? "No explicit statement of who writes/approves the content"
      : content.matched
        ? undefined
        : "Responsibility for text, images, and logo is undefined",
  });

  // Budget
  items.push({
    id: nextId(),
    category: "Budget",
    status: budgetStatus,
    summary: budget.matched
      ? budgetUnclear
        ? `Budget raised ('${budget.quote}') but amount not stated`
        : `Budget stated: ${budget.quote}`
      : "Budget not mentioned",
    quote: budget.matched ? budget.quote : undefined,
    reason: budgetUnclear
      ? "Amount is deferred to a later discussion — needs a figure or range"
      : budget.matched
        ? undefined
        : "No budget amount, range, or payment terms given",
  });

  // Hosting
  items.push({
    id: nextId(),
    category: "Hosting",
    status: hostingStatus,
    summary: hosting.matched
      ? hostingUnclear
        ? `Hosting raised ('${hosting.quote}') but decision deferred`
        : `Hosting mentioned: ${hosting.quote}`
      : "Hosting not mentioned",
    quote: hosting.matched ? hosting.quote : undefined,
    reason: hostingUnclear
      ? "Who pays for and manages hosting is undecided"
      : hosting.matched
        ? undefined
        : "No hosting or domain decision stated",
  });

  // Definition of done
  items.push({
    id: nextId(),
    category: "Definition of Done",
    status: dod.matched ? "confirmed" : "missing",
    summary: dod.matched
      ? `Completion criteria mentioned: ${dod.quote}`
      : "Definition of done not stated",
    quote: dod.matched ? dod.quote : undefined,
    reason: dod.matched
      ? undefined
      : "No acceptance criteria, sign-off step, or launch definition given",
  });

  // Vague language meta-item
  if (vagueTerm) {
    items.push({
      id: nextId(),
      category: "Definition of Done",
      status: "unclear",
      summary: `Subjective language used: '${vagueTerm}'`,
      quote: vagueTerm,
      reason: "Subjective terms cannot be verified — replace with measurable criteria",
    });
  }

  // ---- Brief fields ----
  const fields: BriefData["fields"] = [
    {
      id: "project-name",
      label: "Project Name",
      value: "",
      toBeConfirmed: true,
    },
    {
      id: "deliverable",
      label: "Primary Deliverable",
      value: deliverable.matched && !deliverableDeferred ? deliverable.quote! : TBC,
      toBeConfirmed: !deliverable.matched || deliverableDeferred,
      sourceQuote: deliverable.matched && !deliverableDeferred ? deliverable.quote : undefined,
    },
    {
      id: "tech-stack",
      label: "Technology / Platform",
      value: tech.matched ? tech.quote! : TBC,
      toBeConfirmed: !tech.matched,
      sourceQuote: tech.matched ? tech.quote : undefined,
    },
    {
      id: "page-count",
      label: "Page / Screen Count",
      value: pageCount.matched ? pageCount.quote! : TBC,
      toBeConfirmed: !pageCount.matched,
      sourceQuote: pageCount.matched ? pageCount.quote : undefined,
    },
    {
      id: "deadline",
      label: "Deadline / Timeframe",
      value: timeline.matched && !timelineUnclear ? timeline.quote! : TBC,
      toBeConfirmed: !timeline.matched || timelineUnclear,
      sourceQuote: timeline.matched && !timelineUnclear ? timeline.quote : undefined,
    },
    {
      id: "features",
      label: "Features In Scope",
      value:
        features.filter((f) => !f.reason).map((f) => f.quote).join(", ") || TBC,
      toBeConfirmed: features.filter((f) => !f.reason).length === 0,
      sourceQuote: features.filter((f) => !f.reason).map((f) => f.quote).join(", ") || undefined,
    },
    {
      id: "content-ownership",
      label: "Content Ownership",
      value: content.matched && !contentUnclear ? `Client provides ${content.quote}` : TBC,
      toBeConfirmed: !content.matched || contentUnclear,
      sourceQuote: content.matched && !contentUnclear ? content.quote : undefined,
    },
    {
      id: "budget",
      label: "Budget",
      value: budget.matched && !budgetUnclear ? budget.quote! : TBC,
      toBeConfirmed: !budget.matched || budgetUnclear,
      sourceQuote: budget.matched && !budgetUnclear ? budget.quote : undefined,
    },
    {
      id: "hosting",
      label: "Hosting / Domain",
      value: hosting.matched && !hostingUnclear ? hosting.quote! : TBC,
      toBeConfirmed: !hosting.matched || hostingUnclear,
      sourceQuote: hosting.matched && !hostingUnclear ? hosting.quote : undefined,
    },
    {
      id: "definition-of-done",
      label: "Definition of Done",
      value: dod.matched ? dod.quote! : TBC,
      toBeConfirmed: !dod.matched,
      sourceQuote: dod.matched ? dod.quote : undefined,
    },
  ];

  // ---- Checklist ----
  const checklist: ChecklistItem[] = [];
  let ci = 0;
  const nextChecklistId = () => `chk-${++ci}`;
  const addCheck = (label: string, status: "confirmed" | "missing") => {
    checklist.push({ id: nextChecklistId(), label, done: false, status });
  };

  if (deliverable.matched && !deliverableDeferred) addCheck(`Primary deliverable (${deliverable.quote}) agreed in writing`, "confirmed");
  else addCheck("Primary deliverable agreed in writing", "missing");

  if (pageCount.matched) addCheck(`Page/screen count (${pageCount.quote}) confirmed`, "confirmed");
  else addCheck("Page/screen count confirmed", "missing");

  for (const f of features.filter((x) => !x.reason)) {
    addCheck(`Feature built and working: ${f.quote}`, "confirmed");
  }
  for (const f of features.filter((x) => x.reason)) {
    addCheck(`Feature method confirmed: ${f.quote}`, "missing");
  }

  addCheck(timeline.matched && !timelineUnclear ? `Deadline confirmed (${timeline.quote})` : "Deadline confirmed", timeline.matched && !timelineUnclear ? "confirmed" : "missing");
  addCheck(content.matched && !contentUnclear ? "All content received from client" : "All content received from client (source TBD)", content.matched && !contentUnclear ? "confirmed" : "missing");
  addCheck(budget.matched && !budgetUnclear ? `Budget agreed (${budget.quote})` : "Budget agreed in writing", budget.matched && !budgetUnclear ? "confirmed" : "missing");
  addCheck(hosting.matched && !hostingUnclear ? "Hosting and domain arranged" : "Hosting and domain arranged (owner TBD)", hosting.matched && !hostingUnclear ? "confirmed" : "missing");
  addCheck("Final review and client sign-off completed", "missing");
  addCheck("Project handed over and launch verified", "missing");

  // ---- Clarification questions ----
  const questions: ClarificationQuestion[] = [];
  let qi = 0;
  const nextQId = () => `q-${++qi}`;
  const addQ = (question: string, basis: "Unclear" | "Missing", reason: string) => {
    questions.push({ id: nextQId(), priority: questions.length + 1, question, basis, reason });
  };

  if (timelineStatus !== "confirmed") {
    addQ(
      timeline.matched
        ? `You said '${timeline.quote}' — what specific calendar date should the project be delivered by?`
        : "What specific calendar date should the project be delivered by?",
      timeline.matched ? "Unclear" : "Missing",
      timeline.matched ? "Urgency word used instead of a date" : "No deadline given"
    );
  }
  if (budgetStatus !== "confirmed") {
    addQ(
      budget.matched
        ? "What budget range has been allocated for this project?"
        : "What is the budget range for this project, and what payment schedule do you prefer?",
      budget.matched ? "Unclear" : "Missing",
      budget.matched ? "Budget amount deferred" : "Budget never mentioned"
    );
  }
  if (!deliverable.matched || deliverableDeferred) {
    addQ(
      "What exactly should be built — a website, a web app, or a mobile app — and what are the core screens or sections?",
      "Missing",
      "Deliverable described only in vague terms"
    );
  } else if (pageCountStatus === "unclear") {
    addQ(
      "How many pages or screens should the deliverable include, and what is on each one?",
      "Missing",
      "Site scope open-ended without a page count"
    );
  }
  if (hostingStatus !== "confirmed") {
    addQ(
      hosting.matched
        ? "Who will arrange and pay for hosting and the domain name?"
        : "Who will provide hosting and the domain name, and do you have a preferred provider?",
      hosting.matched ? "Unclear" : "Missing",
      hosting.matched ? "Hosting decision deferred" : "Hosting never mentioned"
    );
  }
  if (contentStatus !== "confirmed") {
    addQ(
      content.matched
        ? "Who exactly will write and approve the text, images, and logo — you, or our team?"
        : "Who will supply the text, images, and logo files — you, or our team?",
      content.matched ? "Unclear" : "Missing",
      content.matched ? "Content provider not explicit" : "Content ownership not mentioned"
    );
  }
  const vagueFeatures = features.filter((f) => f.reason);
  if (vagueFeatures.length > 0) {
    addQ(
      `For '${vagueFeatures[0].quote}' — what exactly should this include (form fields, email link, phone, map, etc.)?`,
      "Unclear",
      "Feature mentioned without specifics"
    );
  }
  if (vagueTerm) {
    addQ(
      `You used the word '${vagueTerm}' — can you describe what success looks like in concrete, measurable terms?`,
      "Unclear",
      "Subjective term needs a verifiable definition"
    );
  }
  if (!dod.matched) {
    addQ(
      "How will we both know the project is finished — what review, sign-off, or launch checklist should we agree on?",
      "Missing",
      "No definition of done given"
    );
  }

  const limitedQuestions = questions.slice(0, 7);

  return {
    items,
    highlight: { html: "", spans: [] },
    brief: { fields, checklist },
    questions: limitedQuestions,
  };
}
