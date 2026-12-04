import MotionWrapper from "@/components/portfolio/MotionWrapper";
import EliasDemo from "@/components/ui/elias-demo";
import HelixRibbonHero from "@/components/ui/helix-ribbon-hero";
import { FILM_ROLL_PROJECTS } from "@/data/projects";
import AboutSection from "@/components/portfolio/AboutSection";
import ExperienceSection from "@/components/portfolio/ExperienceSection";
import SkillsSection from "@/components/portfolio/SkillsSection";
import ContactSection from "@/components/portfolio/ContactSection";

export default function Home() {
  return (
    <MotionWrapper>
      <main className="w-full bg-white text-[#211719]">
        <EliasDemo />
        <HelixRibbonHero
          variant="editorial"
          showNav={false}
          greeting="SELECTED"
          name="WORK"
          brand="Roshini"
          portrait="/images/selected-work-character.png"
          portraitAlt="Roshini G"
          projects={FILM_ROLL_PROJECTS}
          count="10+ Projects"
          bio="A collection of digital experiences, applications and solutions I've built."
          scrollHint="SCROLL TO EXPLORE"
          background="#800020"
          foreground="#ffffff"
        />
        <AboutSection />
        <ExperienceSection />
        <SkillsSection />
        <ContactSection />
      </main>
    </MotionWrapper>
  );
}
