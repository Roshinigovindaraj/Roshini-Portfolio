"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Cloud, Code2, Database, Monitor, Server } from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

type SkillCategory =
  | "Programming"
  | "Frontend"
  | "Backend & APIs"
  | "Databases"
  | "Tools & Cloud";

interface SkillTile {
  id: string;
  name: string;
  category: SkillCategory;
  logo: ReactNode;
}

const SKILL_TILES: SkillTile[] = [
  {
    id: "python",
    name: "Python",
    category: "Programming",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <path
          fill="#3776AB"
          d="M23.8 6c-9.1 0-8.5 3.9-8.5 3.9v4.1h8.7v1.2H11.9S6 14.5 6 23.8s5.2 9 5.2 9h3.1v-4.3s-.2-5.2 5.1-5.2h8.8s4.9.1 4.9-4.8V10.6S33.8 6 23.8 6zm-4.9 2.8a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2z"
        />
        <path
          fill="#FFD43B"
          d="M24.2 42c9.1 0 8.5-3.9 8.5-3.9V34h-8.7v-1.2h12.1s5.9.7 5.9-8.6-5.2-9-5.2-9h-3.1v4.3s.2 5.2-5.1 5.2h-8.8s-4.9-.1-4.9 4.8v7.9S14.2 42 24.2 42zm4.9-2.8a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2z"
        />
      </svg>
    ),
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "Programming",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <rect x="6" y="6" width="36" height="36" rx="4" fill="#F7DF1E" />
        <path
          fill="#141414"
          d="M27.3 33.8c.7 1.2 1.7 2.1 3.4 2.1 1.4 0 2.3-.7 2.3-1.7 0-1.2-.9-1.6-2.5-2.3l-.9-.4c-2.5-1.1-4.1-2.4-4.1-5.2 0-2.6 2-4.6 5.1-4.6 2.2 0 3.8.8 4.9 2.8l-2.7 1.7c-.6-1.1-1.2-1.5-2.2-1.5s-1.7.6-1.7 1.5c0 1 .6 1.5 2.1 2.1l.9.4c2.9 1.3 4.6 2.5 4.6 5.4 0 3.1-2.4 4.8-5.7 4.8-3.2 0-5.3-1.5-6.3-3.5l2.8-1.6zm-11.2.3c.5.9 1 1.7 2.2 1.7 1.1 0 1.8-.4 1.8-2.1V22.2h3.4v11.6c0 3.5-2.1 5.1-5.1 5.1-2.7 0-4.3-1.4-5.1-3.1l2.8-1.7z"
        />
      </svg>
    ),
  },
  {
    id: "react",
    name: "React.js",
    category: "Frontend",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <circle cx="24" cy="24" r="3.6" fill="#61DAFB" />
        <g fill="none" stroke="#61DAFB" strokeWidth="2.2">
          <ellipse cx="24" cy="24" rx="17" ry="6.8" />
          <ellipse cx="24" cy="24" rx="17" ry="6.8" transform="rotate(60 24 24)" />
          <ellipse cx="24" cy="24" rx="17" ry="6.8" transform="rotate(120 24 24)" />
        </g>
      </svg>
    ),
  },
  {
    id: "html5",
    name: "HTML5",
    category: "Frontend",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <path fill="#E34F26" d="M9 6h30l-2.7 31L24 41l-12.3-4L9 6z" />
        <path fill="#EF652A" d="M24 9v29.2l9.9-2.8L36 9H24z" />
        <path
          fill="#FFFFFF"
          d="M24 18.2h-7.8l-.5-4.8H24V9H11.5l1.3 14H24v-4.8zm0 11.4l-5.3-1.4-.3-3.8h-4.6l.6 7.4L24 34.6v-5z"
        />
        <path
          fill="#EBEBEB"
          d="M24 18.2V23h5.4l-.5 5.2-4.9 1.4v5l9.6-2.7 1.2-13.7H24zm0-9.2v4.4h11.3l.4-4.4H24z"
        />
      </svg>
    ),
  },
  {
    id: "css3",
    name: "CSS3",
    category: "Frontend",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <path fill="#1572B6" d="M9 6h30l-2.7 31L24 41l-12.3-4L9 6z" />
        <path fill="#33A9DC" d="M24 9v29.2l9.9-2.8L36 9H24z" />
        <path
          fill="#FFFFFF"
          d="M24 18.2h-7.2l-.4-4.5H24V9.3H11.8l1.2 13.4H24v-4.5zm0 11.4l-5.3-1.4-.3-3.6h-4.5l.6 7.2 9.5 2.7v-4.9z"
        />
        <path
          fill="#EBEBEB"
          d="M24 18.2v4.5h5.2l-.5 5.5-4.7 1.4v4.9l9.4-2.7 1.3-13.6H24z"
        />
      </svg>
    ),
  },
  {
    id: "tailwind",
    name: "Tailwind",
    category: "Frontend",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <path
          fill="#38BDF8"
          d="M24 13c-5.3 0-8.7 2.7-10 8 2-2.7 4.3-3.7 7-3 1.5.4 2.6 1.5 3.8 2.7 2 2 4.3 4.3 9.2 4.3 5.3 0 8.7-2.7 10-8-2 2.7-4.3 3.7-7 3-1.5-.4-2.6-1.5-3.8-2.7-2-2-4.3-4.3-9.2-4.3zM14 25c-5.3 0-8.7 2.7-10 8 2-2.7 4.3-3.7 7-3 1.5.4 2.6 1.5 3.8 2.7 2 2 4.3 4.3 9.2 4.3 5.3 0 8.7-2.7 10-8-2 2.7-4.3 3.7-7 3-1.5-.4-2.6-1.5-3.8-2.7-2-2-4.3-4.3-9.2-4.3z"
        />
      </svg>
    ),
  },
  {
    id: "nodejs",
    name: "Node.js",
    category: "Backend & APIs",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <path
          fill="none"
          stroke="#68A063"
          strokeWidth="3.2"
          strokeLinejoin="round"
          d="M24 6l15.5 9v18L24 42 8.5 33V15L24 6z"
        />
        <text
          x="24"
          y="28"
          textAnchor="middle"
          fill="#8CC84B"
          fontSize="13"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          JS
        </text>
      </svg>
    ),
  },
  {
    id: "express",
    name: "Express.js",
    category: "Backend & APIs",
    logo: (
      <span className="font-sans text-[40px] sm:text-[44px] font-normal tracking-tight text-white leading-none">
        ex
      </span>
    ),
  },
  {
    id: "mongodb",
    name: "MongoDB",
    category: "Databases",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <path
          fill="#47A248"
          d="M24.2 6C24.2 6 33 15.2 33 25.4c0 7.1-4.3 11.9-7.8 14.3l-1 2.3h-1.1l-.7-2.3C18.9 37.3 15 32.5 15 25.4 15 15.2 24.2 6 24.2 6z"
        />
        <path
          fill="#B8E0B9"
          opacity="0.35"
          d="M24.2 6v33.7c3.5-2.4 8.8-7.2 8.8-14.3C33 15.2 24.2 6 24.2 6z"
        />
      </svg>
    ),
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    category: "Databases",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <path
          fill="#4E7EB5"
          d="M29.6 10.5c-2.3 0-4.2 1.1-5.6 2.6-1.4-1.5-3.3-2.6-5.6-2.6-5.1 0-8.9 4.5-8.9 10.4 0 6.5 4.2 11.4 8.5 11.4 1.6 0 2.7-.4 3.6-1.1v6.4c0 2.4 1.9 4.4 4.4 4.4 2.1 0 3.7-1.5 3.9-3.5.1-1.3-.9-2.2-2-2.2-.8 0-1.4.4-1.6 1.1-.3.8-.8 1.2-1.4 1.2-.8 0-1.3-.7-1.3-1.8v-8.8c.9 2.3 2.7 4.3 6 4.3 4.3 0 8.5-4.9 8.5-11.4 0-5.9-3.8-10.4-8.5-10.4z"
        />
        <circle cx="19.5" cy="19" r="1.7" fill="#FFFFFF" />
        <circle cx="28.5" cy="19" r="1.7" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: "aws",
    name: "AWS",
    category: "Tools & Cloud",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <text
          x="24"
          y="23"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="14"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          aws
        </text>
        <path
          fill="none"
          stroke="#FF9900"
          strokeWidth="2.8"
          strokeLinecap="round"
          d="M11 29.5c7.5 4.6 18.5 4.6 26 0"
        />
        <path
          fill="none"
          stroke="#FF9900"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M34 27l3.6 2.1-1.8 3.6"
        />
      </svg>
    ),
  },
  {
    id: "github",
    name: "GitHub",
    category: "Tools & Cloud",
    logo: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <path
          fill="#FFFFFF"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M24 7C14.6 7 7 14.6 7 24c0 7.5 4.9 13.9 11.6 16.1.9.2 1.2-.4 1.2-.8v-3c-4.7 1-5.7-2-5.7-2-.8-2-1.9-2.5-1.9-2.5-1.5-1 .1-1 .1-1 1.7.1 2.6 1.7 2.6 1.7 1.5 2.6 4 1.9 5 1.4.2-1.1.6-1.9 1.1-2.3-3.8-.4-7.8-1.9-7.8-8.5 0-1.9.7-3.4 1.8-4.6-.2-.4-.8-2.2.2-4.5 0 0 1.4-.5 4.7 1.7a16.4 16.4 0 0 1 8.5 0c3.3-2.2 4.7-1.7 4.7-1.7 1 2.3.4 4.1.2 4.5 1.1 1.2 1.8 2.7 1.8 4.6 0 6.6-4 8.1-7.8 8.5.6.5 1.2 1.6 1.2 3.2v4.7c0 .5.3 1 1.2.8C36.1 37.9 41 31.5 41 24c0-9.4-7.6-17-17-17z"
        />
      </svg>
    ),
  },
];

