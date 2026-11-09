export type Skill = {
  name: string
  note: string
}

export type SkillGroup = {
  id: string
  index: string
  title: string
  summary: string
  skills: Skill[]
}

export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    index: "01",
    title: "Frontend",
    summary: "Interfaces built as production applications, not static mockups.",
    skills: [
      { name: "Next.js", note: "App Router sites and product interfaces." },
      { name: "React", note: "Component-based interface structure." },
      { name: "JavaScript", note: "Browser behavior and client integrations." },
      { name: "TypeScript", note: "Typed application code." },
      { name: "Tailwind CSS", note: "Styling system for shipped interfaces." },
      { name: "HTML", note: "Semantic page structure." },
      { name: "CSS", note: "Layout, responsive detail, and simple motion." },
    ],
  },
  {
    id: "backend",
    index: "02",
    title: "Backend",
    summary: "Application logic, request handling, and the APIs a product needs.",
    skills: [
      { name: "PHP", note: "Server-side application code." },
      { name: "Laravel", note: "Full-stack PHP applications and Blade views." },
      { name: "Node.js", note: "JavaScript services behind a product." },
      { name: "Express.js", note: "HTTP APIs and request workflows." },
      { name: "REST APIs", note: "Integrations between an interface and a service." },
    ],
  },
  {
    id: "database",
    index: "03",
    title: "Database",
    summary: "The data layer under the enrollment, product, and content work.",
    skills: [
      { name: "MySQL", note: "Relational data for application workflows." },
      { name: "PostgreSQL", note: "Relational data for application backends." },
      { name: "Supabase", note: "Postgres-backed product features." },
    ],
  },
  {
    id: "automation",
    index: "04",
    title: "AI and automation",
    summary: "Chatbots, model-backed features, and workflows that should not stay manual.",
    skills: [
      { name: "AI chatbot development", note: "Conversational tools with a defined job." },
      { name: "API integrations", note: "Connecting a product to another service." },
      { name: "Workflow automation", note: "Replacing a repeated manual process." },
      { name: "LLM-powered applications", note: "Features that call a language model." },
      { name: "Automation system design", note: "Deciding what should be automated and what should stay human." },
    ],
  },
  {
    id: "operations",
    index: "05",
    title: "Tools and support",
    summary: "Version control, plus the hands-on support work from the DOH internship.",
    skills: [
      { name: "Git and GitHub", note: "Source control for application work." },
      { name: "Windows troubleshooting", note: "Installation and repair during IT support." },
      { name: "Networking", note: "LAN and cable work during IT support." },
      { name: "Computer hardware maintenance", note: "PC upkeep during IT support." },
    ],
  },
]
