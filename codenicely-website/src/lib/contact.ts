/**
 * Contact form schema, shared by the browser (instant feedback) and the
 * server (the only validation that counts). No dependency: the rules are
 * small and explicit.
 */

/** Official project types from the current /contact form. */
export const projectTypes = [
  "AI-Powered MVP Development",
  "Enterprise AI Solutions",
  "SaaS Platform Development",
  "E-commerce Platform",
  "Mobile App Development",
  "AI Team on Retainer",
  "Business Process Automation",
  "Product Strategy & Consultation",
  "Not Sure - Need Consultation",
] as const;

export type ContactInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  projectType: string;
  message: string;
  /** Honeypot: real people never see or fill this. */
  website?: string;
};

export type FieldErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9 ()\-.]{6,20}$/;

export const limits = { name: 80, email: 254, phone: 24, message: 5000, messageMin: 20 } as const;

export function normalise(raw: Record<string, unknown>): ContactInput {
  const s = (k: string) => (typeof raw[k] === "string" ? (raw[k] as string).trim() : "");
  return {
    firstName: s("firstName"),
    lastName: s("lastName"),
    email: s("email"),
    phone: s("phone"),
    projectType: s("projectType"),
    message: s("message"),
    website: s("website"),
  };
}

export function validate(v: ContactInput): FieldErrors {
  const e: FieldErrors = {};
  if (!v.firstName) e.firstName = "Enter your first name.";
  else if (v.firstName.length > limits.name) e.firstName = "First name is too long.";
  if (!v.lastName) e.lastName = "Enter your last name.";
  else if (v.lastName.length > limits.name) e.lastName = "Last name is too long.";
  if (!v.email) e.email = "Enter your email address.";
  else if (v.email.length > limits.email || !EMAIL.test(v.email)) e.email = "Enter an email address like name@company.com.";
  if (!v.phone) e.phone = "Enter your mobile number, with country code.";
  else if (!PHONE.test(v.phone) || v.phone.replace(/\D/g, "").length < 6) e.phone = "Enter a valid number, for example +1 682 710 7376.";
  if (v.projectType && !(projectTypes as readonly string[]).includes(v.projectType)) e.projectType = "Choose a project type from the list.";
  if (!v.message) e.message = "Tell us about your project.";
  else if (v.message.length < limits.messageMin) e.message = `Add a little more detail (at least ${limits.messageMin} characters).`;
  else if (v.message.length > limits.message) e.message = `Keep it under ${limits.message} characters.`;
  return e;
}
