/** The About section. Edit it at /login (About), or in src/content/about.json. */
import data from "@/content/about.json"

export type Story = {
  title: string
  lead: string
  stackText: string
  automationText: string
  goalText: string
  /** The front plate of the About diagram. */
  interfaceTools: string[]
  /** The back plate of the About diagram. */
  systemTools: string[]
  automation: string[]
  facts: { label: string; value: string }[]
}

export const story = data as Story
