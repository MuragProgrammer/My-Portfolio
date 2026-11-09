import { SectionLabel } from "@/components/ui/SectionLabel"
import { story } from "@/data/story"

export function AboutSection() {
  return (
    <section id="intro" className="section-frame relative overflow-x-clip border-t border-line" data-reveal-section>
      <div className="shell grid gap-12 py-24 lg:grid-cols-12 lg:py-32">
        <div className="section-intro lg:col-span-4">
          <SectionLabel index="01">Profile</SectionLabel>
          <h2 className="section-title mt-6 max-w-[12ch] font-display text-4xl leading-[0.95] tracking-[-0.045em] md:text-6xl">
            {story.title}
          </h2>
          <div className="profile-coordinate mt-10" aria-hidden="true">
            <span>10.3157° N</span>
            <span>123.8854° E</span>
          </div>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <div className="profile-copy space-y-7 text-lg leading-8 text-paper md:text-xl md:leading-9">
            {story.paragraphs.map((paragraph, index) => (
              <p key={paragraph} className={index === 0 ? "profile-copy__lead" : ""}>
                {paragraph}
              </p>
            ))}
          </div>
          <dl className="profile-facts mt-12 grid gap-px bg-line sm:grid-cols-3">
            {story.facts.map((fact) => (
              <div key={fact.label} className="bg-void px-4 py-5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">{fact.label}</dt>
                <dd className="mt-2 text-sm leading-6 text-paper">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
