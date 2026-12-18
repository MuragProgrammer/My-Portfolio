/**
 * Skills, grouped as the layers of a running system. Edit them at /login
 * (Skills), or in src/content/skills.json.
 *
 * There are always exactly five groups: they are the five layers of the hero
 * neural network, left to right, and the middle one (the third) is the large
 * AI layer. The group whose id is "automation" leads the Skills section.
 */
import data from "@/content/skills.json"

export type StackLayer = {
  id: string
  title: string
  short: string
  summary: string
  tools: { name: string; note: string }[]
}

export const stack = (data as { groups: StackLayer[] }).groups
