import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { BootController } from "@/components/layout/BootController";
import { BootScreen } from "@/components/layout/BootScreen";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Martin Luther Tuico — Developer",
  description:
    "Full-stack developer and creative engineer building modern web applications, interactive digital experiences, and intelligent automation solutions.",
  authors: [{ name: "Martin Luther Tuico" }],
};

export const viewport: Viewport = {
  themeColor: "#07090d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full bg-void text-paper">
        <noscript>
          <style>{`#boot{display:none !important}`}</style>
        </noscript>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <BootScreen />
        <BootController />
        {children}
      </body>
    </html>
  );
}
