import { SectionLabel } from "@/components/ui/SectionLabel"
import { SignalPlate } from "@/components/ui/SignalPlate"
import { projects, type Project } from "@/data/projects"

function Record({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="border-t border-line py-4">
      <div className="flex items-center justify-between gap-4">
        <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">{label}</dt>
        {value === null ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan">Not on file</span>
        ) : null}
      </div>
      <dd className="mt-2 text-sm leading-6 text-mute">{value ?? "Not documented on this site yet."}</dd>
    </div>
  )
}

function ProjectLink({ label, href }: { label: string; href: string | null }) {
  if (!href) {
    return (
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
        {label} — not on file
      </p>
    )
  }

  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-mono text-[11px] uppercase tracking-[0.16em] text-cyan">
      {label}
    </a>
  )
}

function ProjectRow({ project, open = false }: { project: Project; open?: boolean }) {
  const panelId = `project-panel-${project.id}`

  return (
    <details className="project-row border-t border-line" open={open}>
      <summary className="flex w-full list-none flex-col gap-3 py-7 text-left md:grid md:grid-cols-12 md:items-end md:gap-4">
        <span className="sr-only">Toggle project details: </span>
          <span className="font-mono text-xs text-cyan md:col-span-1">{project.index}</span>
          <span
            role="heading"
            aria-level={3}
            className={`font-display tracking-[-0.045em] md:col-span-7 ${project.featured ? "text-4xl leading-none md:text-6xl" : "text-3xl leading-none md:text-4xl"}`}
          >
            {project.title}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute md:col-span-4 md:text-right">
            {project.category}
          </span>
      </summary>
      <div id={panelId} className="grid gap-8 pb-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SignalPlate id={project.id} />
        </div>
        <div className="lg:col-span-7">
          <p className="text-lg leading-8 text-paper">{project.summary}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {project.technologies.map((technology) => (
              <li key={technology} className="border border-line px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
                {technology}
              </li>
            ))}
          </ul>
          <dl className="mt-8">
            <Record label="Contribution" value={project.contribution} />
            <Record label="Challenge" value={project.challenge} />
            <Record label="Solution" value={project.solution} />
          </dl>
          <div className="mt-6 flex flex-wrap gap-6">
            <ProjectLink label="Live demo" href={project.liveUrl} />
            <ProjectLink label="Repository" href={project.repositoryUrl} />
          </div>
        </div>
      </div>
    </details>
  )
}

export function ProjectsSection() {
  const featured = projects.filter((project) => project.featured)
  const rest = projects.filter((project) => !project.featured)

  return (
    <section id="work" className="section-frame border-t border-line" data-reveal-section>
      <div className="shell py-24 lg:py-32">
        <SectionLabel index="03">Selected work</SectionLabel>
        <div className="section-intro mt-6 grid gap-6 lg:grid-cols-12">
          <h2 className="section-title font-display text-4xl leading-[0.95] tracking-[-0.045em] md:text-6xl lg:col-span-7">
            The project archive is ready for real work.
          </h2>
          <p className="section-copy text-base leading-7 text-mute lg:col-span-5 lg:pt-3">
            No sample projects or invented case studies. Entries will appear here only after their details, visuals, and
            links are added to the project data.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="project-empty mt-14" role="status">
            <div className="project-empty__signal" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="project-empty__content">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Archive status / 000</p>
              <p className="mt-5 max-w-[12ch] font-display text-4xl leading-[0.92] tracking-[-0.04em] md:text-6xl">
                Awaiting project entries.
              </p>
              <p className="mt-5 max-w-lg text-base leading-7 text-mute">
                Add verified projects in <code className="text-paper">data/projects.ts</code>. The gallery will render
                automatically.
              </p>
            </div>
            <div className="project-empty__slots" aria-hidden="true">
              {["Slot_01", "Slot_02", "Slot_03"].map((slot) => (
                <div key={slot}>
                  <span>{slot}</span>
                  <span>Empty</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="mt-12">
              {featured.map((project, index) => (
                <ProjectRow key={project.id} project={project} open={index === 0} />
              ))}
            </div>
            {rest.length > 0 ? (
              <>
                <p className="mb-2 mt-16 font-mono text-[11px] uppercase tracking-[0.2em] text-faint">Also on record</p>
                <div>
                  {rest.map((project) => (
                    <ProjectRow key={project.id} project={project} />
                  ))}
                </div>
              </>
            ) : null}
          </>
        )}
      </div>
    </section>
  )
}
