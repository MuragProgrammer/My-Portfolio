# Design notes

## Research used

- **Anthropic `frontend-design` skill** (github.com/anthropics/skills, `skills/frontend-design/SKILL.md`). Process followed: ground the subject, plan tokens, review the plan against generic defaults, build, then critique with screenshots. Its list of default "AI look" patterns drove most of the changes from the old site.
- **Impeccable** (github.com/pbakaus/impeccable). Its slop tells: Inter everywhere, purple-blue gradients, cards inside cards, grey text on colour, icon tiles above every heading.
- **Taste Skill** (github.com/Leonxlnx/taste-skill). One signature hero moment, real project content over stock visuals, static fallbacks for phones and reduced motion.
- **Hiring-focused portfolio guides** (Scrimba, DEV Community, MentorCruise, 2026). Recruiters want to understand who you are within seconds, see live projects with code and write-ups, and have the site work on a phone.

## What changed from the original

| Original | Now | Why |
| --- | --- | --- |
| Near-black page with neon cyan accent | Cool paper background, navy ink, one marigold accent | The skill lists "near-black with one acid accent" as a default to avoid. Light pages also read better for recruiters scanning quickly. |
| ALL-CAPS monospace labels, "01 / 02" on every section | Sentence case. Numbers only on the six process steps, which really are a sequence | Both are listed AI-default tells |
| Decorative 3D octahedron (Three.js, GSAP, Lenis) | An interactive SVG "stack": five layers from interface down to hardware | The hero object now carries information: Martin works every layer. Zero animation libraries. |
| Skills hidden behind tabs | All skills visible in one scannable table | Recruiters scan for keywords; tabs hide them |
| Projects after Profile and Practice | Projects directly after the hero | Projects are what hiring teams look for first |
| "Dates not on file" shown to visitors | Empty values hidden | Placeholder text looks unfinished |
| Form clears itself on a validation error | Form keeps what the visitor typed | Basic form courtesy |

## Tokens

| Name | Hex | Use |
| --- | --- | --- |
| paper | `#f4f6f8` | Page |
| ink | `#0e1a2b` | Text, solid buttons, contact band |
| slate | `#4b596b` | Secondary text (≈6.5:1 on paper) |
| rule | `#d3dae3` | Hairlines |
| marigold | `#f2b33d` | The active layer, accents, focus. Never text on light |

Type: **Bricolage Grotesque** for display, **IBM Plex Sans** for body.

## Motion

(v1) One moment only: the stack layers drop into place on load, then the active layer slides out when chosen. `prefers-reduced-motion` turns every animation and transition off.

## Accessibility

One `h1`; every section is labelled by its heading. The stack layers are keyboard-focusable buttons (Tab to move, Enter or Space to choose), and the chosen layer is announced through a polite live region. 44px minimum touch targets. Visible focus rings. Form errors are tied to their fields with `aria-describedby`.

---

## Version 2: AI theme and 3D (requested after v1)

The brief changed to "more 3D, AI-focused, and fast on low-end phones and PCs".

- **Palette:** deep navy (`#070d18`), not neutral black, with two signal colours. Teal `#5ee6d0` is the network's resting state; marigold `#f5b942` marks whatever is active. Dark suits glowing 3D, and the navy keeps it from reading as the generic black-and-neon look.
- **Hero:** a 3D neural network whose five layers are Martin's skill layers, left to right: Interface, Backend, **AI** (the largest, centre layer), Data, Hardware. Signals travel between layers. It walks through the layers on its own until the visitor picks one, and the chosen layer lights up in marigold. The idea from v1 (one person across the whole stack) is kept, now shown as a network.
- **Copy:** the role line now reads "Full-stack developer building AI-powered apps", with a typed line cycling through AI chatbots, LLM-powered features, workflow automations and full-stack web apps. The Skills section leads with a wide AI card.
- **3D through the page:** scroll-driven 3D section entrances (CSS scroll timelines), mouse-tilt cards with a soft light that follows the cursor, a spinning wireframe "build" cube in the empty projects state, a signal pulse running along the process pipeline, and a moving perspective grid floor behind the contact section.
- **Performance:** see the table in README.md. (v2, Next.js build) Tested in the browser: a desktop started in "full" mode and a 390px phone in "lite"; under an artificial main-thread load the scene stepped from full to lite to a still frame in about 10 seconds. From v3 on, devices with 4 or fewer cores or 4 GB or less memory start in lite, and the scene steps full -> lite -> half frame rate -> still. The page never scrolls sideways at 390px.

---

## Version 3: faster and cooler (Astro rebuild)

The brief: "make the design more fast and more cool", then "rebuild it with the best library you found".

- **Research:** four research agents (3D engines, animation libraries, the native browser platform, site frameworks), each followed by a fact-checker that tried to refute the claims. Verdicts: keep the hand-written WebGL (no engine is faster for a scene this small; Three.js is about 125 KB gzipped, R3F more); use native CSS scroll timelines for scroll motion (Baseline in all three browser engines since Firefox 159, October 2026); Motion is the best small library if a spring or gesture is ever needed; for the site framework, Astro 7.5 ships zero framework JavaScript for a static page.
- **Framework:** moved from Next.js 16 + React 19 to Astro 7.5. Same content, same look, same section order; the React components became `.astro` components and four small TypeScript scripts.
- **Hero, cooler:** the network now *assembles itself* the first time it appears (nodes fly in layer by layer and land on the still picture), a bright *thinking wave* sweeps across the layers whenever a different layer is chosen, and *scrolling out of the hero squeezes the network into the initials "MT"* (scroll back and it unfolds). A small corner readout shows the render mode. The info panel no longer changes height between layers (all five share one grid cell and cross-fade). To show three letters instead, change `MONOGRAM` in `src/lib/neural-scene.ts` to `"MLT"`.
- **Page:** a reading-progress hairline under the header (CSS only), entrances only on cards and timeline rows (not on every paragraph), flat cards on touch screens, a lighter contact grid floor (no mask, small clipped box), the blue wash removed from the hero glow, a flat info panel with a marigold dot instead of the gradient and side stripe.
- **About:** a bento grid (cards of different sizes): a large intro card, a tall card that draws "the interface" in front of "the system behind it" with light running between them, cards for automation and for the job goal (with a Get in touch button), and a row of fact cards with icons. Education is no longer shown.
- **Experience:** oldest at the top, latest at the bottom, sorted by each entry's `start` date in `src/data/experience.ts`; the latest entry gets the marigold bullet.
- **How I work:** the line now runs from each number circle to the next, drawn over the cards and under the circles; a light travels along it from step 1 to step 6 while the section is on screen.
- **Mobile menu:** now closes after choosing a link, on Escape and on a tap outside.
- **Speed:** see the before/after table in README.md.
