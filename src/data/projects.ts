/**
 * Project archive. Add projects at /login (Projects), or in
 * src/content/projects.json. Intentionally empty: add real, shipped work only.
 * See PROJECT-IDEAS.md for what to build first.
 *
 * Every entry renders as a case-study card. Fields set to null are hidden.
 * Screenshots uploaded in the editor are saved in public/images/projects/
 * (1600x1000 works well).
 */
import data from "@/content/projects.json"

export type Project = {
  title: string
  /** One line: what it is and who it is for. */
  summary: string
  /** e.g. "Full-stack web app", "AI tool", "Automation" */
  category: string
  year: string
  /** What you did, e.g. "Solo: design, backend, deployment" */
  role: string
  technologies: string[]
  image: string | null
  /** The problem the project solves. */
  challenge: string | null
  /** How you solved it: architecture, key decisions. */
  solution: string | null
  /** What changed: numbers, users, speed, lessons. */
  outcome: string | null
  liveUrl: string | null
  repositoryUrl: string | null
  featured: boolean
}

export const projects = (data as { projects: Project[] }).projects
