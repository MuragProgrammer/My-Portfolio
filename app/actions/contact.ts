"use server"

import { profile } from "@/data/profile"
import { buildMailto, validateInquiry, type ContactState } from "@/lib/contact"

export async function submitInquiry(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const input = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    inquiry: String(formData.get("inquiry") ?? ""),
    message: String(formData.get("message") ?? ""),
    company: String(formData.get("company") ?? ""),
  }

  if (input.company.trim()) {
    return {
      status: "unconfigured",
      fieldErrors: {},
      mailto: "",
      notice: "The form could not prepare a message.",
    }
  }

  const result = validateInquiry(input)

  if (!result.ok) {
    return {
      status: "invalid",
      fieldErrors: result.fieldErrors,
      mailto: "",
      notice: "Check the fields marked below.",
    }
  }

  if (!profile.email || !profile.email.includes("@")) {
    return {
      status: "unconfigured",
      fieldErrors: {},
      mailto: "",
      notice:
        "The inquiry is valid. Delivery is off until your email address is added in data/profile.ts. Nothing was stored.",
    }
  }

  return {
    status: "ready",
    fieldErrors: {},
    mailto: buildMailto(profile.email, result.value),
    notice: "The inquiry is valid. Open the email draft to send it from your own mail app. Nothing was stored.",
  }
}