const FILTERS: { label: "All" | SkillCategory; icon?: ReactNode }[] = [
  { label: "All" },
  { label: "Programming", icon: <Code2 className="h-3.5 w-3.5" /> },
  { label: "Frontend", icon: <Monitor className="h-3.5 w-3.5" /> },
  { label: "Backend & APIs", icon: <Server className="h-3.5 w-3.5" /> },
  { label: "Databases", icon: <Database className="h-3.5 w-3.5" /> },
  { label: "Tools & Cloud", icon: <Cloud className="h-3.5 w-3.5" /> },
];

const VIEWBOX_W = 1280;
const RIBBON_CENTER_Y = 172;
const WAVE_AMPLITUDE = 38;
const STRIP_HALF_H = 118;
const TILE_SPACING = 154;
const TOTAL_LOOP_W = SKILL_TILES.length * TILE_SPACING;

function waveY(x: number): number {
  return (
    RIBBON_CENTER_Y +
    WAVE_AMPLITUDE * Math.sin((x / VIEWBOX_W) * Math.PI * 2 - 0.55)
  );
}

function waveAngleDeg(x: number): number {
  const dy =
    WAVE_AMPLITUDE *
    ((Math.PI * 2) / VIEWBOX_W) *
    Math.cos((x / VIEWBOX_W) * Math.PI * 2 - 0.55);
  return (Math.atan(dy) * 180) / Math.PI;
}

