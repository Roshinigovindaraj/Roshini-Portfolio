"use client";

import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { PORTFOLIO_PROJECTS } from "@/data/projects";
import type { PortfolioProjectItem } from "@/data/projects";

const EASE = [0.16, 1, 0.3, 1] as const;

export interface GlassFolderProps {
  project: PortfolioProjectItem;
  index: number;
  appearDelay?: number;
}

export function GlassFolder({
  project,
  index,
  appearDelay = 0,
}: GlassFolderProps) {
  const prefersReduced = !!useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 260, damping: 24 });
  const sy = useSpring(py, { stiffness: 260, damping: 24 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [7, -7]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    px.set(0);
    py.set(0);
  };

  const active = isOpen || isHovered;
  const numberLabel = String(index + 1).padStart(2, "0");

  return (
    <m.div
      ref={cardRef}
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: appearDelay / 1000, ease: EASE }}
      onPointerEnter={() => setIsHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        perspective: "900px",
      }}
      className="w-full max-w-[340px]"
    >
      <m.div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={`${project.name} — ${project.category}. Click to ${isOpen ? "close" : "open"} folder`}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        style={
          prefersReduced
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="group relative cursor-pointer pt-10 select-none focus-visible:outline-2 focus-visible:outline-[#800020]"
      >
        {/* Back Folder Tab */}
        <div className="relative h-56 w-full">
          <div
            aria-hidden="true"
            className="absolute -top-5 left-0 h-8 w-32 rounded-t-2xl border border-b-0 border-[#E9DADD] bg-[#EFE3E6]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl rounded-tl-none border border-[#E9DADD] bg-gradient-to-b from-[#F5EAED] to-[#EAD7DC] shadow-inner"
          />

          {/* Nested Project Screenshot Card inside Folder */}
          <m.div
            animate={
              prefersReduced
                ? undefined
                : isOpen
                  ? { y: -44, rotate: -2, scale: 1.03 }
                  : isHovered
                    ? { y: -24, rotate: -1, scale: 1.01 }
                    : { y: -6, rotate: 0, scale: 0.97 }
            }
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="absolute inset-x-3 top-2 z-10 overflow-hidden rounded-xl border border-white/80 bg-white shadow-[0_14px_28px_-12px_rgba(128,0,32,0.28)]"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#211719]">
              <img
                src={project.src}
                alt={project.name}
                loading="lazy"
                draggable={false}
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </m.div>

          {/* Secondary peeking paper tab behind screenshot when open */}
          <m.div
            aria-hidden="true"
            animate={
              prefersReduced
                ? undefined
                : isOpen
                  ? { y: -56, rotate: 3, opacity: 1 }
                  : isHovered
                    ? { y: -18, rotate: 2, opacity: 0.85 }
                    : { y: 0, rotate: 0, opacity: 0 }
            }
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="absolute inset-x-6 top-3 z-0 h-28 rounded-xl border border-[#E9DADD] bg-white/90 shadow-xs"
          />

          {/* Front Frosted-Glass Flap */}
          <m.div
            animate={
              prefersReduced
                ? undefined
                : active
                  ? { rotateX: -14, y: 4 }
                  : { rotateX: 0, y: 0 }
            }
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            style={{ transformOrigin: "bottom center" }}
            className="
              absolute inset-x-0 bottom-0 z-20 flex h-32 flex-col justify-between
              rounded-2xl border border-white/75 bg-white/75 p-5
              shadow-[0_18px_38px_-16px_rgba(128,0,32,0.22),inset_0_1px_0_rgba(255,255,255,0.9)]
              backdrop-blur-md
            "
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#800020]/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#800020] uppercase">
                <FolderOpen className="h-3 w-3" aria-hidden="true" />
                <span>{project.category}</span>
              </span>
              <span className="font-serif text-xs italic text-[#82777A]">
                {numberLabel}
              </span>
            </div>

            <div className="flex items-end justify-between gap-2">
              <h3 className="font-serif text-xl font-bold text-[#211719] transition-colors group-hover:text-[#800020]">
                {project.name}
              </h3>
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#800020] text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </m.div>
        </div>
      </m.div>

      {/* Expandable preview details when folder is clicked open */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="mt-3 flex items-center justify-between rounded-xl border border-[#E9DADD] bg-white px-4 py-2.5 text-xs shadow-xs"
          >
            <span className="font-medium text-[#211719]">
              {project.name} · {project.category}
            </span>
            <a
              href={project.url}
              className="inline-flex items-center gap-1 font-semibold text-[#800020] hover:underline"
            >
              <span>Open</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </m.div>
        )}
      </AnimatePresence>
    </m.div>
  );
}

export default function GlassFolderCardsSection() {
  return (
    <LazyMotion features={domAnimation}>
      <section
        id="project-folders"
        aria-labelledby="folders-heading"
        className="relative overflow-hidden border-t border-[#E9DADD] bg-[#FAF7F7] py-24 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col items-center text-center">
            <p className="text-xs font-semibold tracking-[0.25em] text-[#800020] uppercase">
              Project Archives
            </p>
            <h2
              id="folders-heading"
              className="mt-3 font-serif text-4xl font-bold text-[#211719] sm:text-5xl"
            >
              Project <span className="italic text-[#800020]">Folders</span>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#82777A]">
              Hover to peek or click any glass folder to fan out each project
              screenshot.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 items-start justify-items-center gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
            {PORTFOLIO_PROJECTS.map((project, idx) => (
              <GlassFolder
                key={project.name}
                project={project}
                index={idx}
                appearDelay={idx * 100}
              />
            ))}
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}

