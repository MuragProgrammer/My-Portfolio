/**
 * Experience. Edit it at /login (Experience), or in
 * src/content/experience.json.
 *
 * ORDER RULE: the page always shows the oldest entry at the top and the
 * latest at the bottom. You do not need to keep this list in order: the
 * page sorts it by `start` (see sortJourney below), so new entries can be
 * added anywhere.
 *
 * - start: when it began, as "YYYY-MM" (for example "2026-02"). It is only
 *   used for sorting and is never shown; `period` is the text people see.
 * - Leave start as "" for ongoing work with no start date: it is placed
 *   after every dated entry, as the latest.
 * - Leave organization as "" while unknown: empty values are hidden.
 */
import data from "@/content/experience.json"

export type JourneyItem = {
  start: string
  period: string
  title: string
  organization: string
  summary: string
  points: string[]
}

export const journey = (data as { entries: JourneyItem[] }).entries

/** Oldest first, latest last; undated (ongoing) entries go at the end. */
export function sortJourney(items: readonly JourneyItem[]): JourneyItem[] {
  return [...items].sort((a, b) => {
    if (a.start === b.start) return 0
    if (a.start === "") return 1
    if (b.start === "") return -1
    return a.start < b.start ? -1 : 1
  })
}