function buildRibbonPath(): {
  fillPath: string;
  topEdge: string;
  bottomEdge: string;
} {
  const topPts: string[] = [];
  const bottomPts: string[] = [];
  const steps = 64;

  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * (VIEWBOX_W + 40) - 20;
    const cy = waveY(x);
    topPts.push(
      `${i === 0 ? "M" : "L"}${x.toFixed(1)},${(cy - STRIP_HALF_H).toFixed(1)}`
    );
    bottomPts.unshift(`${x.toFixed(1)},${(cy + STRIP_HALF_H).toFixed(1)}`);
  }

  const topEdge = topPts.join(" ");
  const bottomEdgePts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * (VIEWBOX_W + 40) - 20;
    const cy = waveY(x);
    bottomEdgePts.push(
      `${i === 0 ? "M" : "L"}${x.toFixed(1)},${(cy + STRIP_HALF_H).toFixed(1)}`
    );
  }

  return {
    fillPath: `${topEdge} L${bottomPts.join(" L")} Z`,
    topEdge,
    bottomEdge: bottomEdgePts.join(" "),
  };
}

const RIBBON_GEOMETRY = buildRibbonPath();
const SPROCKET_COUNT = 34;
const SPROCKET_SPACING = VIEWBOX_W / SPROCKET_COUNT;

