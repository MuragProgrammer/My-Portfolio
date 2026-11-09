"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { SectionLabel } from "@/components/ui/SectionLabel"
import { skillGroups } from "@/data/skills"

export function ExpertiseSection() {
  const [active, setActive] = useState(skillGroups[0].id)
  const focusTab = useRef(false)
  const current = skillGroups.find((group) => group.id === active) ?? skillGroups[0]

  useEffect(() => {
    if (!focusTab.current) return
    focusTab.current = false
    document.getElementById(`practice-tab-${active}`)?.focus()
  }, [active])

  const onKeyDown = (event: KeyboardEvent) => {
    const index = skillGroups.findIndex((group) => group.id === active)
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
      return
    }
    event.preventDefault()
    const direction = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1
    const next = skillGroups[(index + direction + skillGroups.length) % skillGroups.length]
    focusTab.current = true
    setActive(next.id)
  }

  return (
    <section id="practice" className="section-frame border-t border-line" data-reveal-section>
      <div className="shell py-24 lg:py-32">
        <SectionLabel index="02">Practice</SectionLabel>
        <h2 className="section-title mt-6 max-w-[16ch] font-display text-4xl leading-[0.95] tracking-[-0.045em] md:text-6xl">
          What I use, without invented scores.
        </h2>
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div role="tablist" aria-label="Skill groups" aria-orientation="vertical" className="lg:col-span-4" onKeyDown={onKeyDown}>
            {skillGroups.map((group) => {
              const selected = group.id === active
              return (
                <button
                  key={group.id}
                  id={`practice-tab-${group.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`practice-panel-${group.id}`}
                  tabIndex={selected ? 0 : -1}
                  className={`practice-tab flex min-h-12 w-full items-baseline justify-between border-t border-line px-1 py-3 text-left ${selected ? "is-active text-paper" : "text-mute"}`}
                  onClick={() => setActive(group.id)}
                  onPointerEnter={() => {
                    if (window.matchMedia("(hover: hover)").matches) setActive(group.id)
                  }}
                >
                  <span className="font-display text-2xl tracking-tight">{group.title}</span>
                  <span className={`font-mono text-[11px] ${selected ? "text-cyan" : "text-faint"}`}>{group.index}</span>
                </button>
              )
            })}
          </div>
          <div
            role="tabpanel"
            id={`practice-panel-${current.id}`}
            aria-labelledby={`practice-tab-${current.id}`}
            className="practice-panel lg:col-span-8"
            key={current.id}
          >
            <p className="max-w-xl text-lg leading-8 text-mute">{current.summary}</p>
            <ul className="mt-8 grid gap-px bg-line sm:grid-cols-2">
              {current.skills.map((skill) => (
                <li key={skill.name} className="skill-cell bg-void px-4 py-5">
                  <p className="font-display text-2xl tracking-tight">{skill.name}</p>
                  <p className="mt-2 text-sm leading-6 text-mute">{skill.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
