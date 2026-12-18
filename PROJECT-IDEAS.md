# Project ideas that get a junior developer hired

The projects section is empty on purpose. Fill it with three or four of the projects below, finished properly, rather than eight half-done ones.

Hiring teams look for the same things in every review: a project you can click, code they can read, and proof you understood a real problem. A tutorial clone (to-do app, weather app, Netflix clone) is spotted in seconds and counts for almost nothing.

Martin's strongest story is unusual for a junior: **he has worked every layer, from network cables and PCs to Laravel backends, React interfaces and AI automation.** Every project below plays to that story.

**The site now leads with AI**, so at least two of the finished projects should have AI at their core, not bolted on. Projects 1 and 3 do that, and 4 can.

---

## 1. FixDesk — IT helpdesk and asset tracker

**Build this first.** It turns the DOH internship into software, and it's the easiest one to talk about in an interview: "I did this job by hand, so I built the tool I wish we'd had."

- **What it does:** Staff report a problem (printer jam, no network, PC won't boot). A technician picks up the ticket, logs what they did, and closes it. Every PC, printer and CCTV camera has a record with a QR label, so scanning a device shows its full repair history.
- **Features that impress:**
  - Three roles: staff, technician, admin (policies and gates)
  - Asset register with QR code labels you can print
  - Maintenance history per device, plus a "due for maintenance" list
  - Response-time tracking per ticket, with a simple dashboard (open tickets, average fix time, most-broken devices)
  - Email notifications through queued jobs
  - Audit log of who changed what
  - **AI triage (the AI angle):** when a ticket comes in, a language model sorts it (hardware, network, printer, software), sets a priority, and suggests a fix based on how similar past tickets were solved. The technician can accept or edit the suggestion. Log how often they accept it, and show that number in the case study.
- **Stack:** Laravel, MySQL, Blade + Livewire (or Inertia + React), Laravel queues, an LLM API for triage, Pest tests, GitHub Actions CI
- **Shows employers:** relational database design, auth and roles, background jobs, testing, practical AI, and real domain knowledge
- **Target jobs:** PHP/Laravel developer, full-stack developer, internal-tools teams at BPOs and IT companies

## 2. Tindahan — offline-first POS and inventory for sari-sari stores

A point-of-sale app that still works when the internet drops, which it does. It's a local problem every Filipino interviewer will recognise instantly.

- **What it does:** Scan or tap items to sell. Track stock and low-stock alerts. Keep the *utang* (credit) ledger per customer. Show a daily sales summary.
- **Features that impress:**
  - Works offline (PWA + IndexedDB), then syncs to the server when back online. **This is the headline technical challenge, so write about it.**
  - Barcode scanning with the phone camera
  - Utang ledger with partial payments and reminders
  - Daily, weekly and monthly sales charts; best sellers
  - Mobile-first UI that's genuinely fast on a cheap Android phone
- **Stack:** Next.js, TypeScript, Supabase (Postgres + auth + row-level security), Dexie.js for offline storage, Tailwind
- **Shows employers:** frontend craft, TypeScript, sync and conflict handling, performance, product thinking
- **Target jobs:** frontend/React developer, full-stack JavaScript developer, startup roles

## 3. Handbook AI — an assistant that cites its sources

Everyone has a chatbot. Few juniors can show one that **refuses to make things up**. That's what employers worry about with AI, so it's what to show.

- **What it does:** Upload documents (a school's student handbook, a city's business-permit requirements, a company HR policy). People ask questions in plain language, in English or Cebuano, and every answer quotes the page it came from. If the answer isn't in the documents, it says so.
- **Features that impress:**
  - Retrieval-augmented generation (RAG): chunk the PDFs, embed them, search them
  - Citations with page numbers you can click
  - An evaluation set of 30–50 real questions with expected answers, and a page showing the pass rate. **This is the part most AI portfolios are missing.**
  - Cost and response time shown per question
  - Admin page to upload and re-index documents
- **Stack:** Next.js, TypeScript, Postgres with pgvector (Supabase), an LLM API (Claude or similar), a small eval script in CI
- **Shows employers:** LLM application skills done responsibly, APIs, data pipelines, measurement
- **Target jobs:** AI/automation developer, full-stack roles at companies adding AI features

## 4. OrderBot — chat ordering for small online sellers

Many Filipino small businesses sell through chat and write orders down by hand. Automate that.

- **What it does:** Customers order through a chat bot (Telegram is easiest to demo; Messenger needs app review). Orders land in a dashboard, the seller confirms, and a daily summary goes to Google Sheets.
- **Features that impress:** webhook handling, an LLM that turns messy messages ("2 coke 1 piattos pls, deliver sa Lahug") into a structured order, order states, inventory checks, a payment-reference field for GCash or Maya (record the reference only; never handle real payments in a demo), and a log of every message
- **Stack:** Node.js + Express, PostgreSQL, a small React dashboard, Google Sheets API
- **Shows employers:** API integrations, webhooks, automation design, reliability (what happens when a message fails?)
- **Target jobs:** automation developer, backend/Node developer, integration roles

## 5. Quick win: document what's already built

Martin's experience list names four existing builds: **CTU Daanbantayan Enrollment System, ELU Landing Page Builder, ClashPoint, and Snacktoon.** If they're real and he's allowed to show them, writing them up is the fastest way to fill the section this week.

For each one:

1. Take clean screenshots, and record a 2-minute screen video walking through it.
2. Write the three-part case study: the problem, what he built, the result.
3. Draw the database schema (dbdiagram.io is free).
4. Add a short "what I'd do differently now" note. Interviewers love it.
5. Put the code on GitHub with a proper README. Remove secrets and real student data first.

---

## What makes a project "portfolio-grade"

Use this as the checklist before adding any project to the site:

- [ ] **Live demo** on a real URL, with a one-click demo login (e.g. "Log in as technician")
- [ ] **Seeded fake data**, so the demo never looks empty. Never use real people's data.
- [ ] **README** with a screenshot, what it does, the stack, an architecture diagram, and setup steps
- [ ] **Tests** for the important logic, running in **GitHub Actions** (the green check shows on GitHub)
- [ ] **Clean commit history**, not one giant "final" commit
- [ ] **Case study** written: problem → what I built → result (with a number if possible: "cuts ticket logging from 5 minutes to 30 seconds")
- [ ] **Works on a phone.** Reviewers often open links on mobile.
- [ ] **A 2-minute video** walkthrough linked from the README

## Suggested order

1. Document the existing builds (#5). Fast, and fills the page now.
2. FixDesk with AI triage (#1). Strongest interview story, plus AI.
3. Handbook AI (#3). The headline AI project, which matches the site's AI focus.
4. Tindahan (#2) or OrderBot (#4), depending on whether the roles you apply for are frontend-heavy or backend/automation-heavy.

## Adding a project to the site

Open `src/data/projects.ts` and add an entry. The card, the image and the case-study panel are built automatically:

```ts
export const projects: Project[] = [
  {
    id: "fixdesk",
    title: "FixDesk",
    summary: "An IT helpdesk and asset tracker for small offices, built from my IT support internship.",
    category: "Full-stack web app",
    year: "2026",
    role: "Solo: design, Laravel backend, deployment",
    technologies: ["Laravel", "MySQL", "Livewire", "Pest", "GitHub Actions"],
    image: "/projects/fixdesk.png",
    challenge: "…",
    solution: "…",
    outcome: "…",
    liveUrl: "https://…",
    repositoryUrl: "https://github.com/…",
    featured: true,
  },
]
```