export default function SkillsSection() {
  const prefersReduced = !!useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<"All" | SkillCategory>(
    "All"
  );
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredTileKey, setHoveredTileKey] = useState<string | null>(null);
  const [scrollOffset, setScrollOffset] = useState(0);

  const offsetRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    if (prefersReduced) return;
    let rafId = 0;

    const tick = (now: number) => {
      if (lastTimeRef.current !== null) {
        const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
        const speed = pausedRef.current ? 14 : 62;
        offsetRef.current = (offsetRef.current + speed * dt) % TOTAL_LOOP_W;
        setScrollOffset(offsetRef.current);
      }
      lastTimeRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced]);

  const renderedTiles: Array<{
    key: string;
    tile: SkillTile;
    x: number;
    y: number;
    angle: number;
    depthScale: number;
  }> = [];

  for (let pass = 0; pass < 2; pass++) {
    SKILL_TILES.forEach((tile, i) => {
      const rawX = pass * TOTAL_LOOP_W + i * TILE_SPACING - scrollOffset;
      let x = rawX;
      if (x < -160) x += TOTAL_LOOP_W * 2;
      if (x > -150 && x < VIEWBOX_W + 150) {
        const y = waveY(x);
        const angle = waveAngleDeg(x);
        const depthScale =
          0.95 + 0.08 * Math.cos((x / VIEWBOX_W) * Math.PI * 2 - 0.55);
        renderedTiles.push({
          key: `${pass}-${tile.id}`,
          tile,
          x,
          y,
          angle,
          depthScale,
        });
      }
    });
  }

  const sprocketOffset = scrollOffset % SPROCKET_SPACING;

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#69001A] via-[#7A001E] to-[#4A0012] py-14 text-white sm:py-16"
    >
      {/* Top & bottom subtle wine wave accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 left-0 w-full h-14 opacity-45"
      >
        <path
          d="M0,0 L1440,0 L1440,36 C1180,82 880,10 580,44 C320,72 140,26 0,48 Z"
          fill="#961936"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 w-full h-16 opacity-50"
      >
        <path
          d="M0,90 L1440,90 L1440,34 C1180,0 880,74 560,36 C300,6 130,56 0,28 Z"
          fill="#961936"
        />
      </svg>

      {/* Editorial Header */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <m.div
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 14, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, ease: EASE }}
              whileHover={prefersReduced ? undefined : { scale: 1.05, y: -2 }}
              className="group relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-white/80 bg-white px-4 py-1.5 font-sans text-xs sm:text-[13px] font-extrabold tracking-[0.2em] text-[#800020] uppercase shadow-[0_8px_22px_-6px_rgba(0,0,0,0.35)] transition-all duration-300 hover:border-white hover:bg-[#5B0018] hover:text-white hover:shadow-[0_12px_28px_-6px_rgba(255,184,198,0.4)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-500 group-hover:translate-x-full"
              />
              <span
                className="relative z-10 h-2 w-2 rounded-full bg-[#800020] animate-pulse transition-colors duration-300 group-hover:bg-white"
                aria-hidden="true"
              />
              <span className="relative z-10 font-extrabold">TECHNICAL SKILLS</span>
            </m.div>

            <h2
              id="skills-heading"
              className="mt-4 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] leading-[1.08]"
            >
              <span className="inline-block overflow-hidden align-bottom">
                <m.span
                  initial={prefersReduced ? { y: 0 } : { y: "100%" }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.65, ease: EASE }}
                  className="inline-block"
                >
                  Stack &amp;
                </m.span>
              </span>{" "}
              <span className="inline-block overflow-hidden align-bottom">
                <m.span
                  initial={prefersReduced ? { y: 0 } : { y: "100%" }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
                  animate={
                    prefersReduced
                      ? undefined
                      : { backgroundPosition: ["0% 50%", "200% 50%"] }
                  }
                  style={{
                    backgroundSize: "200% auto",
                  }}
                  className="inline-block italic bg-gradient-to-r from-white via-[#FFD1DC] to-white bg-clip-text text-transparent transition-[background-position]"
                >
                  Capabilities
                </m.span>
              </span>
            </h2>

            <div className="mt-4 flex items-center gap-2" aria-hidden="true">
              <m.span
                initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: 0.18, ease: EASE }}
                style={{ transformOrigin: "left" }}
                className="relative h-[3px] w-16 overflow-hidden rounded-full bg-white"
              >
                {!prefersReduced && (
                  <m.span
                    animate={{ x: ["-100%", "220%"] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-y-0 w-6 rounded-full bg-[#FFB8C6] blur-[1px]"
                  />
                )}
              </m.span>
              <span className="h-[2px] w-20 rounded-full bg-white/30" />
            </div>
          </div>

          <m.div
            initial={prefersReduced ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.65, delay: 0.14, ease: EASE }}
            className="flex items-stretch gap-5 lg:col-span-6 lg:justify-start lg:pl-4"
          >
            <m.span
              initial={prefersReduced ? { scaleY: 1 } : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
              style={{ transformOrigin: "top" }}
              className="hidden w-[2px] shrink-0 rounded-full bg-gradient-to-b from-[#FFB8C6] via-white/40 to-transparent sm:block"
              aria-hidden="true"
            />
            <div className="max-w-md space-y-3">
              <p className="text-sm leading-relaxed text-[#F8EDF1]/90 sm:text-base">
                A versatile tech stack for building{" "}
                <span className="font-semibold text-white underline decoration-[#FFB8C6]/70 underline-offset-4">
                  responsive
                </span>
                ,{" "}
                <span className="font-semibold text-white underline decoration-[#FFB8C6]/70 underline-offset-4">
                  scalable
                </span>
                , and{" "}
                <span className="font-semibold text-white underline decoration-[#FFB8C6]/70 underline-offset-4">
                  production-ready
                </span>{" "}
                web applications.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveCategory("All")}
                  className="cursor-pointer rounded-full border border-white/80 bg-white px-4 py-1.5 text-xs sm:text-[13px] font-bold text-[#800020] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-[#5B0018] hover:text-white"
                >
                  {SKILL_TILES.length} Core Technologies
                </button>
                <AnimatePresence mode="wait">
                  <m.button
                    key={activeCategory}
                    type="button"
                    onClick={() => {
                      const idx = FILTERS.findIndex((f) => f.label === activeCategory);
                      const next = FILTERS[(idx + 1) % FILTERS.length];
                      setActiveCategory(next.label);
                    }}
                    initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="cursor-pointer rounded-full border border-white/80 bg-white px-4 py-1.5 text-xs sm:text-[13px] font-bold text-[#800020] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-[#5B0018] hover:text-white"
                  >
                    Filter: {activeCategory}
                  </m.button>
                </AnimatePresence>
              </div>
            </div>
          </m.div>
        </div>
      </div>

      {/* Continuously Moving 3D Curved Film-Roll Ribbon */}
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          setIsPaused(false);
          setHoveredTileKey(null);
        }}
        className="relative z-10 mt-2 sm:mt-3 w-full overflow-hidden select-none"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto h-48 w-[86%] rounded-full bg-[#FF6B8B]/15 blur-[70px]"
        />

        <div className="relative mx-auto w-full max-w-[1440px] aspect-[1280/344] min-h-[270px]">
          <svg
            viewBox={`0 0 ${VIEWBOX_W} 344`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="filmEdgeGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#800020" stopOpacity="0.4" />
                <stop offset="22%" stopColor="#FFB8C6" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#FFE8ED" stopOpacity="1" />
                <stop offset="78%" stopColor="#FFB8C6" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#800020" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="filmBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#26050D" stopOpacity="0.94" />
                <stop offset="50%" stopColor="#120206" stopOpacity="0.97" />
                <stop offset="100%" stopColor="#26050D" stopOpacity="0.94" />
              </linearGradient>
              <filter id="roseGlow" x="-10%" y="-20%" width="120%" height="140%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path d={RIBBON_GEOMETRY.fillPath} fill="url(#filmBodyGrad)" />
            <path
              d={RIBBON_GEOMETRY.topEdge}
              fill="none"
              stroke="url(#filmEdgeGlow)"
              strokeWidth="2.8"
              filter="url(#roseGlow)"
            />
            <path
              d={RIBBON_GEOMETRY.bottomEdge}
              fill="none"
              stroke="url(#filmEdgeGlow)"
              strokeWidth="2.8"
              filter="url(#roseGlow)"
            />

            {Array.from({ length: SPROCKET_COUNT + 2 }).map((_, idx) => {
              const sx = idx * SPROCKET_SPACING - sprocketOffset;
              if (sx < -20 || sx > VIEWBOX_W + 20) return null;
              const cy = waveY(sx);
              const ang = waveAngleDeg(sx);
              return (
                <g key={idx}>
                  <rect
                    x={sx - 7}
                    y={cy - STRIP_HALF_H + 8}
                    width="14"
                    height="9"
                    rx="2"
                    fill="#FFCCD6"
                    fillOpacity="0.58"
                    transform={`rotate(${ang.toFixed(1)} ${sx.toFixed(1)} ${(
                      cy -
                      STRIP_HALF_H +
                      12.5
                    ).toFixed(1)})`}
                  />
                  <rect
                    x={sx - 7}
                    y={cy + STRIP_HALF_H - 17}
                    width="14"
                    height="9"
                    rx="2"
                    fill="#FFCCD6"
                    fillOpacity="0.58"
                    transform={`rotate(${ang.toFixed(1)} ${sx.toFixed(1)} ${(
                      cy +
                      STRIP_HALF_H -
                      12.5
                    ).toFixed(1)})`}
                  />
                </g>
              );
            })}
          </svg>

          {/* Moving Skill Frames */}
          <div className="absolute inset-0">
            {renderedTiles.map(({ key, tile, x, y, angle, depthScale }) => {
              const isMatch =
                activeCategory === "All" || tile.category === activeCategory;
              const isTileHovered = hoveredTileKey === key;

              const leftPct = (x / VIEWBOX_W) * 100;
              const topPct = (y / 344) * 100;

              return (
                <div
                  key={key}
                  onMouseEnter={() => setHoveredTileKey(key)}
                  onMouseLeave={() => setHoveredTileKey(null)}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: `translate(-50%, -50%) rotate(${isTileHovered ? 0 : angle
                      }deg) scale(${isTileHovered
                        ? depthScale * 1.12
                        : isMatch
                          ? depthScale
                          : depthScale * 0.9
                      })`,
                    opacity: isMatch ? 1 : 0.28,
                    zIndex: isTileHovered ? 40 : Math.round(depthScale * 20),
                  }}
                  className={`absolute w-[10.8%] min-w-[104px] max-w-[144px] aspect-[1/1.16] rounded-xl border p-3 flex flex-col items-center justify-center gap-2.5 transition-[opacity,box-shadow,border-color] duration-200 cursor-pointer ${isTileHovered
                      ? "bg-[#1E070D] border-[#FFB8C6] shadow-[0_14px_30px_rgba(255,150,175,0.38)]"
                      : "bg-gradient-to-b from-[#1B060B]/95 to-[#0D0205]/95 border-white/15 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                    }`}
                >
                  <div className="flex items-center justify-center">
                    {tile.logo}
                  </div>
                  <span className="text-xs sm:text-[14px] font-bold tracking-wide text-white text-center leading-tight">
                    {tile.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="relative z-10 mx-auto mt-6 max-w-5xl px-5">
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {FILTERS.map((filter) => {
            const isActive = activeCategory === filter.label;
            return (
              <button
                key={filter.label}
                type="button"
                onClick={() => setActiveCategory(filter.label)}
                className={`inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-bold tracking-wide transition-all duration-300 cursor-pointer border ${isActive
                    ? "bg-[#5B0018] text-white border-[#FFB8C6] shadow-[0_10px_24px_-6px_rgba(0,0,0,0.45)] scale-[1.04]"
                    : "bg-white text-[#800020] border-white/80 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.35)] hover:-translate-y-0.5 hover:bg-[#5B0018] hover:text-white hover:border-white"
                  }`}
              >
                {filter.icon}
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
