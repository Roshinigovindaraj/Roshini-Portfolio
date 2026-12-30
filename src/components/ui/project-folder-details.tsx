"use client";

import * as React from "react";
import Image from "next/image";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Database,
  ExternalLink,
  FolderOpen,
  Globe,
  Info,
  Layers,
  Link2,
  Server,
} from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import type { ProjectTechBadge } from "@/data/projects";

export interface ProjectDetailsItem {
  title: string;
  src: string;
  url?: string;
  category?: string;
  status?: string;
  summary?: string;
  tech?: ProjectTechBadge[];
  highlights?: string[];
}

const EASE = [0.16, 1, 0.3, 1] as const;

function TechBadgeIcon({ icon }: { icon: ProjectTechBadge["icon"] }) {
  switch (icon) {
    case "react":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="2.2" fill="#61DAFB" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.5" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.5" transform="rotate(120 12 12)" />
        </svg>
      );
    case "vite":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <path d="M21 4L12 20L3 4L12 7.2L21 4Z" fill="#FFD62E" stroke="#BD34FE" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );
    case "tailwind":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <path
            d="M12 6C9.6 6 8.1 7.2 7.5 9.6c.9-1.2 1.95-1.65 3.15-1.35.685.17 1.17.665 1.71 1.215C13.2 10.89 14.145 12 16.5 12c2.4 0 3.9-1.2 4.5-3.6-.9 1.2-1.95 1.65-3.15 1.35-.685-.17-1.17-.665-1.71-1.215C15.3 7.11 14.355 6 12 6zM7.5 12C5.1 12 3.6 13.2 3 15.6c.9-1.2 1.95-1.65 3.15-1.35.685.17 1.17.665 1.71 1.215C8.7 16.89 9.645 18 12 18c2.4 0 3.9-1.2 4.5-3.6-.9 1.2-1.95 1.65-3.15 1.35-.685-.17-1.17-.665-1.71-1.215C10.8 13.11 9.855 12 7.5 12z"
            fill="#38BDF8"
          />
        </svg>
      );
    case "javascript":
      return (
        <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] bg-[#F7DF1E] text-[8px] font-black text-[#1A1415]" aria-hidden="true">
          JS
        </span>
      );
    case "django":
      return (
        <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] bg-[#092E20] text-[8px] font-extrabold text-white" aria-hidden="true">
          dj
        </span>
      );
    case "postgres":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <ellipse cx="12" cy="7.5" rx="7" ry="3.5" stroke="#60A5FA" strokeWidth="1.6" />
          <path d="M5 7.5v8.5c0 1.9 3.1 3.5 7 3.5s7-1.6 7-3.5V7.5" stroke="#60A5FA" strokeWidth="1.6" />
        </svg>
      );
    case "aws":
      return (
        <span className="inline-flex h-3.5 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#FF9900]/20 text-[8px] font-bold text-[#FFAD33]" aria-hidden="true">
          AWS
        </span>
      );
    case "node":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <path d="M12 2.5l8 4.5v10l-8 4.5-8-4.5V7l8-4.5z" stroke="#68A063" strokeWidth="1.6" />
        </svg>
      );
    case "server":
      return <Server className="h-3.5 w-3.5 shrink-0 text-rose-200" aria-hidden="true" />;
    case "database":
      return <Database className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden="true" />;
    case "cloud":
      return <Cloud className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />;
  }
}

interface OpenedProjectFolderProps {
  project: ProjectDetailsItem | null;
  onClose: () => void;
}

/**
 * OpenedProjectFolder — renders the expanded desktop-folder interface with
 * Folder Header, Project Preview, About the Project, and Project URL sections.
 */
