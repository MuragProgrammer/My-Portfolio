import type { ReactNode } from "react"

export function SectionLabel({ index, children }: { index: string; children: ReactNode }) {
  return (
    <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-mute">
      <span className="text-cyan">{index}</span>
      <span className="px-2 text-faint">/</span>
      {children}
    </p>
  )
}
