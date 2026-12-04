"use client"

import * as React from "react"
import * as THREE from "three"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

/* ------------------------------------------------------------------ */
/* Data                                                               */
/* ------------------------------------------------------------------ */

export type PaperStamp = { text: string; date?: string; color?: string }

type SheetBase = {
  /** Accessible name of the ball, e.g. "Letter from June". Derived when omitted. */
  label?: string
  /** Paper colour of the sheet. */
  paper?: string
}

export type LetterSheet = SheetBase & {
  kind: "letter"
  date?: string
  greeting?: string
  body: string[]
  closing?: string
  signature?: string
  /** Ink colour, default a blue-black fountain-pen ink. */
  ink?: string
}

export type PhotoSheet = SheetBase & {
  kind: "photo"
  /** Image URL or data URI. Remote images need CORS headers. */
  image?: string
  alt?: string
  caption?: string
  date?: string
}

export type TypedSheet = SheetBase & {
  kind: "typed"
  letterhead: string
  tagline?: string
  date?: string
  greeting?: string
  body: string[]
  closing?: string
  signature?: string
  signer?: string
  stamp?: PaperStamp
}

export type ResumeSheet = SheetBase & {
  kind: "resume"
  page: 1 | 2
}

export type PaperSheet = LetterSheet | PhotoSheet | TypedSheet | ResumeSheet

export interface CrumpledPaperRevealProps {
  /** One crumpled ball per sheet, in order. */
  sheets?: PaperSheet[]
  /** Definite height of the stage. Never inherited. */
  height?: string
  /** Small line under the balls; false hides it. */
  hint?: string | false
  /**
   * When true, renders as a single centered paper ball that opens sheet 0 on tap,
   * advances through remaining sheets on each subsequent tap, and calls onPageChange.
   */
  stepThrough?: boolean
  /** Controlled active sheet index (-1 = crumpled ball). */
  activeIndex?: number
  /** Called when the active sheet index changes (-1 when crumpled). */
  onActiveIndexChange?: (index: number) => void
  /** Accent color used for resume banners/highlights. */
  accentColor?: string
  className?: string
}

export const DEFAULT_SHEETS: PaperSheet[] = [
  {
    kind: "letter",
    label: "Handwritten letter from June",
    date: "14 October",
    greeting: "Dear Ada,",
    body: [
      "I found your note folded inside the book you lent me — creased from the journey, but every word still there.",
      "The lake turned silver again this morning. I walked the long way round and thought of you most of it.",
      "Come in spring? I’ll keep the kettle on and the window open.",
    ],
    closing: "With love,",
    signature: "June",
  },
  {
    kind: "photo",
    label: "Photo print: Blue Ridge, first light",
    alt: "Layered blue mountain ridges fading into morning haze",
    caption: "Blue Ridge, first light",
    date: "Oct ’25",
  },
  {
    kind: "typed",
    label: "Typed letter from Atelier Nord",
    letterhead: "Atelier Nord",
    tagline: "Paper & Print",
    date: "12 October",
    greeting: "Dear Sam,",
    body: [
      "Thank you for the drawings. They arrived a little creased, and I liked them more for it — paper keeps a record of where it has been.",
      "The new prints are drying on the line. I have set one aside for you; it has a small fold in one corner I could not bring myself to press out.",
    ],
    closing: "Warmly,",
    signature: "Elin",
    signer: "Elin Voss",
    stamp: { text: "Received", date: "14 Oct" },
  },
]

/* ------------------------------------------------------------------ */
/* Layout                                                             */
/* ------------------------------------------------------------------ */

export type StageLayout = {
  compact: boolean
  ball: number
  balls: { x: number; y: number }[]
  sheet: { w: number; h: number }
  open: { x: number; y: number }[]
}

export function layoutStage(
  W: number,
  H: number,
  n: number,
  aspect: number,
  stepThrough = false,
): StageLayout {
  const compact = W < 640
  const m = compact ? 14 : 36
  if (stepThrough) {
    const ball = Math.round(Math.max(68, Math.min(W * 0.26, H * 0.26, 160)))
    const balls = Array.from({ length: n }, () => ({ x: W / 2, y: H / 2 }))
    let sh = Math.min(H * 0.74, (W - 2 * m) / aspect, 560)
    let sw = sh * aspect
    if (sw > W - 2 * m) {
      sw = W - 2 * m
      sh = sw / aspect
    }
    const open = balls.map(() => ({ x: W / 2, y: H / 2 }))
    return { compact, ball, balls, sheet: { w: sw, h: sh }, open }
  }

  const cols = Math.max(1, Math.min(n, compact ? 3 : 5))
  const rows = Math.max(1, Math.ceil(n / cols))
  const cellW = (W - 2 * m) / cols
  const rowH = Math.min((H - 2 * m) / rows, compact ? 190 : 340)
  const ball = Math.round(
    Math.max(48, Math.min(cellW * (compact ? 0.72 : 0.5), rowH * 0.62, 168)),
  )
  const balls = []
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols)
    const inRow = r === rows - 1 ? n - cols * (rows - 1) : cols
    const c = i - r * cols
    balls.push({
      x: W / 2 + (c - (inRow - 1) / 2) * cellW,
      y: H / 2 + (r - (rows - 1) / 2) * rowH,
    })
  }
  let sh = Math.min(H - 2 * m, compact ? H * 0.86 : Math.max(H * 0.74, 300), 640)
  let sw = sh * aspect
  if (sw > W - 2 * m) {
    sw = W - 2 * m
    sh = sw / aspect
  }
  const open = balls.map((b) =>
    compact
      ? { x: W / 2, y: H / 2 }
      : {
          x: clamp(b.x, m + sw / 2, W - m - sw / 2),
          y: clamp(b.y, m + sh / 2, H - m - sh / 2),
        },
  )
  return { compact, ball, balls, sheet: { w: sw, h: sh }, open }
}

function clamp(v: number, a: number, b: number) {
  return v < a ? a : v > b ? b : v
}

/* ------------------------------------------------------------------ */
/* Fonts & Painting                                                   */
/* ------------------------------------------------------------------ */

const HAND = "Georgia"
const SIGN = "Georgia"
const TYPE = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
const SERIF = "Georgia, 'Times New Roman', serif"
const SANS = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"

const ASPECT = 0.8
const CW = 1120
const CH = 1400

function mulberry(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let grainTile: HTMLCanvasElement | null = null
function grain() {
  if (grainTile) return grainTile
  const c = document.createElement("canvas")
  c.width = c.height = 256
  const g = c.getContext("2d")!
  const img = g.createImageData(256, 256)
  const r = mulberry(11)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (r() - 0.5) * 90
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  grainTile = c
  return c
}

function paperBase(ctx: CanvasRenderingContext2D, color: string, seed: number, fibre = 1) {
  const r = mulberry(seed)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, CW, CH)

  const blot = document.createElement("canvas")
  blot.width = 14
  blot.height = 18
  const b = blot.getContext("2d")!
  for (let y = 0; y < 18; y++) {
    for (let x = 0; x < 14; x++) {
      const v = Math.round(110 + r() * 60)
      b.fillStyle = `rgb(${v},${v - 6},${v - 16})`
      b.fillRect(x, y, 1, 1)
    }
  }
  ctx.save()
  ctx.globalAlpha = 0.07 * fibre
  ctx.globalCompositeOperation = "multiply"
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(blot, 0, 0, CW, CH)
  ctx.restore()

  ctx.save()
  ctx.globalAlpha = 0.07
  ctx.globalCompositeOperation = "overlay"
  ctx.fillStyle = ctx.createPattern(grain(), "repeat")!
  ctx.fillRect(0, 0, CW, CH)
  ctx.restore()

  ctx.save()
  ctx.lineCap = "round"
  for (let i = 0; i < 520 * fibre; i++) {
    const x = r() * CW
    const y = r() * CH
    const a = r() * Math.PI * 2
    const l = 6 + r() * 26
    ctx.strokeStyle =
      r() < 0.5
        ? `rgba(120,100,70,${0.05 + r() * 0.06})`
        : `rgba(255,255,255,${0.12 + r() * 0.12})`
    ctx.lineWidth = 0.6 + r() * 0.8
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(
      x + Math.cos(a + 0.6) * l * 0.5,
      y + Math.sin(a + 0.6) * l * 0.5,
      x + Math.cos(a) * l,
      y + Math.sin(a) * l,
    )
    ctx.stroke()
  }
  ctx.restore()

  const edge = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    rx: number,
    ry: number,
    rw: number,
    rh: number,
  ) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0, "rgba(110,90,60,0.10)")
    g.addColorStop(1, "rgba(110,90,60,0)")
    ctx.fillStyle = g
    ctx.fillRect(rx, ry, rw, rh)
  }
  edge(0, 0, 26, 0, 0, 0, 26, CH)
  edge(CW, 0, CW - 26, 0, CW - 26, 0, 26, CH)
  edge(0, 0, 0, 26, 0, 0, CW, 26)
  edge(0, CH, 0, CH - 26, 0, CH - 26, CW, 26)
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ""
  for (const w of words) {
    const next = line ? line + " " + w : w
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function handLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  ink: string,
  r: () => number,
) {
  ctx.save()
  ctx.fillStyle = ink
  ctx.shadowColor = ink
  ctx.shadowBlur = size * 0.03
  ctx.translate(x, y)
  ctx.rotate((r() - 0.5) * 0.012)
  let cx = 0
  const space = ctx.measureText(" ").width
  for (const w of text.split(" ")) {
    ctx.globalAlpha = 0.82 + r() * 0.16
    ctx.fillText(w, cx, (r() - 0.5) * size * 0.06)
    cx += ctx.measureText(w).width + space * (0.85 + r() * 0.3)
  }
  ctx.restore()
}

function typeLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  ink: string,
  r: () => number,
) {
  ctx.save()
  ctx.fillStyle = ink
  ctx.shadowColor = ink
  ctx.shadowBlur = size * 0.035
  const adv = ctx.measureText("M").width
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === " ") continue
    const px = x + i * adv + (r() - 0.5) * size * 0.03
    const py = y + (r() - 0.5) * size * 0.05
    ctx.globalAlpha = 0.66 + r() * 0.3
    ctx.fillText(ch, px, py)
    if (r() < 0.06) {
      ctx.globalAlpha = 0.22
      ctx.fillText(ch, px + size * 0.025, py)
    }
  }
  ctx.restore()
}

function typeWrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const adv = ctx.measureText("M").width
  const cols = Math.max(8, Math.floor(maxW / adv))
  const lines: string[] = []
  let line = ""
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const next = line ? line + " " + w : w
    if (next.length > cols && line) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function spaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  tracking: number,
) {
  const chars = [...text]
  const widths = chars.map((c) => ctx.measureText(c).width)
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1)
  let x = cx - total / 2
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y)
    x += widths[i] + tracking
  })
}

function paintLetter(ctx: CanvasRenderingContext2D, s: LetterSheet, seed: number) {
  paperBase(ctx, s.paper ?? "#f2ebdc", seed)
  const ink = s.ink ?? "#28304d"
  const left = 124
  const right = CW - 112
  let size = 47
  for (let pass = 0; pass < 12; pass++) {
    ctx.font = `italic ${size}px ${HAND}, cursive`
    const lh = size * 1.62
    let h = 250 + lh * 1.4
    for (const p of s.body) h += wrap(ctx, p, right - left).length * lh + size * 0.55
    h += lh * 1.2 + size * 2.6
    if (h < CH - 70) break
    size *= 0.93
  }
  const r = mulberry(seed * 7 + 3)
  const lh = size * 1.62
  ctx.textBaseline = "alphabetic"
  if (s.date) {
    ctx.font = `italic ${size * 0.86}px ${HAND}, cursive`
    const w = ctx.measureText(s.date).width
    handLine(ctx, s.date, right - w, 158, size, ink, r)
  }
  let y = 262
  ctx.font = `italic ${size}px ${HAND}, cursive`
  if (s.greeting) {
    handLine(ctx, s.greeting, left, y, size, ink, r)
    y += lh * 1.4
  }
  for (const p of s.body) {
    for (const line of wrap(ctx, p, right - left)) {
      handLine(ctx, line, left + (r() - 0.5) * 6, y, size, ink, r)
      y += lh
    }
    y += size * 0.55
  }
  if (s.closing) {
    handLine(ctx, s.closing, CW * 0.52, y + size * 0.2, size, ink, r)
    y += lh
  }
  if (s.signature) {
    ctx.font = `italic ${size * 1.8}px ${SIGN}, cursive`
    handLine(ctx, s.signature, CW * 0.55, y + size * 1.1, size * 1.8, ink, r)
  }
}

function paintRidges(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
) {
  const r = mulberry(seed)
  const sky = ctx.createLinearGradient(0, y, 0, y + h)
  sky.addColorStop(0, "#dbe9f1")
  sky.addColorStop(0.45, "#b9d4e6")
  sky.addColorStop(1, "#7fa9cc")
  ctx.fillStyle = sky
  ctx.fillRect(x, y, w, h)
  const tones = ["#a8c6dd", "#8db4d3", "#6c9cc6", "#4f83b5", "#336aa1", "#1f5389", "#143f6f"]
  tones.forEach((tone, k) => {
    const base = y + h * (0.34 + k * 0.095)
    const amp = h * (0.03 + k * 0.012)
    const ph = r() * 10
    const f1 = 1.6 + r() * 1.4
    const f2 = 4 + r() * 3
    ctx.beginPath()
    ctx.moveTo(x, y + h)
    for (let i = 0; i <= 120; i++) {
      const t = i / 120
      const yy =
        base -
        amp * (Math.sin(t * f1 * Math.PI + ph) * 0.7 + Math.sin(t * f2 * Math.PI + ph * 2) * 0.3) -
        amp * 0.4 * Math.sin(t * 13 + ph) * 0.15
      ctx.lineTo(x + t * w, yy)
    }
    ctx.lineTo(x + w, y + h)
    ctx.closePath()
    ctx.fillStyle = tone
    ctx.fill()
    const haze = ctx.createLinearGradient(0, base - amp, 0, base + h * 0.12)
    haze.addColorStop(0, "rgba(220,235,245,0)")
    haze.addColorStop(1, "rgba(220,235,245,0.32)")
    ctx.fillStyle = haze
    ctx.fill()
  })
}

function paintPhoto(
  ctx: CanvasRenderingContext2D,
  s: PhotoSheet,
  seed: number,
  img: HTMLImageElement | null,
) {
  paperBase(ctx, s.paper ?? "#f7f5f0", seed, 0.45)
  const m = 66
  const ix = m
  const iy = m
  const iw = CW - m * 2
  const ih = CH - m - 262
  ctx.save()
  if (img && img.naturalWidth) {
    const sc = Math.max(iw / img.naturalWidth, ih / img.naturalHeight)
    const dw = img.naturalWidth * sc
    const dh = img.naturalHeight * sc
    ctx.beginPath()
    ctx.rect(ix, iy, iw, ih)
    ctx.clip()
    ctx.drawImage(img, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh)
  } else paintRidges(ctx, ix, iy, iw, ih, seed)
  const sheen = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih)
  sheen.addColorStop(0, "rgba(255,255,255,0.10)")
  sheen.addColorStop(0.5, "rgba(255,255,255,0)")
  sheen.addColorStop(1, "rgba(0,10,30,0.08)")
  ctx.fillStyle = sheen
  ctx.fillRect(ix, iy, iw, ih)
  ctx.globalAlpha = 0.05
  ctx.globalCompositeOperation = "overlay"
  ctx.fillStyle = ctx.createPattern(grain(), "repeat")!
  ctx.fillRect(ix, iy, iw, ih)
  ctx.restore()
  ctx.strokeStyle = "rgba(20,30,50,0.18)"
  ctx.lineWidth = 1.5
  ctx.strokeRect(ix + 0.75, iy + 0.75, iw - 1.5, ih - 1.5)
  const r = mulberry(seed * 5 + 1)
  const graphite = "#4b505c"
  if (s.caption) {
    let size = 48
    ctx.font = `italic ${size}px ${HAND}, cursive`
    while (ctx.measureText(s.caption).width > iw * 0.74 && size > 24) {
      size -= 2
      ctx.font = `italic ${size}px ${HAND}, cursive`
    }
    handLine(ctx, s.caption, ix + 22, CH - 120, size, graphite, r)
  }
  if (s.date) {
    ctx.font = `italic 32px ${HAND}, cursive`
    const w = ctx.measureText(s.date).width
    handLine(ctx, s.date, ix + iw - w - 18, CH - 118, 32, "#7a7e88", r)
  }
}

