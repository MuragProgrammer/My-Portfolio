const systems = [
  "Next.js",
  "React",
  "TypeScript",
  "Laravel",
  "Node.js",
  "Supabase",
  "AI automation",
] as const

function Track({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="systems-track" aria-hidden={hidden || undefined}>
      {systems.map((system) => (
        <span key={system}>
          {system}
          <i aria-hidden="true" />
        </span>
      ))}
    </div>
  )
}

export function SystemsTicker() {
  return (
    <aside className="systems-ticker" aria-label="Core technologies">
      <div className="systems-ticker__rail">
        <Track />
        <Track hidden />
      </div>
    </aside>
  )
}
