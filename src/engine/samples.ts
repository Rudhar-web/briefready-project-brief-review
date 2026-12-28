export interface SampleRequest {
  id: string;
  label: string;
  description: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: "vague",
    label: "Vague Request",
    description: "Modern website, no specifics",
    text: "Build a modern website quickly for our startup. Keep it simple and clean, maybe some contact options. Let me know ASAP.",
  },
  {
    id: "partial",
    label: "Partially Detailed Request",
    description: "Scope, tech, and date included",
    text: "Looking for a 5-page portfolio website in React by Jan 20, 2027. We will provide all text and logo files. Need a contact form and mobile responsiveness. Budget and hosting to be discussed.",
  },
  {
    id: "complex",
    label: "Complex App Request",
    description: "Ecommerce app, admin panel, payments",
    text: "Build an ecommerce app with payment gateway and admin panel soon. Needs to look user-friendly.",
  },
];
