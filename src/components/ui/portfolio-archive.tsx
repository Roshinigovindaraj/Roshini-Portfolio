"use client"

import * as React from "react"
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  X,
  Code2,
  Rocket,
  ExternalLink,
  GitBranch,
} from "lucide-react"

/* ─────────────────────────────── types ─────────────────────────────── */

export type ProjectAsset = {
  src: string
  alt?: string
}

export type TechItem = {
  name: string
  /** one of: react | nextjs | typescript | tailwind | shadcn | nodejs | mongodb | postgres */
  icon?: string
}

export type PortfolioProject = {
  id: string
  number: string
  title: string
  description: string
  category?: string
  assets: ProjectAsset[]
  tech: TechItem[]
  liveUrl?: string
  sourceUrl?: string
}

interface PortfolioArchiveProps {
  heading?: string
  eyebrow?: string
  projects?: PortfolioProject[]
  accentColor?: string
}

/* ─────────────────────────── default data ──────────────────────────── */

const U = (id: string, w = 720, h = 480) =>
  `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&auto=format`

const DEFAULT_PROJECTS: PortfolioProject[] = [
  {
    id: "p1",
    number: "PROJECT 01",
    title: "Bit Byte Technologies",
    description:
      "A corporate website for Bit Byte Technologies to showcase their services, solutions, and company information with a modern, responsive design.",
    category: "WEB",
    assets: [
      { src: U("photo-1467232004584-a241de8bcf5d"), alt: "Bit Byte home" },
      { src: U("photo-1486312338219-ce68d2c6f44d"), alt: "Bit Byte services" },
      { src: U("photo-1522542550221-31fd19575a2d"), alt: "Bit Byte about" },
      { src: U("photo-1558655146-9f40138edfeb"), alt: "Bit Byte contact" },
    ],
    tech: [
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextjs" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "Shadcn UI", icon: "shadcn" },
    ],
    liveUrl: "https://example.com",
    sourceUrl: "https://github.com",
  },
  {
    id: "p2",
    number: "PROJECT 02",
    title: "Eventoria Platform",
    description:
      "A full-featured event management platform enabling organisers to create, publish and manage events with real-time ticketing.",
    category: "WEB · APP",
    assets: [
      { src: U("photo-1504384308090-c894fdcc538d"), alt: "Eventoria dashboard" },
      { src: U("photo-1483058712412-4245e9b90334"), alt: "Eventoria events" },
      { src: U("photo-1517694712202-14dd9538aa97"), alt: "Eventoria tickets" },
    ],
    tech: [
      { name: "React", icon: "react" },
      { name: "Node.js", icon: "nodejs" },
      { name: "MongoDB", icon: "mongodb" },
      { name: "Tailwind CSS", icon: "tailwind" },
    ],
    liveUrl: "https://example.com",
    sourceUrl: "https://github.com",
  },
  {
    id: "p3",
    number: "PROJECT 03",
    title: "Sky Power ERP",
    description:
      "Enterprise resource planning solution tailored for the energy sector, integrating procurement, inventory and reporting modules.",
    category: "WEB",
    assets: [
      { src: U("photo-1460925895917-afdab827c52f"), alt: "ERP overview" },
      { src: U("photo-1499750310107-5fef28a66643"), alt: "ERP reports" },
      { src: U("photo-1497366216548-37526070297c"), alt: "ERP inventory" },
      { src: U("photo-1454165804606-c3d57bc86b40"), alt: "ERP procurement" },
    ],
    tech: [
      { name: "Next.js", icon: "nextjs" },
      { name: "TypeScript", icon: "typescript" },
      { name: "PostgreSQL", icon: "postgres" },
      { name: "Tailwind CSS", icon: "tailwind" },
    ],
    liveUrl: "https://example.com",
    sourceUrl: "https://github.com",
  },
  {
    id: "p4",
    number: "PROJECT 04",
    title: "Arulmathi Silks",
    description:
      "E-commerce storefront for a premium silk brand, featuring product discovery, cart management and secure checkout.",
    category: "E-COMMERCE",
    assets: [
      { src: U("photo-1558769132-cb1aea458c5e"), alt: "Silks store" },
      { src: U("photo-1441984904996-e0b6ba687e04"), alt: "Silks products" },
      { src: U("photo-1479064555552-3ef4979f8908"), alt: "Silks checkout" },
    ],
    tech: [
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextjs" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "MongoDB", icon: "mongodb" },
    ],
    liveUrl: "https://example.com",
    sourceUrl: "https://github.com",
  },
  {
    id: "p5",
    number: "PROJECT 05",
    title: "BitByte Showcase",
    description:
      "An interactive portfolio showcase for the BitByte creative team, highlighting case studies through animated transitions.",
    category: "WEB",
    assets: [
      { src: U("photo-1507003211169-0a1dd7228f2d"), alt: "Showcase hero" },
      { src: U("photo-1522542550221-31fd19575a2d"), alt: "Showcase cases" },
    ],
    tech: [
      { name: "React", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "Shadcn UI", icon: "shadcn" },
    ],
    liveUrl: "https://example.com",
    sourceUrl: "https://github.com",
  },
  {
    id: "p6",
    number: "PROJECT 06",
    title: "Editorial Journal",
    description:
      "A minimal editorial journal with a custom CMS, supporting rich-text authoring, tagging and full-text search.",
    category: "WEB",
    assets: [
      { src: U("photo-1499750310107-5fef28a66643"), alt: "Journal home" },
      { src: U("photo-1486312338219-ce68d2c6f44d"), alt: "Journal article" },
    ],
    tech: [
      { name: "Next.js", icon: "nextjs" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "MongoDB", icon: "mongodb" },
    ],
    liveUrl: "https://example.com",
    sourceUrl: "https://github.com",
  },
]

