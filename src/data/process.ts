/** "How I work". Edit it at /login (How I work), or in src/content/process.json. */
import data from "@/content/process.json"

export type ProcessStep = { title: string; body: string }

export const processSteps = (data as { steps: ProcessStep[] }).steps
