"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Download, FileText, RotateCcw } from "lucide-react";
import {
  CrumpledPaperReveal,
  type PaperSheet,
} from "@/components/ui/crumpled-paper-reveal";

const RESUME_SHEETS: PaperSheet[] = [
  {
    kind: "resume",
    page: 1,
    label: "Roshini G Resume - Page 1",
    paper: "#ffffff",
  },
  {
    kind: "resume",
    page: 2,
    label: "Roshini G Resume - Page 2",
    paper: "#ffffff",
  },
];

export default function ResumePage() {
  const [activeIndex, setActiveIndex] = React.useState<number>(-1);

  const stepLabel =
    activeIndex === -1
      ? "Tap the paper ball to open"
      : activeIndex === 0
      ? "Page 01 / 02 · Tap to view Page 2"
      : "Page 02 / 02 · Tap to fold back";

  return (
    <main className="relative flex min-h-screen flex-col bg-[#FAF7F7] text-[#1A1617]">
      {/* Top Bar */}
      <header
        data-cpr-keep=""
        className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-[#800020]/10 bg-[#FAF7F7]/90 px-4 py-3 backdrop-blur-md sm:px-8"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#800020]/20 bg-white px-4 py-2 text-xs font-semibold text-[#800020] shadow-xs transition-all hover:bg-[#800020]/5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>

        {/* Page / State Controls */}
        <div className="flex items-center gap-1.5 rounded-full border border-[#800020]/15 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveIndex(-1)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              activeIndex === -1
                ? "bg-[#800020] text-white"
                : "text-[#5C4E52] hover:text-[#800020]"
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            Ball
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex(0)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              activeIndex === 0
                ? "bg-[#800020] text-white"
                : "text-[#5C4E52] hover:text-[#800020]"
            }`}
          >
            Page 1
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex(1)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              activeIndex === 1
                ? "bg-[#800020] text-white"
                : "text-[#5C4E52] hover:text-[#800020]"
            }`}
          >
            Page 2
          </button>
        </div>

        <a
          href="/Roshini-Resume.pdf"
          download="Roshini-G-Resume.pdf"
          className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#620018]"
        >
          <Download className="h-3.5 w-3.5" />
          Download PDF
        </a>
      </header>

      {/* Interactive 3D Crumpled Paper Stage */}
      <div className="relative flex-1">
        <CrumpledPaperReveal
          sheets={RESUME_SHEETS}
          height="calc(100svh - 61px)"
          stepThrough
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          accentColor="#800020"
          hint="Hover or tap the paper to open · tap again for Page 2"
        />

        {/* Floating Status Pill */}
        <div
          data-cpr-keep=""
          className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-4"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#800020]/15 bg-white/95 px-4 py-1.5 text-xs font-medium text-[#800020] shadow-sm backdrop-blur-sm">
            <FileText className="h-3.5 w-3.5" />
            <span>{stepLabel}</span>
          </div>
        </div>
      </div>
    </main>
  );
}