/* ─────────────────────────── tech icons ────────────────────────────── */

const ICON_SVG: Record<string, React.ReactNode> = {
  react: (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden>
      <circle cx="12" cy="12" r="2.5" fill="#61DAFB" />
      <ellipse cx="12" cy="12" rx="10" ry="4" stroke="#61DAFB" strokeWidth="1.5" fill="none" />
      <ellipse cx="12" cy="12" rx="10" ry="4" stroke="#61DAFB" strokeWidth="1.5" fill="none" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" stroke="#61DAFB" strokeWidth="1.5" fill="none" transform="rotate(120 12 12)" />
    </svg>
  ),
  nextjs: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden>
      <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.5 14.5L8.5 7H7v10h1.5V9.5l7.5 9.5H17V7h-1.5v9.5z" />
    </svg>
  ),
  typescript: (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden>
      <rect width="24" height="24" rx="3" fill="#3178C6" />
      <path d="M13.5 14.5v1.8c.3.15.65.28 1.05.37.4.1.82.15 1.25.15.42 0 .82-.05 1.2-.14.37-.1.7-.25.98-.46.28-.21.5-.48.66-.8.16-.33.24-.72.24-1.17 0-.33-.05-.62-.14-.87a2.1 2.1 0 00-.42-.67c-.18-.19-.4-.37-.66-.52-.26-.16-.55-.3-.87-.44-.24-.1-.45-.2-.62-.3a2 2 0 01-.43-.3.98.98 0 01-.25-.33.86.86 0 01-.08-.38c0-.13.03-.25.08-.35s.13-.19.23-.26c.1-.07.22-.12.36-.16.14-.03.3-.05.47-.05.13 0 .26.01.4.04.14.02.27.06.4.11.13.05.25.12.36.2.11.09.2.19.28.31V10c-.25-.09-.52-.16-.8-.2a5.9 5.9 0 00-.9-.06c-.4 0-.78.05-1.14.14-.36.1-.67.25-.94.46-.27.21-.48.47-.64.79-.15.31-.23.68-.23 1.1 0 .55.14 1.01.43 1.38.29.37.73.68 1.33.94.26.11.49.22.68.32.2.1.36.21.5.32.13.11.23.23.3.36.07.13.1.28.1.44 0 .13-.02.25-.07.36a.73.73 0 01-.22.28c-.1.08-.22.14-.37.18a1.9 1.9 0 01-.52.07c-.34 0-.67-.07-.98-.2a3.1 3.1 0 01-.86-.58zM9.5 8.5H7v1.5H4.5V8.5H3v8h1.5v-3.5H7V16.5h1.5v-8H9.5z" fill="white" />
    </svg>
  ),
  tailwind: (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden>
      <path d="M12 6C9.6 6 8.1 7.2 7.5 9.6c.9-1.2 1.95-1.65 3.15-1.35.685.17 1.17.665 1.71 1.215C13.2 10.89 14.145 12 16.5 12c2.4 0 3.9-1.2 4.5-3.6-.9 1.2-1.95 1.65-3.15 1.35-.685-.17-1.17-.665-1.71-1.215C15.3 7.11 14.355 6 12 6zM7.5 12C5.1 12 3.6 13.2 3 15.6c.9-1.2 1.95-1.65 3.15-1.35.685.17 1.17.665 1.71 1.215C8.7 16.89 9.645 18 12 18c2.4 0 3.9-1.2 4.5-3.6-.9 1.2-1.95 1.65-3.15 1.35-.685-.17-1.17-.665-1.71-1.215C10.8 13.11 9.855 12 7.5 12z" fill="#38BDF8" />
    </svg>
  ),
  shadcn: (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden>
      <path d="M20 20L4 4M20 4L4 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  nodejs: (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden>
      <path d="M12 2l8 4.5v9L12 20l-8-4.5v-9L12 2z" stroke="#68A063" strokeWidth="1.5" fill="none" />
      <path d="M12 7v10M8.5 9l3.5-2 3.5 2" stroke="#68A063" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  mongodb: (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden>
      <path d="M12 2C9 7 7 10 7 14a5 5 0 0010 0c0-4-2-7-5-12z" fill="#47A248" />
      <path d="M12 20v2" stroke="#47A248" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  postgres: (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden>
      <ellipse cx="12" cy="8" rx="7" ry="4" stroke="#336791" strokeWidth="1.5" fill="none" />
      <path d="M5 8v8c0 2.2 3.1 4 7 4s7-1.8 7-4V8" stroke="#336791" strokeWidth="1.5" fill="none" />
    </svg>
  ),
}

const TechIcon = ({ icon, name }: { icon?: string; name: string }) => {
  const svg = icon && ICON_SVG[icon]
  if (svg) return <span title={name}>{svg}</span>
  return (
    <span
      className="w-4 h-4 rounded-sm text-[9px] font-bold flex items-center justify-center bg-zinc-200 text-zinc-700"
      title={name}
    >
      {name[0]}
    </span>
  )
}

/* ─────────────────────── folder stack animation ────────────────────── */

type FolderStackProps = { project: PortfolioProject; onClick: () => void }

const FolderStack = ({ project, onClick }: FolderStackProps) => {
  const [hovered, setHovered] = React.useState(false)
  const imgs = project.assets.slice(0, 4)
  const total = imgs.length

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative w-full aspect-[3/2] focus:outline-none cursor-pointer"
      aria-label={`Open ${project.title}`}
    >
      {imgs.map((img, i) => {
        const offset = i - (total - 1) / 2
        const baseRotate = offset * 4
        const hoverRotate = offset * 10
        const hoverY = -Math.abs(offset) * 10
        return (
          <div
            key={i}
            className="absolute inset-0 rounded-xl overflow-hidden shadow-xl border-2 border-white"
            style={{
              transform: hovered
                ? `rotate(${hoverRotate}deg) translateY(${hoverY}px)`
                : `rotate(${baseRotate}deg)`,
              transition: `transform 0.4s cubic-bezier(0.34,1.56,0.64,1) ${i * 0.05}s`,
              zIndex: total - i,
            }}
          >
            <img
              src={img.src}
              alt={img.alt ?? project.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        )
      })}
    </button>
  )
}

/* ──────────────────── project grid card ────────────────────────────── */

type GridCardProps = {
  project: PortfolioProject
  accent: string
  onClick: () => void
}

const ProjectGridCard = ({ project, accent, onClick }: GridCardProps) => (
  <article
    className="rounded-2xl overflow-hidden border border-zinc-200 bg-white shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group"
    onClick={onClick}
  >
    {/* thumbnail */}
    <div className="relative overflow-hidden aspect-[3/2] bg-zinc-100">
      <img
        src={project.assets[0].src}
        alt={project.assets[0].alt ?? project.title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
      />
      {/* dark overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>

    {/* body */}
    <div className="p-4">
      <span
        className="text-[11px] font-bold tracking-widest uppercase"
        style={{ color: accent }}
      >
        {project.number}
      </span>
      <div className="flex items-start justify-between gap-2 mt-1">
        <h3 className="text-base font-bold text-zinc-900 leading-snug">{project.title}</h3>
        <div
          className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
          style={{ backgroundColor: accent }}
        >
          <ArrowUpRight className="w-4 h-4 text-white" />
        </div>
      </div>
    </div>
  </article>
)

/* ─────────────────────── modal (folder → cards) ────────────────────── */

type ModalView = "folder" | "card"
type CardSlide = "overview" | "tech" | "links"
const SLIDES: CardSlide[] = ["overview", "tech", "links"]

type ModalProps = {
  project: PortfolioProject
  accent: string
  onClose: () => void
}

const ProjectModal = ({ project, accent, onClose }: ModalProps) => {
  const [view, setView] = React.useState<ModalView>("folder")
  const [slideIdx, setSlideIdx] = React.useState(0)

  // Escape to close
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  }, [onClose])

  const prevSlide = () => setSlideIdx(i => (i - 1 + SLIDES.length) % SLIDES.length)
  const nextSlide = () => setSlideIdx(i => (i + 1) % SLIDES.length)
  const slide = SLIDES[slideIdx]

  return (
    /* backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <style>{`
        @keyframes pa-pop {
          from { opacity: 0; transform: scale(0.88) translateY(12px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
        .pa-pop { animation: pa-pop 0.35s cubic-bezier(0.34,1.56,0.64,1) both; }
      `}</style>

      <div className="pa-pop w-full max-w-sm">

        {/* ── FOLDER VIEW ── */}
        {view === "folder" && (
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* header */}
            <div className="flex items-start justify-between px-5 py-4 border-b border-zinc-100">
              <div>
                <p className="text-[11px] font-bold tracking-widest uppercase text-zinc-400">
                  {project.category ?? "WEB"} · {project.assets.length} ITEMS
                </p>
                <h2 className="text-2xl font-black text-zinc-900 leading-tight mt-1">
                  {project.title}
                </h2>
                <p className="text-sm text-zinc-500 mt-0.5">{project.assets.length} Items</p>
              </div>
              <button
                onClick={onClose}
                className="mt-0.5 w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200 transition-colors"
              >
                <X className="w-4 h-4 text-zinc-500" />
              </button>
            </div>

            {/* fan stack */}
            <div className="px-6 pt-6 pb-4">
              <FolderStack project={project} onClick={() => setView("card")} />
            </div>

            <p className="text-center text-xs text-zinc-400 pb-5 font-medium tracking-wide">
              Click stack to open →
            </p>
          </div>
        )}

        {/* ── CARD VIEW ── */}
        {view === "card" && (
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* close */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200 transition-colors"
            >
              <X className="w-4 h-4 text-zinc-500" />
            </button>

            {/* ── slide: Project Overview ── */}
            {slide === "overview" && (
              <div className="p-6 pt-5 min-h-[220px]">
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: accent + "20" }}
                  >
                    <Rocket className="w-5 h-5" style={{ color: accent }} />
                  </div>
                  <h3 className="text-xl font-black text-zinc-900">Project Overview</h3>
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed">{project.description}</p>
              </div>
            )}

            {/* ── slide: Tech Stack ── */}
            {slide === "tech" && (
              <div className="p-6 pt-5 min-h-[220px]">
                <div className="flex items-center gap-3 mb-1">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: accent + "20" }}
                  >
                    <Code2 className="w-5 h-5" style={{ color: accent }} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-zinc-900">Tech Stack</h3>
                    <p className="text-xs text-zinc-400">Technologies used to build this project.</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  {project.tech.map(t => (
                    <div
                      key={t.name}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 bg-zinc-50 text-sm font-semibold text-zinc-700"
                    >
                      <TechIcon icon={t.icon} name={t.name} />
                      {t.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── slide: Project Links ── */}
            {slide === "links" && (
              <div className="p-6 pt-5 min-h-[220px]">
                <div className="flex items-center gap-3 mb-1">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: accent + "20" }}
                  >
                    <ExternalLink className="w-5 h-5" style={{ color: accent }} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-zinc-900">Project Links</h3>
                    <p className="text-xs text-zinc-400">Explore the live project or view the source code.</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 mt-4">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-sm text-white hover:opacity-90 transition-opacity"
                      style={{ backgroundColor: accent }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Live Project ↗
                    </a>
                  )}
                  {project.sourceUrl && (
                    <a
                      href={project.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-sm text-zinc-900 border border-zinc-200 bg-white hover:bg-zinc-50 transition-colors"
                    >
                      <GitBranch className="w-4 h-4" />
                      View Source Code
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* navigation bar */}
            <div className="flex items-center justify-between px-6 pb-5 mt-1">
              <button
                onClick={prevSlide}
                className="w-9 h-9 rounded-full border border-zinc-200 flex items-center justify-center hover:bg-zinc-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-zinc-700" />
              </button>

              {/* dots */}
              <div className="flex items-center gap-2">
                {SLIDES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlideIdx(i)}
                    className="rounded-full transition-all duration-200"
                    style={{
                      width: i === slideIdx ? 20 : 8,
                      height: 8,
                      backgroundColor: i === slideIdx ? accent : "#d1d5db",
                    }}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={nextSlide}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:opacity-90 transition-opacity"
                style={{ backgroundColor: accent }}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────── main export ───────────────────────────── */

export default function PortfolioArchive({
  heading = "Projects I've Done",
  eyebrow = "PORTFOLIO ARCHIVE",
  projects = DEFAULT_PROJECTS,
  accentColor = "#8B1A3A",
}: PortfolioArchiveProps) {
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const active = projects.find(p => p.id === activeId) ?? null

  return (
    <section className="w-full bg-white py-20 px-4" aria-label={eyebrow}>
      {/* heading */}
      <div className="max-w-6xl mx-auto mb-12 text-center">
        <p
          className="text-xs font-bold tracking-[0.25em] uppercase mb-3"
          style={{ color: accentColor }}
        >
          {eyebrow}
        </p>
        <h2 className="text-4xl md:text-5xl font-black italic tracking-tight text-zinc-900 leading-tight">
          {heading}
        </h2>
      </div>

      {/* project grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => (
          <ProjectGridCard
            key={project.id}
            project={project}
            accent={accentColor}
            onClick={() => setActiveId(project.id)}
          />
        ))}
      </div>

      {/* modal */}
      {active && (
        <ProjectModal
          project={active}
          accent={accentColor}
          onClose={() => setActiveId(null)}
        />
      )}
    </section>
  )
}
