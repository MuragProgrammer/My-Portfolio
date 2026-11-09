import { profile } from "@/data/profile"

function isHttpUrl(value: string): boolean {
  return /^https:\/\//.test(value)
}

export function ConfiguredLink({ href, label }: { href: string; label: string }) {
  if (!isHttpUrl(href)) {
    return (
      <div className="flex items-baseline justify-between gap-6 border-b border-line py-4">
        <span className="font-display text-2xl tracking-tight">{label}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">Not configured</span>
      </div>
    )
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group flex items-baseline justify-between gap-6 border-b border-line py-4"
    >
      <span className="font-display text-2xl tracking-tight group-hover:text-cyan">{label}</span>
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan">Open</span>
    </a>
  )
}

export function EmailStatus() {
  if (!profile.email) {
    return (
      <div className="flex items-baseline justify-between gap-6 border-b border-line py-4">
        <span className="font-display text-2xl tracking-tight">Email</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">Not configured</span>
      </div>
    )
  }

  return (
    <a href={`mailto:${profile.email}`} className="group flex items-baseline justify-between gap-6 border-b border-line py-4">
      <span className="font-display text-2xl tracking-tight group-hover:text-cyan">Email</span>
      <span className="max-w-[60%] truncate font-mono text-[11px] text-mute">{profile.email}</span>
    </a>
  )
}
