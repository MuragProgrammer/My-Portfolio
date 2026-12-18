export const inquiryOptions = [
  { value: "employment", label: "Employment" },
  { value: "freelance", label: "Freelance project" },
  { value: "collaboration", label: "Collaboration" },
] as const

export type InquiryValue = (typeof inquiryOptions)[number]["value"]

export type InquiryInput = {
  name: string
  email: string
  inquiry: string
  message: string
  company: string
}

export type FieldErrors = Partial<Record<"name" | "email" | "inquiry" | "message", string>>

export type ContactState = {
  status: "idle" | "invalid" | "ready" | "unconfigured"
  fieldErrors: FieldErrors
  mailto: string
  notice: string
  /** What the visitor typed, so a failed check does not wipe the form. */
  values?: Partial<Record<"name" | "email" | "inquiry" | "message", string>>
}

export const initialContactState: ContactState = {
  status: "idle",
  fieldErrors: {},
  mailto: "",
  notice: "",
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateInquiry(
  input: InquiryInput,
): { ok: true; value: InquiryInput } | { ok: false; fieldErrors: FieldErrors } {
  const value: InquiryInput = {
    name: input.name.trim().replace(/\s+/g, " "),
    email: input.email.trim(),
    inquiry: input.inquiry.trim(),
    message: input.message.trim(),
    company: input.company,
  }
  const fieldErrors: FieldErrors = {}

  if (value.name.length < 2 || value.name.length > 80) {
    fieldErrors.name = "Enter your name, between 2 and 80 characters."
  }

  if (!emailPattern.test(value.email) || value.email.length > 120) {
    fieldErrors.email = "Enter a valid email address."
  }

  if (!inquiryOptions.some((option) => option.value === value.inquiry)) {
    fieldErrors.inquiry = "Choose what this inquiry is about."
  }

  if (value.message.length < 20 || value.message.length > 2000) {
    fieldErrors.message = "Write between 20 and 2000 characters so the work is clear."
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors }
  }

  return { ok: true, value }
}

export function buildMailto(to: string, value: InquiryInput): string {
  const subject = `Inquiry (${value.inquiry}) from ${value.name}`
  const body = [`Name: ${value.name}`, `Email: ${value.email}`, `Inquiry: ${value.inquiry}`, "", value.message].join(
    "\n",
  )

  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
