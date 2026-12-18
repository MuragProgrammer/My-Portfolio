/** Hero lines and section intros. Edit them at /login, or in src/content/. */
import heroData from "@/content/hero.json"
import sectionData from "@/content/sections.json"

export type Hero = { tagline: string; typedPhrases: string[]; lead: string }
export type Sections = {
  projectsIntro: string
  emptyTitle: string
  emptyText: string
  skillsIntro: string
  processIntro: string
  contactTitle: string
  contactText: string
}

export const hero = heroData as Hero
export const sections = sectionData as Sections
