"use client"

import { useEffect } from "react"
import { motionConfig } from "@/lib/animations/config"
import { gsap, ScrollTrigger } from "@/lib/animations/register"

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (window.matchMedia("(pointer: coarse)").matches) return

    let active = true
    let removeTick: (() => void) | undefined

    const start = async () => {
      const { default: Lenis } = await import("lenis")
      if (!active) return

      const lenis = new Lenis({
        lerp: motionConfig.lenisLerp,
        autoRaf: false,
        anchors: { offset: -72 },
        smoothWheel: true,
      })

      const onScroll = () => {
        ScrollTrigger.update()
      }
      const onTick = (time: number) => {
        lenis.raf(time * 1000)
      }

      lenis.on("scroll", onScroll)
      gsap.ticker.add(onTick)
      gsap.ticker.lagSmoothing(0)

      removeTick = () => {
        gsap.ticker.remove(onTick)
        lenis.destroy()
      }
    }

    void start()

    return () => {
      active = false
      removeTick?.()
    }
  }, [])

  return null
}
