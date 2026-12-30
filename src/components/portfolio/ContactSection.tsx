"use client";

import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  Check,
  Code2,
  Copy,
  FileText,
  Heart,
  Home,
  Lightbulb,
  Link2,
  Mail,
  MapPin,
  Phone,
  Send,
  TrendingUp,
  User,
} from "lucide-react";
import {
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { BurnConfirm } from "@/components/ui/burn-confirm";
import { SOCIAL_LINKS, SocialIcon, SocialRow } from "./SocialLinks";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ContactSection() {
  const prefersReduced = !!useReducedMotion();
  const [burned, setBurned] = useState(false);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const cardRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 220, damping: 24 });
  const sy = useSpring(py, { stiffness: 220, damping: 24 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-4, 4]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [4, -4]);
  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mx}px ${my}px, rgba(255, 215, 224, 0.2), transparent 75%)`;

  const handleCardMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleCardLeave = () => {
    mx.set(-300);
    my.set(-300);
    px.set(0);
    py.set(0);
  };

  const revealProps = (delay = 0) =>
    prefersReduced
      ? {}
      : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-80px" },
        transition: { duration: 0.7, delay, ease: EASE },
      };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("roshini.govindaraj1@gmail.com");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleBurnedChange = (nextBurned: boolean) => {
    setBurned(nextBurned);
    if (nextBurned) {
      const lines = [
        name.trim() ? `Name: ${name.trim()}` : null,
        email.trim() ? `Email: ${email.trim()}` : null,
        subject.trim() ? `Subject: ${subject.trim()}` : null,
        message.trim() ? `Message: ${message.trim()}` : null,
      ].filter(Boolean);
      const text = lines.length
        ? `Hi Roshini,\n${lines.join("\n")}`
        : "Hi Roshini, I'd like to connect regarding an opportunity.";
      const whatsappUrl = `https://wa.me/917418836182?text=${encodeURIComponent(text)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
  };

  const handleRestore = () => {
    setBurned(false);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative overflow-hidden border-t border-[#E9DADD] bg-white py-14 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
          {/* Unified Light-Blush Card with 3D Tilt, Spotlight & Vertical Divider */}
          <div style={{ perspective: "1200px" }}>
            <m.div
              ref={cardRef}
              onPointerMove={handleCardMove}
              onPointerLeave={handleCardLeave}
              {...revealProps(0)}
              style={
                prefersReduced
                  ? undefined
                  : { rotateX, rotateY, transformStyle: "preserve-3d" }
              }
              className="group relative overflow-hidden rounded-3xl p-[4px] shadow-[0_20px_48px_-22px_rgba(128,0,32,0.3)] transition-shadow duration-300 hover:shadow-[0_28px_60px_-18px_rgba(128,0,32,0.42)]"
            >
              {/* Thick Animated Rotating Conic-Gradient Outer Border */}
              <m.div
                aria-hidden="true"
                animate={prefersReduced ? undefined : { rotate: 360 }}
                transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
                style={{
                  background:
                    "conic-gradient(from 0deg, #800020 0deg, #FFFFFF 70deg, #C43E5C 130deg, #5B0018 190deg, #FFFFFF 255deg, #8F1934 315deg, #800020 360deg)",
                }}
                className="pointer-events-none absolute -inset-[100%]"
              />

              <div className="relative z-10 flex flex-col overflow-hidden rounded-[20px] bg-white lg:flex-row lg:items-stretch">
                {/* Left Wine-Red Editorial Column */}
                <div className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-[#8F1934] via-[#800020] to-[#5B0018] p-6 text-white sm:p-8 lg:w-[47%] lg:p-10">
                  {/* Cursor-tracked radial spotlight sheen */}
                  {!prefersReduced && (
                    <m.div
                      aria-hidden="true"
                      style={{ background: spotlight }}
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  )}

                  {/* Rotating concentric rings */}
                  <m.svg
                    aria-hidden="true"
                    viewBox="0 0 260 260"
                    fill="none"
                    animate={prefersReduced ? undefined : { rotate: 360 }}
                    transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
                    className="pointer-events-none absolute -right-14 -bottom-16 h-52 w-52 opacity-20"
                  >
                    <circle cx="130" cy="130" r="100" stroke="#FFFFFF" strokeWidth="1" />
                    <circle cx="130" cy="130" r="65" stroke="#FFFFFF" strokeDasharray="4 6" strokeWidth="1.2" />
                  </m.svg>

                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.22em] text-white uppercase backdrop-blur-xs">
                      <span className="h-2 w-2 rounded-full bg-[#FFB8C6] animate-pulse" aria-hidden="true" />
                      <span>Contact</span>
                    </div>

                    <h2
                      id="contact-heading"
                      className="mt-4 font-serif text-3xl font-bold leading-[1.12] text-white sm:text-[2.35rem]"
                    >
                      Let&apos;s Build
                      <br />
                      Something{" "}
                      <span className="italic text-white">Meaningful.</span>
                    </h2>
                    <p className="mt-3 max-w-md text-xs sm:text-sm leading-relaxed text-white/85">
                      Have a project idea, collaboration, or opportunity?
                      <br className="hidden sm:inline" /> I&apos;d love to hear from you.
                    </p>

                    {/* Contact Pills */}
                    <div className="mt-6 flex flex-wrap items-center gap-3 text-sm font-medium">
                      <div className="group/pill inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#800020] hover:shadow-sm">
                        <a
                          href="mailto:roshini.govindaraj1@gmail.com"
                          className="flex items-center gap-2"
                        >
                          <Mail className="h-4 w-4 shrink-0 text-[#FFD1DC] transition-colors group-hover/pill:text-[#800020]" aria-hidden="true" />
                          <span>roshini.govindaraj1@gmail.com</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          aria-label="Copy email address"
                          title={copied ? "Copied!" : "Copy email"}
                          className="inline-flex cursor-pointer items-center text-white/85 transition-colors group-hover/pill:text-[#800020]/80 hover:text-[#800020]"
                        >
                          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </button>
                      </div>

                      <a
                        href="tel:+917418836182"
                        className="group/pill inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#800020] hover:shadow-sm"
                      >
                        <Phone className="h-4 w-4 shrink-0 text-[#FFD1DC] transition-colors group-hover/pill:text-[#800020]" aria-hidden="true" />
                        <span>(+91) 7418836182</span>
                      </a>

                      <div className="group/pill inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#800020] hover:shadow-sm">
                        <MapPin className="h-4 w-4 shrink-0 text-[#FFD1DC] transition-colors group-hover/pill:text-[#800020]" aria-hidden="true" />
                        <span>Tamil Nadu, India</span>
                      </div>
                    </div>

                    {/* Compact Social Row */}
                    <div className="group/social mt-4 inline-flex rounded-full border border-white/30 bg-white/10 px-5 py-2 backdrop-blur-xs transition-all duration-200 hover:scale-[1.03] hover:border-white hover:bg-white hover:shadow-sm">
                      <SocialRow tone="light" />
                    </div>
                  </div>
                </div>

                {/* Right Interactive Burn-Confirm Form */}
                <div className="bg-white lg:flex-1">
                  <BurnConfirm
                    burned={burned}
                    onBurnedChange={handleBurnedChange}
                    holdMs={1200}
                    burnMs={2600}
                    restoreMs={1600}
                    background="#FFFFFF"
                    afterBackground="#FFFFFF"
                    buttonBackground="#800020"
                    buttonHoverBackground="#5B0018"
                    colors={["#5B0018", "#EE4136", "#FF9A2E", "#FFFAF2"]}
                    glow="#800020"
                    style={{ minHeight: 370 }}
                    label={
                      <>
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hold To Send Message</span>
                      </>
                    }
                    after={
                      <div className="relative flex h-full w-full flex-col items-center justify-center px-6 py-10 text-center">
                        {/* Subtle bottom wave */}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 600 80"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full opacity-20"
                        >
                          <path
                            d="M0,80 L600,80 L600,20 C450,70 220,5 0,45 Z"
                            fill="#C43E5C"
                          />
                        </svg>

                        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#F3E6E9] text-[#800020]">
                          <Send className="h-6 w-6 -translate-x-0.5 translate-y-0.5" aria-hidden="true" />
                          <span className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#800020] text-white ring-2 ring-white">
                            <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                          </span>
                          {/* Burst accents */}
                          <span className="absolute -top-2.5 -left-2.5 h-0.5 w-2.5 rotate-45 rounded-full bg-[#800020]/55" />
                          <span className="absolute -top-3.5 left-4 h-2.5 w-0.5 -rotate-12 rounded-full bg-[#800020]/55" />
                          <span className="absolute -top-3.5 right-4 h-2.5 w-0.5 rotate-12 rounded-full bg-[#800020]/55" />
                          <span className="absolute -top-2.5 -right-2.5 h-0.5 w-2.5 -rotate-45 rounded-full bg-[#800020]/55" />
                        </div>

                        <h3 className="mt-5 font-serif text-3xl font-bold italic text-[#800020] sm:text-4xl">
                          Message sent
                        </h3>
                        <p className="mt-2.5 max-w-sm text-sm font-medium text-[#3D3134]">
                          Thank you for reaching out.
                        </p>
                        <p className="mt-1 max-w-sm text-xs text-[#6B5B5E]">
                          I&apos;ll get back to you as soon as possible.
                        </p>

                        <button
                          type="button"
                          onClick={handleRestore}
                          className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#800020]/50 bg-white px-6 py-2.5 text-xs font-semibold text-[#800020] shadow-xs transition-all duration-200 hover:border-[#800020] hover:bg-[#800020] hover:text-white"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Send Another Message</span>
                        </button>
                      </div>
                    }
                  >
                    <div className="w-full max-w-xl space-y-3 text-left px-1 sm:px-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-name"
                            className="block text-[11px] font-bold tracking-wider text-[#211719] uppercase"
                          >
                            Name
                          </label>
                          <input
                            id="contact-name"
                            name="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Roshini G"
                            className="mt-1 w-full rounded-xl border border-[#E9DADD] bg-white px-3.5 py-2 text-sm text-[#211719] placeholder:text-[#82777A]/70 transition-colors focus:border-[#800020] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="contact-email"
                            className="block text-[11px] font-bold tracking-wider text-[#211719] uppercase"
                          >
                            Email
                          </label>
                          <input
                            id="contact-email"
                            name="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="mt-1 w-full rounded-xl border border-[#E9DADD] bg-white px-3.5 py-2 text-sm text-[#211719] placeholder:text-[#82777A]/70 transition-colors focus:border-[#800020] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="block text-[11px] font-bold tracking-wider text-[#211719] uppercase"
                        >
                          Subject
                        </label>
                        <input
                          id="contact-subject"
                          name="subject"
                          type="text"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="Project Inquiry"
                          className="mt-1 w-full rounded-xl border border-[#E9DADD] bg-white px-3.5 py-2 text-sm text-[#211719] placeholder:text-[#82777A]/70 transition-colors focus:border-[#800020] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-message"
                          className="block text-[11px] font-bold tracking-wider text-[#211719] uppercase"
                        >
                          Message
                        </label>
                        <textarea
                          id="contact-message"
                          name="message"
                          rows={2}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Hi, I'd like to discuss a web application opportunity..."
                          className="mt-1 w-full resize-none rounded-xl border border-[#E9DADD] bg-white px-3.5 py-2 text-sm text-[#211719] placeholder:text-[#82777A]/70 transition-colors focus:border-[#800020] focus:outline-none"
                        />
                      </div>
                    </div>
                  </BurnConfirm>
                </div>
              </div>
            </m.div>
          </div>
        </div>
      </section>

      <footer className="relative overflow-hidden bg-gradient-to-br from-[#6B001A] via-[#560015] to-[#2E000A] pt-14 pb-6 text-white">
        {/* Layered Flowing Top Waves */}
        <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden leading-none">
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="block h-12 w-full sm:h-14"
          >
            <path
              d="M0,0 L1440,0 L1440,68 C1180,12 960,108 640,64 C350,24 170,12 0,58 Z"
              fill="#FFFFFF"
            />
            <path
              d="M0,58 C170,12 350,24 640,64 C960,108 1180,12 1440,68 L1440,86 C1180,28 960,118 640,76 C350,36 170,26 0,72 Z"
              fill="#8F1934"
              opacity="0.55"
            />
            <path
              d="M0,58 C170,12 350,24 640,64 C960,108 1180,12 1440,68"
              fill="none"
              stroke="rgba(255, 190, 200, 0.55)"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Drifting Ambient Glow */}
        {!prefersReduced && (
          <m.div
            aria-hidden="true"
            animate={{ x: [0, 36, 0], y: [0, -16, 0], opacity: [0.35, 0.6, 0.35] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-96 rounded-full bg-[#C43E5C]/25 blur-3xl"
          />
        )}

        {/* Animated Glowing Wave Ribbon across bottom */}
        <m.svg
          aria-hidden="true"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          animate={prefersReduced ? undefined : { y: [0, -5, 0], opacity: [0.45, 0.75, 0.45] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 w-full"
        >
          <path
            d="M0,125 C340,75 680,145 1040,105 C1240,82 1360,40 1440,15"
            fill="none"
            stroke="rgba(255, 110, 130, 0.7)"
            strokeWidth="2"
          />
          <path
            d="M0,145 C380,110 760,155 1120,120 C1280,105 1380,75 1440,55"
            fill="none"
            stroke="rgba(255, 180, 195, 0.32)"
            strokeWidth="1.2"
          />
        </m.svg>

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-8 pb-6 lg:flex-row lg:items-center">
            {/* Left Brand & Status */}
            <m.div {...revealProps(0)} className="max-w-sm">
              <div className="flex flex-wrap items-center gap-3">
                <p
                  aria-label="ROSHINI G"
                  className="inline-flex overflow-hidden font-serif text-2xl font-bold italic tracking-wide text-white sm:text-[1.75rem]"
                >
                  {"ROSHINI G".split("").map((ch, idx) => (
                    <m.span
                      key={idx}
                      aria-hidden="true"
                      animate={
                        prefersReduced
                          ? undefined
                          : { y: ["0%", "-100%", "100%", "0%"] }
                      }
                      transition={{
                        duration: 0.75,
                        delay: idx * 0.06,
                        repeat: Infinity,
                        repeatDelay: 4.5,
                        ease: EASE,
                      }}
                      whileHover={prefersReduced ? undefined : { y: -3, color: "#FFD1DC" }}
                      className="inline-block whitespace-pre transition-colors"
                    >
                      {ch}
                    </m.span>
                  ))}
                </p>
              </div>

              <m.p
                {...revealProps(0.08)}
                className="mt-3.5 text-xs sm:text-[13px] leading-relaxed text-white/80"
              >
                Junior Web Application Developer · Building expressive, scalable
                digital experiences with clean architecture and thoughtful motion.
              </m.p>

              {/* Circular Social Icon Buttons */}
              <div className="mt-5 flex items-center gap-3">
                {SOCIAL_LINKS.map((item, idx) => (
                  <m.a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    title={item.name}
                    initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
                    whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.4, delay: 0.08 + idx * 0.06, ease: EASE }}
                    whileHover={prefersReduced ? undefined : { y: -4, scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#800020] hover:shadow-[0_0_16px_rgba(255,255,255,0.35)]"
                  >
                    <SocialIcon name={item.name} className="h-4 w-4" />
                  </m.a>
                ))}
              </div>
            </m.div>

            {/* Vertical Divider */}
            <div aria-hidden="true" className="hidden h-28 w-px bg-white/15 lg:block" />

            {/* Center Quick Links (Text Only) */}
            <m.div {...revealProps(0.14)} className="w-full max-w-xs">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-white uppercase">
                <Link2 className="h-3.5 w-3.5 text-[#FF94A8]" aria-hidden="true" />
                <span>Quick Links</span>
              </div>

              <nav
                aria-label="Footer navigation"
                className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-xs sm:text-[13px] font-bold"
              >
                {[
                  { label: "Home", href: "#top", Icon: Home },
                  { label: "Experience", href: "#journal", Icon: TrendingUp },
                  { label: "About", href: "#about", Icon: User },
                  { label: "Skills", href: "#skills", Icon: Lightbulb },
                  { label: "Resume", href: "/resume", Icon: FileText, isRoute: true },
                  { label: "Projects", href: "#projects", Icon: Briefcase },
                  { label: "Contact", href: "#contact", Icon: Mail },
                ].map((item, idx) => {
                  const content = (
                    <span className="relative inline-flex items-center gap-2 py-0.5">
                      <item.Icon className="h-3.5 w-3.5 text-[#FFD1DC] transition-colors group-hover:text-white" aria-hidden="true" />
                      <span>{item.label}</span>
                      <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-200 group-hover:scale-x-100" />
                    </span>
                  );
                  const cls =
                    "group inline-flex w-fit items-center text-white/85 transition-all duration-200 hover:-translate-y-0.5 hover:text-white";
                  return item.isRoute ? (
                    <Link key={item.label} href={item.href} className={cls}>
                      {content}
                    </Link>
                  ) : (
                    <m.a
                      key={item.label}
                      href={item.href}
                      onClick={(e) => handleAnchorClick(e, item.href)}
                      initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
                      whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.38, delay: 0.04 + idx * 0.04, ease: EASE }}
                      className={cls}
                    >
                      {content}
                    </m.a>
                  );
                })}
              </nav>
            </m.div>

            {/* Vertical Divider */}
            <div aria-hidden="true" className="hidden h-28 w-px bg-white/15 lg:block" />

            {/* Right Let's Connect Column */}
            <m.div {...revealProps(0.2)} className="max-w-xs">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <h3 className="font-serif text-lg font-bold text-white">
                  Let&apos;s Connect
                </h3>
              </div>

              <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-white/80">
                Have an idea or opportunity? I&apos;d love to hear from you.
              </p>

              <div className="mt-5 flex items-center gap-3">
                <a
                  href="#contact"
                  onClick={(e) => handleAnchorClick(e, "#contact")}
                  className="group inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(255,100,130,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#800020]"
                >
                  <span>Send a Message</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </a>

                <m.a
                  href="#top"
                  onClick={(e) => handleAnchorClick(e, "#top")}
                  aria-label="Back to top"
                  title="Back to top"
                  whileHover={prefersReduced ? undefined : { y: -4, scale: 1.06 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                  className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#800020]"
                >
                  <ArrowUp className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden="true" />
                </m.a>
              </div>
            </m.div>
          </div>

          {/* Bottom Divider with pulsing </> Badge */}
          <div className="relative flex items-center justify-center">
            <div className="h-px w-full bg-white/20" />
            <m.span
              animate={prefersReduced ? undefined : { scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inline-flex items-center justify-center rounded-full bg-[#470011] px-3 py-1 text-[#FF8CA0] shadow-[0_0_16px_rgba(255,100,120,0.35)]"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </m.span>
          </div>

          {/* Bottom Copyright Bar */}
          <m.div
            {...revealProps(0.25)}
            className="mt-5 flex flex-col items-center justify-between gap-2 text-[11px] text-white/80 sm:flex-row"
          >
            <p className="transition-colors duration-200 hover:text-white">
              &copy; 2026 Roshini G. All rights reserved.
            </p>
            <p className="inline-flex items-center gap-1.5 text-white/75 transition-colors duration-200 hover:text-white">
              <m.span
                animate={prefersReduced ? undefined : { scale: [1, 1.22, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="inline-flex"
              >
                <Heart className="h-3.5 w-3.5 text-[#FF94A8]" aria-hidden="true" />
              </m.span>
              <span>Built with React, Next.js &amp; Tailwind CSS</span>
            </p>
          </m.div>
        </div>
      </footer>
    </>
  );
}
