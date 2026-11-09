import { profile } from "@/data/profile"

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="shell flex flex-col gap-4 py-8 md:flex-row md:items-end md:justify-between">
        <p className="font-display text-2xl tracking-tight">{profile.name}</p>
        <p className="max-w-md font-mono text-[11px] uppercase leading-5 tracking-[0.14em] text-faint">
          {profile.location}. Email, social links, screenshots, and repository URLs are omitted until they are added
          in the site data.
        </p>
      </div>
    </footer>
  )
}
