"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { SectionLabel } from "@/components/ui/SectionLabel"
import { processSteps } from "@/data/process"

export function ProcessSection() {
  const [active, setActive] = useState(processSteps[0].id)
  const focusTab = useRef(false)
  const current = processSteps.find((step) => step.id === active) ?? processSteps[0]

  useEffect(() => {
    if (!focusTab.current) return
    focusTab.current = false
    document.getElementById(`process-tab-${active}`)?.focus()
  }, [active])

  const onKeyDown = (event: KeyboardEvent) => {
    const index = processSteps.findIndex((step) => step.id === active)
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key)) return
    event.preventDefault()
    const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1
    const next = processSteps[(index + direction + processSteps.length) % processSteps.length]
    focusTab.current = true
    setActive(next.id)
  }

  return (
    <section id="process" className="section-frame process-section border-t border-line" data-reveal-section>
      <div className="shell py-24 lg:py-32">
        <SectionLabel index="05">How I work</SectionLabel>
        <h2 className="section-title mt-6 max-w-[14ch] font-display text-4xl leading-[0.95] tracking-[-0.045em] md:text-6xl">
          From the problem to a documented build.
        </h2>
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div role="tablist" aria-label="Development process" className="flex gap-2 overflow-x-auto lg:col-span-5 lg:flex-col" onKeyDown={onKeyDown}>
            {processSteps.map((step) => {
              const selected = step.id === active
              return (
                <button
                  key={step.id}
                  id={`process-tab-${step.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="process-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(step.id)}
                  className={`process-tab flex min-h-12 shrink-0 items-baseline gap-4 border-t border-line px-1 py-3 text-left lg:w-full ${selected ? "is-active text-paper" : "text-mute"}`}
                >
                  <span className={`font-mono text-xs ${selected ? "text-cyan" : "text-faint"}`}>{step.number}</span>
                  <span className="font-display text-2xl tracking-tight">{step.title}</span>
                </button>
              )
            })}
          </div>
          <div
            id="process-panel"
            role="tabpanel"
            aria-labelledby={`process-tab-${current.id}`}
            className="process-panel lg:col-span-7 lg:pt-2"
            key={current.id}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan">{current.number}</p>
            <p className="mt-4 font-display text-5xl tracking-[-0.045em] md:text-7xl">{current.title}</p>
            <p className="mt-6 max-w-md text-xl leading-8 text-mute">{current.body}</p>
            <div className="process-panel__diagram mt-10" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
