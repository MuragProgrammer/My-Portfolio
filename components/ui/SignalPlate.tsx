"use client"

import type { ReactNode } from "react"
import { useFinePointer } from "@/hooks/useFinePointer"
import { useReducedMotion } from "@/hooks/useReducedMotion"

const plates: Record<string, ReactNode> = {
  ctu: (
    <>
      <div className="absolute bottom-0 left-0 top-0 w-1.5 bg-cyan" />
      <div className="absolute left-10 right-8 top-10 h-px bg-line" />
      <div className="absolute left-10 right-16 top-16 h-px bg-line" />
      <div className="absolute left-10 right-24 top-24 h-px bg-white/10" />
      <p className="absolute left-10 top-32 font-display text-7xl leading-none tracking-[-0.06em] text-paper">ENR</p>
    </>
  ),
  elu: (
    <>
      <p className="plate-outline absolute -left-2 top-6 font-display text-[7.5rem] leading-none tracking-[-0.07em]">
        ELU
      </p>
      <div className="absolute bottom-16 left-8 h-px w-24 bg-magenta" />
    </>
  ),
  clashpoint: (
    <>
      <div className="absolute left-8 top-10 h-40 w-48 border border-cyan/80" />
      <div className="absolute left-20 top-24 h-40 w-48 border border-magenta/80" />
      <p className="absolute bottom-16 left-8 font-mono text-[11px] uppercase tracking-[0.18em] text-mute">Match / event</p>
    </>
  ),
  snacktoon: (
    <>
      <div className="absolute -right-10 top-0 h-[140%] w-24 -rotate-12 bg-cyan/80" />
      <p className="absolute left-8 top-16 max-w-[10ch] font-display text-5xl leading-none tracking-tight text-paper">
        Page builder
      </p>
    </>
  ),
  automation: (
    <div className="absolute left-8 top-10 space-y-3 font-mono text-sm uppercase tracking-[0.18em]">
      <p className="text-cyan">01 Chat</p>
      <p className="text-paper">02 Flow</p>
      <p className="text-magenta">03 API</p>
    </div>
  ),
}

export function SignalPlate({ id }: { id: string }) {
  const fine = useFinePointer()
  const reduced = useReducedMotion()

  return (
    <div
      className="signal-plate"
      onPointerMove={(event) => {
        if (!fine || reduced) return
        const bounds = event.currentTarget.getBoundingClientRect()
        const dx = (event.clientX - bounds.left) / bounds.width - 0.5
        const dy = (event.clientY - bounds.top) / bounds.height - 0.5
        event.currentTarget.style.setProperty("--dx", dx.toFixed(3))
        event.currentTarget.style.setProperty("--dy", dy.toFixed(3))
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty("--dx", "0")
        event.currentTarget.style.setProperty("--dy", "0")
      }}
    >
      <div className="signal-shift">{plates[id] ?? plates.automation}</div>
      <p className="signal-caption">Screenshot not on file</p>
    </div>
  )
}
