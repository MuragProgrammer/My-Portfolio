# Martin Luther Tuico — portfolio

The redesigned portfolio for Martin Luther Tuico, full-stack developer in Cebu, Philippines. Dark AI theme, with a hand-built WebGL neural network in the hero and CSS 3D effects throughout. Rebuilt from the original project in `Documents/Cursor Projects/Martin's Portfolio`, which is untouched.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321, editor at http://localhost:4321/login
npm run build      # production build for Vercel (in .vercel/output)
npm run check      # type-check the Astro components and scripts
```

## Edit the content: the private editor at /login

Every word on the page is editable at **`/login`** (for example `https://your-site.vercel.app/login`). There is no link or button to it anywhere on the site. It opens [Keystatic](https://keystatic.com), a free editor made for Astro:

- **Profile and links**: name, availability line, email, LinkedIn, GitHub, résumé PDF upload, portrait photo upload, search description
- **Hero**: tagline, the typed "I build ___" phrases, intro paragraph
- **About**: heading, every paragraph, the diagram's tools, tags and fact cards
- **Projects**: add, edit, reorder or remove projects, with screenshot upload (empty on purpose, see `PROJECT-IDEAS.md`)
- **Skills**: the five groups and every tool in them
- **Experience**: entries and bullet points. The page always shows the oldest at the top and the latest at the bottom, sorted by each entry's **Start** (YYYY-MM; empty = ongoing, shown last), so order in the editor does not matter
- **How I work**: the steps, numbered automatically
- **Section intros and contact**: the short texts under each heading, and the contact heading and text

**Who can save.** On the live site the editor signs in with GitHub and saves each change as a commit to `MuragProgrammer/My-Portfolio`; Vercel then republishes the site in about a minute. Only GitHub accounts with write access to that repository can save anything. Others who find the address can't change anything. The hidden address keeps the editor out of sight; the GitHub sign-in is what protects it.

**On your computer** (`npm run dev`), the editor needs no sign-in and saves straight into the files in `src/content/`.

Empty values are hidden on the page, never shown as dead links or placeholder text. The text lives in `src/content/*.json` (the editor's files); `src/data/*.ts` reads those files and describes their shape for the code. You never need to touch the components.

### Before sharing the site, fill in (in the editor)

1. **Email**. Turns on the "Email me" button and the contact form's email draft.
2. **LinkedIn** and **GitHub** links.
3. **Résumé**. Upload a PDF; the header button becomes "Download résumé".
4. Optional **portrait** photo.
5. At least one project.

## Deploy (Vercel)

The portfolio page is static. Only the editor runs on the server, so the project uses the Vercel adapter.

1. Push this project to `MuragProgrammer/My-Portfolio` and import it in Vercel (it detects Astro).
2. Create the GitHub App that lets the editor sign in and commit. Keystatic does this for you. In PowerShell, start the dev server in GitHub mode:
   ```powershell
   $env:PUBLIC_KEYSTATIC_STORAGE="github"; npm run dev
   ```
   Open http://localhost:4321/keystatic, click **Create GitHub App**, sign in to GitHub, and install the app on `My-Portfolio` only. Keystatic writes four values into a `.env` file (see https://keystatic.com/docs/github-mode).
3. Add these four values in Vercel → Project → Settings → Environment Variables, then redeploy:
   `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
4. In the GitHub App's settings, set the callback URL to `https://<your-domain>/api/keystatic/github/oauth/callback`.

Keep those values out of the code: `.env` files are already ignored by git.

## Stack

Astro 7, TypeScript, plain CSS; Keystatic for the private editor (its React code loads only on the editor page). The portfolio page ships no framework JavaScript at all: about 4 KB (gzipped) of small scripts for the hero, the typed line, the menu and the contact form, plus the WebGL scene (about 5 KB gzipped), which downloads only after the page is idle. No animation or 3D libraries: the neural network is raw WebGL (`src/lib/neural-scene.ts`), scroll effects are CSS scroll timelines, everything else is CSS.

Why Astro: before choosing, research agents compared Three.js, React Three Fiber, Babylon, Spline, Motion, GSAP, Next.js, SvelteKit, Qwik and others, and a second set of agents fact-checked the claims. For a one-page site the biggest cost on a cheap phone was the ~180 KB of Next.js and React that had to download and start before anything was interactive. Astro removes that entirely. For the 3D, no engine draws a scene this small faster than hand-written WebGL; they only add download size.

## Performance on low-end phones and PCs

Measured on the production build, desktop 1440×900, before (Next.js v2) and after (Astro v3):

| | Before | After |
| --- | --- | --- |
| HTML | 162 KB | 55 KB (14 KB gzipped, CSS included) |
| JavaScript | 479 KB in 8 files (~183 KB gzipped) | 23 KB in 2 files (~9.7 KB gzipped) |
| Page elements | 883 | 382 |
| First paint | ~700 ms | ~200 ms |
| Hero animating, idle | 46 fps, 17 slow frames in 3 s | 60 fps, 0 slow frames |
| While scrolling | 47 fps, 24 slow frames in 3 s | 60 fps, 0 slow frames |

These are local numbers on a fast machine. It has not been tested on a real low-end phone.

| Safeguard | What it does |
| --- | --- |
| Picture first | The build writes a static SVG of the network into the page (a few KB), so the hero looks complete before any JavaScript runs |
| Lazy 3D | The WebGL code downloads only after the browser is idle and the hero is on screen |
| Device tiers | Machines with 4 or fewer cores or 4 GB or less memory get "lite": fewer particles and a smaller pixel budget |
| Pixel budget | Resolution is set by a pixel budget instead of the screen's pixel ratio, so phones and Retina screens are sharp without drawing more pixels than a laptop |
| Follows the display | Frames follow the screen's real refresh rate (60, 75, 120 Hz …) |
| Self-check | If frames stay slow over two measurements in a row, the scene steps down: full → lite → half frame rate → a still frame (about 16 s under a heavy artificial load in testing). It tries again the next time the hero comes back on screen. Measurements pause while the visitor scrolls, so a busy page is not mistaken for a slow GPU |
| GPU only | All motion (the opening, the thinking wave, the morph into the initials) runs in shaders; the CPU builds one matrix per frame. Machines without a real GPU keep the SVG |
| Pauses | The scene, the typed line and the layer cycling stop when scrolled off screen or the tab is hidden. The CSS loops (grid floor, cube, pipeline pulse) only run while visible |
| Flat cards on touch | The 3D tilt and cursor glow exist only for a mouse; phones get flat cards and no extra GPU layers |
| Data saver, reduced motion | Data-saver users keep the SVG; reduced-motion users get one still 3D frame and no animations anywhere |
| No backdrop blur | The sticky header is a solid colour, because blur is expensive on weak GPUs |
| Scroll effects | Entrances and the reading-progress line use CSS scroll timelines, which run off the main thread; other browsers get a simple one-time fade |
