export type ProcessStep = {
  id: string
  number: string
  title: string
  body: string
}

export const processSteps: ProcessStep[] = [
  {
    id: "discover",
    number: "01",
    title: "Discover",
    body: "Understand the business problem and requirements.",
  },
  {
    id: "architect",
    number: "02",
    title: "Architect",
    body: "Plan the technical structure and user experience.",
  },
  {
    id: "design",
    number: "03",
    title: "Design",
    body: "Create the visual direction and interface.",
  },
  {
    id: "develop",
    number: "04",
    title: "Develop",
    body: "Implement frontend, backend, and integrations.",
  },
  {
    id: "refine",
    number: "05",
    title: "Refine",
    body: "Test, optimize, and improve.",
  },
  {
    id: "deliver",
    number: "06",
    title: "Deliver",
    body: "Deploy and document the completed solution.",
  },
]
