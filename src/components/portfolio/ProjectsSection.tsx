"use client";

import { ArrowUpRight } from "lucide-react";
import { m, useReducedMotion } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

type ProjectItem = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  href: string;
  linkLabel: string;
  featured?: boolean;
};

const PROJECTS: ProjectItem[] = [
  {
    id: "bharathi-jewellers",
    number: "01",
    title: "Bharathi Jewellers",
    subtitle: "Jewellery E-commerce Platform",
    description:
      "An elegant online storefront tailored for fine jewellery collections, featuring category browsing, detailed product showcases, and a refined shopping experience.",
    tags: ["React.js", "Tailwind CSS", "Django REST", "PostgreSQL"],
    href: "#contact",
    linkLabel: "Request Case Study",
    featured: true,
  },
  {
    id: "bitbyte-technologies",
    number: "02",
    title: "BitByte Technologies",
    subtitle: "Corporate Website",
    description:
      "A modern corporate web presence presenting technical services, company capabilities, and client inquiry workflows with clean editorial hierarchy.",
    tags: ["React.js", "Vite", "Tailwind CSS", "Responsive UI"],
    href: "#contact",
    linkLabel: "View Details",
  },
  {
    id: "bitbyte-billing",
    number: "03",
    title: "BitByte Billing",
    subtitle: "Billing and Quotation Management System",
    description:
      "A structured business application for generating GST-ready invoices, managing client quotations, tracking payment statuses, and organizing customer records.",
    tags: ["React.js", "Node.js", "Express.js", "MongoDB"],
    href: "#contact",
    linkLabel: "View Details",
  },
  {
    id: "textile-shop-billing",
    number: "04",
    title: "Textile Shop Billing",
    subtitle: "Offline POS Application",
    description:
      "A fast, reliable offline-first point-of-sale billing solution built for retail textile counters, supporting rapid item entry, discounts, and receipt printing.",
    tags: ["JavaScript", "React.js", "Offline Storage", "POS UI"],
    href: "#contact",
    linkLabel: "View Details",
  },
  {
    id: "sky-power-erp",
    number: "05",
    title: "Sky Power ERP",
    subtitle: "Business Management System",
    description:
      "An integrated operations platform centralizing inventory tracking, sales workflows, vendor records, and reporting dashboards for day-to-day enterprise control.",
    tags: ["Python", "Django REST Framework", "PostgreSQL", "React.js"],
    href: "#contact",
    linkLabel: "View Details",
  },
];

function ProjectThumbnail({ number, subtitle }: { number: string; subtitle: string }) {
  return (
    <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-xl border border-[#E9DADD] bg-[#FAF7F7] p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E9DADD 1px, transparent 1px), linear-gradient(to bottom, #E9DADD 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div className="relative z-10 w-full max-w-[240px] rounded-lg border border-[#E9DADD] bg-white shadow-sm transition-transform duration-300 group-hover:-translate-y-1">
        <div className="flex items-center justify-between border-b border-[#E9DADD] px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#800020]" />
            <span className="h-2 w-2 rounded-full bg-[#E9DADD]" />
            <span className="h-2 w-2 rounded-full bg-[#E9DADD]" />
          </div>
          <span className="font-mono text-[10px] text-[#82777A]">
            PRJ-{number}
          </span>
        </div>
        <div className="flex items-center justify-between bg-[#800020] px-4 py-5 text-white">
          <span className="font-serif text-lg italic leading-snug">
            {subtitle.split(" ").slice(0, 2).join(" ")}
          </span>
          <span className="font-serif text-2xl font-bold opacity-30">
            {number}
          </span>
        </div>
        <div className="flex items-center gap-2 px-3 py-2.5">
          <span className="h-1.5 w-12 rounded-full bg-[#E9DADD]" />
          <span className="h-1.5 w-6 rounded-full bg-[#800020]/30" />
        </div>
      </div>
    </div>
  );
}

export default function ProjectsSection() {
  const prefersReduced = useReducedMotion();

  const revealProps = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-80px" },
          transition: { duration: 0.7, delay, ease: EASE },
        };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="border-t border-[#E9DADD] bg-[#FAF7F7] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <m.div
          {...revealProps(0)}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-[#800020] uppercase">
              Selected Work
            </p>
            <h2
              id="projects-heading"
              className="mt-3 font-serif text-4xl font-bold text-[#211719] sm:text-5xl"
            >
              Featured <span className="italic text-[#800020]">Projects</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#82777A]">
            Real-world web platforms, billing systems, and business tools
            designed and engineered for practical impact.
          </p>
        </m.div>

        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project, idx) => (
            <m.article
              key={project.id}
              {...revealProps(0.07 * (idx + 1))}
              className={`group flex flex-col justify-between rounded-2xl border border-[#E9DADD] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#800020]/45 hover:shadow-[0_18px_36px_-20px_rgba(128,0,32,0.2)] ${
                project.featured ? "md:col-span-2 lg:col-span-2" : ""
              }`}
            >
              <div>
                <ProjectThumbnail
                  number={project.number}
                  subtitle={project.subtitle}
                />

                <div className="mt-5 flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold tracking-[0.18em] text-[#800020] uppercase">
                    {project.subtitle}
                  </span>
                  <span className="font-serif text-sm italic text-[#82777A]">
                    {project.number}
                  </span>
                </div>

                <h3 className="mt-2 font-serif text-2xl font-bold text-[#211719] transition-colors group-hover:text-[#800020]">
                  {project.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#82777A]">
                  {project.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[#E9DADD]/70 pt-4">
                <ul className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-[#E9DADD] bg-[#FAF7F7] px-3 py-1 text-[11px] font-medium text-[#211719]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className="mt-5">
                  <a
                    href={project.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#800020] transition-opacity hover:opacity-75"
                  >
                    <span className="border-b border-[#800020] pb-0.5">
                      {project.linkLabel}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </m.article>
          ))}
        </div>
      </div>
    </section>
  );
}

