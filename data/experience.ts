export type JourneyItem = {
  id: string
  period: string
  title: string
  organization: string
  summary: string
  points: string[]
}

export const journey: JourneyItem[] = [
  {
    id: "education",
    period: "Dates not on file",
    title: "BS Information Technology",
    organization: "Institution not on file",
    summary:
      "Bachelor's degree in Information Technology. The school name and graduation date still need to be added.",
    points: [],
  },
  {
    id: "doh",
    period: "February 2026 – June 2026",
    title: "IT Support Intern",
    organization:
      "Department of Health (DOH) Treatment and Rehabilitation Center — Jagobiao, Mandaue, Cebu",
    summary:
      "An IT support internship. The work was installation, troubleshooting, and maintenance of equipment and the local network.",
    points: [
      "Windows installation and troubleshooting",
      "Computer hardware maintenance",
      "Printer installation and troubleshooting",
      "LAN and network cable management",
      "CCTV installation",
      "PC maintenance and optimization",
      "Basic server room and IT infrastructure support",
    ],
  },
  {
    id: "build",
    period: "Dates not on file",
    title: "Full-stack and automation work",
    organization: "Independent project work",
    summary:
      "Application projects across enrollment, landing pages, event matching, and AI automation. These are not listed as employment, and their dates are not on file.",
    points: [
      "CTU Daanbantayan Enrollment System",
      "ELU Landing Page Builder",
      "ClashPoint",
      "Snacktoon",
      "AI chatbots, workflow automation, and API integrations",
    ],
  },
]
