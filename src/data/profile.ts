/**
 * Public contact record. Edit it at /login (Profile), or in
 * src/content/profile.json. Leave a value empty until the real one exists:
 * empty links are hidden, never rendered as dead buttons.
 */
import data from "@/content/profile.json"

export type Profile = {
  name: string
  firstName: string
  role: string
  location: string
  availability: string
  email: string
  linkedin: string
  github: string
  /** A PDF uploaded through the editor, e.g. "/files/resume.pdf" */
  resume: string | null
  /** A photo uploaded through the editor, e.g. "/images/portrait.jpg" */
  portrait: string | null
  seoDescription: string
}

export const profile = data as Profile
