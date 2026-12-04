"use client";

import { useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Award, Calendar, GraduationCap } from "lucide-react";
import {
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import FrostedFolderLookbook from "@/components/ui/frosted-folder-lookbook";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutSection() {
  const prefersReduced = !!useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const sx = useSpring(px, { stiffness: 220, damping: 24 });
  const sy = useSpring(py, { stiffness: 220, damping: 24 });

  const rotateY = useTransform(sx, [-0.5, 0.5], [-5, 5]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [5, -5]);
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mx}px ${my}px, rgba(255, 215, 224, 0.22), transparent 75%)`;

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mx.set(-300);
    my.set(-300);
    px.set(0);
    py.set(0);
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-[#FAF7F7] pt-16 pb-20 sm:pt-20 sm:pb-24"
    >
      {/* Sweeping wine-red top corner waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 90"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 left-0 z-0 h-14 w-[52%] sm:h-16"
      >
        <path d="M0 0 H600 C430 62, 230 82, 0 28 Z" fill="#800020" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 420 90"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 right-0 z-0 h-14 w-[38%] sm:h-16"
      >
        <path d="M0 0 H420 V70 C280 86, 140 34, 0 0 Z" fill="#800020" />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Main Grid: Left Header + Education Card | Right Frosted Folder Lookbook */}
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Title + Wine-Red Education Card */}
          <div className="lg:col-span-5">
            <m.div
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <m.div
                whileHover={prefersReduced ? undefined : { scale: 1.05, y: -2 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="group relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-[#800020]/30 bg-white px-4 py-1.5 font-sans text-xs sm:text-[13px] font-extrabold tracking-[0.2em] text-[#800020] uppercase shadow-[0_8px_20px_-8px_rgba(128,0,32,0.22)] transition-all duration-300 hover:border-[#5B0018] hover:bg-[#5B0018] hover:text-white hover:shadow-[0_12px_26px_-8px_rgba(91,0,24,0.45)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-500 group-hover:translate-x-full"
                />
                <span
                  className="relative z-10 h-2 w-2 rounded-full bg-[#800020] animate-pulse transition-colors duration-300 group-hover:bg-white"
                  aria-hidden="true"
                />
                <GraduationCap
                  className="relative z-10 h-3.5 w-3.5 text-[#800020] transition-colors duration-300 group-hover:text-white"
                  aria-hidden="true"
                />
                <span className="relative z-10 font-extrabold">EDUCATION</span>
              </m.div>

              <h2
                id="about-heading"
                className="mt-4 font-serif text-4xl font-bold leading-[1.08] text-[#211719] sm:text-5xl"
              >
                My <span className="italic text-[#800020]">Education</span>{" "}
                Journey
              </h2>

              <div
                className="mt-4 h-[3px] w-14 rounded-full bg-[#800020]"
                aria-hidden="true"
              />
            </m.div>

            {/* Deep Wine-Red Education Card with 3D Tilt & Spotlight Sheen */}
            <div style={{ perspective: "1000px" }} className="mt-7">
              <m.div
                ref={cardRef}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
                style={
                  prefersReduced
                    ? undefined
                    : { rotateX, rotateY, transformStyle: "preserve-3d" }
                }
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#800020] to-[#5B0018] p-7 text-white shadow-[0_24px_50px_-24px_rgba(91,0,24,0.65)] sm:p-8 min-h-[370px] transition-shadow duration-300 hover:shadow-[0_32px_65px_-20px_rgba(91,0,24,0.8)]"
              >
                {/* Dynamic Radial Spotlight Sheen */}
                {!prefersReduced && (
                  <m.div
                    aria-hidden="true"
                    style={{ background: spotlight }}
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                )}

                <div className="relative z-10">
                  <div className="flex items-start gap-4">
                    <m.span
                      whileHover={prefersReduced ? undefined : { rotate: -8, scale: 1.08 }}
                      transition={{ type: "spring", stiffness: 360, damping: 20 }}
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 transition-colors duration-300 group-hover:bg-white group-hover:text-[#800020]"
                    >
                      <GraduationCap className="h-6 w-6" aria-hidden="true" />
                    </m.span>
                    <h3 className="font-serif text-2xl font-bold leading-snug sm:text-[1.65rem]">
                      B.E. Computer Science and Engineering
                    </h3>
                  </div>

                  <p className="mt-5 text-[15px] leading-relaxed font-medium text-[#F8EDF1]/95">
                    Dhirajlal Gandhi College of Technology,
                    <br />
                    Salem, Tamil Nadu
                  </p>

                  <div className="my-5 h-px w-full bg-white/20" />

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-white/95">
                    <div className="inline-flex items-center gap-2 transition-transform duration-200 group-hover:translate-x-0.5">
                      <Calendar className="h-4 w-4 text-white/80" aria-hidden="true" />
                      <span>2022 – 2026</span>
                    </div>
                    <span className="h-5 w-px bg-white/25" aria-hidden="true" />
                    <div className="inline-flex items-center gap-2 transition-transform duration-200 group-hover:translate-x-0.5">
                      <Award className="h-4 w-4 text-white/80" aria-hidden="true" />
                      <span>CGPA: 8.1</span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <span className="inline-block rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/95 transition-all duration-300 group-hover:border-white/60 group-hover:bg-white/20">
                      Concentration: Software Development
                    </span>
                  </div>
                </div>

                {/* Subtle Campus Silhouette Watermark */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 110"
                  fill="currentColor"
                  className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-24 text-black/20 transition-transform duration-500 group-hover:scale-105"
                >
                  <path d="M120 110 V54 L180 30 L240 54 V110 H120 Z" />
                  <path d="M85 110 V68 H120 V110 H85 Z" />
                  <path d="M240 110 V68 H275 V110 H240 Z" />
                  <rect x="148" y="64" width="12" height="18" rx="6" fill="#800020" fillOpacity="0.35" />
                  <rect x="174" y="64" width="12" height="18" rx="6" fill="#800020" fillOpacity="0.35" />
                  <rect x="200" y="64" width="12" height="18" rx="6" fill="#800020" fillOpacity="0.35" />
                  <circle cx="52" cy="86" r="22" />
                  <circle cx="32" cy="96" r="16" />
                  <circle cx="308" cy="84" r="24" />
                  <circle cx="332" cy="96" r="16" />
                </svg>
              </m.div>
            </div>
          </div>

          {/* Right Column: Interactive Education Frosted Folder Lookbook */}
          <div className="lg:col-span-7">
            <FrostedFolderLookbook />
          </div>
        </div>
      </div>
    </section>
  );
}
