# MARTIN.EXE — Design direction

## Skill inspection

Inspected 2026-11-09.

Installed and used:

- `website-development` at `~/.cursor/skills/website-development/SKILL.md`

Not installed. They were not loaded, and their engines were not mixed in:

- GOATED UI (`frontend-atlas`) — `npx skills add flash-hero/GOATED-UI-SKILL`
- Scroll Craft (`scroll-craft`) — copy `plugins/nateherk-design/skills/scroll-craft` from `nateherkai/scroll-craft`
- Parallux (`parallux`) — copy root `SKILL.md` plus `parallux/references` and `parallux/templates` from `EfajTahamidRifat/Parallux`
- Taste Skill, UI/UX Pro Max, Anthropic Frontend Design, and Impeccable — not present under `~/.cursor/skills` or this project's `.cursor/skills`

The project archive is intentionally empty. New entries are read from `data/projects.ts`; no sample work is rendered.

## Concept

A dark control room for a working engineer. The page should feel machined and quiet, closer to a laboratory instrument than a game menu. Neon is a signal color, used on the active state, the 3D rim light, and focus. It is not a wash.

The signature object is the Signal Instrument: a chrome octahedron on a metal spindle, two thin orbital rings, a cyan core, and a small field of dust. It sits beside the copy and never covers the name.

## Audience and job

Primary visitors are hiring teams and people who need a site, application, or automation built. The page has to answer, in order: who Martin is, what he can build, what he has actually worked on, and how to reach him.

## Color

| Token | Value | Use |
| --- | --- | --- |
| void | `#07090d` | Page background |
| panel | `#10141c` | Plates and form fields |
| paper | `#e8e4db` | Primary text |
| mute | `#a3a9b3` | Secondary text |
| faint | `#8b93a0` | Labels that are not the main reading text |
| line | `#2a3140` | Hairline structure |
| cyan | `#5ce1ff` | Focus, active index, availability, one rim light |
| magenta | `#ff4d93` | Errors and the second rim light |

No purple-blue gradient fields, glass cards, or glowing text.

## Type

- Space Grotesk — names, section titles, project titles
- Inter — paragraphs and form text
- JetBrains Mono — indexes, status, metadata

The name is set in three stacked lines, uppercase, tight leading. Body copy stays in sentence case and within a measure that can be read.

## Layout

Desktop is a 12-column editorial grid inside a 1440px shell. The hero is a poster: status row, the name, then a split of copy and instrument. Later sections are full-width rows separated by hairlines, not cards.

Mobile is its own stack. The instrument gets a short band. Navigation becomes a full-screen list. Nothing depends on hover.

## Components

- Sharp corners, 1px borders, no pills
- Magnetic text links on fine pointers only
- The empty project archive is an intentional system grid. Real project plates render only after entries are added
- Unconfigured email and social URLs are status rows, not dead buttons
- Skill groups are a tab list and a typographic matrix. No proficiency percentages

## Responsive rules

- 1440: name and instrument share the first viewport
- 1024: same structure, tighter type
- 768 and below: stacked sections, 44px targets, no custom cursor
- 390 and 375: the name wraps as three lines, no horizontal scroll

## Motion principles

Written in `MOTION.md`. One scroll system. GSAP only owns the hero entrance; CSS and one observer handle interface motion. The instrument is decorative and marked hidden from assistive tech. The words carry the meaning.
