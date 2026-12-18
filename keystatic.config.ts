/**
 * The private editor at /login (served by Keystatic at /keystatic).
 *
 * - On your computer (npm run dev) it saves straight into src/content/.
 * - On the live site it signs you in with GitHub and saves each change as a
 *   commit to the repository below; Vercel then republishes the site.
 *   Only GitHub accounts with write access to that repository can save.
 *
 * Every section of the page reads its text from src/content/*.json, and each
 * file there has one entry below.
 */
import { config, fields, singleton } from "@keystatic/core"

const GITHUB_REPO = "MuragProgrammer/My-Portfolio"

const line = (label: string, description?: string) => fields.text({ label, description })
const paragraph = (label: string, description?: string) => fields.text({ label, description, multiline: true })
const list = (label: string, itemLabel: string, description?: string) =>
  fields.array(fields.text({ label: itemLabel }), {
    label,
    description,
    itemLabel: (props) => props.value || itemLabel,
  })

export default config({
  // Live site: GitHub. Your computer: local files, unless you start the dev
  // server with PUBLIC_KEYSTATIC_STORAGE=github (used once, to create the
  // GitHub App; see the README).
  storage:
    import.meta.env.PROD || import.meta.env.PUBLIC_KEYSTATIC_STORAGE === "github"
      ? { kind: "github", repo: GITHUB_REPO }
      : { kind: "local" },

  ui: {
    brand: { name: "Portfolio editor" },
    navigation: {
      "About you": ["profile", "hero", "about"],
      Sections: ["projects", "skills", "experience", "process", "sections"],
    },
  },

  singletons: {
    profile: singleton({
      label: "Profile and links",
      path: "src/content/profile",
      format: { data: "json" },
      schema: {
        name: line("Full name"),
        firstName: line("First name"),
        role: line("Role", "Used in the browser tab title, e.g. Full-stack developer"),
        location: line("Location", "Shown in the hero and the About facts"),
        availability: line("Availability", "The green status line at the top of the hero"),
        email: line("Email", "Leave empty to hide the email button and turn off the contact form"),
        linkedin: line("LinkedIn URL", "Full link, e.g. https://www.linkedin.com/in/your-handle. Empty = hidden"),
        github: line("GitHub URL", "Full link, e.g. https://github.com/your-handle. Empty = hidden"),
        resume: fields.file({
          label: "Résumé (PDF)",
          description: "Empty = no résumé link",
          directory: "public/files",
          publicPath: "/files/",
        }),
        portrait: fields.image({
          label: "Portrait photo",
          description: "Shown in the About section. Empty = an MT badge",
          directory: "public/images",
          publicPath: "/images/",
        }),
        seoDescription: paragraph(
          "Search engine description",
          "One or two sentences shown by Google and in link previews",
        ),
      },
    }),

    hero: singleton({
      label: "Hero (top of the page)",
      path: "src/content/hero",
      format: { data: "json" },
      schema: {
        tagline: line("Tagline", "The line under your name"),
        typedPhrases: list("Typed phrases", "Phrase", 'They complete "I build ___" one after another'),
        lead: paragraph("Intro paragraph", '"Based in <location>." is added at the end automatically'),
      },
    }),

    about: singleton({
      label: "About",
      path: "src/content/about",
      format: { data: "json" },
      schema: {
        title: line("Heading"),
        lead: paragraph("Intro sentence", "The large intro card"),
        stackText: paragraph("Stack paragraph", 'Under the "Where the work lives" diagram'),
        interfaceTools: list("Diagram: interface tools", "Tool", "The front (gold) plate"),
        systemTools: list("Diagram: system tools", "Tool", "The back (teal) plate"),
        automation: list("Automation tags", "Tag", '"When a process repeats" card'),
        automationText: paragraph("Automation paragraph"),
        goalText: paragraph("Goal", '"What I\'m looking for" card'),
        facts: fields.array(
          fields.object({
            label: line("Label", 'e.g. "Based in"'),
            value: line("Value"),
          }),
          {
            label: "Fact cards",
            itemLabel: (props) => props.fields.label.value || "Fact",
          },
        ),
      },
    }),

    projects: singleton({
      label: "Projects",
      path: "src/content/projects",
      format: { data: "json" },
      schema: {
        projects: fields.array(
          fields.object({
            title: line("Title"),
            summary: line("One-line summary", "What it is and who it is for"),
            category: line("Category", "e.g. Full-stack web app, AI tool, Automation"),
            year: line("Year"),
            role: line("My role", "e.g. Solo: design, backend, deployment"),
            technologies: list("Built with", "Technology"),
            image: fields.image({
              label: "Screenshot",
              description: "1600 × 1000 works well",
              directory: "public/images/projects",
              publicPath: "/images/projects/",
            }),
            challenge: paragraph("The problem", "Empty = hidden"),
            solution: paragraph("What I built", "Empty = hidden"),
            outcome: paragraph("The result", "Numbers, users, speed, lessons. Empty = hidden"),
            liveUrl: line("Live demo URL", "Empty = no button"),
            repositoryUrl: line("Source code URL", "Empty = no button"),
            featured: fields.checkbox({ label: "Featured", description: "Featured projects are listed first" }),
          }),
          {
            label: "Projects",
            description: "Real, shipped work only. While this is empty, the page shows a 'being written' card.",
            itemLabel: (props) => props.fields.title.value || "New project",
          },
        ),
      },
    }),

    skills: singleton({
      label: "Skills",
      path: "src/content/skills",
      format: { data: "json" },
      schema: {
        groups: fields.array(
          fields.object({
            id: line("ID (do not change)", 'Used by the code. "automation" marks the AI group'),
            title: line("Title", "Shown in the Skills section and the hero info box"),
            short: line("Short label", "The button under the hero network, one short word"),
            summary: paragraph("Summary"),
            tools: fields.array(
              fields.object({
                name: line("Tool"),
                note: line("What I use it for"),
              }),
              { label: "Tools", itemLabel: (props) => props.fields.name.value || "Tool" },
            ),
          }),
          {
            label: "Skill groups",
            description:
              "Always exactly five: they are the five layers of the hero network, left to right. Edit them, or add and remove tools inside them, but keep five groups.",
            itemLabel: (props) => props.fields.title.value || "Group",
            validation: { length: { min: 5, max: 5 } },
          },
        ),
      },
    }),

    experience: singleton({
      label: "Experience",
      path: "src/content/experience",
      format: { data: "json" },
      schema: {
        entries: fields.array(
          fields.object({
            start: fields.text({
              label: "Start (for sorting)",
              description:
                'Year and month as YYYY-MM, e.g. 2026-02. Not shown on the page. Leave empty for ongoing work: it goes last, as the latest.',
              validation: {
                pattern: { regex: /^(\d{4}-(0[1-9]|1[0-2]))?$/, message: "Use YYYY-MM, e.g. 2026-02, or leave empty" },
              },
            }),
            period: line("Period (shown)", 'e.g. "Feb – Jun 2026"'),
            title: line("Title"),
            organization: line("Organization", "Empty = hidden"),
            summary: paragraph("Summary"),
            points: list("Bullet points", "Point"),
          }),
          {
            label: "Entries",
            description: "The page always shows the oldest at the top and the latest at the bottom, sorted by Start. Order here does not matter.",
            itemLabel: (props) => [props.fields.period.value, props.fields.title.value].filter(Boolean).join(": ") || "Entry",
          },
        ),
      },
    }),

    process: singleton({
      label: "How I work",
      path: "src/content/process",
      format: { data: "json" },
      schema: {
        steps: fields.array(
          fields.object({
            title: line("Step"),
            body: paragraph("Description"),
          }),
          {
            label: "Steps",
            description: "Numbered automatically in this order. Six fit best on one row.",
            itemLabel: (props) => props.fields.title.value || "Step",
          },
        ),
      },
    }),

    sections: singleton({
      label: "Section intros and contact",
      path: "src/content/sections",
      format: { data: "json" },
      schema: {
        projectsIntro: paragraph("Projects: intro"),
        emptyTitle: line("Projects: heading while there are no projects"),
        emptyText: paragraph("Projects: text while there are no projects"),
        skillsIntro: paragraph("Skills: intro"),
        processIntro: line("How I work: intro"),
        contactTitle: line("Contact: heading"),
        contactText: paragraph("Contact: text"),
      },
    }),
  },
})
