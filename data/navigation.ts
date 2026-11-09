export const navLinks = [
  { href: "#work", label: "Work" },
  { href: "#practice", label: "Practice" },
  { href: "#journey", label: "Journey" },
  { href: "#contact", label: "Contact" },
] as const

export const mobileLinks = [
  { href: "#intro", label: "Profile" },
  ...navLinks,
  { href: "#process", label: "Process" },
] as const
