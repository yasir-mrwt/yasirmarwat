import {
  AboutSection,
  ExperienceSection,
} from "@/components/v10/AboutExperience";
import { CapabilitiesSection } from "@/components/v10/CapabilitiesSection";
import { ContactSection, SiteFooter } from "@/components/v10/ContactFooter";
import { HeroSection } from "@/components/v10/HeroSection";
import {
  IntroductionSection,
  PrinciplesSection,
} from "@/components/v10/IntroPrinciples";
import { ProjectsSection } from "@/components/v10/ProjectsSection";
import { SiteHeader } from "@/components/v10/SiteHeader";
import { PortfolioMotion } from "@/components/v10/PortfolioMotion";

export default function HomePage() {
  return (
    <>
      <noscript>
        <style>
          {
            ".scene{position:relative!important;top:auto!important;border-radius:0!important}.stack-hint{display:none!important}"
          }
        </style>
      </noscript>
      <SiteHeader />
      <main id="main">
        <HeroSection />
        <IntroductionSection />
        <PrinciplesSection />
        <ProjectsSection />
        <CapabilitiesSection />
        <AboutSection />
        <ExperienceSection />
        <ContactSection />
        <SiteFooter />
      </main>
      <PortfolioMotion />
    </>
  );
}
