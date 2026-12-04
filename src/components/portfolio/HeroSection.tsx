"use client";

import Image from "next/image";
import type { PointerEvent as ReactPointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { SocialRow } from "./SocialLinks";

const EASE = [0.16, 1, 0.3, 1] as const;

const STATS = [
  { value: "10+", label: "Projects" },
  { value: "2+", label: "Years Learning" },
  { value: "100%", label: "Passion" },
];

function MaskedTitle({
  text,
  delay = 0.1,
  reduceMotion,
}: {
  text: string;
  delay?: number;
  reduceMotion: boolean;
}) {
  if (reduceMotion) {
    return <span>{text}</span>;
  }

  return (
    <span className="inline-flex flex-wrap">
      {Array.from(text).map((char, index) => (
        <span
          key={`${char}-${index}`}
          className="inline-block overflow-hidden py-[0.04em] -my-[0.04em]"
        >
          <m.span
            className="inline-block"
            initial={{ y: "105%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              duration: 0.9,
              delay: delay + index * 0.045,
              ease: EASE,
            }}
          >
            {char === " " ? "\u00A0" : char}
          </m.span>
        </span>
      ))}
    </span>
  );
}

export default function HeroSection() {
  const prefersReduced = !!useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const depthX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.5 });
  const depthY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.5 });

  const charX = useTransform(depthX, (v) => v * 14);
  const charY = useTransform(depthY, (v) => v * 8);
  const circleX = useTransform(depthX, (v) => v * -10);
  const circleY = useTransform(depthY, (v) => v * -10);
  const orbitX = useTransform(depthX, (v) => v * -16);
  const orbitY = useTransform(depthY, (v) => v * -12);
  const titleX = useTransform(depthX, (v) => v * -6);

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const fadeUp = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: EASE },
        };

  return (
    <section
      id="home"
      aria-label="Hero"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden bg-white pt-2 lg:h-[calc(100vh-5rem)] lg:min-h-[560px] lg:max-h-[720px] lg:pt-4"
    >
      {/* Sweeping wine-red bottom corner waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 90"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 z-0 h-14 w-40 sm:h-16 sm:w-56"
      >
        <path d="M0 0 C55 24, 92 64, 240 90 L0 90 Z" fill="#800020" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 280 75"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 right-0 z-0 h-12 w-44 sm:h-14 sm:w-60"
      >
        <path d="M280 12 C195 2, 115 48, 0 75 L280 75 Z" fill="#800020" />
      </svg>

      <div className="relative mx-auto grid h-full max-w-7xl grid-cols-1 items-center gap-8 px-5 pb-12 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-4 lg:px-12 lg:pb-6">
        {/* LEFT CONTENT */}
        <div className="z-20 flex flex-col justify-center lg:col-span-4">
          <m.p
            {...fadeUp(0.05)}
            className="text-xs font-semibold tracking-[0.28em] text-[#800020] uppercase"
          >
            HI, I&apos;M
          </m.p>

          <m.h1
            style={prefersReduced ? undefined : { x: titleX }}
            className="mt-2 font-serif text-5xl font-bold tracking-tight text-[#800020] sm:text-6xl lg:whitespace-nowrap xl:text-[3.85rem] xl:leading-[1.02]"
          >
            <MaskedTitle text="ROSHINI G" delay={0.12} reduceMotion={prefersReduced} />
          </m.h1>

          <m.div {...fadeUp(0.26)} className="mt-1.5 flex items-center gap-4">
            <span className="font-serif text-3xl italic text-[#800020] sm:text-[2.1rem]">
              Developer
            </span>
            <m.span
              aria-hidden="true"
              initial={prefersReduced ? undefined : { scaleX: 0 }}
              animate={prefersReduced ? undefined : { scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.35, ease: EASE }}
              className="h-px flex-1 max-w-[120px] origin-left bg-gradient-to-r from-[#800020]/55 to-transparent"
            />
          </m.div>

          <m.p
            {...fadeUp(0.32)}
            className="mt-4 max-w-[350px] text-[15px] leading-relaxed text-[#800020]/80"
          >
            I build modern, user-centric web applications that are thoughtful,
            scalable, and visually engaging.
          </m.p>

          <m.div {...fadeUp(0.4)} className="mt-6 flex flex-wrap items-center gap-3.5">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-lg bg-[#800020] px-6 py-3 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5B0018]"
            >
              <span>View My Work</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>

            <a
              href="#about"
              className="inline-flex items-center justify-center rounded-lg border border-[#800020]/35 bg-white px-6 py-3 text-sm font-medium text-[#800020] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#800020] hover:bg-[#FAF7F7]"
            >
              About Me
            </a>
          </m.div>

          <m.div {...fadeUp(0.48)} className="mt-6">
            <SocialRow />
          </m.div>
        </div>

        {/* CENTRE 3D CHARACTER */}
        <div className="relative h-[400px] overflow-hidden sm:h-[460px] lg:col-span-4 lg:h-full lg:overflow-visible">
          {/* Large Burgundy Circular Backdrop */}
          <m.div
            aria-hidden="true"
            style={prefersReduced ? undefined : { x: circleX, y: circleY }}
            initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.15, ease: EASE }}
            className="absolute top-[46%] left-1/2 h-[270px] w-[270px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6E001B] sm:h-[320px] sm:w-[320px] lg:h-[345px] lg:w-[345px]"
          />

          {/* Decorative Orbital Line Artwork */}
          <m.div
            aria-hidden="true"
            style={prefersReduced ? undefined : { x: orbitX, y: orbitY }}
            className="pointer-events-none absolute top-[46%] left-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 sm:h-[410px] sm:w-[410px] lg:h-[430px] lg:w-[430px]"
          >
            <m.svg
              viewBox="0 0 420 420"
              fill="none"
              animate={prefersReduced ? undefined : { rotate: [0, 3, 0, -3, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              className="h-full w-full"
            >
              <ellipse
                cx="210"
                cy="210"
                rx="202"
                ry="96"
                transform="rotate(-40 210 210)"
                stroke="#A32645"
                strokeWidth="1"
                strokeOpacity="0.5"
              />
              <path
                d="M326 64 L329 73 L338 76 L329 79 L326 88 L323 79 L314 76 L323 73 Z"
                fill="#800020"
              />
            </m.svg>
          </m.div>

          {/* Transparent 3D Character Image */}
          <m.div
            style={prefersReduced ? undefined : { x: charX, y: charY }}
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.22, ease: EASE }}
            className="pointer-events-none absolute bottom-0 left-1/2 z-10 flex w-full -translate-x-1/2 justify-center"
          >
            <m.div
              animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="flex justify-center"
            >
              <Image
                src="/images/portfolio-character.png"
                alt="3D character portrait of Roshini G"
                width={682}
                height={1024}
                priority
                className="h-[490px] w-auto translate-y-[18%] object-contain object-top drop-shadow-[0_22px_34px_rgba(33,23,25,0.18)] sm:h-[580px] lg:h-[710px] lg:translate-y-[22%] xl:h-[760px]"
              />
            </m.div>
          </m.div>
        </div>

        {/* RIGHT CONTENT */}
        <div className="z-20 flex flex-col justify-center gap-6 lg:col-span-4">
          {/* Featured Project Card */}
          <m.div
            {...fadeUp(0.28)}
            className="group rounded-2xl border border-[#E9DADD] bg-white p-5 shadow-[0_12px_32px_-16px_rgba(128,0,32,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-[#800020]/45 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <p className="font-serif text-xs italic text-[#800020]/75">
                  Featured Project
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#800020]">
                  DevPortfolio
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#800020]/80 sm:text-[13px]">
                  A modern, responsive portfolio built with React and Tailwind.
                </p>
                <a
                  href="#projects"
                  className="mt-4 inline-flex items-center gap-1.5 border-b border-[#800020] pb-0.5 text-xs font-semibold text-[#800020] transition-opacity hover:opacity-75"
                >
                  <span>View Project</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              {/* Angled Laptop Illustration with Wine-Red Screen */}
              <div
                className="shrink-0 transition-transform duration-300 group-hover:scale-105"
                aria-hidden="true"
              >
                <svg viewBox="0 0 136 96" fill="none" className="h-24 w-28 sm:h-28 sm:w-32">
                  <polygon
                    points="38,14 126,8 118,68 32,70"
                    fill="#E9DADD"
                    stroke="#CBB7BC"
                    strokeWidth="1"
                  />
                  <polygon points="42,18 122,12 115,64 36,66" fill="#800020" />
                  <text
                    x="79"
                    y="45"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="17"
                    fontFamily="monospace"
                    fontWeight="600"
                    transform="rotate(-3 79 45)"
                  >
                    {"</>"}
                  </text>
                  <polygon
                    points="32,70 118,68 106,82 8,80"
                    fill="#EFE8EA"
                    stroke="#D8C8CC"
                    strokeWidth="1"
                  />
                  <line
                    x1="48"
                    y1="77"
                    x2="72"
                    y2="77"
                    stroke="#CBB7BC"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </m.div>

          {/* Three Statistics */}
          <m.div
            {...fadeUp(0.36)}
            className="grid grid-cols-3 divide-x divide-[#E9DADD] text-center"
          >
            {STATS.map((stat) => (
              <div key={stat.label} className="px-2">
                <p className="font-serif text-3xl font-bold text-[#800020] sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-[#800020]/85">
                  {stat.label}
                </p>
              </div>
            ))}
          </m.div>

          {/* Personal Quote */}
          <m.blockquote {...fadeUp(0.44)} className="flex items-start gap-3 pt-1">
            <span
              aria-hidden="true"
              className="font-serif text-4xl leading-none text-[#800020]"
            >
              &ldquo;
            </span>
            <p className="font-serif text-sm italic leading-relaxed text-[#800020] sm:text-[15px]">
              Code is my way of turning ideas into real, useful experiences.
              <span
                aria-hidden="true"
                className="ml-3 inline-block h-px w-10 align-middle bg-[#800020]/50"
              />
            </p>
          </m.blockquote>
        </div>
      </div>
    </section>
  );
}
