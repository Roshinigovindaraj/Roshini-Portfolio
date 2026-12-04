"use client";

import { useRef } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Cloud,
  Code2,
  FlaskConical,
  GraduationCap,
  Layers,
  Monitor,
  Target,
} from "lucide-react";
import {
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

interface ExperienceHighlight {
  label: string;
  icon: ReactNode;
}

interface ExperienceItem {
  period: string;
  category: string;
  categoryIcon: ReactNode;
  role: string;
  organization: string;
  illustration: "laptop" | "browser";
  bullets: string[];
  highlights: ExperienceHighlight[];
}

const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    period: "August – Present",
    category: "Full-Time",
    categoryIcon: <Briefcase className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />,
    role: "Junior Web Application Developer",
    organization: "Bit Byte Technologies",
    illustration: "laptop",
    bullets: [
      "Develop and maintain web application interfaces and features based on business requirements.",
      "Contribute to production websites, internal platforms, and business applications.",
      "Integrate frontend functionality with backend APIs and database operations.",
      "Support application testing, debugging, deployment, and maintenance.",
    ],
    highlights: [
      {
        label: "React.js",
        icon: (
          <svg viewBox="0 0 48 48" className="h-7 w-7 shrink-0" aria-hidden="true">
            <circle cx="24" cy="24" r="3.6" fill="#00D8FF" />
            <g fill="none" stroke="#00D8FF" strokeWidth="2.4">
              <ellipse cx="24" cy="24" rx="17" ry="6.8" />
              <ellipse cx="24" cy="24" rx="17" ry="6.8" transform="rotate(60 24 24)" />
              <ellipse cx="24" cy="24" rx="17" ry="6.8" transform="rotate(120 24 24)" />
            </g>
          </svg>
        ),
      },
      {
        label: "Node.js & REST APIs",
        icon: (
          <svg viewBox="0 0 48 48" className="h-7 w-7 shrink-0" aria-hidden="true">
            <path
              fill="none"
              stroke="#539E43"
              strokeWidth="3.6"
              strokeLinejoin="round"
              d="M24 6l15.5 9v18L24 42 8.5 33V15L24 6z"
            />
            <text
              x="24"
              y="28.5"
              textAnchor="middle"
              fill="#539E43"
              fontSize="13.5"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              JS
            </text>
          </svg>
        ),
      },
      {
        label: "PostgreSQL & MongoDB",
        icon: (
          <svg viewBox="0 0 48 48" className="h-7 w-7 shrink-0" aria-hidden="true">
            <path
              fill="#336791"
              d="M29.6 10.5c-2.3 0-4.2 1.1-5.6 2.6-1.4-1.5-3.3-2.6-5.6-2.6-5.1 0-8.9 4.5-8.9 10.4 0 6.5 4.2 11.4 8.5 11.4 1.6 0 2.7-.4 3.6-1.1v6.4c0 2.4 1.9 4.4 4.4 4.4 2.1 0 3.7-1.5 3.9-3.5.1-1.3-.9-2.2-2-2.2-.8 0-1.4.4-1.6 1.1-.3.8-.8 1.2-1.4 1.2-.8 0-1.3-.7-1.3-1.8v-8.8c.9 2.3 2.7 4.3 6 4.3 4.3 0 8.5-4.9 8.5-11.4 0-5.9-3.8-10.4-8.5-10.4z"
            />
            <circle cx="19.5" cy="19" r="1.8" fill="#FFFFFF" />
            <circle cx="28.5" cy="19" r="1.8" fill="#FFFFFF" />
          </svg>
        ),
      },
    ],
  },
  {
    period: "April – August 2026",
    category: "Internship",
    categoryIcon: <GraduationCap className="h-3.5 w-3.5 text-[#800020]" aria-hidden="true" />,
    role: "Junior Web Application Developer – Intern",
    organization: "Bit Byte Technologies",
    illustration: "browser",
    bullets: [
      "Gained practical experience in web application development through real-world projects.",
      "Contributed to frontend development, application integration, and business functionality.",
      "Assisted with debugging, testing, implementation, and deployment activities.",
    ],
    highlights: [
      {
        label: "Frontend UI",
        icon: <Monitor className="h-5 w-5 text-[#800020]" aria-hidden="true" />,
      },
      {
        label: "API Integration",
        icon: <Code2 className="h-5 w-5 text-[#800020]" aria-hidden="true" />,
      },
      {
        label: "Testing & Debugging",
        icon: <FlaskConical className="h-5 w-5 text-[#800020]" aria-hidden="true" />,
      },
    ],
  },
];

