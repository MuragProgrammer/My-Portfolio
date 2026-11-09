"use client"

import { useEffect, useRef } from "react"
import { useFinePointer } from "@/hooks/useFinePointer"
import { useReducedMotion } from "@/hooks/useReducedMotion"

export function CustomCursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const enabled = fine && !reduced
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) return

    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    let x = 0
    let y = 0
    let ringX = 0
    let ringY = 0
    let frame = 0
    let active = false

    const setVisible = (visible: boolean) => {
      dot.style.opacity = visible ? "1" : "0"
      ring.style.opacity = visible ? "1" : "0"
      document.body.classList.toggle("has-cursor", visible)
    }

    const hide = () => {
      active = false
      dot.classList.remove("is-hidden")
      ring.classList.remove("is-hidden", "is-hot")
      setVisible(false)
    }

    const place = () => {
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`
    }

    const render = () => {
      if (active) {
        ringX += (x - ringX) * 0.18
        ringY += (y - ringY) * 0.18
        place()
      }
      frame = window.requestAnimationFrame(render)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return

      x = event.clientX
      y = event.clientY
      if (!active) {
        active = true
        ringX = x
        ringY = y
      }
      place()

      const target = event.target
      const element = target instanceof Element ? target : null
      const typing = Boolean(element?.closest("input, textarea, select, option"))
      const hot = Boolean(element?.closest("a, button, summary"))
      dot.classList.toggle("is-hidden", typing)
      ring.classList.toggle("is-hidden", typing)
      ring.classList.toggle("is-hot", hot && !typing)
      setVisible(!typing)
    }

    const onLeaveWindow = (event: MouseEvent) => {
      if (event.relatedTarget !== null) return
      hide()
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("mouseleave", onLeaveWindow)
    window.addEventListener("blur", hide)
    frame = window.requestAnimationFrame(render)

    return () => {
      document.body.classList.remove("has-cursor")
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("mouseleave", onLeaveWindow)
      window.removeEventListener("blur", hide)
      window.cancelAnimationFrame(frame)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]" aria-hidden="true">
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
    </div>
  )
}
