"use client";

import { LazyMotion, domAnimation } from "motion/react";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import AboutSection from "./AboutSection";
import SkillsSection from "./SkillsSection";
import ProjectsSection from "./ProjectsSection";
import ExperienceSection from "./ExperienceSection";
import ContactSection from "./ContactSection";

export default function PortfolioPage() {
  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen bg-white text-[#211719]">
        <Navbar />
        <main>
          <HeroSection />
          <AboutSection />
          <SkillsSection />
          <ProjectsSection />
          <ExperienceSection />
          <ContactSection />
        </main>
      </div>
    </LazyMotion>
  );
}

