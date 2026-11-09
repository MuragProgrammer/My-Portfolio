import { Footer } from "@/components/layout/Footer";
import { GlobalEnhancements } from "@/components/layout/GlobalEnhancements";
import { Navigation } from "@/components/layout/Navigation";
import { SystemsTicker } from "@/components/layout/SystemsTicker";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ExpertiseSection } from "@/components/sections/ExpertiseSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { JourneySection } from "@/components/sections/JourneySection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";

export default function Home() {
  return (
    <>
      <GlobalEnhancements />
      <Navigation />
      <div id="page-shell">
        <main id="content">
          <HeroSection />
          <SystemsTicker />
          <AboutSection />
          <ExpertiseSection />
          <ProjectsSection />
          <JourneySection />
          <ProcessSection />
          <ContactSection />
        </main>
        <Footer />
      </div>
    </>
  );
}
