"use client";

import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Journal", href: "#journal" },
];

export default function Navbar() {
  const prefersReduced = !!useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#home");
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const currentHighlight = hoveredHref ?? activeHref;

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Left: RG Monogram + Availability */}
        <div className="flex items-center gap-6 sm:gap-8">
          <m.a
            href="#home"
            aria-label="Roshini G Home"
            whileHover={prefersReduced ? undefined : { scale: 1.06, rotate: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            className="inline-flex items-baseline font-serif italic font-normal leading-none tracking-tight text-[#800020] select-none"
          >
            <span className="text-[2.1rem]">R</span>
            <span className="-ml-1.5 translate-y-1.5 text-[1.75rem]">G</span>
          </m.a>
          <div className="hidden items-center gap-2 text-xs font-medium tracking-wide text-[#211719] sm:flex">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              {!prefersReduced && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#800020] opacity-60" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#800020]" />
            </span>
            <span>Available for Work</span>
          </div>
          <span className="hidden h-4 w-px bg-[#E9DADD] sm:block" aria-hidden="true" />
        </div>

        {/* Centre: Interactive Navigation Links */}
        <nav
          aria-label="Primary"
          onMouseLeave={() => setHoveredHref(null)}
          className="hidden items-center gap-9 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isHighlighted = currentHighlight === item.href;
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setActiveHref(item.href)}
                onMouseEnter={() => setHoveredHref(item.href)}
                className={`group relative overflow-hidden py-1.5 font-serif text-[15px] font-medium transition-colors duration-200 ${
                  isHighlighted ? "text-[#800020]" : "text-[#211719]"
                }`}
              >
                <span className="relative block leading-tight">
                  <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 block translate-y-full text-[#800020] transition-transform duration-300 ease-out group-hover:translate-y-0"
                  >
                    {item.label}
                  </span>
                </span>
                {isHighlighted && (
                  <m.span
                    layoutId="portfolio-nav-underline"
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 32 }
                    }
                    className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-[#800020]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Contact Me CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <m.a
            href="#contact"
            whileHover={prefersReduced ? undefined : { y: -1, scale: 1.02 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
            className="group inline-flex items-center gap-2 rounded-full bg-[#800020] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors duration-200 hover:bg-[#5B0018]"
          >
            <span>Contact Me</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </m.a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E9DADD] text-[#800020] transition-colors hover:border-[#800020] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-t border-[#E9DADD] bg-white px-5 py-4 md:hidden"
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[#800020]">
              <span className="inline-flex h-2 w-2 rounded-full bg-[#800020]" />
              <span>Available for Work</span>
            </div>
            <nav aria-label="Mobile" className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => {
                    setActiveHref(item.href);
                    setMobileOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2 font-serif text-base font-medium transition-colors ${
                    activeHref === item.href
                      ? "bg-[#FAF2F4] text-[#800020]"
                      : "text-[#211719] hover:bg-[#FAF2F4] hover:text-[#800020]"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