function stampCanvas(stamp: PaperStamp, seed: number) {
  const W = 430
  const H = 220
  const c = document.createElement("canvas")
  c.width = W
  c.height = H
  const g = c.getContext("2d")!
  const col = stamp.color ?? "#c3343c"
  g.strokeStyle = col
  g.fillStyle = col
  const rr = (x: number, y: number, w: number, h: number, rad: number) => {
    g.beginPath()
    g.roundRect(x, y, w, h, rad)
    g.stroke()
  }
  g.lineWidth = 7
  rr(10, 14, W - 20, H - 28, 14)
  g.lineWidth = 2.5
  rr(24, 28, W - 48, H - 56, 8)
  const label = stamp.text.toUpperCase()
  let size = 64
  g.font = `bold ${size}px ${TYPE}`
  while (g.measureText(label).width + label.length * size * 0.14 > W - 90 && size > 24) {
    size -= 2
    g.font = `bold ${size}px ${TYPE}`
  }
  g.textBaseline = "middle"
  g.lineWidth = 1.6
  const y0 = stamp.date ? H * 0.42 : H / 2
  spaced(g, label, W / 2, y0, size * 0.14)
  if (stamp.date) {
    g.font = `bold 36px ${TYPE}`
    spaced(g, stamp.date.toUpperCase(), W / 2, H * 0.7, 6)
  }
  const r = mulberry(seed)
  g.globalCompositeOperation = "destination-out"
  for (let i = 0; i < 1500; i++) {
    g.globalAlpha = 0.25 + r() * 0.75
    g.beginPath()
    g.arc(r() * W, r() * H, 0.4 + r() * r() * 3.2, 0, Math.PI * 2)
    g.fill()
  }
  g.lineCap = "round"
  for (let i = 0; i < 14; i++) {
    g.globalAlpha = 0.2 + r() * 0.3
    g.lineWidth = 1 + r() * 2.5
    const y = r() * H
    g.beginPath()
    g.moveTo(r() * W * 0.3, y)
    g.lineTo(W * (0.5 + r() * 0.5), y + (r() - 0.5) * 10)
    g.stroke()
  }
  const fade = g.createLinearGradient(0, 0, W, H)
  fade.addColorStop(0, "rgba(0,0,0,0)")
  fade.addColorStop(1, "rgba(0,0,0,0.42)")
  g.globalAlpha = 1
  g.fillStyle = fade
  g.fillRect(0, 0, W, H)
  return c
}

function paintTyped(ctx: CanvasRenderingContext2D, s: TypedSheet, seed: number) {
  paperBase(ctx, s.paper ?? "#f4f1e9", seed, 0.8)
  const r = mulberry(seed * 3 + 9)
  const ink = "#24252b"
  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = "#2a2a2e"
  let lh = 66
  ctx.font = `${lh}px ${SERIF}`
  while ([...s.letterhead].length * lh * 0.95 > CW - 200 && lh > 30) {
    lh -= 2
    ctx.font = `${lh}px ${SERIF}`
  }
  spaced(ctx, s.letterhead.toUpperCase(), CW / 2, 170, lh * 0.34)
  if (s.tagline) {
    ctx.fillStyle = "#6f6a61"
    ctx.font = `30px ${SERIF}`
    spaced(ctx, s.tagline, CW / 2, 222, 3)
  }
  ctx.fillStyle = "#b8b0a2"
  ctx.fillRect(CW / 2 - 70, 250, 140, 2)
  const left = 132
  const right = CW - 120
  let size = 31
  for (let pass = 0; pass < 10; pass++) {
    ctx.font = `${size}px ${TYPE}`
    let h = 430
    for (const p of s.body) h += typeWrap(ctx, p, right - left).length * size * 1.62 + size * 0.9
    h += size * 9
    if (h < CH - 60) break
    size *= 0.93
  }
  const tl = size * 1.62
  ctx.font = `${size}px ${TYPE}`
  if (s.date) {
    const w = ctx.measureText("M").width * s.date.length
    typeLine(ctx, s.date, right - w, 345, size, ink, r)
  }
  let y = 440
  if (s.greeting) {
    typeLine(ctx, s.greeting, left, y, size, ink, r)
    y += tl * 1.5
  }
  for (const p of s.body) {
    for (const line of typeWrap(ctx, p, right - left)) {
      typeLine(ctx, line, left, y, size, ink, r)
      y += tl
    }
    y += size * 0.9
  }
  if (s.closing) {
    typeLine(ctx, s.closing, left, y, size, ink, r)
    y += tl
  }
  const sigY = y + size * 1.9
  if (s.signature) {
    ctx.font = `italic ${size * 2.1}px ${SIGN}, cursive`
    handLine(ctx, s.signature, left + 6, sigY, size * 2.1, "#2b4a8f", r)
  }
  if (s.signer) {
    ctx.font = `${size}px ${TYPE}`
    typeLine(ctx, s.signer, left, sigY + size * 1.5, size, ink, r)
  }
  if (s.stamp) {
    const st = stampCanvas(s.stamp, seed)
    ctx.save()
    ctx.translate(CW - 300, Math.min(sigY - size * 0.4, CH - 170))
    ctx.rotate(-0.12)
    ctx.globalAlpha = 0.86
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(st, -st.width * 0.5, -st.height * 0.5, st.width * 0.95, st.height * 0.95)
    ctx.restore()
  }
}

/* ------------------------------------------------------------------ */
/* Resume Sheet Painter (Roshini G - Pages 1 & 2)                     */
/* ------------------------------------------------------------------ */

function drawPdfSectionHeading(
  ctx: CanvasRenderingContext2D,
  title: string,
  x: number,
  y: number,
  w: number,
) {
  ctx.fillStyle = "#111111"
  ctx.font = `bold 20px ${SANS}`
  ctx.fillText(title, x, y)
  ctx.fillStyle = "#111111"
  ctx.fillRect(x, y + 6, w, 1.5)
}

function drawBulletLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number,
) {
  ctx.fillStyle = "#111111"
  ctx.beginPath()
  ctx.arc(x + 14, y - 5, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = "#1a1a1a"
  let curY = y
  for (const line of wrap(ctx, text, maxW - 30)) {
    ctx.fillText(line, x + 28, curY)
    curY += lineH
  }
  return curY
}

function paintResume(
  ctx: CanvasRenderingContext2D,
  s: ResumeSheet,
  seed: number,
) {
  paperBase(ctx, s.paper ?? "#ffffff", seed, 0.25)
  const black = "#111111"
  const linkBlue = "#1155cc"
  const padX = 76
  const maxW = CW - padX * 2

  if (s.page === 1) {
    // Header matching Roshini-Resume.pdf
    ctx.textAlign = "center"
    ctx.fillStyle = black
    ctx.font = `bold 34px ${SANS}`
    ctx.fillText("ROSHINI G", CW / 2, 74)

    ctx.font = `17px ${SANS}`
    const prefix = "Tamil Nadu, India | "
    const email = "roshini.govindaraj1@gmail.com"
    const mid = " | (+91) 7418836182 | "
    const li = "LinkedIn"
    const sep = " | "
    const gh = "GitHub"
    const end = " |"
    const totalW =
      ctx.measureText(prefix).width +
      ctx.measureText(email).width +
      ctx.measureText(mid).width +
      ctx.measureText(li).width +
      ctx.measureText(sep).width +
      ctx.measureText(gh).width +
      ctx.measureText(end).width
    ctx.textAlign = "left"
    let cx = (CW - totalW) / 2
    const cy = 104

    ctx.fillStyle = black
    ctx.fillText(prefix, cx, cy)
    cx += ctx.measureText(prefix).width

    ctx.fillStyle = linkBlue
    ctx.fillText(email, cx, cy)
    const ew = ctx.measureText(email).width
    ctx.fillRect(cx, cy + 2, ew, 1)
    cx += ew

    ctx.fillStyle = black
    ctx.fillText(mid, cx, cy)
    cx += ctx.measureText(mid).width

    ctx.fillStyle = linkBlue
    ctx.fillText(li, cx, cy)
    const liw = ctx.measureText(li).width
    ctx.fillRect(cx, cy + 2, liw, 1)
    cx += liw

    ctx.fillStyle = black
    ctx.fillText(sep, cx, cy)
    cx += ctx.measureText(sep).width

    ctx.fillStyle = linkBlue
    ctx.fillText(gh, cx, cy)
    const ghw = ctx.measureText(gh).width
    ctx.fillRect(cx, cy + 2, ghw, 1)
    cx += ghw

    ctx.fillStyle = black
    ctx.fillText(end, cx, cy)

    // PROFILE
    let y = 144
    drawPdfSectionHeading(ctx, "PROFILE", padX, y, maxW)
    y += 30
    ctx.fillStyle = "#1a1a1a"
    ctx.font = `17.5px ${SANS}`
    const profileText =
      "Junior Web Application Developer with hands-on experience in developing, maintaining, and integrating web applications. Experienced in contributing to production websites, business applications, internal platforms, and enterprise management systems. Skilled in frontend development, API integration, database operations, responsive UI development, debugging, and application deployment. Interested in building practical, scalable web solutions that address business requirements."
    for (const line of wrap(ctx, profileText, maxW)) {
      ctx.fillText(line, padX, y)
      y += 24
    }

    // SKILLS
    y += 14
    drawPdfSectionHeading(ctx, "SKILLS", padX, y, maxW)
    y += 30
    const skills: [string, string][] = [
      ["Programming Languages:", "JavaScript, Python"],
      ["Frontend Development:", "React.js, HTML5, CSS3, Tailwind CSS, Bootstrap"],
      ["Backend Development:", "Node.js, Express.js, REST API Integration"],
      ["Databases:", "MongoDB, PostgreSQL"],
      ["Tools & Deployment:", "Git, GitHub, AWS, Vercel, Render"],
    ]
    for (const [k, v] of skills) {
      ctx.fillStyle = black
      ctx.beginPath()
      ctx.arc(padX + 14, y - 5, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.font = `bold 17.5px ${SANS}`
      ctx.fillText(k, padX + 28, y)
      const kw = ctx.measureText(k).width
      ctx.font = `17.5px ${SANS}`
      ctx.fillText(" " + v, padX + 30 + kw, y)
      y += 25
    }

    // EXPERIENCE
    y += 14
    drawPdfSectionHeading(ctx, "EXPERIENCE", padX, y, maxW)
    y += 28
    ctx.fillStyle = black
    ctx.font = `bold 17.5px ${SANS}`
    ctx.fillText("Work Experience:", padX, y)
    ctx.textAlign = "right"
    ctx.fillText("AUGUST - PRESENT", CW - padX, y)
    ctx.textAlign = "left"
    y += 24

    ctx.fillText("Junior Web Application Developer – Bit Byte Technologies", padX, y)
    y += 24
    ctx.font = `17.5px ${SANS}`
    for (const b of [
      "Develop and maintain web application interfaces and features based on business requirements.",
      "Contribute to production websites, internal platforms, and business management applications.",
      "Integrate frontend functionality with backend APIs and database operations.",
      "Support application testing, debugging, deployment, and maintenance.",
    ]) {
      y = drawBulletLine(ctx, b, padX, y, maxW, 23)
    }

    y += 10
    ctx.fillStyle = black
    ctx.font = `bold 17.5px ${SANS}`
    ctx.fillText("Junior Web Application Developer - Intern", padX, y)
    ctx.textAlign = "right"
    ctx.fillText("APRIL- AUGUST 2026", CW - padX, y)
    ctx.textAlign = "left"
    y += 24
    ctx.font = `17.5px ${SANS}`
    for (const b of [
      "Gained practical experience in web application development through real-world projects.",
      "Contributed to frontend development, application integration, and business functionality.",
      "Assisted with debugging, testing, implementation, and deployment activities.",
    ]) {
      y = drawBulletLine(ctx, b, padX, y, maxW, 23)
    }

    // PROJECTS
    y += 14
    drawPdfSectionHeading(ctx, "PROJECTS", padX, y, maxW)
    y += 28
    ctx.fillStyle = black
    ctx.font = `bold 17.5px ${SANS}`
    ctx.fillText("BIT BYTE TECHNOLOGIES – INTERNAL APPLICATIONS", padX, y)
    y += 23
    ctx.font = `italic 17.5px ${SANS}`
    ctx.fillText("Full Stack Development | Team Projects", padX, y)
    y += 28

    const p1Title = "1. Bit Byte Technologies – Corporate Website: "
    ctx.font = `bold 17.5px ${SANS}`
    ctx.fillStyle = black
    ctx.fillText(p1Title, padX, y)
    const p1w = ctx.measureText(p1Title).width
    ctx.font = `17.5px ${SANS}`
    ctx.fillStyle = linkBlue
    ctx.fillText("Link", padX + p1w, y)
    ctx.fillRect(padX + p1w, y + 2, ctx.measureText("Link").width, 1)
    y += 25

    for (const b of [
      "Developed a professional corporate website to showcase company services, solutions, and digital presence.",
      "Designed and implemented responsive UI components using React.js, ensuring seamless compatibility across multiple devices.",
      "Integrated interactive website sections to present business services, company information, and client engagement features.",
      "Optimized website performance, component reusability, and frontend responsiveness for an enhanced user experience.",
      "Managed application deployment and production hosting using AWS services and modern development tools.",
    ]) {
      y = drawBulletLine(ctx, b, padX, y, maxW, 23)
    }
  } else {
    // Page 2 matching Roshini-Resume.pdf
    let y = 104
    const drawProject = (title: string, bullets: string[]) => {
      ctx.font = `bold 19px ${SANS}`
      ctx.fillStyle = black
      ctx.fillText(title, padX, y)
      const tw = ctx.measureText(title).width
      ctx.font = `19px ${SANS}`
      ctx.fillStyle = linkBlue
      ctx.fillText("Link", padX + tw, y)
      ctx.fillRect(padX + tw, y + 2, ctx.measureText("Link").width, 1)
      y += 29
      for (const b of bullets) {
        y = drawBulletLine(ctx, b, padX, y, maxW, 25)
      }
      y += 22
    }

    drawProject("2. Bit Byte Technologies – Client Showcase Platform | Internal Business Application : ", [
      "Worked on an internal project showcase platform designed to present company projects and solutions to prospective clients.",
      "Contributed to user interface development and project presentation functionality.",
      "Supported the development of a dedicated business-facing showcase experience.",
    ])

    drawProject("3. Arulmathi Silks – E-commerce Website : ", [
      "Developed an E-commerce platform to showcase and manage textile products and saree collections.",
      "Built responsive product interfaces with intuitive navigation to enhance the online shopping experience.",
      "Implemented dynamic product management and essential e-commerce functionalities.",
      "Integrated backend services and database operations to support efficient product and application data management.",
      "Deployed and configured the production application using AWS S3, CloudFront, and Route 53 for hosting, content delivery, and domain management.",
    ])

    drawProject("4. Sky Power Switchgears – ERP Management System | In Development : ", [
      "Working on an ERP application designed for industrial switchgear business operations.",
      "Involved in defining business workflows and functional modules.",
      "Working on processes involving customer enquiries, engineering, Bill of Materials (BOM), material costing, and quotation management.",
      "Contributing to the development of business-oriented application functionality.",
    ])

    drawProject("5. Event Booking Application: ", [
      "Contributed to developing an event booking web application.",
      "Worked on responsive user interfaces and booking-related functionality.",
      "Participated in application feature development and implementation.",
    ])

    // EDUCATION
    y += 14
    drawPdfSectionHeading(ctx, "EDUCATION", padX, y, maxW)
    y += 38

    ctx.fillStyle = black
    ctx.font = `bold 19px ${SANS}`
    ctx.fillText("Dhirajlal Gandhi College of Technology", padX, y)
    ctx.textAlign = "right"
    ctx.fillText("Salem, Tamil Nadu", CW - padX, y)
    ctx.textAlign = "left"
    y += 28

    ctx.font = `italic 19px ${SANS}`
    ctx.fillText("BE. Computer Science and Engineering", padX, y)
    ctx.textAlign = "right"
    ctx.fillText("Academic Year 2022-2026", CW - padX, y)
    ctx.textAlign = "left"
    y += 34

    const eduLines: [string, string][] = [
      ["Concentrations:", "Software Development"],
      ["CGPA:", "8.1"],
      [
        "Related Coursework:",
        "Data Structures & Algorithms, Object-Oriented Programming, Computer Networks, Operating System, Database Management, Software Testing, Cyber Security and Web Development",
      ],
    ]
    for (const [k, v] of eduLines) {
      ctx.fillStyle = black
      ctx.beginPath()
      ctx.arc(padX + 14, y - 5, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.font = `bold 18.5px ${SANS}`
      ctx.fillText(k, padX + 28, y)
      const kw = ctx.measureText(k).width
      ctx.font = `18.5px ${SANS}`
      const firstLineMax = maxW - 32 - kw
      const words = v.split(" ")
      let firstLine = ""
      let restIdx = words.length
      for (let i = 0; i < words.length; i++) {
        const test = firstLine ? firstLine + " " + words[i] : words[i]
        if (ctx.measureText(test).width > firstLineMax && firstLine) {
          restIdx = i
          break
        }
        firstLine = test
      }
      ctx.fillText(" " + firstLine, padX + 30 + kw, y)
      y += 26
      if (restIdx < words.length) {
        for (const line of wrap(ctx, words.slice(restIdx).join(" "), maxW - 28)) {
          ctx.fillText(line, padX + 28, y)
          y += 26
        }
      }
    }
  }
}

function paintSheet(
  canvas: HTMLCanvasElement,
  s: PaperSheet,
  seed: number,
  img: HTMLImageElement | null,
  accentColor?: string,
) {
  const ctx = canvas.getContext("2d")!
  ctx.clearRect(0, 0, CW, CH)
  if (s.kind === "letter") paintLetter(ctx, s, seed)
  else if (s.kind === "photo") paintPhoto(ctx, s, seed, img)
  else if (s.kind === "resume") paintResume(ctx, s, seed)
  else paintTyped(ctx, s, seed)
}

function labelOf(s: PaperSheet) {
  if (s.label) return s.label
  if (s.kind === "letter") return "Handwritten letter" + (s.signature ? " from " + s.signature : "")
  if (s.kind === "photo") return "Photo print" + (s.caption ? ": " + s.caption : "")
  if (s.kind === "resume") return `Resume Page ${s.page}`
  return "Typed letter from " + s.letterhead
}

/* ------------------------------------------------------------------ */
/* Crumple geometry                                                   */
/* ------------------------------------------------------------------ */

const SEG_X = 88
const SEG_Y = 110
const HALF_DIAG = Math.hypot(ASPECT / 2, 0.5)
const C0 = 0.55
const R_BALL = (HALF_DIAG * C0) / (0.95 * Math.PI)

function crumpleGeometry(seed: number) {
  const g = new THREE.PlaneGeometry(ASPECT, 1, SEG_X, SEG_Y)
  const pos = g.attributes.position
  const n = pos.count
  const r = mulberry(seed)
  const hx = ASPECT / 2
  const hy = 0.5

  const folds = Array.from({ length: 22 }, () => {
    const a = r() * Math.PI * 2
    return {
      nx: Math.cos(a),
      ny: Math.sin(a),
      c: (r() - 0.5) * 0.9,
      amp: (r() * 2 - 1) * (0.4 + r() * 0.6),
    }
  })

  const ridges = Array.from({ length: 170 }, () => {
    const a = r() * Math.PI * 2
    return {
      px: (r() - 0.5) * ASPECT * 1.1,
      py: (r() - 0.5) * 1.1,
      nx: Math.cos(a),
      ny: Math.sin(a),
      w: 0.024 + r() * 0.04,
      len: 0.06 + r() * 0.28,
      amp: r() * 2 - 1,
    }
  })

  const planes = (count: number, spread: number) =>
    Array.from({ length: count }, () => {
      const z = r() * 2 - 1
      const a = r() * Math.PI * 2
      const s = Math.sqrt(1 - z * z)
      return {
        x: s * Math.cos(a),
        y: s * Math.sin(a),
        z,
        c: (r() - 0.5) * spread,
        amp: r() * 2 - 1,
      }
    })
  const facetSets = [planes(10, 1.2), planes(60, 1.6), planes(170, 1.9)]

  const dir = new Float32Array(n * 2)
  const qBall = new Float32Array(n * 2)
  const layer = new Float32Array(n)
  const fold = new Float32Array(n)
  const crink = new Float32Array(n)
  const ball = new Float32Array(n)
  const ballSets = facetSets.map(() => new Float32Array(n))
  const delay = new Float32Array(n)
  const jit = new Float32Array(n * 2)

  for (let i = 0; i < n; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const L = Math.hypot(x, y)
    dir[i * 2] = L > 1e-6 ? x / L : 1
    dir[i * 2 + 1] = L > 1e-6 ? y / L : 0

    const a = x / hx
    const b = y / hy
    let rd = 0
    let phi = 0
    if (a * a > b * b) {
      rd = a
      phi = (Math.PI / 4) * (b / a)
    } else if (b !== 0) {
      rd = b
      phi = Math.PI / 2 - (Math.PI / 4) * (a / b)
    }
    qBall[i * 2] = rd * Math.cos(phi)
    qBall[i * 2 + 1] = rd * Math.sin(phi)
    delay[i] = Math.abs(rd)

    let f = 0
    for (const k of folds) f += k.amp * Math.abs(x * k.nx + y * k.ny - k.c)
    fold[i] = f
    let c = 0
    for (const k of ridges) {
      const d = (x - k.px) * k.nx + (y - k.py) * k.ny
      const al = (x - k.px) * -k.ny + (y - k.py) * k.nx
      const win = 1 - (al / k.len) ** 2
      if (win > 0) c += k.amp * Math.max(0, 1 - Math.abs(d) / k.w) * win
    }
    crink[i] = c
  }

  const tri = (v: number) => 1 - 4 * Math.abs((((v + 0.25) % 1) + 1) % 1 - 0.5)
  const saw = (v: number) => {
    const f = ((v % 1) + 1) % 1
    return f < 0.8 ? -1 + (f / 0.8) * 2 : 1 - ((f - 0.8) / 0.2) * 2
  }
  const pleats = Array.from({ length: 22 }, () => {
    const a = r() * Math.PI * 2
    const lam = 0.045 + r() * 0.16
    const turn = (r() - 0.5) * 1.0
    return {
      mx: Math.cos(a),
      my: Math.sin(a),
      nx: Math.cos(a + turn),
      ny: Math.sin(a + turn),
      lam,
      amp: lam * (0.04 + r() * 0.05),
      ph: r(),
    }
  })

  const surf = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) {
    const qx0 = qBall[i * 2]
    const qy0 = qBall[i * 2 + 1]
    surf[i * 2] = qx0
    surf[i * 2 + 1] = qy0
    let wx = 0
    let wy = 0
    let h = 0
    for (const k of pleats) {
      const v = (qx0 * k.mx + qy0 * k.my) / k.lam + k.ph
      const t = saw(v)
      wx += k.amp * k.nx * t
      wy += k.amp * k.ny * t
      h += (k.amp / k.lam) * tri(v + 0.25)
    }
    qBall[i * 2] = qx0 + wx
    qBall[i * 2 + 1] = qy0 + wy
    layer[i] = h
  }

  for (let i = 0; i < n; i++) {
    const qx = surf[i * 2]
    const qy = surf[i * 2 + 1]
    const qd = Math.hypot(qx, qy)
    const th = qd * 0.95 * Math.PI
    const sx = qd > 1e-6 ? (Math.sin(th) * qx) / qd : 0
    const sy = qd > 1e-6 ? (Math.sin(th) * qy) / qd : 0
    const sz = Math.cos(th)
    facetSets.forEach((set, j) => {
      let hb = 0
      for (const k of set) hb += k.amp * Math.abs(sx * k.x + sy * k.y + sz * k.z - k.c)
      ballSets[j][i] = hb
    })
  }

  for (let i = 0; i < n * 2; i++) qBall[i] *= HALF_DIAG

  const norm = (arr: Float32Array) => {
    let mean = 0
    for (let i = 0; i < n; i++) mean += arr[i]
    mean /= n
    let max = 1e-6
    for (let i = 0; i < n; i++) max = Math.max(max, Math.abs(arr[i] - mean))
    for (let i = 0; i < n; i++) arr[i] = (arr[i] - mean) / max
  }
  norm(fold)
  norm(crink)
  norm(layer)
  ballSets.forEach(norm)

  for (let i = 0; i < n; i++) {
    ball[i] = ballSets[0][i] * 0.8 + ballSets[1][i] * 0.45 + ballSets[2][i] * 0.2
  }
  const crease = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    crease[i] = fold[i] * 0.65 + crink[i] * 0.45
    delay[i] = Math.min(
      1,
      Math.max(0, delay[i] * 0.78 + (0.5 + layer[i] * 0.5) * 0.1 + (0.5 - crease[i] * 0.5) * 0.12),
    )
    jit[i * 2] = dir[i * 2 + 1] * crink[i] + dir[i * 2] * fold[i] * 0.4
    jit[i * 2 + 1] = -dir[i * 2] * crink[i] + dir[i * 2 + 1] * fold[i] * 0.4
  }

  g.setAttribute("aQBall", new THREE.BufferAttribute(qBall, 2))
  g.setAttribute("aLayer", new THREE.BufferAttribute(layer, 1))
  g.setAttribute("aCrease", new THREE.BufferAttribute(crease, 1))
  g.setAttribute("aBall", new THREE.BufferAttribute(ball, 1))
  g.setAttribute("aDelay", new THREE.BufferAttribute(delay, 1))
  g.setAttribute("aJit", new THREE.BufferAttribute(jit, 2))
  return g
}

const SHEET_VERT = /* glsl */ `
uniform float uT;
uniform float uK;
uniform float uRB;
uniform vec2 uSquash;
attribute vec2 aQBall;
attribute float aLayer;
attribute float aCrease;
attribute float aBall;
attribute float aDelay;
attribute vec2 aJit;
varying vec2 vUv;
varying vec3 vWorld;
varying float vBallness;
varying float vCrease;
void main() {
  const float SPREAD = 0.38;
  float p = clamp(uT * (1.0 + SPREAD) - aDelay * SPREAD, 0.0, 1.0);
  float u = 1.0 - (1.0 - p) * (1.0 - p);
  float relax = smoothstep(0.42, 1.0, uT);
  float c = mix(mix(${C0.toFixed(3)}, 0.9, smoothstep(0.04, 0.8, p)), 1.0, relax);
  float k = uK * pow(1.0 - u, 2.2);
  vec2 q = mix(aQBall, position.xy, u);
  float L = length(q) * c;
  vec2 dir = q / max(length(q), 1e-6);
  float th = min(L * k, 3.1);
  vec3 P = k > 1e-4 ? vec3(dir * sin(th) / k, (cos(th) - 1.0) / k) : vec3(dir * L, -0.5 * L * L * k);
  vec3 N = vec3(dir * sin(th), cos(th));
  float ballness = pow(1.0 - u, 1.5);
  float aw = mix(0.22 * uRB, 0.065, smoothstep(0.0, 0.45, p));
  aw = mix(aw, 0.0055, relax);
  P += N * (aBall * 0.36 * uRB * ballness + aLayer * 0.09 * uRB * ballness + aCrease * aw);
  P.xy += aJit * 0.022 * (1.0 - relax) * (1.0 - ballness * 0.7);
  P.z += uRB * (1.0 - u);
  P.xy *= mix(uSquash, vec2(1.0), u);
  vBallness = ballness;
  vCrease = mix(aCrease, aBall, ballness);
  vUv = uv;
  vec4 w = modelMatrix * vec4(P, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

const SHEET_FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uBack;
uniform float uAlpha;
uniform float uGloss;
uniform vec3 uCam;
varying vec2 vUv;
varying vec3 vWorld;
varying float vBallness;
varying float vCrease;
void main() {
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  vec3 V = normalize(uCam - vWorld);
  if (dot(n, V) < 0.0) n = -n;
  vec3 tex = texture2D(uMap, vUv).rgb;
  vec3 base = gl_FrontFacing ? tex : mix(uBack, tex, 0.16);
  vec3 L = normalize(vec3(-0.38, 0.5, 0.78));
  float ndl = dot(n, L);
  float diff = clamp((ndl + 0.18) / 1.18, 0.0, 1.0);
  float hemi = 0.5 + 0.5 * n.y;
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(n, H), 0.0), 48.0) * uGloss;
  float ao = mix(1.0, 0.84 + 0.16 * smoothstep(-0.8, 0.5, vCrease), vBallness);
  float rim = mix(1.0, 0.9 + 0.1 * clamp(dot(n, V), 0.0, 1.0), vBallness);
  vec3 col = base * (0.56 + 0.5 * diff + 0.04 * hemi) * ao * rim + spec;
  gl_FragColor = vec4(col, uAlpha);
}
`

const SHADOW_VERT = /* glsl */ `
uniform vec2 uSize;
varying vec2 vP;
void main() {
  vP = position.xy * uSize;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 0.0, 1.0);
}
`

const SHADOW_FRAG = /* glsl */ `
uniform vec2 uHalf;
uniform float uRad;
uniform vec4 uC;
uniform vec4 uA;
uniform float uAlpha;
varying vec2 vP;
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  float dc = box(vP - uC.xy, uHalf, uRad);
  float da = box(vP - uA.xy, uHalf, uRad);
  float a = uC.w * (1.0 - smoothstep(-uC.z * 0.6, uC.z, dc)) + uA.w * (1.0 - smoothstep(-uA.z * 0.5, uA.z, da));
  gl_FragColor = vec4(0.16, 0.12, 0.08, a * uAlpha);
}
`

/* ------------------------------------------------------------------ */
/* Engine                                                             */
/* ------------------------------------------------------------------ */

type SheetState = {
  t: number
  drop: number
  hop: number
  fade: number
  tiltX: number
  tiltY: number
  shown: boolean
}

type Engine = {
  target: (i: number) => void
  tilt: (i: number, nx: number, ny: number) => void
  layout: (l: StageLayout, W: number, H: number) => void
  dispose: () => void
}

function createEngine(
  host: HTMLDivElement,
  sheets: PaperSheet[],
  canvases: HTMLCanvasElement[],
  reduced: boolean,
  stepThrough: boolean,
): Engine | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: false })
  } catch {
    return null
  }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.autoClear = false
  renderer.setClearColor(0x000000, 0)

  const el = renderer.domElement
  el.style.position = "absolute"
  el.style.inset = "0"
  el.style.width = "100%"
  el.style.height = "100%"
  el.style.pointerEvents = "none"
  host.appendChild(el)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(24, 1, 10, 20000)
  const aniso = renderer.capabilities.getMaxAnisotropy()

  const items = sheets.map((s, i) => {
    const seed = 1013 + i * 7919
    const r = mulberry(seed + 5)
    const tex = new THREE.CanvasTexture(canvases[i])
    tex.colorSpace = THREE.NoColorSpace
    tex.anisotropy = aniso
    tex.generateMipmaps = true
    tex.minFilter = THREE.LinearMipmapLinearFilter

    const uniforms = {
      uT: { value: 0 },
      uK: { value: 1 / R_BALL },
      uRB: { value: R_BALL },
      uSquash: { value: new THREE.Vector2(0.96 + r() * 0.08, 1.04 + r() * 0.12) },
      uMap: { value: tex as THREE.Texture },
      uBack: {
        value: new THREE.Color(
          s.kind === "photo" ? "#f4f2ec" : s.paper ?? "#efe8da",
        ),
      },
      uAlpha: { value: 1 },
      uGloss: { value: s.kind === "photo" ? 0.22 : 0.05 },
      uCam: { value: new THREE.Vector3() },
    }

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: SHEET_VERT,
      fragmentShader: SHEET_FRAG,
      side: THREE.DoubleSide,
      transparent: reduced,
    })

    const mesh = new THREE.Mesh(crumpleGeometry(seed), mat)
    mesh.frustumCulled = false
    scene.add(mesh)

    const su = {
      uSize: { value: new THREE.Vector2(1, 1) },
      uHalf: { value: new THREE.Vector2(1, 1) },
      uRad: { value: 1 },
      uC: { value: new THREE.Vector4() },
      uA: { value: new THREE.Vector4() },
      uAlpha: { value: 1 },
    }

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms: su,
        vertexShader: SHADOW_VERT,
        fragmentShader: SHADOW_FRAG,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    )
    shadow.renderOrder = -10
    shadow.frustumCulled = false
    scene.add(shadow)

    const state: SheetState = {
      t: 0,
      drop: reduced || (stepThrough && i > 0) ? 0 : 1,
      hop: 0,
      fade: 0,
      tiltX: 0,
      tiltY: 0,
      shown: reduced,
    }
    const rest = {
      rx: (r() - 0.5) * 0.8,
      ry: (r() - 0.5) * 0.8,
      rz: (r() - 0.5) * Math.PI * 1.6,
      fz: (r() - 0.5) * 0.035,
      side: r() < 0.5 ? -1 : 1,
    }
    return { mesh, mat, uniforms, shadow, su, tex, state, rest }
  })

  let L: StageLayout | null = null
  let W = 1
  let H = 1
  let raf = 0
  let running = true
  const start = performance.now()

  const frame = () => {
    raf = requestAnimationFrame(frame)
    if (!running || !L) return
    const time = (performance.now() - start) / 1000
    renderer.clear()
    let top = -1
    let topT = 0.0005

    items.forEach((it, i) => {
      if (stepThrough && i > 0 && it.state.t < 0.001) {
        it.mesh.visible = false
        it.shadow.visible = false
        return
      }
      const { state: s, rest, mesh, uniforms, su } = it
      const lay = L!
      const b = lay.balls[i]
      const o = lay.open[i]
      const e = s.t
      const Hs = lay.sheet.h
      const lift = Math.sin(Math.PI * e) * 0.14 * Hs
      const ballScale = lay.ball / (2 * R_BALL * 1.12)
      const grow = Math.min(1, Math.max(0, (e - 0.2) / 0.72))
      const scale = reduced
        ? s.fade > 0.5
          ? Hs
          : ballScale
        : ballScale + (Hs - ballScale) * grow * grow * (3 - 2 * grow)
      const idle = reduced ? 0 : 1 - e
      const bx = b.x + rest.side * s.drop * 90
      const by = b.y - s.drop * 30
      mesh.position.set(
        bx + (o.x - bx) * e - W / 2,
        H / 2 - (by + (o.y - by) * e),
        lift + s.drop * 620 + s.hop * 26,
      )
      mesh.scale.setScalar(scale)
      mesh.rotation.set(
        rest.rx * (1 - e) +
          Math.sin(Math.PI * e) * 0.32 * rest.side +
          s.tiltX * e +
          Math.sin(time * 0.5 + i * 1.7) * 0.03 * idle,
        rest.ry * (1 - e) + s.tiltY * e + Math.cos(time * 0.4 + i) * 0.04 * idle,
        (rest.rz + s.drop * 2.6 * rest.side) * (1 - e) + rest.fz * e,
      )
      uniforms.uT.value = reduced ? 0 : e
      uniforms.uAlpha.value = reduced ? 1 - s.fade : 1
      uniforms.uCam.value.copy(camera.position)
      mesh.visible = s.shown && uniforms.uAlpha.value > 0.002

      const D = lay.ball
      const k = reduced ? 0 : e * e * (3 - 2 * e)
      const kr = reduced ? 0 : Math.max(0, (e - 0.55) / 0.45) ** 2
      const hw = D * 0.4 + (lay.sheet.w / 2 - D * 0.4) * k
      const hh = D * 0.43 + (lay.sheet.h / 2 - D * 0.43) * k
      const air = lift / Hs + s.drop * 0.9 + s.hop * 0.08
      su.uHalf.value.set(hw, hh)
      su.uRad.value = Math.min(hw, hh) * (1 - kr) + 4 * kr
      su.uC.value.set(
        D * 0.05 + (2 - D * 0.05) * k + air * 40,
        -(D * 0.08 + (4 - D * 0.08) * k) - air * 50,
        D * 0.09 + (3 - D * 0.09) * k + air * 60,
        (0.46 - 0.2 * k) * (1 - Math.min(1, air * 1.6)),
      )
      su.uA.value.set(
        D * 0.12 + (6 - D * 0.12) * k + air * 70,
        -(D * 0.17 + (14 - D * 0.17) * k) - air * 90,
        D * 0.3 + (28 - D * 0.3) * k + air * 120,
        (0.22 - 0.05 * k) * (1 - Math.min(0.85, air * 1.4)),
      )
      const ext = Math.max(hw, hh) * 2 + 400
      su.uSize.value.set(ext, ext)
      su.uAlpha.value = s.shown ? 1 : 0
      it.shadow.position.set(mesh.position.x, mesh.position.y, 0)
      it.shadow.visible = s.shown
      if (s.t > topT) {
        topT = s.t
        top = i
      }
    })

    if (reduced) top = -1
    const meshVis = items.map((it) => it.mesh.visible)
    const shadeVis = items.map((it) => it.shadow.visible)
    const pass = (m: (i: number) => boolean, sh: boolean) => {
      items.forEach((it, i) => {
        it.mesh.visible = meshVis[i] && m(i)
        it.shadow.visible = shadeVis[i] && sh
      })
      renderer.render(scene, camera)
    }
    pass(() => false, true)
    pass((i) => i !== top, false)
    if (top >= 0) {
      renderer.clearDepth()
      pass((i) => i === top, false)
    }
  }
  raf = requestAnimationFrame(frame)

  const st = ScrollTrigger.create({
    trigger: host,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => {
      running = self.isActive
    },
  })

  function intro() {
    const play = () => {
      const tl = gsap.timeline()
      items.forEach((it, i) => {
        if (stepThrough && i > 0) return
        const at = i * 0.16
        tl.call(
          () => {
            it.state.shown = true
          },
          undefined,
          at,
        )
        tl.to(it.state, { drop: 0, duration: 0.72, ease: "power2.in" }, at)
        tl.to(it.state, { hop: 1, duration: 0.16, ease: "power1.out" }, at + 0.72)
        tl.to(it.state, { hop: 0, duration: 0.22, ease: "power1.in" }, at + 0.88)
      })
      const first = items[0]
      if (first) {
        tl.to(
          first.state,
          { t: 0.12, duration: 0.55, ease: "sine.inOut", yoyo: true, repeat: 1 },
          "+=0.25",
        )
      }
    }
    ScrollTrigger.create({ trigger: host, start: "top 95%", once: true, onEnter: play })
  }

  return {
    target(i) {
      items.forEach((it, j) => {
        const to = j === i ? 1 : 0
        if (j === i) it.state.shown = true
        if (reduced) {
          gsap.to(it.state, { fade: to, duration: 0.45, ease: "sine.inOut", overwrite: "auto" })
          return
        }
        const d = Math.abs(it.state.t - to)
        if (d < 1e-4) return
        gsap.to(it.state, {
          t: to,
          duration: (to ? 1.05 : 0.85) * Math.max(0.45, d),
          ease: to ? "power2.inOut" : "power3.inOut",
          overwrite: "auto",
        })
        if (!to) gsap.to(it.state, { tiltX: 0, tiltY: 0, duration: 0.5, overwrite: "auto" })
      })
    },
    tilt(i, nx, ny) {
      const it = items[i]
      if (!it || reduced) return
      gsap.to(it.state, {
        tiltX: -ny * 0.07,
        tiltY: nx * 0.09,
        duration: 0.6,
        ease: "power2.out",
        overwrite: "auto",
      })
    },
    layout(l, w, h) {
      const first = !L
      L = l
      W = w
      H = h
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.position.set(0, 0, h / 2 / Math.tan(THREE.MathUtils.degToRad(12)))
      camera.near = 10
      camera.far = camera.position.z * 4
      camera.updateProjectionMatrix()
      if (first && !reduced) intro()
    },
    dispose() {
      cancelAnimationFrame(raf)
      st.kill()
      items.forEach((it) => {
        gsap.killTweensOf(it.state)
        it.mesh.geometry.dispose()
        it.mat.dispose()
        it.tex.dispose()
        it.shadow.geometry.dispose()
        ;(it.shadow.material as THREE.Material).dispose()
      })
      renderer.dispose()
      el.remove()
    },
  }
}

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger)

