import { SectionLabel } from "@/components/ui/SectionLabel"
import { journey } from "@/data/experience"

export function JourneySection() {
  return (
    <section id="journey" className="section-frame border-t border-line" data-reveal-section>
      <div className="shell py-24 lg:py-32">
        <SectionLabel index="04">Journey</SectionLabel>
        <h2 className="section-title mt-6 max-w-[14ch] font-display text-4xl leading-[0.95] tracking-[-0.045em] md:text-6xl">
          Education, support work, and the builds.
        </h2>
        <div className="relative mt-14 pl-8">
          <span className="absolute bottom-0 left-0 top-0 w-px bg-line" aria-hidden="true" />
          <span className="journey-spine absolute bottom-0 left-0 top-0 w-px origin-top bg-cyan" aria-hidden="true" />
          <ol className="space-y-12">
          {journey.map((item) => (
            <li key={item.id} className="journey-item relative">
              <span className="absolute top-1.5 -left-8 size-2 -translate-x-1/2 bg-cyan" aria-hidden="true" />
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-cyan">{item.period}</p>
              <h3 className="mt-3 font-display text-3xl tracking-tight md:text-4xl">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-mute">{item.organization}</p>
              <p className="mt-4 max-w-2xl text-base leading-7 text-paper">{item.summary}</p>
              {item.points.length > 0 ? (
                <ul className="mt-4 max-w-2xl space-y-2">
                  {item.points.map((point) => (
                    <li key={point} className="text-sm leading-6 text-mute">
                      {point}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
