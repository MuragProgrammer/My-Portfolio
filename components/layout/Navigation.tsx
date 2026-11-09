"use client"

import { useEffect, useId, useRef, useState, type CSSProperties } from "react"
import { mobileLinks, navLinks } from "@/data/navigation"
import { profile } from "@/data/profile"

export function Navigation() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const [current, setCurrent] = useState("")
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const nodes = ["intro", "practice", "work", "journey", "process", "contact"]
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node))

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setCurrent(visible.target.id)
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.15, 0.4, 0.7] },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const pageShell = document.getElementById("page-shell")
    if (!pageShell) return
    if (open) pageShell.setAttribute("inert", "")
    else pageShell.removeAttribute("inert")
    return () => pageShell.removeAttribute("inert")
  }, [open])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeButtonRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  const closeMenu = () => {
    setOpen(false)
    menuButtonRef.current?.focus()
  }

  return (
    <header className={`site-nav fixed inset-x-0 top-0 z-40 ${solid ? "is-solid" : ""} ${open ? "is-menu-open" : ""}`}>
      <div className="shell flex h-16 items-center justify-between gap-4">
        <a href="#top" className="brand-lockup font-mono text-[11px] uppercase tracking-[0.22em] text-paper">
          <span>{profile.handle}</span>
          <span aria-hidden="true">Portfolio / 26</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => {
            const active = current && link.href === `#${current}`
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={active ? "location" : undefined}
                className={`nav-link font-mono text-[11px] uppercase tracking-[0.18em] ${active ? "is-active" : ""}`}
              >
                {link.label}
              </a>
            )
          })}
        </nav>

        <p className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute lg:flex">
          <span className="availability-dot" aria-hidden="true" />
          Open
        </p>

        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex h-11 items-center px-2 font-mono text-[11px] uppercase tracking-[0.18em] text-paper md:hidden"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(true)}
        >
          Menu
        </button>
      </div>

      {open ? (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="mobile-menu fixed inset-0 z-50 flex flex-col bg-void px-5 pb-10 pt-5 md:hidden"
        >
          <div className="flex items-center justify-between">
            <p id={titleId} className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan">
              Navigate
            </p>
            <button
              ref={closeButtonRef}
              type="button"
              className="inline-flex h-11 items-center px-2 font-mono text-[11px] uppercase tracking-[0.18em]"
              onClick={closeMenu}
            >
              Close
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-10 flex flex-col">
            {mobileLinks.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="mobile-menu__link border-t border-line py-4 font-display text-4xl tracking-tight"
                style={{ "--menu-index": index } as CSSProperties}
              >
                <span className="mr-4 font-mono text-[10px] text-cyan">0{index + 1}</span>
                {link.label}
              </a>
            ))}
          </nav>
          <p className="mt-auto font-mono text-[10px] uppercase leading-5 tracking-[0.18em] text-faint">
            Full-stack / Creative frontend
            <br />
            AI automation / Philippines
          </p>
        </div>
      ) : null}
    </header>
  )
}
