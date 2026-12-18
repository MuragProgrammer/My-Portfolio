/**
 * Page-wide, low-cost helpers.
 * - [data-inview]: gets .is-inview while on screen, so CSS loops (the contact
 *   grid, the build cube, the pipeline pulse) only run when visible.
 * - .reveal: gets .is-shown the first time it comes on screen. Used as the
 *   entrance in browsers without CSS scroll-driven animations.
 * - [data-tilt]: 3D tilt toward the mouse. Fine pointers only, one listener,
 *   at most one style write per animation frame.
 * - [data-menu]: the mobile menu closes after a choice, on Escape and on a
 *   tap outside it.
 */
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches

const inview = new IntersectionObserver((entries) => {
  for (const entry of entries) entry.target.classList.toggle("is-inview", entry.isIntersecting)
})
document.querySelectorAll("[data-inview]").forEach((el) => inview.observe(el))

if (!CSS.supports("animation-timeline: view()")) {
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add("is-shown")
        reveal.unobserve(entry.target)
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  )
  document.documentElement.classList.add("js-reveal")
  document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el))
}

const menu = document.querySelector<HTMLDetailsElement>("[data-menu]")
if (menu) {
  const close = () => {
    menu.open = false
  }
  menu.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) close()
  })
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      close()
      menu.querySelector<HTMLElement>("summary")?.focus()
    }
  })
  document.addEventListener("click", (event) => {
    if (menu.open && !menu.contains(event.target as Node)) close()
  })
}

if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let frame = 0
  let target: HTMLElement | null = null
  let rect: DOMRect | null = null
  let x = 0
  let y = 0

  const apply = () => {
    frame = 0
    if (!target || !rect) return
    const px = (x - rect.left) / rect.width - 0.5
    const py = (y - rect.top) / rect.height - 0.5
    target.style.setProperty("--ry", `${(px * 9).toFixed(2)}deg`)
    target.style.setProperty("--rx", `${(-py * 9).toFixed(2)}deg`)
    target.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`)
    target.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`)
  }

  const reset = (el: HTMLElement) => {
    el.style.removeProperty("--rx")
    el.style.removeProperty("--ry")
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      const el = (event.target as Element | null)?.closest<HTMLElement>("[data-tilt]") ?? null
      if (el !== target) {
        if (target) reset(target)
        target = el
        // Measure once on entry: the card itself tilts, so measuring it every
        // frame would chase its own movement.
        rect = el ? el.getBoundingClientRect() : null
      }
      x = event.clientX
      y = event.clientY
      if (target && !frame) frame = requestAnimationFrame(apply)
    },
    { passive: true },
  )
  document.addEventListener("pointerleave", () => {
    if (target) reset(target)
    target = null
  })
  // The page moved under the pointer: the stored box is stale.
  window.addEventListener(
    "scroll",
    () => {
      if (target) reset(target)
      target = null
    },
    { passive: true },
  )
}