export function OpenedProjectFolder({ project, onClose }: OpenedProjectFolderProps) {
  const prefersReduced = useReducedMotion();
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [project, onClose]);

  const rawUrl = project?.url?.trim() || "";
  const isExternal = /^https?:\/\//i.test(rawUrl);
  const displayUrl = project
    ? isExternal
      ? rawUrl
      : "URL to be provided"
    : "";

  const handleCopy = async () => {
    if (!project) return;
    try {
      const valueToCopy = isExternal ? rawUrl : window.location.href;
      await navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleVisit = () => {
    if (isExternal) {
      window.open(rawUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const target = document.querySelector(rawUrl);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <AnimatePresence mode="wait">
      {project && (
        <m.div
          key={project.title}
          initial={
            prefersReduced
              ? { opacity: 1 }
              : { opacity: 0, scale: 0.92, y: 20 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.94, y: 12 }
          }
          transition={
            prefersReduced ? { duration: 0 } : { duration: 0.38, ease: EASE }
          }
          className="relative mx-auto w-full max-w-6xl"
        >
          {/* Opened Folder Top Tab */}
          <div
            aria-hidden="true"
            className="ml-6 h-5 w-36 rounded-t-2xl border border-b-0 border-pink-300/60 bg-[#6E001B]/90 shadow-[0_-4px_18px_rgba(255,155,190,0.25)] backdrop-blur-md"
          />

          {/* Opened Folder Body */}
          <div className="rounded-3xl rounded-tl-none border border-pink-300/65 bg-gradient-to-br from-[#6E001B]/92 via-[#5B0018]/92 to-[#470013]/95 p-5 shadow-[0_0_45px_rgba(255,140,185,0.32),0_28px_64px_-16px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl sm:p-7">
            {/* Folder Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rose-200/20 pb-5">
              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-pink-300/45 bg-gradient-to-br from-pink-300/30 to-rose-400/20 text-pink-100 shadow-inner">
                  <FolderOpen className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {project.title}
                  </h3>
                  {(project.category || project.status) && (
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      {project.category && (
                        <p className="text-[11px] font-semibold tracking-[0.22em] text-rose-200/80 uppercase">
                          {project.category}
                        </p>
                      )}
                      {project.status && (
                        <span className="rounded-full border border-pink-300/45 bg-pink-300/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-pink-100 uppercase">
                          {project.status}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rose-200/35 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:-translate-x-0.5 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white sm:text-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Projects</span>
              </button>
            </div>

            {/* Inner Folder Content: 3 Organized Sections */}
            <div className="mt-6 grid grid-cols-1 items-start gap-6 rounded-2xl border border-rose-200/20 bg-[#4A0013]/45 p-4 sm:p-6 lg:grid-cols-12 lg:gap-7">
              {/* A. Project Preview */}
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-rose-200/35 bg-[#2A0510] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]">
                  <Image
                    src={project.src}
                    alt={`${project.title} website preview`}
                    width={720}
                    height={480}
                    className="h-auto w-full object-cover object-top"
                  />
                </div>
              </div>

              {/* B. About the Project */}
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-rose-200/45 bg-rose-200/10 text-rose-100">
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <h4 className="font-serif text-lg font-bold text-white sm:text-xl">
                    About the Project
                  </h4>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#F8EDF1]/90">
                  {project.summary ??
                    `${project.title} — ${project.category ?? "Web Application"}.`}
                </p>

                {project.highlights && project.highlights.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold tracking-wider text-rose-100/90 uppercase">
                      Key Contributions
                    </p>
                    <ul className="space-y-2 text-xs text-rose-100/90 sm:text-[13px]">
                      {project.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pink-300"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {project.tech && project.tech.length > 0 && (
                  <div className="mt-5">
                    <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wider text-rose-100/90 uppercase">
                      <Layers className="h-3.5 w-3.5 text-pink-200" aria-hidden="true" />
                      <span>Technologies Used</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {project.tech.map((badge) => (
                        <span
                          key={badge.name}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/25 bg-[#6E001B]/65 px-2.5 py-1 text-xs font-medium text-white/95 shadow-xs"
                        >
                          <TechBadgeIcon icon={badge.icon} />
                          <span>{badge.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* C. Project URL */}
              <div className="flex h-full flex-col justify-between rounded-2xl border border-rose-200/20 bg-[#6E001B]/35 p-5 lg:col-span-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-rose-200/45 bg-rose-200/10 text-rose-100">
                      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <h4 className="font-serif text-lg font-bold text-white sm:text-xl">
                      Project URL
                    </h4>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[#F8EDF1]/85 sm:text-sm">
                    Explore the live website of this project.
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 rounded-full border border-rose-200/30 bg-[#4A0013]/80 px-3 py-2 text-xs text-white/90">
                    <div className="flex min-w-0 items-center gap-2">
                      <Globe className="h-3.5 w-3.5 shrink-0 text-rose-200/80" aria-hidden="true" />
                      <span className="truncate font-mono text-[11px] sm:text-xs">
                        {displayUrl}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopy}
                      aria-label={copied ? "Copied URL" : "Copy project URL"}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-1.5 py-1 text-xs font-medium text-rose-100 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={handleVisit}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#800020] shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FAF2F4] focus-visible:outline-2 focus-visible:outline-white sm:text-sm"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isExternal ? "Visit Website" : "Explore Project"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
