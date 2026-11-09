"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import { useGSAP } from "@gsap/react"
import { InstrumentFallback } from "@/components/three/InstrumentFallback"
import { MagneticLink } from "@/components/ui/MagneticLink"
import { profile } from "@/data/profile"
import { motionConfig } from "@/lib/animations/config"
import { gsap } from "@/lib/animations/register"

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas").then((mod) => mod.HeroCanvas), {
  ssr: false,
  loading: () => <InstrumentFallback />,
})

export function HeroSection() {
  const root = useRef<HTMLElement>(null)
  const [load3D, setLoad3D] = useState(false)

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const shouldUseFallback =
      window.matchMedia("(max-width: 767px), (pointer: coarse), (prefers-reduced-motion: reduce)").matches ||
      connection?.saveData

    if (shouldUseFallback) return

    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }

    if (idleWindow.requestIdleCallback) {
      const id = idleWindow.requestIdleCallback(() => setLoad3D(true), { timeout: 1200 })
      return () => idleWindow.cancelIdleCallback?.(id)
    }

    const timer = window.setTimeout(() => setLoad3D(true), 650)
    return () => window.clearTimeout(timer)
  }, [])

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

      gsap.from("[data-reveal]", {
        yPercent: 110,
        duration: motionConfig.revealDuration,
        stagger: motionConfig.stagger,
        ease: motionConfig.easeOut,
        delay: motionConfig.bootHold / 1000,
      })
    },
    { scope: root },
  )

  return (
    <section id="top" ref={root} className="hero-grid shell relative">
      <span className="hero-axis hero-axis--x" aria-hidden="true" />
      <span className="hero-axis hero-axis--y" aria-hidden="true" />
      <div className="area-meta flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mute">Full-stack · Creative frontend · AI automation</p>
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-mute">
          <span className="availability-dot" aria-hidden="true" />
          {profile.location}
        </p>
      </div>

      <h1 className="area-title font-display text-[clamp(3.25rem,7.2vw,6.5rem)] font-medium uppercase leading-[0.84] tracking-[-0.055em]">
        <span className="sr-only">{profile.name}</span>
        <span aria-hidden="true" className="block overflow-hidden">
          <span data-reveal className="block">
            Martin
          </span>
        </span>
        <span aria-hidden="true" className="block overflow-hidden">
          <span data-reveal className="block">
            Luther
          </span>
        </span>
        <span aria-hidden="true" className="block overflow-hidden">
          <span data-reveal className="block">
            Tuico
          </span>
        </span>
      </h1>

      <div className="area-visual hero-instrument relative" aria-hidden="true">
        <span className="hero-instrument__corner hero-instrument__corner--a" />
        <span className="hero-instrument__corner hero-instrument__corner--b" />
        <span className="hero-instrument__corner hero-instrument__corner--c" />
        <span className="hero-instrument__corner hero-instrument__corner--d" />
        {load3D ? <HeroCanvas /> : <InstrumentFallback />}
        <p className="pointer-events-none absolute bottom-2 left-0 font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
          Core.01 / Signal instrument
        </p>
        <p className="pointer-events-none absolute right-0 top-2 font-mono text-[9px] uppercase leading-4 tracking-[0.16em] text-faint">
          Render / {load3D ? "WebGL" : "Static"}
          <br />
          Perf / adaptive
        </p>
      </div>

      <div className="area-copy max-w-xl pb-2">
        <div className="overflow-hidden">
          <h2 data-reveal className="font-display text-[clamp(1.45rem,2.5vw,2.15rem)] uppercase leading-[0.95] tracking-[-0.045em]">
            I build digital experiences that push beyond the ordinary.
          </h2>
        </div>
        <div className="mt-5 overflow-hidden">
          <p data-reveal className="text-base leading-7 text-mute md:text-lg">
            Full-stack developer and creative engineer building modern web applications, interactive digital experiences,
            and intelligent automation solutions.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <MagneticLink href="#work" className="link-solid">
            View my work
          </MagneticLink>
          <MagneticLink href="#contact" className="link-line">
            Let&apos;s work together
          </MagneticLink>
        </div>
        <a href="#intro" className="mt-8 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-mute">
          <span className="scroll-line block h-px w-10 bg-cyan" aria-hidden="true" />
          Scroll
        </a>
      </div>
    </section>
  )
}
