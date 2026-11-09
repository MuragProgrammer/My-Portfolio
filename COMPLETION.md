# MARTIN.EXE — Completion report

Checked 2026-11-09 against the local Next.js dev server.

## What shipped

A single-page portfolio with a poster hero, an adaptive WebGL signal instrument, and six sections: profile, practice, selected work, journey, process, and contact. Content lives in `data/`. The project archive is empty until real entries are added.

## Skill inspection

`website-development` was loaded. GOATED UI, Scroll Craft, Parallux, Taste Skill, UI/UX Pro Max, Anthropic Frontend Design, and Impeccable are not installed, so none of their engines were used. Scroll smoothing is Lenis. GSAP owns the hero reveal. CSS and one IntersectionObserver own the interface motion. Framer Motion was removed.

## Build

`npm run build` succeeds on Next.js 16.4.5. The route is a static page. ESLint is clean.

## Browser checks

| Viewport | Result |
| --- | --- |
| 1440 × 900 | Name, headline, and instrument share the first screen. No horizontal overflow. |
| 1024 × 768 | Title ends before the canvas starts. No overflow. |
| 768 × 1024 | Stacked hero, instrument fully in frame, both calls to action visible. No overflow. |
| 390 × 844 | Menu opens. Instrument band is 260px. Primary button sits inside the first screen. No overflow. |
| 375 × 812 | Name stays inside the viewport. No overflow. |

The contact form was submitted empty and returned field errors. A valid inquiry returned: delivery is off until an address is added in `data/profile.ts`. Nothing is stored.

The mobile menu clipping bug caused by `backdrop-filter` creating a fixed-position containing block was found in browser QA and fixed.

## Known limits

- The dev overlay reports a hydration mismatch caused by the browser tool injecting `data-cursor-ref`. It is not an application branch.
- React Three Fiber logs `THREE.Clock` deprecation from inside Three.js. It does not affect the scene.
- The project archive is intentionally empty.
- Email, LinkedIn, and GitHub render as “Not configured” until `data/profile.ts` is filled in.
- Bloom and shader image distortion were left out. The instrument is deferred until idle, capped at 30 FPS, and replaced by CSS on mobile, reduced-motion, coarse-pointer, and data-saving devices.
- `npm audit` reports eight moderate advisories in ESLint development tooling through `minimatch`. The offered automatic fix downgrades `eslint-config-next` across a major version, so it was not applied.

## How to turn delivery on

Put a real address in `data/profile.ts` `email`. A valid form then returns an email draft instead of the configuration notice. Add `https://` URLs for `linkedin` and `github` when those profiles exist.
