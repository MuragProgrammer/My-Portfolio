/**
 * "I build ___" with a typed, rotating ending. Static for reduced motion.
 * The timer sleeps while the line is off screen or the tab is hidden.
 */
const line = document.querySelector<HTMLElement>("[data-typeline]")
// The phrases come from the page (src/content/hero.json), set at build time.
const phrases: string[] = JSON.parse(line?.dataset.phrases ?? "[]")
const word = document.querySelector<HTMLElement>("[data-typeline-word]")

if (line && word && phrases.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let phrase = 0
  let length = phrases[0].length
  let mode: "hold" | "delete" | "type" = "hold"
  let timer = 0
  let visible = true

  const awake = () => visible && document.visibilityState === "visible"

  const schedule = (delay: number) => {
    window.clearTimeout(timer)
    timer = window.setTimeout(tick, delay)
  }

  function tick() {
    timer = 0
    if (!awake()) return
    let delay = 34
    if (mode === "hold") {
      mode = "delete"
    } else if (mode === "delete") {
      length -= 1
      if (length <= 0) {
        length = 0
        phrase = (phrase + 1) % phrases.length
        mode = "type"
      }
    } else {
      length += 1
      delay = 62
      if (length >= phrases[phrase].length) {
        mode = "hold"
        delay = 2400
      }
    }
    word!.textContent = phrases[phrase].slice(0, length)
    schedule(delay)
  }

  const resume = () => {
    line.classList.toggle("is-asleep", !awake())
    if (!timer && awake()) schedule(600)
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    resume()
  }).observe(line)
  document.addEventListener("visibilitychange", resume)
  schedule(2600)
}
