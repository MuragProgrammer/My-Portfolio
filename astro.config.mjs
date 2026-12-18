// @ts-check
import react from "@astrojs/react"
import vercel from "@astrojs/vercel"
import keystatic from "@keystatic/astro"
import { defineConfig } from "astro/config"

export default defineConfig({
  // The portfolio itself stays a static page. Only the private editor
  // (/keystatic and its /api/keystatic routes) runs on the server, which is
  // why the Vercel adapter is here. React loads on the editor page only.
  adapter: vercel(),
  integrations: [react(), keystatic()],
  // The hidden way in: there is no link to it anywhere on the site.
  redirects: {
    // 302 (temporary) so browsers do not remember it.
    "/login": { status: 302, destination: "/keystatic" },
  },
  build: {
    inlineStylesheets: "always",
  },
  devToolbar: {
    enabled: false,
  },
})
