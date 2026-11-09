# MARTIN.EXE — Motion architecture

Scroll Craft is not installed, so this page does not use that engine. Lenis is the only smooth-scroll controller. GSAP owns the hero entrance. CSS and one IntersectionObserver own the rest of the interface motion.

## Ownership

| System | Owns | Does not own |
| --- | --- | --- |
| Lenis | Wheel smoothing on fine pointers | Touch scrolling, any element transform |
| GSAP | Hero line reveals | Buttons, menu, section reveals, 3D transforms |
| React Three Fiber | Instrument rotation, ring spin, dust | DOM layout |
| CSS | Menu, ticker, tabs, progress, boot wipe, fallback rings, progressive journey spine | WebGL transforms |
| IntersectionObserver | Adds each section's one-time visible state | Per-frame animation |

## Sequences

1. Boot. A server-rendered curtain is in the first HTML paint. It holds briefly, then wipes upward. `prefers-reduced-motion: reduce` removes it before paint via an inline script. A `<noscript>` rule hides it if JavaScript never runs. Target duration is under 1.2 seconds after hydration.
2. Hero type. Each line rises from inside a clipped mask (`yPercent`). Opacity stays at 1. This is the only entrance of that kind.
3. Instrument. Slow spindle rotation plus a damped response to the pointer. Coarse pointers and reduced motion get a still frame. The canvas uses `pointer-events: none` so it cannot block scrolling or clicks.
4. Sections. One observer reveals the heading and supporting content once. Child interfaces animate only when selected.
5. Practice and process. Tabs move a two-pixel signal rail and the selected panel scans in.
6. Projects. The archive stays in an animated empty state until real entries are added. Future rows use native disclosure.
7. Journey. The cyan spine uses a progressive CSS view timeline where supported and a complete static line elsewhere.
8. Contact. The form is a bordered terminal plate with standard focus and server validation.

## Reduced motion

- Lenis does not start
- Section and journey transitions settle immediately
- Hero lines are not offset
- Custom cursor is not mounted, and `cursor: none` is not applied
- The instrument is not loaded; the CSS fallback is shown

## Cleanup

- Lenis is destroyed and removed from the GSAP ticker
- `useGSAP` reverts the hero context
- Pointer listeners on the instrument and cursor are removed
- The WebGL environment map and PMREM generator are disposed with the canvas
- The canvas pauses its loop when the hero leaves the viewport

## Fallbacks

If WebGL is missing, data saving is active, the pointer is coarse, or reduced motion is requested, the hero shows the CSS instrument. The Three.js chunk is requested only after idle on eligible devices. The scene uses `frameloop="demand"` and receives at most 30 invalidations per second while visible.
