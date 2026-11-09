"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { submitInquiry } from "@/app/actions/contact"
import { ConfiguredLink, EmailStatus } from "@/components/ui/ConfiguredLink"
import { SectionLabel } from "@/components/ui/SectionLabel"
import { profile } from "@/data/profile"
import { initialContactState, inquiryOptions } from "@/lib/contact"

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" className="link-solid w-full sm:w-auto" disabled={pending}>
      {pending ? "Checking" : "Validate inquiry"}
    </button>
  )
}

export function ContactSection() {
  const [state, formAction] = useActionState(submitInquiry, initialContactState)

  return (
    <section id="contact" className="section-frame contact-section border-t border-line" data-reveal-section>
      <div className="shell grid gap-14 py-24 lg:grid-cols-12 lg:py-32">
        <div className="section-intro lg:col-span-6">
          <SectionLabel index="06">Contact</SectionLabel>
          <h2 className="section-title mt-6 font-display text-[clamp(2.6rem,6vw,5.4rem)] uppercase leading-[0.88] tracking-[-0.05em]">
            Have an idea?
            <br />
            Let&apos;s build something extraordinary.
          </h2>
          <p className="mt-6 max-w-md text-base leading-7 text-mute">
            Employment, a freelance build, or a collaboration. Say what the system needs to do.
          </p>
          <div className="mt-10">
            <EmailStatus />
            <ConfiguredLink href={profile.linkedin} label="LinkedIn" />
            <ConfiguredLink href={profile.github} label="GitHub" />
          </div>
        </div>

        <form action={formAction} noValidate className="inquiry-form lg:col-span-5 lg:col-start-8">
          <div className="inquiry-form__header">
            <span>Inquiry terminal</span>
            <span>Secure input / 01</span>
          </div>
          <div className="hp" aria-hidden="true">
            <label>
              Company website
              <input name="company" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <div className={`field ${state.fieldErrors.name ? "is-invalid" : ""}`}>
            <label htmlFor="inquiry-name">Name</label>
            <input id="inquiry-name" name="name" autoComplete="name" aria-invalid={Boolean(state.fieldErrors.name)} aria-describedby={state.fieldErrors.name ? "inquiry-name-error" : undefined} />
            {state.fieldErrors.name ? (
              <p id="inquiry-name-error" className="text-sm text-paper">
                {state.fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div className={`field ${state.fieldErrors.email ? "is-invalid" : ""}`}>
            <label htmlFor="inquiry-email">Email</label>
            <input id="inquiry-email" name="email" type="email" autoComplete="email" aria-invalid={Boolean(state.fieldErrors.email)} aria-describedby={state.fieldErrors.email ? "inquiry-email-error" : undefined} />
            {state.fieldErrors.email ? (
              <p id="inquiry-email-error" className="text-sm text-paper">
                {state.fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className={`field ${state.fieldErrors.inquiry ? "is-invalid" : ""}`}>
            <label htmlFor="inquiry-type">Inquiry</label>
            <select id="inquiry-type" name="inquiry" defaultValue="employment" aria-invalid={Boolean(state.fieldErrors.inquiry)} aria-describedby={state.fieldErrors.inquiry ? "inquiry-type-error" : undefined}>
              {inquiryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {state.fieldErrors.inquiry ? (
              <p id="inquiry-type-error" className="text-sm text-paper">
                {state.fieldErrors.inquiry}
              </p>
            ) : null}
          </div>

          <div className={`field ${state.fieldErrors.message ? "is-invalid" : ""}`}>
            <label htmlFor="inquiry-message">Message</label>
            <textarea id="inquiry-message" name="message" rows={5} aria-invalid={Boolean(state.fieldErrors.message)} aria-describedby={state.fieldErrors.message ? "inquiry-message-error" : undefined} />
            {state.fieldErrors.message ? (
              <p id="inquiry-message-error" className="text-sm text-paper">
                {state.fieldErrors.message}
              </p>
            ) : null}
          </div>

          <SubmitButton />

          <p className="mt-4 text-sm leading-6 text-faint">
            The form checks the fields on the server. It does not store the message. When an email is set in the site
            configuration, a valid inquiry opens a draft in your mail app.
          </p>

          {state.notice ? (
            <div role="status" className="mt-6 border border-line px-4 py-4">
              <p className="text-sm leading-6 text-paper">{state.notice}</p>
              {state.mailto ? (
                <a href={state.mailto} className="mt-4 inline-flex link-line">
                  Open email draft
                </a>
              ) : null}
            </div>
          ) : null}
        </form>
      </div>
    </section>
  )
}
