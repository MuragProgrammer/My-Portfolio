/**
 * Hero controller: picks how much 3D this device gets, starts the WebGL scene
 * when the browser is idle, and connects the layer buttons, the info panel
 * and the scroll morph to it. Without this script the page still shows the
 * static picture and the AI layer's text.
 */
import type { SceneHandle, Tier } from "@/lib/neural-scene"

/** "poster" means no WebGL at all: the built-in SVG picture stays. */
function detectTier(): Tier | "poster" {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  if (nav.connection?.saveData) return "poster"
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "still"
  const cores = nav.hardwareConcurrency || 4
  // Only Chromium reports memory. Unknown must not mean "weak", or every
  // iPhone, Mac and Firefox would get the reduced scene.
  const memory = nav.deviceMemory ?? 8
  return cores <= 4 || memory <= 4 ? "lite" : "full"
}

const figure = document.querySelector<HTMLElement>("[data-net]")

if (figure) {
  const stage = figure.querySelector<HTMLElement>(".net__stage")!
  const canvas = figure.querySelector<HTMLCanvasElement>(".net__canvas")!
  const labelLayer = figure.querySelector<HTMLElement>(".net__labels")!
  const anchors = [...figure.querySelectorAll<HTMLElement>(".net__anchor")]
  const buttons = [...figure.querySelectorAll<HTMLButtonElement>(".net__label")]
  const panels = [...figure.querySelectorAll<HTMLElement>(".net__info")]
  const live = figure.querySelector<HTMLElement>("[data-net-live]")
  const readout = figure.querySelector<HTMLElement>("[data-net-readout]")
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const tier = detectTier()
  // Only a moving scene morphs into the initials; a still one stays as it is.
  const morphs = tier === "full" || tier === "lite"
  // The CSS container query decides whether labels float over the scene or
  // sit in a row under it; read its result instead of guessing a width.
  const isFloating = () => getComputedStyle(labelLayer).position !== "static"

  let scene: SceneHandle | null = null
  let active = Number(figure.dataset.start ?? 2)
  let touched = false
  let inView = true
  let floating = isFloating()
  let morphFrom = 0
  let morphSpan = 1
  let morphFrame = 0
  let lastMorph = -1

  const show = (index: number, byVisitor: boolean) => {
    active = index
    buttons.forEach((button, i) => {
      button.classList.toggle("is-active", i === index)
      button.setAttribute("aria-pressed", i === index ? "true" : "false")
    })
    panels.forEach((panel, i) => {
      panel.classList.toggle("is-on", i === index)
      panel.setAttribute("aria-hidden", i === index ? "false" : "true")
    })
    scene?.setActive(index)
    if (byVisitor && live) live.textContent = panels[index]?.dataset.info ?? ""
  }

  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      touched = true
      show(index, true)
    })
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return
      touched = true
      show(index, true)
    })
  })

  // Walk through the layers until the visitor picks one.
  if (!reduce) {
    window.setInterval(() => {
      if (!touched && inView && document.visibilityState === "visible") show((active + 1) % buttons.length, false)
    }, 4200)
  }

  const restLabels = () => {
    anchors.forEach((anchor) => {
      anchor.style.transform = `translate3d(${anchor.dataset.x}%,${anchor.dataset.y}%,0)`
    })
  }

  // Scrolling out of the hero squeezes the network into the initials.
  const measure = () => {
    const rect = stage.getBoundingClientRect()
    const top = rect.top + window.scrollY
    // Finish while the scene is still mostly on screen: the initials should
    // be readable before the hero scrolls away under the header.
    morphFrom = Math.max(0, top - window.innerHeight * 0.22)
    morphSpan = Math.max(130, rect.height * 0.34)
    floating = isFloating()
    scene?.setFloating(floating)
    if (!floating) anchors.forEach((anchor) => anchor.style.removeProperty("transform"))
    else if (!scene) restLabels()
  }

  const applyMorph = () => {
    morphFrame = 0
    const value = morphs ? Math.min(1, Math.max(0, (window.scrollY - morphFrom) / morphSpan)) : 0
    if (value === lastMorph) return
    lastMorph = value
    scene?.setMorph(value)
    // The labels and the readout step aside while the initials form.
    const fade = scene && floating ? String(Math.max(0, 1 - value * 2.5)) : ""
    labelLayer.style.opacity = fade
    labelLayer.style.visibility = fade === "0" ? "hidden" : ""
    if (readout) readout.style.opacity = scene ? String(Math.max(0, 1 - value * 2.5)) : ""
  }

  new ResizeObserver(() => {
    measure()
    // The layout may have switched modes: re-apply the label fade as well.
    lastMorph = -1
    applyMorph()
  }).observe(figure)

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
  }).observe(figure)

  if (tier !== "poster") {
    const idle = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number
    }
    let intro = false
    try {
      // The opening plays once per visit, and not if the visitor has already
      // scrolled on by the time the scene is ready.
      intro = tier !== "still" && !sessionStorage.getItem("net-intro")
    } catch {
      intro = false
    }

    const boot = async () => {
      const { startScene } = await import("@/lib/neural-scene")
      const playIntro = intro && window.scrollY < 40
      scene = startScene(canvas, {
        tier,
        active,
        intro: playIntro,
        onLabels: (points) => {
          if (!floating) return
          for (let i = 0; i < anchors.length; i++) {
            // Transform only: the labels follow the scene without any layout.
            const x = Math.min(92, Math.max(8, points[i * 2]))
            anchors[i].style.transform = `translate3d(${x.toFixed(2)}%,${points[i * 2 + 1].toFixed(2)}%,0)`
          }
        },
        onReady: () => {
          stage.classList.toggle("is-intro", playIntro)
          stage.classList.add("is-ready")
          if (readout) readout.textContent = `WebGL / ${canvas.dataset.tier ?? tier}`
          try {
            sessionStorage.setItem("net-intro", "1")
          } catch {
            /* private mode: the intro simply plays again next time */
          }
        },
        onFail: () => {
          // Lost the graphics context: fall back to the still picture.
          scene = null
          stage.classList.remove("is-ready", "is-intro")
          if (readout) readout.textContent = ""
          labelLayer.style.opacity = ""
          labelLayer.style.visibility = ""
          if (floating) restLabels()
        },
      })
      if (!scene) return
      scene.setFloating(floating)
      lastMorph = -1
      applyMorph()
    }

    // Start once the browser is idle and the hero is actually on screen, so
    // the scene never competes with the first paint.
    const start = () => {
      if (typeof idle.requestIdleCallback === "function") idle.requestIdleCallback(() => void boot(), { timeout: 2000 })
      else window.setTimeout(() => void boot(), 600)
    }
    const whenVisible = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      whenVisible.disconnect()
      start()
    })
    whenVisible.observe(figure)

    if (morphs) {
      window.addEventListener(
        "scroll",
        () => {
          if (!morphFrame && scene) morphFrame = requestAnimationFrame(applyMorph)
        },
        { passive: true },
      )
    }
  }
}
