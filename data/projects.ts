export type Project = {
  id: string
  index: string
  title: string
  category: string
  summary: string
  technologies: string[]
  contribution: string | null
  challenge: string | null
  solution: string | null
  liveUrl: string | null
  repositoryUrl: string | null
  featured: boolean
}

export const projects: Project[] = []
