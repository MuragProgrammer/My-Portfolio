"use client"

import type { ReactNode } from "react"
import { useFinePointer } from "@/hooks/useFinePointer"
import { useReducedMotion } from "@/hooks/useReducedMotion"

export function MagneticLink({
  href,
  className,
  children,
}: {
  href: string
  className: string
  children: ReactNode
}) {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const active = fine && !reduced

  return (
    <a
      href={href}
      className={`magnetic ${className}`}
      onPointerMove={(event) => {
        if (!active) return
        const bounds = event.currentTarget.getBoundingClientRect()
        const x = (event.clientX - bounds.left - bounds.width / 2) * 0.18
        const y = (event.clientY - bounds.top - bounds.height / 2) * 0.22
        event.currentTarget.style.setProperty("--magnetic-x", `${x}px`)
        event.currentTarget.style.setProperty("--magnetic-y", `${y}px`)
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty("--magnetic-x", "0px")
        event.currentTarget.style.setProperty("--magnetic-y", "0px")
      }}
    >
      {children}
    </a>
  )
}
