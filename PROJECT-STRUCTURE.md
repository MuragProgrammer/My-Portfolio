# MARTIN.EXE — Technical architecture

## Stack

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4. The scaffold already enabled `cacheComponents` and `partialPrefetching`. The page is a static shell. The contact action does not read cookies or request headers, so it does not force a dynamic render.

The app stays at the repository root. The scaffold was created without a `src/` directory, and moving `app/` would not change the product.

## Runtime pieces

- `app/layout.tsx` — fonts, metadata, boot curtain, skip link
- `app/page.tsx` — server entry that renders the client experience
- `app/actions/contact.ts` — server action that validates an inquiry and, only when an email exists in data, returns a mailto draft
- `components/layout/GlobalEnhancements.tsx` — one reveal observer, scroll progress, cursor, and smooth scroll
- `components/three/` — lazily loaded canvas, scene, and CSS fallback
- `data/` — the only place personal facts, projects, and URLs should change
- `lib/contact.ts` — shared field validation
- `lib/animations/` — durations and the GSAP plugin registration

## Scroll and 3D

Lenis smooths mouse-wheel scrolling on fine pointers. Touch devices keep native scrolling. The 3D scene is loaded with `next/dynamic` and `ssr: false` after idle, only on fine-pointer devices without reduced motion or data saving.

Post-processing bloom is intentionally absent. Neon comes from emissive materials and two colored lights. That keeps the hero to one WebGL context and a small geometry count.

## Content rules

`data/profile.ts` holds email, LinkedIn, and GitHub. Empty values render as “Not configured” and are not links.

`data/projects.ts` is empty by default. New verified entries render automatically. Do not add clients, metrics, screenshots, or deployment claims there unless they are real.

`data/experience.ts` has three records: the BS Information Technology degree without a school or date, the DOH internship with the dates and duties supplied, and undated independent build work. The internship is described as IT support.

## Performance and access

- One deferred canvas, device pixel ratio capped at 1.25, no shadow maps
- The canvas renders on demand, is invalidated at no more than 30 FPS, and stops offscreen or in a hidden tab
- Mobile, coarse-pointer, reduced-motion, and data-saving visitors never request the Three.js chunk
- Semantic sections, one h1, tab widgets for practice and process
- Visible `:focus-visible` rings
- Custom cursor only for `(pointer: fine)` and no reduced-motion preference
- Form errors are text plus a border, announced in a live region
- Touch targets are at least 44px

## Verification

Browser checks at 1440, 1024, 768, 390, and 375. `npm run build` must succeed. The contact form is checked for invalid input, a valid input while email is unset, and keyboard access.
