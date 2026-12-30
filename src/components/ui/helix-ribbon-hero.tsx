"use client"
import * as React from "react"
import { InteractiveCharacterSprite } from "./interactive-character-sprite"
import selectedWorkSpriteMeta from "../../../public/images/selected-work-sprite.json"
import { OpenedProjectFolder } from "./project-folder-details"
import type { ProjectTechBadge } from "@/data/projects"
/**
 * HelixRibbonHero — a portfolio hero on a flat colour field. The name lands
 * letter by letter beside a small portrait; scrolling pulls the two lines of
 * the name apart while a ribbon of project screenshots, bent around a helix,
 * rises through the screen and spins past. When it has gone, the first six
 * projects drop into a captioned grid.
 *
 * The section pins its stage for "screens" screen heights of scroll. "height"
 * is the stage height and must be a definite length (default 100svh).
 * autoPlay (off by default) runs the scroll story on a loop for an unattended
 * preview; the first wheel, touch, key or scroll hands control back.
 */
export type HelixProject = {
  /** Screenshot, about 3:2. */
  src: string
  /** Caption under the card in the closing grid. */
  title: string
  url?: string
  category?: string
  status?: string
  summary?: string
  tech?: ProjectTechBadge[]
  highlights?: string[]
}
export interface HelixRibbonHeroProps {
  /** Stage height. Must be a definite length. */
  height?: string
  /** Screen heights of scroll the story takes. */
  screens?: number
  /** First line of the headline. */
  greeting?: string
  /** Second line, set under the first. */
  name?: string
  portrait?: string
  portraitAlt?: string
  /** Up to twelve ride the ribbon; the first six fill the closing grid. */
  projects?: HelixProject[]
  brand?: string
  links?: { label: string; href: string }[]
  cta?: { label: string; href: string }
  /** Small label beside the headline. */
  count?: string
  bio?: string
  scrollHint?: string
  /** Field colour. */
  background?: string
  /** Type colour. */
  foreground?: string
  autoPlay?: boolean
  /** Google Fonts stylesheet, or null to bring your own Anton and Inter Tight. */
  fontHref?: string | null
  className?: string
  showNav?: boolean
  variant?: "default" | "editorial"
}
const FONT_HREF = "https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@500;600;700&display=swap"
const IMG = "https://kedhar-components.pages.dev/helix-ribbon-hero/"
const DEFAULT_PROJECTS: HelixProject[] = [
  { src: IMG + "client-01.webp", title: "Client 01" },
  { src: IMG + "client-02.webp", title: "Client 02" },
  { src: IMG + "client-03.webp", title: "Client 03" },
  { src: IMG + "client-04.webp", title: "Client 04" },
  { src: IMG + "client-05.webp", title: "Client 05" },
  { src: IMG + "client-06.webp", title: "Client 06" },
  { src: IMG + "client-07.webp", title: "Client 07" },
  { src: IMG + "client-08.webp", title: "Client 08" },
  { src: IMG + "client-09.webp", title: "Index" },
  { src: IMG + "client-10.webp", title: "Journal" },
  { src: IMG + "client-11.webp", title: "Studio" },
  { src: IMG + "client-12.webp", title: "Archive" },
]
const DEFAULT_LINKS = [
  { label: "Home", href: "#" },
  { label: "Services", href: "#" },
  { label: "About", href: "#" },
  { label: "Contact", href: "mailto:kedhareswer.12110626@gmail.com" },
]
// #region motion
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
/** 0 before a, 1 after b, linear between. */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
export const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t)
/** Scroll windows of the story, 0 to 1 over the pin. */
export const PHASE = {
  bio: [0, 0.06],
  split: [0.08, 0.36],
  helix: [0.02, 0.62],
  grid: [0.53, 0.63],
  gridStagger: 0.026,
  gridScroll: [0.8, 1],
  /** reduced motion: fades in place instead */
  calmOut: [0.04, 0.2],
  calmIn: [0.42, 0.58],
}
/** Cards per helix turn, and the turn's rise in card heights. */
export const HELIX = { perTurn: 7, slices: 4, pitch: 1.34, tiltZ: -17, tiltX: -9 }
/** Headline lines slide apart: line one right, line two left, by this fraction of the width. */
export function headline(p: number) {
  const t = easeInOut(seg(p, PHASE.split[0], PHASE.split[1]))
  return { l1: t, l2: -t, gone: t >= 1 }
}
/** Where the ribbon is: rise 0 = hidden below, 1 = gone above; spin in radians. */
export function helix(p: number) {
  const t = seg(p, PHASE.helix[0], PHASE.helix[1])
  return { rise: easeSine(t) * 0.35 + t * 0.65, spin: -0.85 * Math.PI + t * 2.1 * Math.PI, t }
}
/** Landing progress of grid card i. */
export function gridCard(p: number, i: number) {
  const a = PHASE.grid[0] + i * PHASE.gridStagger
  return easeOut(seg(p, a, a + (PHASE.grid[1] - PHASE.grid[0])))
}
export function gridScroll(p: number) {
  return easeInOut(seg(p, PHASE.gridScroll[0], PHASE.gridScroll[1]))
}
/** Autoplay: play forward, hold on the grid, rewind, rest on the hero, repeat. */
export const AUTO = { play: 10000, hold: 2400, rewind: 3400, rest: 1600 }
export function autoProgress(ms: number) {
  const cycle = AUTO.play + AUTO.hold + AUTO.rewind + AUTO.rest
  const m = ((ms % cycle) + cycle) % cycle
  if (m < AUTO.play) return easeSine(m / AUTO.play)
  if (m < AUTO.play + AUTO.hold) return 1
  if (m < AUTO.play + AUTO.hold + AUTO.rewind) return 1 - easeSine((m - AUTO.play - AUTO.hold) / AUTO.rewind)
  return 0
}
// #endregion
const CSS = [
  ".hrh-root{position:relative;width:100%;isolation:isolate;background:var(--hrh-bg)}",
  ".hrh-root img{max-width:none;display:block}",
  ".hrh-stage{position:sticky;top:0;overflow:hidden;color:var(--hrh-fg);background:var(--hrh-bg);--hrh-g:clamp(16px,2.2vw,32px);font-family:'Inter Tight',ui-sans-serif,system-ui,sans-serif}",
  ".hrh-view{position:absolute;inset:0;perspective-origin:50% 50%}",
  ".hrh-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}",
  ".hrh-screw,.hrh-group{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d}",
  ".hrh-slice{position:absolute;left:0;top:0;transform-origin:0 0;background-repeat:no-repeat;backface-visibility:hidden}",
  ".hrh-line{position:absolute;left:0;top:0;white-space:nowrap;font-family:Anton,Impact,'Arial Narrow',sans-serif;font-weight:400;line-height:1;letter-spacing:-0.005em;text-transform:uppercase}",
  ".hrh-ch{display:inline-block}",
  ".hrh-port{position:absolute;left:0;top:0;overflow:hidden;background:#5B0018}",
  ".hrh-root:not([data-ready=true]) .hrh-view,.hrh-root:not([data-ready=true]) .hrh-count,.hrh-root:not([data-ready=true]) .hrh-fade{visibility:hidden}",
  ".hrh-root[data-ready=true] .hrh-ch{animation:hrh-rise .7s cubic-bezier(.2,.75,.2,1) both}",
  ".hrh-root[data-ready=true] .hrh-port{animation:hrh-port .8s cubic-bezier(.2,.75,.2,1) .32s both}",
  ".hrh-port img{width:100%;height:100%;object-fit:cover}",
  ".hrh-root[data-ready=true] .hrh-fade{animation:hrh-fade .7s ease-out .55s both}",
  ".hrh-nav{position:absolute;left:0;right:0;top:0;z-index:6;display:flex;align-items:center;justify-content:space-between;padding:var(--hrh-g);padding-top:calc(var(--hrh-g) * .7);padding-bottom:calc(var(--hrh-g) * .7);background:var(--hrh-bg);font-size:13px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;line-height:1}",
  ".hrh-nav a{color:inherit;text-decoration:none}",
  ".hrh-nav a:hover{opacity:.7}",
  ".hrh-links{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:.7em;white-space:nowrap}",
  ".hrh-links span{opacity:.75}",
  ".hrh-foot{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:var(--hrh-g)}",
  ".hrh-bio{margin:0;max-width:24em;font-size:clamp(14px,1.3vw,19px);font-weight:600;line-height:1.22;letter-spacing:-0.01em}",
  ".hrh-hint{font-size:13px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;line-height:1;white-space:nowrap}",
  ".hrh-count{position:absolute;left:0;top:0;z-index:3;font-size:13px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;line-height:1;white-space:nowrap}",
  ".hrh-grid{position:absolute;inset:0;z-index:5;pointer-events:none}",
  ".hrh-card{position:absolute;left:0;top:0;opacity:0}",
  ".hrh-card-img{position:relative;overflow:hidden;background:#FAF2F4}",
  ".hrh-card-img img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}",
  ".hrh-cap{display:flex;justify-content:space-between;padding-top:10px;font-size:12px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;line-height:1}",
  "@keyframes hrh-rise{from{transform:translateY(60%);filter:blur(12px);opacity:0}60%{opacity:1}to{transform:none;filter:blur(0);opacity:1}}",
  "@keyframes hrh-port{from{clip-path:inset(0 0 100% 0);filter:blur(8px)}to{clip-path:inset(0 0 0 0);filter:blur(0)}}",
  "@keyframes hrh-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}",
  "@media (max-width:719px){.hrh-links{display:none}}",
  "@media (prefers-reduced-motion:reduce){.hrh-root[data-ready=true] .hrh-ch,.hrh-root[data-ready=true] .hrh-port,.hrh-root[data-ready=true] .hrh-fade{animation:none}}",
].join("\n")
const px = (v: number) => v.toFixed(2) + "px"
const subscribeReduced = (cb: () => void) => {
  const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null
  mq?.addEventListener("change", cb)
  return () => mq?.removeEventListener("change", cb)
}
export default function HelixRibbonHero({
  height = "100dvh",
  screens = 5,
  greeting = "Hey, I'm",
  name = "Kedhar’",
  portrait = IMG + "portrait.webp",
  portraitAlt = "Portrait of Kedhareswer",
  projects = DEFAULT_PROJECTS,
  brand = "Kedhareswer",
  links = DEFAULT_LINKS,
  cta = { label: "Book a call", href: "mailto:kedhareswer.12110626@gmail.com" },
  count = "( 12 projects )",
  bio = "Kedhareswer is a designer and front-end developer making interfaces, identities and motion for Client 1, Client 2 and Client 3.",
  scrollHint = "Scroll down",
  background = "#800020",
  foreground = "#FFFFFF",
  autoPlay = false,
  fontHref = FONT_HREF,
  className,
  showNav = true,
  variant = "default",
}: HelixRibbonHeroProps) {
  const rootRef = React.useRef(null as HTMLElement | null)
  const stageRef = React.useRef(null as HTMLDivElement | null)
  const viewRef = React.useRef(null as HTMLDivElement | null)
  const groupRef = React.useRef(null as HTMLDivElement | null)
  const screwRef = React.useRef(null as HTMLDivElement | null)
  const l1Ref = React.useRef(null as HTMLDivElement | null)
  const l2Ref = React.useRef(null as HTMLDivElement | null)
  const portRef = React.useRef(null as HTMLDivElement | null)
  const countRef = React.useRef(null as HTMLDivElement | null)
  const footRef = React.useRef(null as HTMLDivElement | null)
  const gridRef = React.useRef(null as HTMLDivElement | null)
  const edLeftRef = React.useRef(null as HTMLDivElement | null)
  const edMidRef = React.useRef(null as HTMLDivElement | null)
  const edRightRef = React.useRef(null as HTMLDivElement | null)
  const edFootRef = React.useRef(null as HTMLDivElement | null)
  const edGridHeadRef = React.useRef(null as HTMLDivElement | null)
  // The ribbon's lower end leaves the screen last, while the grid lands, so
  // the grid's six sit at its upper end and are gone before their tiles arrive.
  const ribbon = projects.slice(0, 12).reverse()
  const tiles = variant === "editorial" ? projects.slice(0, 5) : projects.slice(0, 6)
  const [openFolderIdx, setOpenFolderIdx] = React.useState<number | null>(null)
  const [ready, setReady] = React.useState(false)
  const reduced = React.useSyncExternalStore(
    subscribeReduced,
    () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  )
  // Lay out once the faces are in (or after 2.5 s without them), so the
  // headline is measured once and its intro plays once.
  React.useEffect(() => {
    let live = true
    const go = () => live && setReady(true)
    const fonts = typeof document !== "undefined" ? document.fonts : undefined
    const t = window.setTimeout(go, 2500)
    if (fonts) {
      Promise.all([fonts.load("400 100px Anton"), fonts.load("700 13px 'Inter Tight'")])
        .catch(() => undefined)
        .then(go)
    } else go()
    return () => {
      live = false
      window.clearTimeout(t)
    }
  }, [])
  React.useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const view = viewRef.current
    const group = groupRef.current
    const screw = screwRef.current
    const l1 = l1Ref.current
    const l2 = l2Ref.current
    const port = portRef.current
    const countEl = countRef.current
    const foot = footRef.current
    const grid = gridRef.current
    if (!ready || !root || !stage || !view || !group || !screw || !l1 || !l2 || !port || !countEl || !foot || !grid) return
    const slices = Array.from(screw.children) as HTMLDivElement[]
    const cards = Array.from(grid.children) as HTMLDivElement[]
    const n = ribbon.length
    const S = HELIX.slices
    // ---- layout, redone on resize and when the fonts land ----
    const L = {
      W: 0, H: 0, R: 0, cw: 0, ch: 0, pitch: 0, dTheta: 0, persp: 0, zHead: 0,
      l1x: 0, l2x: 0, cols: 3, slot: [] as { x: number; y: number }[], tw: 0, th: 0, gridH: 0, top: 0, g: 0,
    }
    const layout = () => {
      const W = stage.clientWidth
      const H = stage.clientHeight
      if (!W || !H) return
      L.W = W
      L.H = H
      const mobile = W < 720
      const g = parseFloat(getComputedStyle(foot).paddingLeft) || 24
      L.g = g
      // helix
      const U = Math.max(Math.min(W, H * 1.6), H * 0.62)
      L.cw = U * 0.4
      L.ch = L.cw / 1.5
      L.dTheta = (Math.PI * 2) / HELIX.perTurn
      L.R = L.cw / L.dTheta
      L.pitch = L.ch * HELIX.pitch
      L.persp = U * 1.05
      view.style.perspective = px(L.persp)
      const sw = 2 * L.R * Math.sin(L.dTheta / S / 2)
      const dy = (L.pitch * (L.dTheta / S)) / (Math.PI * 2)
      const skew = (Math.atan2(dy, sw) * 180) / Math.PI
      // two faces per slice, both readable: the back one is turned round and
      // shows the mirror segment, so the ribbon never shows reversed text
      for (let k = 0; k < slices.length; k++) {
        const back = k % 2
        const i = Math.floor(k / (2 * S))
        const j = Math.floor(k / 2) % S
        const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S)
        const y = -(L.pitch * a) / (Math.PI * 2)
        const el = slices[k]
        // 1px of overlap each side hides the anti-aliasing hairline at every seam
        el.style.width = px(sw + 2)
        el.style.height = px(L.ch)
        el.style.backgroundSize = px(sw * S) + " " + px(L.ch)
        el.style.backgroundPosition = px(1 - (back ? S - 1 - j : j) * sw) + " 0px"
        el.style.transform =
          "rotateY(" + ((a * 180) / Math.PI).toFixed(3) + "deg) translate3d(" + px(-sw / 2 - 1) + "," + px(y - L.ch / 2 + dy / 2) + "," + px(L.R) + ") skewY(" + (-skew).toFixed(3) + "deg)" + (back ? " translateX(" + px(sw + 2) + ") rotateY(180deg)" : "")
      }
      // headline: measured at 100px, then fitted. It sits a little behind the
      // ribbon's front so the near cards pass in front of it; its layout is
      // enlarged by exactly what the perspective takes away, so it renders 1:1.
      L.zHead = -L.R * 0.45
      const s = L.persp / (L.persp - L.zHead)
      l1.style.fontSize = "100px"
      l2.style.fontSize = "100px"
      const w1 = l1.offsetWidth
      const w2 = l2.offsetWidth
      // Anton's cap height and its baseline in a line-height: 1 box, as
      // fractions of the font size (measured from rendered ink).
      const cap = 0.86
      const base = 0.925
      const lead1 = l1.querySelector("[data-lead]") as HTMLElement | null
      const o2 = lead1 ? lead1.offsetWidth / 100 : 0.5
      const pw = cap * 0.8
      const gap = 0.06
      const lg = cap * 0.1
      const bw = Math.max(w1 / 100 + gap + pw, o2 + w2 / 100)
      const bh = cap * 2 + lg
      const f = Math.min((mobile ? 0.9 : 0.8) * W / bw, (mobile ? 0.36 : 0.47) * H / bh)
      const capH = cap * f
      const left = -(bw * f) / 2 + (mobile ? 0 : W * 0.015)
      const topY = H * (mobile ? -0.08 : -0.06) - (bh * f) / 2
      const place = (el: HTMLElement, x: number, capTop: number) => {
        el.style.fontSize = px(f / s)
        el.dataset.x = String(x / s)
        el.dataset.y = String((capTop - base * f + capH) / s)
      }
      place(l1, left, topY)
      place(l2, left + o2 * f, topY + capH + lg * f)
      L.l1x = left
      L.l2x = left + o2 * f
      port.style.width = px((pw * f) / s)
      port.style.height = px(capH / s)
      port.dataset.x = String((left + (w1 / 100 + gap) * f) / s)
      port.dataset.y = String(topY / s)
      // the count sits on the second line's baseline, left of it (under it on phones)
      const ch = countEl.offsetHeight
      const baseline2 = topY + capH * 2 + lg * f
      if (mobile) {
        countEl.style.left = px(W / 2 + left)
        countEl.style.top = px(H / 2 + baseline2 + 22)
      } else {
        countEl.style.left = px(W / 2 + left)
        countEl.style.top = px(H / 2 + baseline2 - ch)
      }
      // grid
      const cols = mobile ? 2 : 3
      const gx = mobile ? 12 : Math.round(g * 0.9)
      const gy = mobile ? 26 : Math.round(g * 1.2)
      const navEl = stage.querySelector(".hrh-nav") as HTMLElement | null
      const navH = navEl ? navEl.offsetHeight : 0
      L.cols = cols
      L.tw = (W - 2 * g - (cols - 1) * gx) / cols
      L.th = mobile ? L.tw / 1.28 : L.tw / 1.5
      const capRow = variant === "editorial" ? 0 : 22
      const rows = Math.ceil(tiles.length / cols)
      L.gridH = rows * (L.th + capRow) + (rows - 1) * gy
      L.top = navH + (variant === "editorial" ? (mobile ? 156 : 84) : (mobile ? 12 : g * 0.6))
      L.slot = tiles.map((_, i) => ({ x: g + (i % cols) * (L.tw + gx), y: Math.floor(i / cols) * (L.th + capRow + gy) }))
      cards.forEach((c) => {
        const img = c.firstElementChild as HTMLElement
        img.style.width = px(L.tw)
        img.style.height = px(L.th)
        c.style.width = px(L.tw)
      })
      draw(true)
    }
    // ---- per frame ----
    let cur = 0
    let goal = 0
    const shade = new Float32Array(slices.length).fill(-1)
    const draw = (force?: boolean) => {
      const p = cur
      const { W, H } = L
      if (!W) return
      const calm = reduced
      // headline + chrome
      const hd = headline(p)
      const out = calm ? 1 - seg(p, PHASE.calmOut[0], PHASE.calmOut[1]) : 1
      const shift = W * 0.95
      const z = L.zHead
      const s = L.persp / (L.persp - z)
      const setHead = (el: HTMLElement, dx: number) => {
        const x = Number(el.dataset.x) + dx / s
        const y = Number(el.dataset.y)
        el.style.transform = "translate3d(" + px(x) + "," + px(y) + "," + px(z) + ")"
        el.style.opacity = calm ? String(out) : hd.gone ? "0" : "1"
      }
      setHead(l1, calm ? 0 : hd.l1 * shift)
      setHead(port, calm ? 0 : hd.l1 * shift)
      setHead(l2, calm ? 0 : hd.l2 * shift)
      const bioT = calm ? 1 - out : seg(p, PHASE.bio[0], PHASE.bio[1])
      foot.style.opacity = String(1 - bioT)
      foot.style.transform = "translateY(" + px(bioT * 40) + ")"
      const cT = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[0] + 0.08)
      countEl.style.opacity = String(1 - cT)
      countEl.style.transform = "translateX(" + px(-cT * 30) + ")"
      if (variant === "editorial") {
        const edOut = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[1])
        const edAlpha = String(Math.max(0, 1 - edOut * 1.4))
        if (edLeftRef.current) {
          edLeftRef.current.style.opacity = edAlpha
          edLeftRef.current.style.transform = "translateX(" + px(-edOut * W * 0.28) + ")"
        }
        if (edMidRef.current) {
          edMidRef.current.style.opacity = edAlpha
          edMidRef.current.style.transform = "translateY(" + px(edOut * 36) + ")"
        }
        if (edRightRef.current) {
          edRightRef.current.style.opacity = edAlpha
          edRightRef.current.style.transform = "translateX(" + px(edOut * W * 0.28) + ")"
        }
        if (edFootRef.current) {
          edFootRef.current.style.opacity = String(1 - bioT)
          edFootRef.current.style.transform = "translateY(" + px(bioT * 30) + ")"
        }
        if (edGridHeadRef.current) {
          const headT = calm ? seg(p, PHASE.calmIn[0], PHASE.calmIn[1]) : gridCard(p, 0)
          edGridHeadRef.current.style.opacity = String(headT)
          edGridHeadRef.current.style.transform = "translateY(" + px((1 - headT) * 18) + ")"
        }
      }
      // helix
      const hx = helix(p)
      if (calm || hx.t <= 0 || hx.t >= 1) {
        group.style.visibility = "hidden"
      } else {
        group.style.visibility = "visible"
        const span = (L.pitch * ((n - 1) * L.dTheta)) / (Math.PI * 2)
        const reach = H / 2 + span / 2 + L.ch * 1.6
        const rise = reach - hx.rise * 2 * reach
        const phi = hx.spin
        const screwY = -(L.pitch * phi) / (Math.PI * 2)
        const centre = -(span / 2) + screwY
        group.style.transform =
          "translate3d(" + px(-W * 0.04) + "," + px(rise - centre) + "," + px(-L.R) + ") rotateZ(" + HELIX.tiltZ + "deg) rotateX(" + HELIX.tiltX + "deg)"
        screw.style.transform = "rotateY(" + ((phi * 180) / Math.PI).toFixed(3) + "deg) translateY(" + px(screwY) + ")"
        for (let k = 0; k < slices.length; k++) {
          const i = Math.floor(k / (2 * S))
          const j = Math.floor(k / 2) % S
          const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S) + phi
          const c = k % 2 ? -Math.cos(a) : Math.cos(a)
          if (c < -0.05) continue
          const b = 0.66 + 0.34 * Math.max(0, c)
          if (force || Math.abs(b - shade[k]) > 0.015) {
            shade[k] = b
            slices[k].style.filter = "brightness(" + b.toFixed(3) + ")"
          }
        }
      }
      // grid
      const scrollY = gridScroll(p)
      const avail = H - L.top - L.g
      const isMobileView = W < 640
      const landY = isMobileView ? L.top + 12 : H * 0.4
      const endY = isMobileView
        ? L.top + Math.max(0, (avail - L.gridH) * 0.35)
        : L.gridH <= avail
          ? L.top + (avail - L.gridH) / 2
          : H - L.g - L.gridH
      const baseY = landY + (endY - landY) * scrollY
      for (let i = 0; i < cards.length; i++) {
        const el = cards[i]
        const slot = L.slot[i]
        const t = calm ? seg(p, PHASE.calmIn[0], PHASE.calmIn[1]) : gridCard(p, i)
        if (t <= 0) {
          el.style.opacity = "0"
          el.style.pointerEvents = "none"
          continue
        }
        el.style.pointerEvents = t > 0.85 ? "auto" : "none"
        const img = el.firstElementChild as HTMLElement
        const cap = el.lastElementChild as HTMLElement
        if (calm) {
          el.style.opacity = String(t)
          el.style.transform = "translate(" + px(slot.x) + "," + px(baseY + slot.y) + ")"
          img.style.width = px(L.tw)
          img.style.height = px(L.th)
          cap.style.opacity = "1"
          continue
        }
        // from the top edge, where the ribbon left, larger and tipped back
        const k = 1 - t
        const grow = 1 + 0.4 * k
        const w = L.tw * grow
        const h = L.th * grow
        // each card arrives from its own side, so none crosses a landed one:
        // the first row from the left, the top and the right, later rows from below
        const row = Math.floor(i / L.cols)
        const col = i % L.cols
        const sx = slot.x - (w - L.tw) / 2
        const sy = baseY + slot.y
        let fromX = sx
        let fromY = sy
        if (row > 0) fromY = H + h * 0.1
        else if (col === 0) fromX = -w * 1.05
        else if (col === L.cols - 1) fromX = W + w * 0.05
        else fromY = -h * 1.05
        const x = sx + (fromX - sx) * k
        const y = sy + (fromY - sy) * k
        img.style.width = px(w)
        img.style.height = px(h)
        el.style.width = px(w)
        el.style.opacity = String(Math.min(1, t * 3))
        img.style.filter = k > 0.01 ? "blur(" + (k * 7).toFixed(2) + "px)" : ""
        el.style.transform = "translate(" + px(x) + "," + px(y) + ") perspective(" + px(L.persp) + ") rotateX(" + (k * 16).toFixed(2) + "deg)"
        cap.style.opacity = String(seg(t, 0.8, 1))
      }
    }
    // ---- scroll, autoplay, loop ----
    const target = () => {
      const r = root.getBoundingClientRect()
      const run = r.height - stage.offsetHeight
      return run > 0 ? clamp01(-r.top / run) : 0
    }
    // autoplay only from the top of the scene, and never under reduced motion
    let auto = autoPlay && !reduced && target() < 0.002
    let autoT0 = -1
    const INTRO = 1400
    const stop = () => {
      if (!auto) return
      auto = false
      goal = target()
    }
    let raf = 0
    let last = performance.now()
    const start = last
    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      if (auto) {
        if (now - start > INTRO) {
          if (autoT0 < 0) autoT0 = now
          goal = autoProgress(now - autoT0)
        } else goal = 0
      } else goal = target()
      if (reduced) cur = goal
      else {
        const k = 1 - Math.exp(-dt / (auto ? 40 : 110))
        cur += (goal - cur) * k
        if (Math.abs(goal - cur) < 0.00005) cur = goal
      }
      draw()
      raf = visible ? requestAnimationFrame(tick) : 0
    }
    // the loop sleeps while the scene is off screen
    let visible = true
    const io = new IntersectionObserver((es) => {
      visible = es[es.length - 1].isIntersecting
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(root)
    const onUser = () => stop()
    const onScroll = () => {
      if (auto && Math.abs(target() - 0) > 0.002) stop()
    }
    window.addEventListener("wheel", onUser, { passive: true })
    window.addEventListener("touchstart", onUser, { passive: true })
    window.addEventListener("keydown", onUser)
    window.addEventListener("scroll", onScroll, { passive: true })
    const ro = new ResizeObserver(() => layout())
    ro.observe(stage)
    layout()
    cur = auto ? 0 : target()
    draw(true)
    root.setAttribute("data-ready", "true")
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("wheel", onUser)
      window.removeEventListener("touchstart", onUser)
      window.removeEventListener("keydown", onUser)
      window.removeEventListener("scroll", onScroll)
    }
  }, [ready, reduced, autoPlay, greeting, name, ribbon.length, tiles.length, variant])
  const letters = (text: string, delay0: number) =>
    Array.from(text).map((c, i) => (
      <span key={i} className="hrh-ch" style={{ animationDelay: delay0 + i * 0.045 + "s" }}>
        {c === " " ? <span style={{ display: "inline-block", width: "0.12em" }} /> : c}
      </span>
    ))
  const firstWord = greeting.split(" ")[0]
  const restWords = greeting.slice(firstWord.length)
  return (
    <section
      id="projects"
      ref={rootRef}
      className={"hrh-root" + (className ? " " + className : "")}
      style={{ height: "calc(" + height + " * " + (screens + 1) + ")", ["--hrh-bg" as string]: background, ["--hrh-fg" as string]: foreground }}
      aria-label={greeting + " " + name}
    >
      {fontHref && <link rel="stylesheet" href={fontHref} />}
      <style>{CSS}</style>
      <div ref={stageRef} className="hrh-stage" style={{ height, minHeight: "100dvh", width: "100%" }}>
        <div ref={viewRef} className="hrh-view">
          <div className="hrh-scene">
            <h1 ref={l1Ref} className="hrh-line" style={{ margin: 0, ...(variant === "editorial" ? { visibility: "hidden", pointerEvents: "none" } : {}) }} aria-label={greeting + " " + name}>
              <span data-lead="" style={{ display: "inline-block" }}>
                {letters(firstWord + " ", 0.08)}
              </span>
              {letters(restWords.trimStart(), 0.08 + (firstWord.length + 1) * 0.045)}
            </h1>
            <div ref={portRef} className="hrh-port" style={variant === "editorial" ? { visibility: "hidden", pointerEvents: "none" } : undefined}>
              <img src={portrait} alt={portraitAlt} width={480} height={600} style={{ maxWidth: "none" }} draggable={false} />
            </div>
            <div ref={l2Ref} className="hrh-line" aria-hidden="true" style={variant === "editorial" ? { visibility: "hidden", pointerEvents: "none" } : undefined}>
              {letters(name, 0.3)}
            </div>
            <div ref={groupRef} className="hrh-group" aria-hidden="true" style={{ visibility: "hidden" }}>
              <div ref={screwRef} className="hrh-screw">
                {ribbon.flatMap((pr, i) =>
                  Array.from({ length: HELIX.slices * 2 }, (_, j) => (
                    <div key={i + "-" + j} className="hrh-slice" style={{ backgroundImage: "url(" + JSON.stringify(pr.src) + ")" }} />
                  )),
                )}
              </div>
            </div>
          </div>
        </div>
        <div ref={countRef} className="hrh-count" style={variant === "editorial" ? { display: "none" } : undefined}>
          <span className="hrh-fade" style={{ display: "block" }}>
            {count}
          </span>
        </div>
        {variant === "editorial" && (
          <>
            {/* Subtle corner waves */}
            <svg aria-hidden="true" viewBox="0 0 360 120" fill="none" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-0 z-1 h-24 w-64 sm:h-32 sm:w-96 opacity-35">
              <path d="M0 0 C85 35, 160 85, 340 120 L0 120 Z" fill="#A32645" />
            </svg>
            <svg aria-hidden="true" viewBox="0 0 360 120" fill="none" preserveAspectRatio="none" className="pointer-events-none absolute right-0 bottom-0 z-1 h-24 w-64 sm:h-32 sm:w-96 opacity-35">
              <path d="M360 12 C240 10, 140 70, 0 120 L360 120 Z" fill="#A32645" />
            </svg>

            <div className="pointer-events-none absolute inset-0 z-3 mx-auto flex max-w-6xl flex-col justify-between px-5 pt-20 pb-4 sm:px-10 sm:py-12 lg:px-14">
              <div className="my-auto flex flex-col items-center justify-center gap-4 sm:gap-8 lg:flex-row lg:gap-12">
                {/* Left: PROJECTS + SELECTED WORK */}
                <div ref={edLeftRef} className="pointer-events-auto group shrink-0 text-center lg:text-left">
                  <div className="mb-2 flex items-center justify-center gap-4 sm:mb-3 lg:justify-start">
                    <span className="text-[11px] font-bold tracking-[0.22em] text-white uppercase transition-colors duration-300 group-hover:text-[#FFD1DC] sm:text-xs">PROJECTS</span>
                    <span className="h-px w-16 bg-gradient-to-r from-white/70 to-transparent transition-all duration-500 group-hover:w-32 group-hover:from-white sm:w-20" aria-hidden="true" />
                  </div>
                  <div
                    className="uppercase leading-[0.88] tracking-tight text-white transition-all duration-300 group-hover:drop-shadow-[0_0_24px_rgba(255,210,220,0.35)]"
                    style={{ fontFamily: "Anton, Impact, 'Arial Narrow', sans-serif", fontSize: "clamp(2.55rem, 7.6vw, 6.8rem)" }}
                  >
                    <div className="block transition-transform duration-300 group-hover:translate-x-1">{greeting}</div>
                    <div className="block transition-transform duration-300 group-hover:translate-x-2">{name}</div>
                  </div>
                </div>

                {/* Middle: Vertical Divider + Description + 10+ Projects Pill */}
                <div ref={edMidRef} className="pointer-events-auto flex items-center gap-8">
                  <span className="hidden h-36 w-px bg-white/35 lg:block" aria-hidden="true" />
                  <div className="text-center lg:text-left">
                    <p className="max-w-[270px] font-serif text-sm leading-relaxed text-white/95 sm:max-w-[260px] sm:text-xl">
                      {bio}
                    </p>
                    <div className="group relative mt-3.5 inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-white/60 bg-white/10 px-4 py-1.5 text-xs font-bold text-white shadow-sm backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:border-white hover:bg-white hover:text-[#800020] hover:shadow-[0_12px_28px_-6px_rgba(0,0,0,0.4)] sm:mt-6 sm:gap-2.5 sm:px-5 sm:py-2 sm:text-sm">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-500 group-hover:translate-x-full"
                      />
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:rotate-12" aria-hidden="true">
                        <polygon points="12 2 2 7 12 12 22 7 12 2" />
                        <polyline points="2 17 12 22 22 17" />
                        <polyline points="2 12 12 17 22 12" />
                      </svg>
                      <span className="relative z-10">{count}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Thinking Character in Soft Wine Circle + Star */}
                <div ref={edRightRef} className="pointer-events-auto group relative flex shrink-0 cursor-pointer items-center justify-center">
                  <div className="relative h-44 w-44 sm:h-72 sm:w-72">
                    <div className="absolute inset-x-0 bottom-0 top-6 rounded-full border border-white/25 bg-[#A32645]/35 transition-all duration-500 group-hover:scale-105 group-hover:border-white/55 group-hover:bg-[#A32645]/60 group-hover:shadow-[0_0_50px_rgba(255,184,198,0.28)]" aria-hidden="true" />
                    <div className="absolute inset-x-2 bottom-2 top-8 rounded-full border border-dashed border-white/25 animate-[spin_22s_linear_infinite] transition-opacity duration-300 group-hover:border-white/50" aria-hidden="true" />
                    <svg viewBox="0 0 24 24" fill="currentColor" className="absolute top-2 right-2 h-6 w-6 text-white transition-transform duration-500 group-hover:rotate-45 group-hover:scale-125" aria-hidden="true">
                      <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
                    </svg>
                    <div
                      className="relative h-full w-full"
                      style={{ clipPath: "inset(-48px 0px 0px 0px round 0 0 9999px 9999px)" }}
                    >
                      <InteractiveCharacterSprite
                        trackingTargetRef={stageRef}
                        started
                        reduceMotion={false}
                        delay={0}
                        alt={portraitAlt}
                        fallbackSrc={portrait}
                        metadata={selectedWorkSpriteMeta}
                        disableEntrance
                        className="relative mx-auto h-full w-full origin-bottom object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Center: SCROLL TO EXPLORE */}
              <div ref={edFootRef} className="flex flex-col items-center gap-1.5 pb-1 sm:gap-2.5 sm:pb-2">
                <div className="flex items-center gap-3 sm:gap-5">
                  <span className="h-px w-10 bg-gradient-to-r from-transparent to-white/60 sm:w-24" aria-hidden="true" />
                  <span className="whitespace-nowrap text-[10px] font-bold tracking-[0.2em] text-white uppercase sm:text-xs sm:tracking-[0.22em]">{scrollHint}</span>
                  <span className="h-px w-10 bg-gradient-to-l from-transparent to-white/60 sm:w-24" aria-hidden="true" />
                </div>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-white animate-bounce sm:h-5 sm:w-5" aria-hidden="true">
                  <polyline points="7 6 12 11 17 6" />
                  <polyline points="7 13 12 18 17 13" />
                </svg>
              </div>
            </div>
          </>
        )}
        {variant === "editorial" && (
          <div
            ref={edGridHeadRef}
            style={{ opacity: 0 }}
            className={
              "pointer-events-none absolute inset-x-0 top-20 z-5 mx-auto flex max-w-6xl flex-col items-center px-6 text-center transition-opacity duration-300 sm:top-7 " +
              (openFolderIdx !== null ? "!opacity-0" : "")
            }
          >
            <span className="text-[11px] font-bold tracking-[0.24em] text-white/75 uppercase">
              Portfolio Archive
            </span>
            <h2 className="mt-1 font-serif text-2xl font-bold text-white sm:text-3xl">
              Projects I&apos;ve <span className="italic text-[#F8EDF1]">Done</span>
            </h2>
          </div>
        )}
        <div
          ref={gridRef}
          className={
            "hrh-grid transition-all duration-300 " +
            (variant === "editorial" && openFolderIdx !== null
              ? "pointer-events-none scale-95 opacity-0"
              : "")
          }
        >
          {tiles.map((pr, i) => {
            const isFolderOpen = openFolderIdx === i
            return (
              <div
                key={i}
                className={variant === "editorial" ? "hrh-card group cursor-pointer" : "hrh-card"}
                onClick={
                  variant === "editorial"
                    ? () => setOpenFolderIdx(prev => (prev === i ? null : i))
                    : undefined
                }
              >
                {variant === "editorial" ? (
                  <div className="relative flex flex-col justify-end overflow-visible">
                    {/* Back Folder Tab */}
                    <div
                      aria-hidden="true"
                      className="absolute -top-4 left-0 h-6 w-24 rounded-t-xl border border-b-0 border-white/25 bg-[#A32645]/60 backdrop-blur-sm"
                    />
                    {/* Folder Back Pocket */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-2xl rounded-tl-none border border-white/25 bg-[#6E001B]/80 shadow-inner"
                    />
                    {/* Peeking Project Screenshot */}
                    <div
                      className={
                        "relative z-10 mx-2.5 mb-8 overflow-hidden rounded-xl border border-white/80 bg-white shadow-[0_14px_28px_-12px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out " +
                        (isFolderOpen
                          ? "-translate-y-7 -rotate-2 scale-[1.03]"
                          : "group-hover:-translate-y-4 group-hover:-rotate-1")
                      }
                      style={{ height: "78%" }}
                    >
                      <img
                        src={pr.src}
                        alt={pr.title}
                        width={720}
                        height={480}
                        style={{ maxWidth: "none" }}
                        loading="lazy"
                        draggable={false}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    {/* Front Frosted-Glass Flap */}
                    <div
                      className={
                        "absolute inset-x-0 bottom-0 z-20 flex h-[46%] flex-col justify-between rounded-2xl border p-2.5 text-white backdrop-blur-md transition-all duration-300 sm:h-[44%] sm:p-3.5 " +
                        (isFolderOpen
                          ? "translate-y-1 border-pink-300/90 bg-white/20 shadow-[0_0_28px_rgba(255,155,190,0.55),inset_0_1px_0_rgba(255,255,255,0.55)]"
                          : "border-white/35 bg-white/15 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.45)] group-hover:translate-y-0.5")
                      }
                    >
                      <span className="inline-block w-fit rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-white/90 uppercase sm:px-2.5 sm:text-[10px]">
                        Project {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                        <span className="truncate font-serif text-xs font-bold text-white sm:text-base">
                          {pr.title}
                        </span>
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#800020] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-6 sm:w-6 sm:text-[11px]">
                          ↗
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="hrh-card-img">
                    <img src={pr.src} alt={pr.title} width={720} height={480} style={{ maxWidth: "none" }} loading="lazy" draggable={false} />
                  </div>
                )}
                <div className="hrh-cap" style={{ opacity: 0, display: variant === "editorial" ? "none" : undefined }}>
                  <span>{pr.title}</span>
                  <span>
                    {i + 1}/{tiles.length}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
        {variant === "editorial" && openFolderIdx !== null && tiles[openFolderIdx] && (
          <div className="absolute inset-0 z-30 flex flex-col overflow-y-auto bg-[#800020]/95 px-4 pt-20 pb-16 backdrop-blur-md sm:px-8 sm:py-8">
            <div className="mx-auto my-auto w-full max-w-6xl">
              <div className="mb-6 text-center">
                <span className="text-[11px] font-bold tracking-[0.24em] text-white/75 uppercase">
                  Portfolio Archive
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-white sm:text-3xl">
                  Projects I&apos;ve <span className="italic text-[#F8EDF1]">Done</span>
                </h2>
              </div>

              <OpenedProjectFolder
                project={tiles[openFolderIdx]}
                onClose={() => setOpenFolderIdx(null)}
              />
            </div>
          </div>
        )}
        <div ref={footRef} className="hrh-foot" style={variant === "editorial" ? { visibility: "hidden", pointerEvents: "none" } : undefined}>
          <p className="hrh-bio hrh-fade">{bio}</p>
          <span className="hrh-hint hrh-fade">{scrollHint}</span>
        </div>
        {showNav && (
          <nav className="hrh-nav hrh-fade" aria-label="Main">
            <a href="#">{brand}</a>
            <div className="hrh-links">
              {links.map((l, i) => (
                <React.Fragment key={l.label}>
                  {i > 0 && <span aria-hidden="true">/</span>}
                  <a href={l.href}>{l.label}</a>
                </React.Fragment>
              ))}
            </div>
            <a href={cta.href}>{cta.label}</a>
          </nav>
        )}
      </div>
    </section>
  )
}