export function CrumpledPaperReveal({
  sheets = DEFAULT_SHEETS,
  height = "100svh",
  hint = "Hover a page to smooth it out · click to keep it open",
  stepThrough = false,
  activeIndex,
  onActiveIndexChange,
  accentColor = "#800020",
  className = "",
}: CrumpledPaperRevealProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const glRef = React.useRef<HTMLDivElement>(null)
  const engineRef = React.useRef<Engine | null>(null)
  const pinnedRef = React.useRef(false)
  const paintedRef = React.useRef<HTMLCanvasElement[]>([])
  const [layout, setLayout] = React.useState<StageLayout | null>(null)
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(-1)
  const open = activeIndex !== undefined ? activeIndex : uncontrolledOpen
  const setOpen = React.useCallback(
    (next: number | ((prev: number) => number)) => {
      if (activeIndex !== undefined) {
        const val = typeof next === "function" ? next(activeIndex) : next
        onActiveIndexChange?.(val)
      } else {
        setUncontrolledOpen((prev) => {
          const val = typeof next === "function" ? next(prev) : next
          onActiveIndexChange?.(val)
          return val
        })
      }
    },
    [activeIndex, onActiveIndexChange],
  )
  const [mode, setMode] = React.useState<"gl" | "reduced" | "flat">("gl")
  const [ready, setReady] = React.useState(false)
  const [touched, setTouched] = React.useState(false)
  const uid = React.useId().replace(/:/g, "")

  const key = JSON.stringify(sheets) + "|" + String(stepThrough) + "|" + accentColor

  React.useEffect(() => {
    const root = rootRef.current
    const host = glRef.current
    if (!root || !host) return
    let disposed = false
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const canvases = sheets.map(() => {
      const c = document.createElement("canvas")
      c.width = CW
      c.height = CH
      return c
    })
    let engine: Engine | null = null
    let ro: ResizeObserver | null = null

    const images = sheets.map((s) => {
      if (s.kind !== "photo" || !s.image) return Promise.resolve(null)
      return new Promise<HTMLImageElement | null>((res) => {
        const img = new Image()
        if (!s.image!.startsWith("data:")) img.crossOrigin = "anonymous"
        img.onload = () => res(img)
        img.onerror = () => res(null)
        img.src = s.image!
      })
    })

    Promise.all([
      typeof document !== "undefined" ? document.fonts.ready : Promise.resolve(),
      Promise.all(images),
    ]).then(([, imgs]) => {
      if (disposed) return
      sheets.forEach((s, i) => paintSheet(canvases[i], s, 1013 + i * 7919, imgs[i], accentColor))
      paintedRef.current = canvases
      engine = createEngine(host, sheets, canvases, reduced, stepThrough)
      engineRef.current = engine
      const m = engine ? (reduced ? "reduced" : "gl") : "flat"
      setMode(m)

      const place = () => {
        const r = root.getBoundingClientRect()
        if (r.width < 2 || r.height < 2) return
        const l = layoutStage(r.width, r.height, sheets.length, ASPECT, stepThrough)
        engine?.layout(l, r.width, r.height)
        setLayout(l)
      }
      place()
      ro = new ResizeObserver(place)
      ro.observe(root)
      setReady(true)
    })

    return () => {
      disposed = true
      ro?.disconnect()
      engine?.dispose()
      engineRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  React.useEffect(() => {
    engineRef.current?.target(open)
  }, [open, mode])

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        pinnedRef.current = false
        setOpen(-1)
      }
    }
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null
      if (t && t.closest("[data-cpr-sheet]") && rootRef.current?.contains(t)) return
      if (t && t.closest("[data-cpr-keep]")) return
      pinnedRef.current = false
      setOpen(-1)
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("pointerdown", onDown)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("pointerdown", onDown)
    }
  }, [setOpen])

  const show = (i: number) => {
    setOpen(i)
    if (i >= 0) setTouched(true)
  }

  return (
    <div
      ref={rootRef}
      className={"relative isolate w-full overflow-hidden bg-[#f4efef] " + className}
      style={{ height }}
    >
      {/* Desk: soft window light from the top left and a fine paper tooth. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-100"
        style={{
          background:
            "radial-gradient(120% 90% at 18% 8%, rgba(255,255,255,0.75), rgba(255,255,255,0) 55%), radial-gradient(120% 120% at 85% 110%, rgba(128,0,32,0.06), rgba(128,0,32,0) 60%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.25] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.4 0 0 0 0 0.33 0 0 0 0.35 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div ref={glRef} aria-hidden className="absolute inset-0" />

      {/* Reduced motion and no-WebGL: the flat sheet crossfades in. */}
      {mode !== "gl" &&
        layout &&
        sheets.map((_, i) => {
          const isOpen = open === i
          const o = layout.open[i]
          const b = layout.balls[i]
          const flatBall = mode === "flat" && !isOpen
          const w = flatBall ? layout.ball * 0.8 : layout.sheet.w
          const h = flatBall ? layout.ball : layout.sheet.h
          const cx = flatBall ? b.x : o.x
          const cy = flatBall ? b.y : o.y
          return (
            <canvas
              key={i}
              aria-hidden
              ref={(c) => {
                const src = paintedRef.current[i]
                if (c && src && !c.dataset.painted) {
                  c.getContext("2d")?.drawImage(src, 0, 0, c.width, c.height)
                  c.dataset.painted = "1"
                }
              }}
              width={CW / 2}
              height={CH / 2}
              className="pointer-events-none absolute shadow-[0_18px_40px_-18px_rgba(40,30,20,0.55)] transition-opacity duration-500 ease-out motion-reduce:duration-300"
              style={{
                left: cx - w / 2,
                top: cy - h / 2,
                width: w,
                height: h,
                maxWidth: "none",
                opacity: ready && (isOpen || (mode === "flat" && (!stepThrough || i === 0))) ? 1 : 0,
                zIndex: isOpen ? 15 : 5,
                transform: flatBall ? `rotate(${i % 2 ? 6 : -5}deg)` : undefined,
              }}
            />
          )
        })}

      {layout &&
        sheets.map((s, i) => {
          if (stepThrough && open === -1 && i > 0) return null
          if (stepThrough && open >= 0 && open !== i) return null
          const isOpen = open === i
          const b = layout.balls[i]
          const o = layout.open[i]
          const rect = isOpen
            ? {
                x: o.x - layout.sheet.w / 2,
                y: o.y - layout.sheet.h / 2,
                w: layout.sheet.w,
                h: layout.sheet.h,
              }
            : {
                x: b.x - layout.ball * 0.55,
                y: b.y - layout.ball * 0.6,
                w: layout.ball * 1.1,
                h: layout.ball * 1.2,
              }
          return (
            <button
              key={i}
              type="button"
              data-cpr-sheet=""
              aria-label={labelOf(s)}
              aria-expanded={isOpen}
              aria-controls={uid + "-" + i}
              className={
                "absolute cursor-pointer appearance-none border-0 bg-transparent p-0 outline-none " +
                (isOpen ? "rounded-[3px] " : "rounded-full ") +
                "focus-visible:ring-1 focus-visible:ring-[#800020]/35 focus-visible:ring-offset-8 focus-visible:ring-offset-transparent motion-reduce:transition-none"
              }
              style={{
                left: rect.x,
                top: rect.y,
                width: rect.w,
                height: rect.h,
                zIndex: isOpen ? 20 : 10,
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && !pinnedRef.current) show(i)
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse" && !pinnedRef.current && open === i) {
                  setOpen(-1)
                }
              }}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse" || open !== i) return
                const r = e.currentTarget.getBoundingClientRect()
                engineRef.current?.tilt(
                  i,
                  ((e.clientX - r.left) / r.width) * 2 - 1,
                  ((e.clientY - r.top) / r.height) * 2 - 1,
                )
              }}
              onFocus={() => {
                if (!stepThrough && !pinnedRef.current) show(i)
              }}
              onBlur={() => {
                if (!stepThrough && !pinnedRef.current) setOpen((v) => (v === i ? -1 : v))
              }}
              onClick={() => {
                if (stepThrough) {
                  if (open === -1) {
                    pinnedRef.current = true
                    show(0)
                  } else if (open === 0 && !pinnedRef.current) {
                    // Opened via hover: first tap pins Page 1 open, or if already open via hover, advance to Page 2
                    pinnedRef.current = true
                    show(1)
                  } else if (open + 1 < sheets.length) {
                    pinnedRef.current = true
                    show(open + 1)
                  } else {
                    pinnedRef.current = false
                    setOpen(-1)
                  }
                  return
                }
                if (open === i && pinnedRef.current) {
                  pinnedRef.current = false
                  setOpen(-1)
                } else {
                  pinnedRef.current = true
                  show(i)
                }
              }}
            />
          )
        })}

      {/* The words on every sheet, as real text for accessibility. */}
      {sheets.map((s, i) => (
        <article key={i} id={uid + "-" + i} className="sr-only">
          <h3>{labelOf(s)}</h3>
          {s.kind === "photo" ? (
            <p>{[s.alt, s.caption, s.date].filter(Boolean).join(". ")}</p>
          ) : s.kind === "resume" ? (
            <p>Roshini G — Junior Web Application Developer — Resume Page {s.page}</p>
          ) : (
            <>
              {s.kind === "typed" && <p>{[s.letterhead, s.tagline].filter(Boolean).join(", ")}</p>}
              {s.date && <p>{s.date}</p>}
              {s.greeting && <p>{s.greeting}</p>}
              {s.body.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
              {s.closing && <p>{s.closing}</p>}
              {s.signature && <p>{s.signature}</p>}
              {s.kind === "typed" && s.signer && <p>{s.signer}</p>}
              {s.kind === "typed" && s.stamp && (
                <p>Stamped: {[s.stamp.text, s.stamp.date].filter(Boolean).join(" ")}</p>
              )}
            </>
          )}
        </article>
      ))}

      {hint !== false && (
        <p
          aria-hidden
          className={
            "pointer-events-none absolute inset-x-0 bottom-[max(1.25rem,4%)] text-center text-[13px] italic tracking-[0.02em] text-[#800020]/75 transition-opacity duration-700 motion-reduce:transition-none " +
            (ready && !touched ? "opacity-100 delay-[1000ms]" : "opacity-0")
          }
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          <span className="hidden sm:inline">{hint}</span>
          <span className="sm:hidden">Tap the paper</span>
        </p>
      )}
    </div>
  )
}

export default CrumpledPaperReveal