function LaptopIllustration({ reduced }: { reduced: boolean }) {
  return (
    <m.div
      aria-hidden="true"
      animate={reduced ? undefined : { y: [0, -5, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className="relative hidden sm:flex h-28 w-36 shrink-0 items-center justify-center"
    >
      {/* Orbit ring */}
      <div className="pointer-events-none absolute inset-x-1 bottom-4 h-12 rounded-full border border-[#800020]/20 -rotate-12" />
      <div className="relative flex flex-col items-center">
        {/* Tilted Laptop Screen */}
        <div className="h-16 w-24 -rotate-6 rounded-lg border-2 border-[#3A0010] bg-gradient-to-br from-[#9E1F3B] to-[#5B0018] shadow-md flex items-center justify-center">
          <span className="font-mono text-sm font-bold text-white/95">&lt;/&gt;</span>
        </div>
        {/* Laptop Base */}
        <div className="mt-0.5 h-2.5 w-28 -rotate-6 rounded-b-md bg-gradient-to-r from-[#E9DADD] via-white to-[#D8C1C6] shadow-sm" />
      </div>
    </m.div>
  );
}

function BrowserGearIllustration({ reduced }: { reduced: boolean }) {
  return (
    <m.div
      aria-hidden="true"
      animate={reduced ? undefined : { y: [0, -5, 0] }}
      transition={{ duration: 4.2, delay: 0.3, repeat: Infinity, ease: "easeInOut" }}
      className="relative hidden sm:flex h-28 w-36 shrink-0 items-center justify-center"
    >
      <div className="relative h-20 w-28 -rotate-3 rounded-xl border border-[#E5CFD4] bg-gradient-to-br from-white to-[#F7EBEE] shadow-[0_14px_26px_-10px_rgba(128,0,32,0.28)] overflow-hidden">
        {/* Browser top bar */}
        <div className="flex items-center gap-1 bg-gradient-to-r from-[#800020] to-[#5B0018] px-2.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
        </div>
        {/* Lines + rotating gear */}
        <div className="flex items-center justify-between px-3 py-3">
          <div className="space-y-1.5">
            <div className="h-1.5 w-10 rounded-full bg-[#800020]/20" />
            <div className="h-1.5 w-8 rounded-full bg-[#800020]/15" />
            <div className="h-1.5 w-11 rounded-full bg-[#800020]/15" />
          </div>
          <m.svg
            viewBox="0 0 24 24"
            className="h-9 w-9 text-[#9E1F3B]"
            animate={reduced ? undefined : { rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
          >
            <path
              fill="currentColor"
              d="M12 8.5A3.5 3.5 0 1 0 12 15.5A3.5 3.5 0 1 0 12 8.5ZM19.4 13a7.8 7.8 0 0 0 .1-1 7.8 7.8 0 0 0-.1-1l2.1-1.6a.5.5 0 0 0 .1-.6l-2-3.5a.5.5 0 0 0-.6-.2l-2.5 1a7.4 7.4 0 0 0-1.7-1l-.4-2.6a.5.5 0 0 0-.5-.4h-4a.5.5 0 0 0-.5.4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1a.5.5 0 0 0-.6.2l-2 3.5a.5.5 0 0 0 .1.6L4.6 11a7.8 7.8 0 0 0-.1 1 7.8 7.8 0 0 0 .1 1l-2.1 1.6a.5.5 0 0 0-.1.6l2 3.5a.5.5 0 0 0 .6.2l2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6a.5.5 0 0 0 .5.4h4a.5.5 0 0 0 .5-.4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1a.5.5 0 0 0 .6-.2l2-3.5a.5.5 0 0 0-.1-.6L19.4 13Z"
            />
          </m.svg>
        </div>
      </div>
    </m.div>
  );
}

function ExperienceCardContent({
  item,
  inverted,
  reduced,
}: {
  item: ExperienceItem;
  inverted: boolean;
  reduced: boolean;
}) {
  return (
    <div className="p-6 sm:p-7">
      {/* Top Company & Role Type Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg font-serif text-xs font-bold shadow-xs ${
              inverted
                ? "bg-white text-[#800020]"
                : "bg-[#800020] text-white"
            }`}
          >
            BB
          </span>
          <span
            className={`text-sm font-bold ${
              inverted ? "text-white" : "text-[#211719]"
            }`}
          >
            {item.organization}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold ${
            inverted
              ? "border-white/30 bg-white/15 text-white [&_svg]:text-white"
              : "border-[#E9DADD] bg-[#FAF4F5] text-[#800020]"
          }`}
        >
          {item.categoryIcon}
          <span>{item.category}</span>
        </span>
      </div>

      {/* Role, Date, Bullets + Right Illustration */}
      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3
            className={`font-serif text-xl sm:text-2xl font-bold ${
              inverted ? "text-white" : "text-[#211719]"
            }`}
          >
            {item.role}
          </h3>

          <div
            className={`mt-2 inline-flex items-center gap-2 text-xs sm:text-sm font-bold ${
              inverted ? "text-[#FFD1DC]" : "text-[#800020]"
            }`}
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{item.period}</span>
          </div>

          <ul
            className={`mt-4 space-y-2 text-[13px] leading-relaxed ${
              inverted ? "text-white/92" : "text-[#4A3B3E]"
            }`}
          >
            {item.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2.5">
                <CheckCircle2
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    inverted
                      ? "fill-white text-[#800020]"
                      : "fill-[#800020] text-white"
                  }`}
                  aria-hidden="true"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        {item.illustration === "laptop" ? (
          <LaptopIllustration reduced={reduced} />
        ) : (
          <BrowserGearIllustration reduced={reduced} />
        )}
      </div>

      {/* Bottom Tech Highlight Pills */}
      <div
        className={`mt-5 flex flex-wrap gap-2.5 border-t pt-4 ${
          inverted ? "border-white/20" : "border-[#F2E6E9]"
        }`}
      >
        {item.highlights.map((tag) => (
          <span
            key={tag.label}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[13px] font-bold transition-colors ${
              inverted
                ? "border-white/30 bg-white/95 text-[#211719]"
                : "border-[#E9DADD] bg-[#FAF7F7] text-[#211719] hover:border-[#800020]/40 hover:bg-white"
            }`}
          >
            {tag.icon}
            <span>{tag.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function ExperienceRevealCard({
  item,
  index,
  reduced,
}: {
  item: ExperienceItem;
  index: number;
  reduced: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const radius = useMotionValue(0);

  const sx = useSpring(mx, { stiffness: 320, damping: 32 });
  const sy = useSpring(my, { stiffness: 320, damping: 32 });
  const sr = useSpring(radius, { stiffness: 220, damping: 28 });

  const maskImage = useMotionTemplate`radial-gradient(circle ${sr}px at ${sx}px ${sy}px, #000 65%, transparent 100%)`;

  const updateCoords = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
  };

  const handleEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    updateCoords(e);
    if (!reduced) radius.set(170);
  };

  const handleLeave = () => {
    if (!reduced) radius.set(0);
  };

  return (
    <m.article
      initial={reduced ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.7, delay: 0.1 * index, ease: EASE }}
      whileHover={reduced ? undefined : { y: -4 }}
      className="group relative"
    >
      {/* Double-ring timeline node */}
      <span
        aria-hidden="true"
        className="absolute top-1/2 -translate-y-1/2 -left-[31px] sm:-left-[43px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#800020] bg-white shadow-xs transition-transform duration-300 group-hover:scale-115"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#800020]" />
      </span>

      <div
        ref={cardRef}
        onPointerEnter={handleEnter}
        onPointerMove={updateCoords}
        onPointerLeave={handleLeave}
        className="relative overflow-hidden rounded-3xl border border-[#E9DADD] bg-white shadow-[0_14px_38px_-20px_rgba(128,0,32,0.18)] transition-all duration-300 hover:border-[#800020]/50 hover:shadow-[0_22px_48px_-20px_rgba(128,0,32,0.3)]"
      >
        {/* Base White/Blush Layer */}
        <ExperienceCardContent item={item} inverted={false} reduced={reduced} />

        {/* Circular Cursor-Tracked Red-Wine Reveal Layer */}
        {!reduced && (
          <m.div
            aria-hidden="true"
            style={{
              WebkitMaskImage: maskImage,
              maskImage,
            }}
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-br from-[#800020] via-[#72001C] to-[#520014]"
          >
            <ExperienceCardContent item={item} inverted={true} reduced={reduced} />
          </m.div>
        )}
      </div>
    </m.article>
  );
}

export default function ExperienceSection() {
  const prefersReduced = !!useReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 80%", "end 55%"],
  });
  const lineScaleY = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  return (
    <section
      id="journal"
      aria-labelledby="experience-heading"
      className="relative overflow-x-clip bg-[#FAF7F7] py-20 sm:py-24"
    >
      {/* Sweeping Wine-Red Corner Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 120"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 left-0 z-0 h-16 w-48 sm:h-24 sm:w-72"
      >
        <path d="M0 0 H300 C210 55, 110 75, 0 110 Z" fill="#800020" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 100"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 z-0 h-14 w-full sm:h-20"
      >
        <path
          d="M0 100 H1440 V25 C1240 85, 1020 95, 780 95 C460 95, 220 35, 0 55 Z"
          fill="#800020"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Header + Current Focus Card */}
          <m.div
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start"
          >
            {/* Animated White-to-Wine Pill Badge */}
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
              <Briefcase
                className="relative z-10 h-3.5 w-3.5 text-[#800020] transition-colors duration-300 group-hover:text-white"
                aria-hidden="true"
              />
              <span className="relative z-10 font-extrabold">EXPERIENCE &amp; GROWTH</span>
            </m.div>

            <h2
              id="experience-heading"
              className="mt-4 font-serif text-4xl font-bold leading-tight text-[#211719] sm:text-5xl"
            >
              Work &amp;{" "}
              <span className="italic text-[#800020]">Journey</span>
            </h2>

            <div className="mt-4 h-[3px] w-14 rounded-full bg-[#800020]" aria-hidden="true" />

            <p className="mt-4 text-sm leading-relaxed text-[#5C4B4E] sm:text-[15px] max-w-md">
              Contributing to production websites, e-commerce platforms,
              internal business tools, and industrial ERP systems at Bit Byte
              Technologies.
            </p>

            {/* Wine-Red Current Focus Card */}
            <div className="relative mt-7 overflow-hidden rounded-3xl bg-gradient-to-br from-[#8F1934] via-[#7A001E] to-[#5B0018] p-7 text-white shadow-[0_24px_50px_-20px_rgba(91,0,24,0.6)]">
              {/* Subtle bottom wave overlay */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 90"
                preserveAspectRatio="none"
                className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-16 opacity-20"
              >
                <path
                  d="M0,90 L400,90 L400,30 C290,75 160,10 0,55 Z"
                  fill="#FFB8C6"
                />
              </svg>

              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold tracking-[0.26em] text-white/80 uppercase">
                    CURRENT FOCUS
                  </p>
                  <Target className="h-5 w-5 text-white/80" aria-hidden="true" />
                </div>

                <p className="mt-3 font-serif text-xl sm:text-[22px] font-bold leading-snug">
                  Full-Stack Web Applications &amp; Enterprise ERP Workflows
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/20 pt-5">
                  <div className="flex items-center gap-3">
                    <Layers className="h-7 w-7 shrink-0 text-white/85" strokeWidth={1.5} aria-hidden="true" />
                    <div>
                      <p className="font-serif text-2xl font-bold leading-none">5+</p>
                      <p className="mt-1 text-xs text-white/80">Production Apps</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 border-l border-white/20 pl-4">
                    <Cloud className="h-7 w-7 shrink-0 text-white/85" strokeWidth={1.5} aria-hidden="true" />
                    <div>
                      <p className="font-serif text-2xl font-bold leading-none">AWS</p>
                      <p className="mt-1 text-[11px] text-white/80">S3 · CloudFront · R53</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </m.div>

          {/* Right Scroll-Linked Timeline */}
          <div ref={timelineRef} className="relative space-y-7 pl-8 sm:pl-11 lg:col-span-7">
            {/* Static timeline track */}
            <div
              aria-hidden="true"
              className="absolute top-6 bottom-6 left-2 w-[2px] bg-[#E9DADD]"
            />
            {/* Animated scroll-progress timeline line */}
            {!prefersReduced && (
              <m.div
                aria-hidden="true"
                style={{ scaleY: lineScaleY, transformOrigin: "top" }}
                className="absolute top-6 bottom-6 left-2 w-[2px] bg-[#800020]"
              />
            )}

            {EXPERIENCE_ITEMS.map((item, idx) => (
              <ExperienceRevealCard
                key={item.role + item.period}
                item={item}
                index={idx}
                reduced={prefersReduced}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
