"use client";

import { LazyMotion, domAnimation } from "motion/react";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";

export default function HeroWrapper() {
  return (
    <LazyMotion features={domAnimation}>
      <div className="bg-white text-[#211719]">
        <Navbar />
        <HeroSection />
      </div>
    </LazyMotion>
  );
}

