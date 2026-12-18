/**
 * Contact form. Everything happens in the browser: the message is checked,
 * then turned into a ready-to-send draft for the visitor's own email app.
 * Nothing is sent to a server and nothing is stored.
 */
import { buildMailto, validateInquiry, type FieldErrors } from "@/lib/contact"

const form = document.querySelector<HTMLFormElement>("[data-contact]")

if (form) {
  const notice = form.querySelector<HTMLElement>("[data-notice]")!
  const noticeText = form.querySelector<HTMLElement>("[data-notice-text]")!
  const noticeLink = form.querySelector<HTMLAnchorElement>("[data-notice-link]")!
  const fields = ["name", "email", "inquiry", "message"] as const
  form.querySelector<HTMLButtonElement>("[data-submit]")?.removeAttribute("disabled")

  const showErrors = (errors: FieldErrors) => {
    for (const field of fields) {
      const wrap = form.querySelector<HTMLElement>(`[data-field="${field}"]`)
      const control = form.elements.namedItem(field) as HTMLElement | null
      const error = form.querySelector<HTMLElement>(`#contact-${field}-error`)
      if (!wrap || !control || !error) continue
      const message = errors[field] ?? ""
      wrap.classList.toggle("is-invalid", Boolean(message))
      error.textContent = message
      error.hidden = !message
      control.setAttribute("aria-invalid", message ? "true" : "false")
      if (message) control.setAttribute("aria-describedby", error.id)
      else control.removeAttribute("aria-describedby")
    }
  }

  const showNotice = (status: "invalid" | "ready" | "unconfigured", text: string, mailto = "") => {
    notice.className = `form__notice is-${status}`
    notice.hidden = false
    noticeText.textContent = text
    noticeLink.hidden = !mailto
    if (mailto) noticeLink.href = mailto
    else noticeLink.removeAttribute("href")
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault()
    const data = new FormData(form)
    const input = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      inquiry: String(data.get("inquiry") ?? ""),
      message: String(data.get("message") ?? ""),
      company: String(data.get("company") ?? ""),
    }

    // The hidden "company" field is a trap for bots: people never fill it.
    if (input.company.trim()) {
      showErrors({})
      showNotice("unconfigured", "The form could not prepare a message.")
      return
    }

    const result = validateInquiry(input)
    if (!result.ok) {
      showErrors(result.fieldErrors)
      showNotice("invalid", "Check the fields marked above.")
      const first = fields.find((field) => result.fieldErrors[field])
      if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus()
      return
    }

    showErrors({})
    const to = form.dataset.to ?? ""
    if (!to.includes("@")) {
      showNotice(
        "unconfigured",
        "Your message looks good, but email delivery isn't switched on yet. Please reach out through the links on this page instead.",
      )
      return
    }
    showNotice(
      "ready",
      "Your message is ready. Open the draft to send it from your own email app. Nothing was stored.",
      buildMailto(to, result.value),
    )
  })
}
