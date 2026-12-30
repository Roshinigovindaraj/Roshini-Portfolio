'use client'

import { createContext, Fragment, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import type { PointerEvent as ReactPointerEvent, SVGProps } from 'react'
import { animate, AnimatePresence, domAnimation, LazyMotion, m, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { MotionStyle, MotionValue, Transition } from 'motion/react'
import Link from 'next/link'
import { ArrowRightIcon, ArrowUpRightIcon, DownloadIcon } from 'lucide-react'
import { CharacterPoseTransition, usePendulumController } from './pendulum-controller'

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ')

export interface EliasNavItem { label: string; href: string; active?: boolean }
export interface EliasBook {
  label: string; title: string; coverLines: string[]; topics: string[]
  art: 'sunrise' | 'lamp' | 'path' | 'days'
  colors: { cover: string; type: string; spine: string }
  chapter: string; chapterTitle: string; text: string
}
export interface EliasLetter {
  eyebrow: string; greeting: string; stamp: string; postmark: string
  seal: string; sealing: string; messages: string[]; counter: string
}
export interface EliasSocialLink { label: string; href: string }
export interface EliasMotion {
  delays: { nav: number; first: number; last: number; portrait: number; book: number; pad: number; intro: number; socials: number }
  letterStagger: number
  depth: { portrait: number; first: number; last: number }
  letter: { perCharacter: number; pauseAfterPunctuation: number; beforeSeal: number; press: number; sealHold: number }
  bookTilt: number; bookOpen: number; bookCycle: number
  spotlight: { radius: number; readyAfter: number }
  cursor: { dot: number; ring: number; disc: number; readLabel: string }
}
export interface EliasSplash {
  drawAt: number; drawDuration: number; floodAt: number; floodDuration: number
  openAt: number; openDuration: number; fontTimeout: number
}
type Overrides<T> = { [K in keyof T]?: T[K] extends object ? Partial<T[K]> : T[K] }
export interface EliasProps {
  brand?: { name: string; href: string }
  navLinks?: { left: EliasNavItem[]; right: EliasNavItem[] }
  navCta?: { label: string; href: string }
  navStatus?: { label: string; detail: string }
  name?: { first: string; last: string }
  intro?: { roles: string[]; headline: string[]; description: string }
  portrait?: { src: string; alt: string; width: number; height: number }
  books?: EliasBook[]
  bookCard?: { href: string; open: string; close: string; folio: string }
  letter?: EliasLetter
  socialLinks?: EliasSocialLink[]
  motion?: Overrides<EliasMotion>
  splash?: Partial<EliasSplash>
  reducedMotion?: boolean
  className?: string
}

const EASE = [0.16, 1, 0.3, 1] as const
const DEFAULT_MOTION: EliasMotion = {
  delays: { nav: 0, first: 0.1, last: 0.25, portrait: 0.4, book: 0.6, pad: 0.7, intro: 0.8, socials: 1.15 },
  letterStagger: 0.055,
  depth: { portrait: 14, first: 6, last: 9 },
  letter: { perCharacter: 0.075, pauseAfterPunctuation: 0.36, beforeSeal: 1.4, press: 0.8, sealHold: 4.8 },
  bookTilt: 14, bookOpen: 34, bookCycle: 3,
  spotlight: { radius: 145, readyAfter: 2.1 },
  cursor: { dot: 10, ring: 44, disc: 72, readLabel: 'Click' }
}
const DEFAULT_SPLASH: EliasSplash = {
  drawAt: 0.1, drawDuration: 0.75, floodAt: 0.7, floodDuration: 0.65,
  openAt: 1.4, openDuration: 0.85, fontTimeout: 1.2
}
const MEDIA = {
  finePointer: '(hover: hover) and (pointer: fine)',
  composition: '(min-width: 1024px) and (min-aspect-ratio: 5/4)',
  reducedMotion: '(prefers-reduced-motion: reduce)'
}
interface EliasContextValue {
  BRAND: { name: string; href: string }
  NAV_LINKS: { left: EliasNavItem[]; right: EliasNavItem[] }
  NAV_CTA: { label: string; href: string } | undefined
  NAV_STATUS: { label: string; detail: string }
  NAME: { first: string; last: string }
  INTRO: { roles: string[]; headline: string[]; description: string }
  IMAGES: { portrait: { src: string; alt: string; width: number; height: number } | undefined }
  BOOKS: EliasBook[]
  BOOK_CARD: { href: string; open: string; close: string; folio: string }
  LETTER: EliasLetter
  SOCIAL_LINKS: EliasSocialLink[]
  MOTION: EliasMotion
  SPLASH: EliasSplash
  REDUCED: boolean | undefined
}
const EMPTY_LETTER: EliasLetter = { eyebrow: '', greeting: '', stamp: '', postmark: '', seal: '', sealing: '', messages: [], counter: '' }
const EliasContext = createContext<EliasContextValue | null>(null)
const useElias = () => {
  const value = useContext(EliasContext)
  if (!value) throw new Error('Elias parts must render inside <Elias>')
  return value
}
const useReduce = () => {
  const { REDUCED } = useElias()
  const system = useReducedMotion()
  return REDUCED ?? system
}
const IntroContext = createContext(true)
const useIntroStarted = () => useContext(IntroContext)
interface HeroThemeContextValue {
  theme: 'light' | 'wine'
  step: number
  activeHref: string
  setActiveHref: (href: string) => void
  hoveredHref: string | null
  setHoveredHref: (href: string | null) => void
}
const HeroThemeContext = createContext<HeroThemeContextValue>({
  theme: 'light',
  step: 0,
  activeHref: '#top',
  setActiveHref: () => { },
  hoveredHref: null,
  setHoveredHref: () => { },
})
const useHeroTheme = () => useContext(HeroThemeContext).theme
const useHeroThemeState = () => useContext(HeroThemeContext)
const OnScreenContext = createContext(true)
const useHeroOnScreen = () => useContext(OnScreenContext)
const useMediaQuery = (query: string) => {
  const subscribe = useCallback((onChange: () => void) => {
    const list = window.matchMedia(query)
    list.addEventListener('change', onChange)
    return () => list.removeEventListener('change', onChange)
  }, [query])
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}
const reveal = (reduceMotion: boolean | null, delay: number, duration = 1): Transition =>
  reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }

const AuthorInkFilters = (props: SVGProps<SVGSVGElement>) => (
  <svg width='0' height='0' aria-hidden focusable='false' className='absolute' {...props}>
    <filter id='ea-ink-duotone' colorInterpolationFilters='sRGB'>
      <feColorMatrix type='matrix' values='0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0' />
      <feComponentTransfer>
        <feFuncR type='table' tableValues='0.502 0.64 0.85 1' />
        <feFuncG type='table' tableValues='0.000 0.15 0.45 1' />
        <feFuncB type='table' tableValues='0.125 0.27 0.55 1' />
      </feComponentTransfer>
    </filter>
    <filter id='ea-ink-outline'>
      <feMorphology in='SourceAlpha' operator='erode' radius='2' result='inside' />
      <feComposite in='SourceGraphic' in2='inside' operator='out' />
    </filter>
  </svg>
)

const AuthorCoverDays = (props: SVGProps<SVGSVGElement>) => {
  const days = Array.from({ length: 20 }, (_, i) => ({ x: 20 + (i % 5) * 15, y: 84 + Math.floor(i / 5) * 11, marked: i === 12 }))
  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <rect width='100' height='139' fill='#d3e6f1' />
      {days.map(d => <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={d.marked ? 5 : 3.4} fill={d.marked ? '#ff9f80' : '#a3c8de'} />)}
    </svg>
  )
}

const AuthorCoverLamp = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#d3e3d2' />
    <circle cx='70' cy='86' r='30' fill='#e6efdf' /><circle cx='70' cy='86' r='14' fill='#f6efd9' />
    <rect x='12' y='112' width='56' height='10' rx='1.5' fill='#8fb59a' />
    <rect x='18' y='102' width='46' height='10' rx='1.5' fill='#a9c8b1' />
    <rect x='14' y='92' width='40' height='10' rx='1.5' fill='#f2e9d6' />
    <rect x='0' y='122' width='100' height='17' fill='#bcd4bd' />
  </svg>
)

const AuthorCoverPath = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#e2daf0' />
    <circle cx='84' cy='30' r='7' fill='#f6f1fb' />
    <path d='M92 139c-10-14-34-14-30-28s24-12 14-26-46-6-50-18' fill='none' stroke='#b4a6d8' strokeWidth='8' strokeLinecap='round' />
    <g fill='#f6f1fb'>
      <circle cx='79' cy='128' r='1.6' /><circle cx='65' cy='116' r='1.6' />
      <circle cx='73' cy='100' r='1.6' /><circle cx='60' cy='88' r='1.6' /><circle cx='42' cy='82' r='1.6' />
    </g>
  </svg>
)

const AuthorCoverSunrise = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
    <rect width='100' height='139' fill='#f8dccb' />
    <circle cx='50' cy='96' r='38' fill='#fbe7da' />
    <path d='M20 96a30 30 0 0 1 60 0Z' fill='#ff9f80' />
    <rect y='96' width='100' height='43' fill='#f3c7ae' />
    <rect x='14' y='104' width='72' height='2.4' rx='1.2' fill='#eab295' />
    <rect x='24' y='112' width='52' height='2.4' rx='1.2' fill='#eab295' />
    <rect x='34' y='120' width='32' height='2.4' rx='1.2' fill='#eab295' />
  </svg>
)

type InkButtonProps = { label: string; icon?: 'right' | 'up-right'; href?: string; disabled?: boolean; onClick?: () => void; className?: string }
const InkButton = ({ label, icon = 'right', href, disabled = false, onClick, className }: InkButtonProps) => {
  const Arrow = icon === 'up-right' ? ArrowUpRightIcon : ArrowRightIcon
  const classes = cn('ea-cta', icon === 'up-right' && 'ea-cta-diagonal', className)
  const content = (
    <>
      <span className='ea-cta-label'>{label}</span>
      <span aria-hidden className='ea-cta-mark'>
        <Arrow className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
        <Arrow className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
      </span>
    </>
  )
  if (href) return <a href={href} className={classes}>{content}</a>
  return <button type='button' className={classes} disabled={disabled} onClick={onClick}>{content}</button>
}

const measureKerning = (element: HTMLElement, text: string) => {
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx) return []
  const style = getComputedStyle(element)
  const shown = style.textTransform === 'uppercase' ? text.toUpperCase() : text
  ctx.font = `${style.fontWeight} 100px ${style.fontFamily}`
  const w = (v: string) => ctx.measureText(v).width
  return [...shown].map((letter, i) => { const next = shown[i + 1]; return next ? (w(letter + next) - w(letter) - w(next)) / 100 : 0 })
}

type MaskedWordProps = { text: string; delay: number; from: 'below' | 'above'; reverse?: boolean }
const MaskedWord = ({ text, delay, from, reverse = false }: MaskedWordProps) => {
  const { MOTION } = useElias()
  const [kerning, setKerning] = useState<number[]>([])
  const wordRef = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const letters = [...text]
  const offset = from === 'below' ? '105%' : '-105%'
  useEffect(() => {
    let active = true
    document.fonts.ready.then(() => { if (active && wordRef.current) setKerning(measureKerning(wordRef.current, text)) })
    return () => { active = false }
  }, [text])
  return (
    <span ref={wordRef} aria-hidden className='inline-block whitespace-nowrap'>
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index
        return (
          <span key={`${letter}-${index}`} className='ea-letter-mask inline-block' style={kerning[index] ? { marginRight: `${kerning[index]}em` } : undefined}>
            <m.span className='inline-block' initial={{ transform: `translateY(${offset})` }} animate={started ? { transform: 'translateY(0%)' } : undefined} transition={reveal(reduceMotion, delay + order * MOTION.letterStagger, 1.05)}>
              {letter === ' ' ? '\u00A0' : letter}
            </m.span>
          </span>
        )
      })}
    </span>
  )
}

type CursorMode = 'dot' | 'link' | 'read'
const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 }
const modeFor = (target: EventTarget | null): CursorMode => {
  if (!(target instanceof Element)) return 'dot'
  if (target.closest('.ea-book-frame')) return 'read'
  if (target.closest('a, button')) return 'link'
  return 'dot'
}
const InkCursor = () => {
  const [mode, setMode] = useState<CursorMode>('dot')
  const rootRef = useRef<HTMLDivElement>(null)
  const modeRef = useRef<CursorMode>('dot')
  const x = useMotionValue(-100); const y = useMotionValue(-100); const visible = useMotionValue(0)
  const trailX = useSpring(x, TRAIL_SPRING); const trailY = useSpring(y, TRAIL_SPRING)
  const { MOTION } = useElias()
  const { dot, ring, disc, readLabel } = MOTION.cursor
  useEffect(() => {
    const hero = rootRef.current?.parentElement
    if (!hero) return
    const handleMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect()
      const next = modeFor(event.target)
      x.set(event.clientX - rect.left); y.set(event.clientY - rect.top); visible.set(1)
      if (next !== modeRef.current) { modeRef.current = next; setMode(next) }
    }
    const handleLeave = () => visible.set(0)
    hero.addEventListener('pointermove', handleMove, { passive: true })
    hero.addEventListener('pointerleave', handleLeave)
    return () => { hero.removeEventListener('pointermove', handleMove); hero.removeEventListener('pointerleave', handleLeave) }
  }, [x, y, visible])
  return (
    <div ref={rootRef} aria-hidden className='pointer-events-none absolute inset-0 z-[60] overflow-hidden'>
      <m.div className='absolute top-0 left-0' style={{ x: trailX, y: trailY, opacity: visible }}>
        <m.div className='border-ea-accent absolute rounded-full border-[1.5px]' style={{ width: ring, height: ring, left: -ring / 2, top: -ring / 2 }} initial={{ transform: 'scale(0.2)', opacity: 0 }} animate={mode === 'link' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0.2)', opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} />
        <m.div className='bg-ea-accent text-ea-page absolute grid place-items-center rounded-full text-[11px] font-medium tracking-[0.18em] uppercase' style={{ width: disc, height: disc, left: -disc / 2, top: -disc / 2 }} initial={{ transform: 'scale(0)', opacity: 0 }} animate={mode === 'read' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0)', opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
          {readLabel}
        </m.div>
      </m.div>
      <m.div className='absolute top-0 left-0' style={{ x, y, opacity: visible }}>
        <m.div className='bg-ea-accent ring-ea-page absolute rounded-full ring-2' style={{ width: dot, height: dot, left: -dot / 2, top: -dot / 2 }} animate={{ transform: mode === 'dot' ? 'scale(1)' : mode === 'link' ? 'scale(0.5)' : 'scale(0)' }} transition={{ duration: 0.3, ease: EASE }} />
      </m.div>
    </div>
  )
}

const SWEEP_EASE = [0.76, 0, 0.24, 1] as const
const FLOOD = { fromRadius: 70, toRadius: 760 }
type InkSplashProps = { onOpen: () => void }
const InkSplash = ({ onOpen }: InkSplashProps) => {
  const { INTRO, NAME, SPLASH } = useElias()
  const [tracing, setTracing] = useState(false)
  const [done, setDone] = useState(false)
  const openedRef = useRef(false)
  const clipId = useId()
  const hole = useMotionValue(0)
  const holeEdge = useTransform(hole, v => v - 1)
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`
  const wipeId = useId()
  const open = useCallback(() => {
    if (openedRef.current) return
    openedRef.current = true; onOpen()
    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24
    animate(hole, radius, { duration: SPLASH.openDuration, ease: SWEEP_EASE }).then(() => setDone(true))
  }, [hole, onOpen])
  useEffect(() => {
    let active = true
    const timeout = new Promise(resolve => window.setTimeout(resolve, SPLASH.fontTimeout * 1000))
    Promise.race([document.fonts.ready, timeout]).then(() => { if (active) setTracing(true) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (!tracing) return
    const timer = window.setTimeout(open, SPLASH.openAt * 1000)
    return () => window.clearTimeout(timer)
  }, [tracing, open])
  useEffect(() => {
    if (done) return
    const root = document.documentElement; const previous = root.style.overflow
    root.style.overflow = 'hidden'; window.addEventListener('keydown', open)
    return () => { root.style.overflow = previous; window.removeEventListener('keydown', open) }
  }, [done, open])
  if (done) return null
  return (
    <m.div aria-hidden className='ea-splash bg-ea-ink fixed top-0 left-0 z-50 flex h-svh w-full flex-col' style={{ maskImage, WebkitMaskImage: maskImage }} onPointerDown={open}>
      <div className='ea-wrap flex h-19 shrink-0 items-center'>
        <m.p className='text-ea-page/70 flex gap-[0.6em] text-[11px] font-medium tracking-[0.2em] uppercase' initial={{ opacity: 0 }} animate={tracing ? { opacity: 1 } : undefined} transition={{ delay: 0.2, duration: 0.8 }}>
          {INTRO.roles.map((role, i) => (<Fragment key={role}>{i > 0 && <span className='text-ea-page/60'>/</span>}<span>{role}</span></Fragment>))}
        </m.p>
      </div>
      <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
        <svg viewBox='-80 23 1160 414' className='ea-splash-name font-ea-display font-black'>
          <defs>
            <clipPath id={wipeId}>
              <m.rect x={-80} y={0} width={1160} height={440} style={{ originX: 0 }} initial={{ scaleX: 0 }} animate={tracing ? { scaleX: 1 } : undefined} transition={{ delay: SPLASH.drawAt, duration: SPLASH.drawDuration, ease: EASE }} />
            </clipPath>
            <clipPath id={clipId}>
              <m.circle cx={0} cy={230} r={FLOOD.fromRadius} initial={{ x: -260, scale: 1 }} animate={tracing ? { x: 500, scale: FLOOD.toRadius / FLOOD.fromRadius } : undefined} transition={{ delay: SPLASH.floodAt, duration: SPLASH.floodDuration, ease: SWEEP_EASE }} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${wipeId})`} filter='url(#ea-ink-outline)' textAnchor='middle'>
            <text x={500} y={245} fontSize={215} letterSpacing='0.02em' fill='#FFFFFF'>{NAME.first.toUpperCase()}</text>
            <text x={500} y={415} fontSize={165} letterSpacing='0.02em' fill='rgba(255, 255, 255, 0.8)'>{NAME.last.toUpperCase()}</text>
          </g>
          <g clipPath={`url(#${clipId})`} textAnchor='middle'>
            <text x={500} y={245} fontSize={215} letterSpacing='0.02em' fill='#FFFFFF'>{NAME.first.toUpperCase()}</text>
            <text x={500} y={415} fontSize={165} letterSpacing='0.02em' fill='rgba(255, 255, 255, 0.8)'>{NAME.last.toUpperCase()}</text>
          </g>
        </svg>
      </div>
    </m.div>
  )
}

type NavLinkProps = { label: string; href: string; active?: boolean; step: number }
const NavLink = ({ label, href, active = false, step }: NavLinkProps) => {
  const { MOTION } = useElias(); const reduceMotion = useReduce(); const started = useIntroStarted()
  return (
    <m.li initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined} transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + step * 0.08, 0.8)}>
      <a href={href} aria-current={active ? 'page' : undefined} className={cn('ea-nav-link inline-flex min-h-10 items-center gap-2 font-medium uppercase', active ? 'text-ea-accent' : 'text-ea-ink')}>
        <span className='ea-roll'><span>{label}</span><span aria-hidden>{label}</span></span>
      </a>
    </m.li>
  )
}

const HeroNavbar = () => {
  const { BRAND, MOTION, NAV_CTA, NAV_LINKS } = useElias()
  const { theme, activeHref, setActiveHref, hoveredHref, setHoveredHref } = useHeroThemeState()
  const isWine = theme === 'wine'
  const reduceMotion = useReduce(); const started = useIntroStarted()
  const { left, right } = NAV_LINKS
  const allLinks = [...left, ...right]
  const [mobileOpen, setMobileOpen] = useState(false)
  const currentHighlight = hoveredHref ?? activeHref

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 border-b backdrop-blur-md transition-colors duration-300 md:relative md:inset-auto md:z-30',
          isWine
            ? 'border-white/15 bg-[#800020]/95 shadow-[0_6px_22px_-12px_rgba(0,0,0,0.45)]'
            : 'border-[#E9DADD] bg-white/95 shadow-[0_6px_22px_-12px_rgba(128,0,32,0.16)]'
        )}
      >
        <div className='ea-wrap'>
          <nav aria-label='Main' className='flex h-16 items-center justify-between gap-4 sm:h-20'>
            <div className='flex items-center gap-3.5 sm:gap-8'>
          <m.a
            href={BRAND.href}
            aria-label='Roshini G Home'
            whileHover={reduceMotion ? undefined : { scale: 1.06, rotate: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            className={cn(
              'inline-flex items-baseline font-serif italic font-normal leading-none tracking-tight select-none',
              isWine ? 'text-white' : 'text-[#800020]'
            )}
          >
            <m.span className='inline-flex items-baseline' initial={{ opacity: 0, y: 8 }} animate={started ? { opacity: 1, y: 0 } : undefined} transition={reveal(reduceMotion, MOTION.delays.nav, 0.8)}>
              <span className='text-[2.1rem]'>R</span>
              <span className='-ml-1.5 translate-y-1.5 text-[1.75rem]'>G</span>
            </m.span>
          </m.a>
          <m.div className={cn('flex items-center gap-2 whitespace-nowrap border-l pl-3.5 text-xs font-medium tracking-wide sm:border-l-0 sm:pl-0', isWine ? 'border-white/25 text-[#F8EDF1]' : 'border-[#E9DADD] text-[#242124]')} initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : undefined} transition={reveal(reduceMotion, MOTION.delays.nav + 0.3, 0.8)}>
            <span className='relative flex h-2 w-2' aria-hidden>
              {!reduceMotion && <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', isWine ? 'bg-white' : 'bg-[#800020]')} />}
              <span className={cn('relative inline-flex h-2 w-2 rounded-full', isWine ? 'bg-white' : 'bg-[#800020]')} />
            </span>
            <span>Available for Work</span>
          </m.div>
          <span aria-hidden className={cn('hidden h-4 w-px sm:block', isWine ? 'bg-white/25' : 'bg-[#E9DADD]')} />
        </div>

        <ul
          className='hidden items-center gap-9 md:flex'
          onMouseLeave={() => setHoveredHref(null)}
        >
          {allLinks.map((link, i) => {
            const isHighlighted = currentHighlight === link.href
            return (
              <m.li
                key={link.label}
                initial={{ opacity: 0, y: 8 }}
                animate={started ? { opacity: 1, y: 0 } : undefined}
                transition={reveal(reduceMotion, MOTION.delays.nav + 0.12 + i * 0.07, 0.8)}
              >
                <a
                  href={link.href}
                  aria-current={activeHref === link.href ? 'page' : undefined}
                  onClick={() => setActiveHref(link.href)}
                  onMouseEnter={() => setHoveredHref(link.href)}
                  className={cn(
                    'group relative inline-flex py-1.5 font-serif text-[15px] font-medium tracking-normal transition-colors',
                    isWine
                      ? (isHighlighted ? 'text-white' : 'text-[#F8EDF1]/90')
                      : (isHighlighted ? 'text-[#800020]' : 'text-[#242124]')
                  )}
                >
                  <span className='relative block overflow-hidden leading-tight'>
                    <span className='block transition-transform duration-300 ease-out group-hover:-translate-y-full'>{link.label}</span>
                    <span aria-hidden className={cn('absolute inset-0 block translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0', isWine ? 'text-white' : 'text-[#800020]')}>{link.label}</span>
                  </span>
                  {isHighlighted && (
                    <m.span
                      layoutId={`elias-nav-underline-${theme}`}
                      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }}
                      className={cn('absolute right-0 bottom-0 left-0 h-[2px] rounded-full', isWine ? 'bg-white' : 'bg-[#800020]')}
                    />
                  )}
                </a>
              </m.li>
            )
          })}
        </ul>

        <div className='flex items-center gap-3'>
          <m.div className='hidden md:block' initial={{ opacity: 0, y: 8 }} animate={started ? { opacity: 1, y: 0 } : undefined} transition={reveal(reduceMotion, MOTION.delays.nav + 0.35, 0.8)}>
            {NAV_CTA && (
              <m.a
                href={NAV_CTA.href}
                whileHover={reduceMotion ? undefined : { y: -1, scale: 1.02 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className={cn(
                  'group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium shadow-sm transition-colors',
                  isWine ? 'bg-white text-[#800020] hover:bg-[#F8EDF1]' : 'bg-[#800020] text-white hover:bg-[#5B0018]'
                )}
              >
                <span>{NAV_CTA.label}</span>
                <ArrowUpRightIcon className='h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5' aria-hidden />
              </m.a>
            )}
          </m.div>

          <button
            type='button'
            onClick={() => setMobileOpen(v => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className={cn(
              'inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors md:hidden',
              isWine ? 'text-white hover:bg-white/10' : 'text-[#800020] hover:bg-[#FAF2F4]'
            )}
          >
            <span className='text-xl leading-none font-normal'>{mobileOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
            className='mb-3 rounded-2xl border border-[#E9DADD] bg-white p-4 shadow-sm md:hidden'
          >
            <ul className='flex flex-col gap-2'>
              {allLinks.map(link => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={e => {
                      setActiveHref(link.href)
                      setMobileOpen(false)
                      const target = document.querySelector(link.href)
                      if (target) {
                        e.preventDefault()
                        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
                      }
                    }}
                    className={cn(
                      'block rounded-lg px-3 py-2 font-serif text-base font-medium transition-colors',
                      activeHref === link.href ? 'bg-[#FAF2F4] text-[#800020]' : 'text-[#211719] hover:bg-[#FAF2F4] hover:text-[#800020]'
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </m.div>
        )}
      </AnimatePresence>
        </div>
      </header>
      <div aria-hidden className='h-16 md:hidden' />
    </>
  )
}

const WRITTEN = {
  hidden: { opacity: 0, transform: 'translateY(0.45em)', clipPath: 'inset(0% 0% 100% 0%)' },
  shown: { opacity: 1, transform: 'translateY(0em)', clipPath: 'inset(-20% -5% -35% -5%)' }
}
type AuthorIntroProps = {
  titleX: MotionValue<number>
  titleY: MotionValue<number>
}

const AuthorIntro = ({ titleX, titleY }: AuthorIntroProps) => {
  const { INTRO, MOTION, NAME } = useElias(); const reduceMotion = useReduce(); const started = useIntroStarted()
  const { theme, step } = useHeroThemeState()
  const isWine = theme === 'wine'
  const [nameHovered, setNameHovered] = useState(false)
  const start = MOTION.delays.intro
  const fullName = `${NAME.first} ${NAME.last}`.trim().toUpperCase() || 'ROSHINI G'
  const roleLabel = isWine ? 'Creative Developer' : 'Developer'
  const descText = isWine
    ? 'Crafting expressive, responsive digital experiences with clean architecture and thoughtful motion.'
    : INTRO.description
  return (
    <div className='ea-intro'>
      <m.p
        className={cn('text-[11px] font-semibold tracking-[0.28em] uppercase', isWine ? 'text-[#F8EDF1]' : 'text-[#242124]')}
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start, 0.9)}
      >
        HI, I&apos;M
      </m.p>
      <h1
        className='relative mt-2 cursor-default select-none'
        onPointerEnter={() => setNameHovered(true)}
        onPointerLeave={() => setNameHovered(false)}
      >
        <span className='sr-only'>{fullName}</span>
        <m.span
          style={{ x: titleX, y: titleY }}
          className={cn(
            'block font-serif text-5xl font-bold tracking-tight sm:text-[3.35rem] sm:leading-[1.04] transition-[filter] duration-300',
            isWine
              ? 'text-white'
              : (nameHovered && !reduceMotion ? 'ea-ink-first' : 'text-[#800020]')
          )}
        >
          <MaskedWord text={fullName} delay={MOTION.delays.first} from='below' />
        </m.span>
      </h1>
      <div className='mt-1.5 flex items-center gap-4'>
        <AnimatePresence mode='wait'>
          <m.span
            key={`${theme}-${step}`}
            className={cn('inline-block font-serif text-2xl italic sm:text-[1.8rem]', isWine ? 'text-[#F8EDF1]' : 'text-[#242124]')}
            initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            animate={started ? { opacity: 1, y: 0 } : undefined}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -14, transition: { duration: 0.45, ease: [0.42, 0, 0.58, 1] } }}
            transition={{ duration: reduceMotion ? 0 : 1.45, ease: [0.42, 0, 0.58, 1] }}
          >
            {roleLabel}
          </m.span>
        </AnimatePresence>
        <m.span
          aria-hidden
          className={cn(
            'h-px max-w-[120px] flex-1 origin-left bg-gradient-to-r to-transparent',
            isWine ? 'from-white/60' : 'from-[#800020]/55'
          )}
          initial={{ transform: 'scaleX(0)' }}
          animate={started ? { transform: 'scaleX(1)' } : undefined}
          transition={reveal(reduceMotion, start + 0.3, 0.9)}
        />
      </div>
      <AnimatePresence mode='wait'>
        <m.p
          key={`desc-${theme}-${step}`}
          className={cn('mt-4 max-w-[330px] text-[14px] leading-relaxed sm:text-[15px]', isWine ? 'text-[#F8EDF1]/90' : 'text-[#242124]/85')}
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          animate={started ? { opacity: 1, y: 0 } : undefined}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, transition: { duration: 0.45, ease: [0.42, 0, 0.58, 1] } }}
          transition={{ duration: reduceMotion ? 0 : 1.45, ease: [0.42, 0, 0.58, 1] }}
        >
          {descText}
        </m.p>
      </AnimatePresence>
      <m.div
        className='mt-5 grid grid-cols-2 items-center gap-2.5 sm:flex sm:flex-wrap'
        initial={{ opacity: 0, transform: 'translateY(10px)' }}
        animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
        transition={reveal(reduceMotion, start + 0.5, 0.9)}
      >
        <a
          href='#projects'
          onClick={e => {
            const target = document.querySelector('#projects')
            if (target) {
              e.preventDefault()
              target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
            }
          }}
          className={cn(
            'group inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium shadow-sm transition-all duration-200 hover:-translate-y-0.5 sm:rounded-lg sm:py-2',
            isWine ? 'bg-white text-[#800020] hover:bg-[#F8EDF1]' : 'bg-[#800020] text-white hover:bg-[#5B0018]'
          )}
        >
          <span>View My Work</span>
          <ArrowUpRightIcon className='h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5' aria-hidden />
        </a>
        <a
          href='#about'
          className={cn(
            'inline-flex items-center justify-center rounded-full border px-4 py-2.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 sm:rounded-lg sm:py-2',
            isWine
              ? 'border-white/40 bg-transparent text-white hover:border-white'
              : 'border-[#800020]/30 bg-white text-[#242124] hover:border-[#800020] hover:text-[#800020]'
          )}
        >
          About Me
        </a>
        <Link
          href='/resume'
          className={cn(
            'group col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 sm:col-span-1 sm:rounded-lg sm:py-2',
            isWine
              ? 'border-white/40 bg-white/10 text-white hover:border-white hover:bg-white/20'
              : 'border-[#800020]/30 bg-[#800020]/5 text-[#800020] hover:border-[#800020] hover:bg-[#800020]/10'
          )}
        >
          <DownloadIcon className='h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5' aria-hidden />
          <span>Download Resume</span>
        </Link>
      </m.div>
    </div>
  )
}

const ScratchProjectCard = ({ start }: { start: number }) => {
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const isWine = useHeroTheme() === 'wine'
  const cardRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const mr = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 360, damping: 32, mass: 0.5 })
  const sy = useSpring(my, { stiffness: 360, damping: 32, mass: 0.5 })
  const sr = useSpring(mr, { stiffness: 280, damping: 28 })
  const maskImage = useMotionTemplate`radial-gradient(circle ${sr}px at ${sx}px ${sy}px, #000 0%, #000 72%, transparent 100%)`

  const updatePos = (clientX: number, clientY: number) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    mx.set(clientX - rect.left)
    my.set(clientY - rect.top)
  }

  const handleEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse') return
    updatePos(e.clientX, e.clientY)
    sx.jump(mx.get())
    sy.jump(my.get())
    setHovered(true)
    mr.set(135)
  }

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse') return
    updatePos(e.clientX, e.clientY)
  }

  const handleLeave = () => {
    setHovered(false)
    mr.set(0)
  }

  const scrollToProjects = () => {
    const target = document.querySelector('#projects')
    if (target) {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
    }
  }

  return (
    <m.div
      ref={cardRef}
      initial={{ opacity: 0, transform: 'translateY(16px)' }}
      animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
      transition={reveal(reduceMotion, start, 0.9)}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={scrollToProjects}
      className={cn(
        'group pointer-events-auto relative cursor-pointer overflow-hidden rounded-2xl border p-5 shadow-[0_12px_32px_-16px_rgba(128,0,32,0.14)] transition-colors duration-300 sm:p-6',
        isWine
          ? 'border-white/40 bg-gradient-to-br from-[#FAF2F4] to-[#E9C9D1]'
          : 'border-[#E9DADD] bg-[#FAF7F7] hover:border-[#800020]/45'
      )}
    >
      {/* Normal default card content */}
      <div className='flex items-center justify-between gap-2.5'>
        <div className='min-w-0 flex-1'>
          <p className={cn('font-serif text-xs italic', isWine ? 'text-[#5B0018]/85' : 'text-[#242124]/75')}>Featured Project</p>
          <h2 className='mt-1 font-serif text-2xl font-bold text-[#242124]'>DevPortfolio</h2>
          <p className={cn('mt-2 text-xs leading-relaxed sm:text-[13px]', isWine ? 'text-[#242124]/80' : 'text-[#242124]/75')}>
            A modern, responsive portfolio built with React and Tailwind.
          </p>
          <a
            href='#projects'
            onClick={e => {
              e.preventDefault()
              e.stopPropagation()
              scrollToProjects()
            }}
            className='mt-4 inline-flex items-center gap-1.5 border-b border-[#800020] pb-0.5 text-xs font-semibold text-[#800020] transition-opacity hover:opacity-75'
          >
            <span>View Project</span>
            <ArrowUpRightIcon className='h-3.5 w-3.5' aria-hidden />
          </a>
        </div>
        <m.div
          className='shrink-0 transition-transform duration-300 group-hover:scale-105'
          animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden
        >
          <svg viewBox='0 0 136 96' fill='none' className='h-20 w-24 sm:h-24 sm:w-28'>
            <polygon points='38,14 126,8 118,68 32,70' fill='#E9DADD' stroke='#CBB7BC' strokeWidth='1' />
            <polygon points='42,18 122,12 115,64 36,66' fill='#800020' />
            <text x='79' y='45' textAnchor='middle' fill='#FFFFFF' fontSize='17' fontFamily='monospace' fontWeight='600' transform='rotate(-3 79 45)'>{'</>'}</text>
            <polygon points='32,70 118,68 106,82 8,80' fill='#EFE8EA' stroke='#D8C8CC' strokeWidth='1' />
            <line x1='48' y1='77' x2='72' y2='77' stroke='#CBB7BC' strokeWidth='2' strokeLinecap='round' />
          </svg>
        </m.div>
      </div>

      {/* Wine-red scratch/lens layer revealed only while hovering */}
      {!reduceMotion && (
        <m.div
          aria-hidden={!hovered}
          style={{ maskImage, WebkitMaskImage: maskImage }}
          className='pointer-events-none absolute inset-0 z-10 flex items-center justify-between gap-2.5 rounded-2xl bg-[#800020] p-5 text-white sm:p-6'
        >
          <div className='min-w-0 flex-1'>
            <p className='font-serif text-xs italic text-white/80'>React · Vite · Tailwind</p>
            <h2 className='mt-1 font-serif text-2xl font-bold text-white'>DevPortfolio</h2>
            <p className='mt-2 text-xs leading-relaxed text-white/85 sm:text-[13px]'>
              Editorial design, smooth motion &amp; responsive architecture.
            </p>
            <span className='mt-4 inline-flex items-center gap-1.5 border-b border-white pb-0.5 text-xs font-semibold text-white'>
              <span>Explore Case Study</span>
              <ArrowUpRightIcon className='h-3.5 w-3.5' aria-hidden />
            </span>
          </div>
          <div className='shrink-0' aria-hidden>
            <svg viewBox='0 0 136 96' fill='none' className='h-20 w-24 sm:h-24 sm:w-28'>
              <polygon points='38,14 126,8 118,68 32,70' fill='#5B0018' stroke='#A32645' strokeWidth='1' />
              <polygon points='42,18 122,12 115,64 36,66' fill='#FFFFFF' />
              <text x='79' y='45' textAnchor='middle' fill='#800020' fontSize='17' fontFamily='monospace' fontWeight='700' transform='rotate(-3 79 45)'>{'</>'}</text>
              <polygon points='32,70 118,68 106,82 8,80' fill='#6E001B' stroke='#A32645' strokeWidth='1' />
              <line x1='48' y1='77' x2='72' y2='77' stroke='#E9DADD' strokeWidth='2' strokeLinecap='round' />
            </svg>
          </div>
        </m.div>
      )}
    </m.div>
  )
}

const RightShowcase = () => {
  const { MOTION } = useElias(); const reduceMotion = useReduce(); const started = useIntroStarted()
  const { theme, step } = useHeroThemeState()
  const isWine = theme === 'wine'
  const start = MOTION.delays.pad
  const stats = [
    { value: '10+', label: 'Projects' },
    { value: '2+', label: 'Years Learning' },
    { value: '100%', label: 'Passion' },
  ]
  const quoteText = isWine
    ? 'Design and engineering together turn concepts into memorable products.'
    : 'Code is my way of turning ideas into real, useful experiences.'
  return (
    <div className='ea-right flex flex-col gap-6'>
      <ScratchProjectCard start={start} />

      <m.div
        initial={{ opacity: 0, transform: 'translateY(14px)' }}
        animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
        transition={reveal(reduceMotion, start + 0.14, 0.9)}
        className={cn('grid grid-cols-3 divide-x text-center', isWine ? 'divide-white/25' : 'divide-[#E9DADD]')}
      >
        {stats.map((stat, idx) => (
          <m.div
            key={stat.label}
            initial={reduceMotion ? undefined : { opacity: 0, scale: 0.92 }}
            animate={started ? { opacity: 1, scale: 1 } : undefined}
            transition={reveal(reduceMotion, start + 0.18 + idx * 0.08, 0.7)}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            className='px-1.5 transition-transform'
          >
            <p className={cn('font-serif text-3xl font-bold sm:text-4xl', isWine ? 'text-white' : 'text-[#800020]')}>{stat.value}</p>
            <p className={cn('mt-1 whitespace-nowrap text-[11px] font-medium sm:text-xs', isWine ? 'text-[#F8EDF1]' : 'text-[#242124]')}>{stat.label}</p>
          </m.div>
        ))}
      </m.div>

      <m.blockquote
        initial={{ opacity: 0, transform: 'translateY(12px)' }}
        animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
        transition={reveal(reduceMotion, start + 0.28, 0.9)}
        className='flex items-start gap-3 pt-1'
      >
        <span aria-hidden className={cn('font-serif text-4xl leading-none', isWine ? 'text-white' : 'text-[#800020]')}>&ldquo;</span>
        <AnimatePresence mode='wait'>
          <m.p
            key={`quote-${theme}-${step}`}
            initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, transition: { duration: 0.45, ease: [0.42, 0, 0.58, 1] } }}
            transition={{ duration: reduceMotion ? 0 : 1.45, ease: [0.42, 0, 0.58, 1] }}
            className={cn('font-serif text-sm italic leading-relaxed sm:text-[15px]', isWine ? 'text-[#F8EDF1]' : 'text-[#242124]')}
          >
            {quoteText}
            <span aria-hidden className={cn('ml-3 inline-block h-px w-10 align-middle', isWine ? 'bg-white/50' : 'bg-[#800020]/50')} />
          </m.p>
        </AnimatePresence>
      </m.blockquote>
    </div>
  )
}

const SocialIcon = ({ label }: { label: string }) => {
  const key = label.toLowerCase()
  if (key.includes('github')) {
    return (
      <svg viewBox='0 0 24 24' className='h-5 w-5 fill-current' aria-hidden='true'>
        <path d='M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.36 6.84 9.71.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.36 9.36 0 0 1 12 6.94c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2z' />
      </svg>
    )
  }
  if (key.includes('linkedin')) {
    return (
      <svg viewBox='0 0 24 24' className='h-5 w-5 fill-current' aria-hidden='true'>
        <path d='M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.36 8.22 13.48 9.21 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z' />
      </svg>
    )
  }
  if (key.includes('instagram')) {
    return (
      <svg viewBox='0 0 24 24' className='h-5 w-5 fill-none stroke-current' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
        <rect x='3' y='3' width='18' height='18' rx='5' />
        <circle cx='12' cy='12' r='4' />
        <circle cx='17.5' cy='6.5' r='1' fill='currentColor' stroke='none' />
      </svg>
    )
  }
  return (
    <svg viewBox='0 0 24 24' className='h-5 w-5 fill-current' aria-hidden='true'>
      <path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
    </svg>
  )
}

const SocialLinks = () => {
  const { MOTION, SOCIAL_LINKS } = useElias(); const reduceMotion = useReduce(); const started = useIntroStarted()
  const theme = useHeroTheme()
  const isWine = theme === 'wine'
  const enter = (step: number) => reveal(reduceMotion, MOTION.delays.socials + step * 0.07, 0.8)
  return (
    <ul
      aria-label='Social links'
      className={`ea-socials mt-3 lg:mt-0 flex items-center gap-3 ${isWine ? 'text-white' : 'text-[#800020]'}`}
    >
      {SOCIAL_LINKS.map((link, i) => (
        <Fragment key={link.label}>
          {i > 0 && (
            <m.li
              aria-hidden
              className={`h-4 w-px ${isWine ? 'bg-white/40' : 'bg-[#800020]/35'}`}
              initial={{ opacity: 0, scaleY: 0 }}
              animate={started ? { opacity: 1, scaleY: 1 } : undefined}
              transition={enter(i * 2 - 1)}
            />
          )}
          <m.li
            initial={{ opacity: 0, transform: 'translateY(8px)' }}
            animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
            transition={enter(i * 2)}
          >
            <m.a
              href={link.href}
              target='_blank'
              rel='noreferrer'
              aria-label={link.label}
              title={link.label}
              whileHover={reduceMotion ? undefined : { y: -3, scale: 1.18 }}
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 380, damping: 20 }}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 ${isWine
                ? 'text-white hover:bg-white/15'
                : 'text-[#800020] hover:bg-[#800020]/10'
                }`}
            >
              <SocialIcon label={link.label} />
            </m.a>
          </m.li>
        </Fragment>
      ))}
    </ul>
  )
}

type Stage = 'typing' | 'pressing' | 'sealing'
const tomorrowLabel = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }
const pad = (v: number) => String(v).padStart(2, '0')

type EnvelopeProps = { date: string }
const Envelope = ({ date }: EnvelopeProps) => {
  const { LETTER } = useElias(); const reduceMotion = useReduce()
  const timing = (delay: number, duration: number) => reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }
  return (
    <span aria-hidden className='ea-envelope'>
      <m.span className='ea-envelope-letter' initial={{ transform: 'translateY(-78%)' }} animate={{ transform: 'translateY(6%)' }} transition={timing(0.2, 1.05)} />
      <span className='ea-envelope-side ea-envelope-left' /><span className='ea-envelope-side ea-envelope-right' /><span className='ea-envelope-bottom' />
      <m.span className='ea-envelope-flap' initial={{ transform: 'rotateX(180deg)', opacity: 0 }} animate={{ transform: 'rotateX(0deg)', opacity: 1 }} transition={timing(1.2, 0.95)}>
        <span className='ea-envelope-flap-shape' />
      </m.span>
      <m.span className='ea-wax-seal font-ea-display' initial={{ transform: 'scale(2.2)', opacity: 0 }} animate={{ transform: 'scale(1)', opacity: 1 }} transition={timing(2.25, 0.55)}>{LETTER.seal}</m.span>
      <m.span className='ea-postmark' initial={{ transform: 'scale(1.7) rotate(-34deg)', opacity: 0 }} animate={{ transform: 'scale(1) rotate(-12deg)', opacity: 1 }} transition={timing(2.75, 0.55)}>
        <span>{LETTER.postmark}</span><span className='ea-postmark-date'>{date}</span>
      </m.span>
    </span>
  )
}

const TomorrowLetter = () => {
  const { LETTER, MOTION } = useElias()
  const [index, setIndex] = useState(0); const [typed, setTyped] = useState(0); const [stage, setStage] = useState<Stage>('typing')
  const waitedRef = useRef({ step: '', ms: 0 })
  const reduceMotion = useReduce(); const started = useIntroStarted(); const onScreen = useHeroOnScreen()
  const timing = MOTION.letter
  const message = LETTER.messages[index]
  const shown = reduceMotion ? message : message.slice(0, typed)
  const finished = shown.length === message.length
  const swap = reduceMotion ? { duration: 0 } : { duration: 0.75, ease: EASE }
  useEffect(() => {
    if (!started || reduceMotion || !onScreen) return
    let delay: number; let step: () => void
    if (stage === 'typing' && typed < message.length) {
      const previous = message[typed - 1] ?? ''
      delay = timing.perCharacter + (/[,.]/.test(previous) ? timing.pauseAfterPunctuation : 0)
      step = () => setTyped(c => c + 1)
    } else if (stage === 'typing') {
      delay = timing.beforeSeal; step = () => setStage('pressing')
    } else if (stage === 'pressing') {
      delay = timing.press; step = () => setStage('sealing')
    } else {
      delay = timing.sealHold
      step = () => { setIndex(c => (c + 1) % LETTER.messages.length); setTyped(0); setStage('typing') }
    }
    const key = `${index}:${stage}:${typed}`
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0
    const begun = performance.now() - waited
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited))
    return () => { waitedRef.current = { step: key, ms: performance.now() - begun }; window.clearTimeout(timer) }
  }, [started, reduceMotion, onScreen, index, stage, typed, message, timing])
  return (
    <m.section aria-label={LETTER.eyebrow} className='ea-pad' initial={{ clipPath: 'inset(0% 0% 0% 100%)' }} animate={started ? { clipPath: 'inset(-10% -10% 0% -10%)' } : undefined} transition={reveal(reduceMotion, MOTION.delays.pad, 1.15)}>
      <p className='sr-only'>{`${LETTER.greeting} ${LETTER.messages[0]}`}</p>
      <div aria-hidden className='ea-pad-inner'>
        <AnimatePresence mode='wait' initial={false}>
          {stage !== 'sealing' ? (
            <m.div key={`sheet-${index}`} className='ea-letter-sheet' initial={{ opacity: 0, transform: 'translateY(28px) rotate(-1.4deg)' }} animate={{ opacity: 1, transform: 'translateY(0px) rotate(-1.4deg)' }} exit={{ opacity: 0, transform: 'translateY(40px) scale(0.94) rotate(-1.4deg)' }} transition={swap}>
              <p className='ea-letter-eyebrow'>{LETTER.eyebrow}</p>
              <span className={cn('ea-letter-stamp', finished && 'is-ready', stage === 'pressing' && 'is-pressed')}>{LETTER.stamp}</span>
              <p className='ea-letter-greeting'>{LETTER.greeting}</p>
              <p className='ea-letter-field ea-letter-read'>{shown}{stage === 'typing' && !reduceMotion && <span className='ea-letter-caret' />}</p>
              <p className='ea-letter-meta'>{LETTER.counter} {pad(index + 1)} / {pad(LETTER.messages.length)}</p>
            </m.div>
          ) : (
            <m.div key={`envelope-${index}`} className='ea-letter-envelope-view' initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: '70%', rotate: 8 }} transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.6, 0, 0.35, 1] }}>
              <p className='ea-letter-eyebrow'>{LETTER.sealing} · {tomorrowLabel()}</p>
              <Envelope date={tomorrowLabel()} />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.section>
  )
}

const COVER_ART = { sunrise: AuthorCoverSunrise, lamp: AuthorCoverLamp, path: AuthorCoverPath, days: AuthorCoverDays }
const TURN_SPRING = { stiffness: 160, damping: 20, mass: 0.7 }
const OPEN_SPRING = { stiffness: 90, damping: 17, mass: 0.9 }
const REST = { rotateY: -24, rotateX: 6 }

const FeaturedBook = () => {
  const { BOOK_CARD, BOOKS, MOTION, NAME } = useElias()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [cycled, setCycled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const swapRef = useRef<number | null>(null)
  const shownRef = useRef<{ index: number; ms: number } | null>(null)
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const onScreen = useHeroOnScreen()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const peek = useMotionValue(0)
  const openness = useMotionValue(0)
  const springX = useSpring(pointerX, TURN_SPRING)
  const springY = useSpring(pointerY, TURN_SPRING)
  const springPeek = useSpring(peek, TURN_SPRING)
  const springOpen = useSpring(openness, OPEN_SPRING)

  const rotateY = useTransform([springX, springOpen], ([x, o]: number[]) => (REST.rotateY + x * MOTION.bookTilt) * (1 - o) + x * 3 * o)
  const rotateX = useTransform([springY, springOpen], ([y, o]: number[]) => (REST.rotateX - y * MOTION.bookTilt * 0.5) * (1 - o) - y * 2 * o)
  const shiftX = useTransform(springOpen, v => `${v * 50}%`)
  const scale = useTransform(springOpen, v => 1 + v * 0.2)
  const shadowScale = useTransform(springOpen, v => 1 + v * 1.1)
  const coverRotate = useTransform([springPeek, springOpen], ([p, o]: number[]) => -Math.max(p * MOTION.bookOpen, o * 178))
  const turnActive = finePointer && !reduceMotion
  const { delays } = MOTION
  const book = BOOKS[index]
  const CoverArt = COVER_ART[book.art as keyof typeof COVER_ART]
  const coverStyle = {
    rotateY, rotateX, x: shiftX, scale,
    '--ea-cover': book.colors.cover, '--ea-cover-type': book.colors.type, '--ea-spine': book.colors.spine
  } as MotionStyle
  const closeBook = () => { setOpen(false); openness.set(0) }
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeBook() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })
  useEffect(() => { return () => { if (swapRef.current) window.clearTimeout(swapRef.current) } }, [])

  const handleClick = () => {
    peek.set(0)
    if (!open) { setOpen(true); if (reduceMotion) springOpen.jump(1); openness.set(1); return }
    closeBook()
    if (reduceMotion) springOpen.jump(0)
    swapRef.current = window.setTimeout(() => {
      setCycled(true); setIndex(c => (c + 1) % BOOKS.length)
    }, reduceMotion ? 0 : 650)
  }
  useEffect(() => {
    if (!started || hovered || open || reduceMotion || !onScreen) return
    const shown = shownRef.current?.index === index ? shownRef.current.ms : 0
    const begun = performance.now() - shown
    const timer = window.setTimeout(() => {
      setCycled(true); setIndex(c => (c + 1) % BOOKS.length)
    }, Math.max(0, MOTION.bookCycle * 1000 - shown))
    return () => { shownRef.current = { index, ms: performance.now() - begun }; window.clearTimeout(timer) }
  }, [started, hovered, open, reduceMotion, onScreen, index])
  useEffect(() => { shownRef.current = null }, [hovered, open])
  const handlePointerEnter = () => { setHovered(true); if (turnActive && !open) peek.set(1) }
  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!turnActive) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
  }
  const handlePointerLeave = () => { setHovered(false); pointerX.set(0); pointerY.set(0); peek.set(0) }

  return (
    <figure className='ea-book'>
      <m.button type='button' aria-expanded={open}
        aria-label={`${open ? BOOK_CARD.close : BOOK_CARD.open} ${book.title}`}
        className='ea-book-frame block w-full overflow-hidden'
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={started ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={reveal(reduceMotion, delays.book, 1.05)}
        onPointerEnter={handlePointerEnter} onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave} onClick={handleClick}>
        <span aria-hidden className='ea-book-stage'>
          <m.span className='ea-book-shadow' style={{ scaleX: shadowScale }} />
          <AnimatePresence initial={false}>
            <m.span key={index} className='ea-book-slot'
              initial={{ transform: 'translateX(100%)' }} animate={{ transform: 'translateX(0%)' }}
              exit={{ transform: 'translateX(-100%)' }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.65, 0, 0.35, 1] }}>
              <m.span className='ea-book-3d' style={coverStyle}
                initial={cycled ? false : { y: '18%', opacity: 0 }}
                animate={started ? { y: '0%', opacity: 1 } : undefined}
                transition={reveal(reduceMotion, delays.book + 0.35, 1.1)}>
                <span className='ea-book-back' /><span className='ea-book-edge' />
                <span className='ea-book-spine'><span>{book.title}</span></span>
                <span className='ea-book-page'>
                  <span className='ea-book-page-text'>{book.text}</span>
                  <span className='ea-book-folio'>{BOOK_CARD.folio}</span>
                </span>
                <span className='ea-book-hinge'>
                  <m.span className='ea-book-cover' style={{ rotateY: coverRotate }}>
                    <span className='ea-book-cover-front'>
                      <CoverArt className='ea-book-art' />
                      <span className='ea-book-title font-ea-display'>
                        {book.coverLines.map(line => <span key={line} className='block'>{line}</span>)}
                      </span>
                      <span className='ea-book-byline'><span>{`${NAME.first} ${NAME.last}`.trim()}</span></span>
                    </span>
                    <span className='ea-book-cover-inside'>
                      <span className='ea-book-page-chapter'>{book.chapter}</span>
                      <span className='ea-book-inside-title font-ea-display'>{book.chapterTitle}</span>
                    </span>
                  </m.span>
                </span>
              </m.span>
            </m.span>
          </AnimatePresence>
        </span>
      </m.button>
      <p className='sr-only' aria-live='polite'>
        {open ? `${book.title}. ${book.chapter}: ${book.chapterTitle}. ${book.text}` : ''}
      </p>
      <figcaption className='ea-book-caption flex items-center gap-3'>
        <m.span className='ea-book-label text-ea-ink mr-auto text-[15px] font-medium whitespace-nowrap'
          initial={{ opacity: 0, transform: 'translateX(-12px)' }}
          animate={started ? { opacity: 1, transform: 'translateX(0px)' } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.45, 0.8)}>
          <m.span key={index} className='block' initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}>
            {book.label}
          </m.span>
        </m.span>
        <m.span className='ea-book-topics text-ea-muted text-[13px] whitespace-nowrap'
          initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.6, 0.8)}>
          <m.span key={index} className='block' initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}>
            {book.topics.map((topic, pos) => (
              <Fragment key={topic}>
                {pos > 0 && <span aria-hidden className='text-ea-accent'>{' / '}</span>}
                {topic}
              </Fragment>
            ))}
          </m.span>
        </m.span>
        <m.a href={BOOK_CARD.href} aria-label={`Read about ${book.title}`}
          className='ea-book-arrow relative shrink-0 rounded-full after:absolute after:-inset-2'
          initial={{ transform: 'scale(0) rotate(-90deg)' }}
          animate={started ? { transform: 'scale(1) rotate(0deg)' } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.7, 0.7)}>
          <span className='ea-cta-mark ea-cta-diagonal'>
            <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
            <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
          </span>
        </m.a>
      </figcaption>
    </figure>
  )
}

const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 }
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 }

const HeroSection = () => {
  const { BOOKS, IMAGES, MOTION, NAME, REDUCED } = useElias()
  const [opened, setOpened] = useState(false)
  const [spotReady, setSpotReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const [poseStep, setPoseStep] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const spotOpenRef = useRef(false)
  const reduceMotion = useReduce()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const composition = useMediaQuery(MEDIA.composition)
  const mediaReduced = useMediaQuery(MEDIA.reducedMotion)
  const prefersReduced = REDUCED ?? mediaReduced
  const pointerX = useMotionValue(0); const pointerY = useMotionValue(0)
  const depthX = useSpring(pointerX, DEPTH_SPRING); const depthY = useSpring(pointerY, DEPTH_SPRING)
  const firstX = useTransform(depthX, v => v * 0)
  const firstY = useTransform(depthY, v => v * 0)
  const spotStyle = {} as MotionStyle
  const { delays } = MOTION
  const started = opened || prefersReduced
  const pendulum = usePendulumController(poseStep, !!prefersReduced)

  const handleSplashOpen = useCallback(() => setOpened(true), [])
  const [navActiveHref, setNavActiveHref] = useState('#top')
  const [navHoveredHref, setNavHoveredHref] = useState<string | null>(null)

  const renderHeroLayer = (theme: 'light' | 'wine') => {
    const isWine = theme === 'wine'
    return (
      <HeroThemeContext.Provider
        value={{
          theme,
          step: poseStep,
          activeHref: navActiveHref,
          setActiveHref: setNavActiveHref,
          hoveredHref: navHoveredHref,
          setHoveredHref: setNavHoveredHref,
        }}
      >
        <svg aria-hidden viewBox='0 0 260 90' fill='none' preserveAspectRatio='none' className='pointer-events-none absolute bottom-0 left-0 z-0 h-14 w-40 sm:h-16 sm:w-56'>
          <path d='M0 0 C55 24, 92 64, 240 90 L0 90 Z' fill={isWine ? '#F4DCE2' : '#800020'} />
        </svg>
        <svg aria-hidden viewBox='0 0 280 75' fill='none' preserveAspectRatio='none' className='pointer-events-none absolute bottom-0 right-0 z-0 h-12 w-44 sm:h-14 sm:w-60'>
          <path d='M280 12 C195 2, 115 48, 0 75 L280 75 Z' fill={isWine ? '#F4DCE2' : '#800020'} />
        </svg>
        <HeroNavbar />
        <div className='ea-wrap ea-stage'>
          <m.div className='ea-canvas' style={spotStyle}>
            <div className='ea-figure'>
              {/* Breathing & Floating Circle Backdrop */}
              <m.div
                aria-hidden
                initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
                animate={
                  started
                    ? reduceMotion
                      ? { opacity: 1, scale: 1 }
                      : { opacity: 1, scale: [1, 1.04, 1], y: [0, -6, 0] }
                    : undefined
                }
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                      opacity: { duration: 0.8, delay: Math.max(0, delays.portrait - 0.1) },
                      scale: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
                      y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
                    }
                }
                className={cn(
                  'ea-circle-ball pointer-events-none rounded-full',
                  isWine
                    ? 'bg-white shadow-[0_0_55px_rgba(255,255,255,0.28)]'
                    : 'bg-[#6E001B] shadow-[0_0_55px_rgba(128,0,32,0.25)]'
                )}
              />

              {/* Rotating Orbital Rings & Scattered Twinkling Sparkles */}
              <div aria-hidden className='ea-orbit pointer-events-none'>
                {/* Primary Rotating Ellipse + Sparkle Star */}
                <m.svg
                  viewBox='0 0 420 420'
                  fill='none'
                  animate={reduceMotion ? undefined : { rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                  className='absolute inset-0 h-full w-full'
                >
                  <ellipse
                    cx='210'
                    cy='210'
                    rx='202'
                    ry='96'
                    transform='rotate(-40 210 210)'
                    stroke={isWine ? '#FFFFFF' : '#A32645'}
                    strokeWidth='1.2'
                    strokeOpacity={isWine ? '0.5' : '0.55'}
                  />
                  <path
                    d='M326 64 L329 73 L338 76 L329 79 L326 88 L323 79 L314 76 L323 73 Z'
                    fill={isWine ? '#FFFFFF' : '#800020'}
                  />
                </m.svg>

                {/* Counter-Rotating Dashed Orbit */}
                <m.svg
                  viewBox='0 0 420 420'
                  fill='none'
                  animate={reduceMotion ? undefined : { rotate: -360 }}
                  transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                  className='absolute inset-0 h-full w-full'
                >
                  <ellipse
                    cx='210'
                    cy='210'
                    rx='182'
                    ry='84'
                    transform='rotate(35 210 210)'
                    stroke={isWine ? '#FFD1DC' : '#800020'}
                    strokeWidth='1'
                    strokeDasharray='5 7'
                    strokeOpacity={isWine ? '0.45' : '0.4'}
                  />
                  <circle
                    cx='82'
                    cy='148'
                    r='3.5'
                    fill={isWine ? '#FFFFFF' : '#800020'}
                    fillOpacity='0.85'
                  />
                  <circle
                    cx='340'
                    cy='272'
                    r='2.5'
                    fill={isWine ? '#FFD1DC' : '#A32645'}
                    fillOpacity='0.75'
                  />
                </m.svg>

                {/* Scattered Floating & Twinkling Particles */}
                {[
                  { top: '12%', left: '16%', size: 12, delay: 0 },
                  { top: '18%', right: '10%', size: 9, delay: 0.7 },
                  { bottom: '20%', left: '10%', size: 8, delay: 1.3 },
                  { bottom: '14%', right: '16%', size: 11, delay: 0.4 },
                  { top: '48%', left: '4%', size: 6, delay: 1.8 },
                  { top: '44%', right: '4%', size: 7, delay: 1.0 },
                ].map((pt, idx) => (
                  <m.svg
                    key={idx}
                    viewBox='0 0 24 24'
                    style={{
                      position: 'absolute',
                      top: pt.top,
                      left: pt.left,
                      right: pt.right,
                      bottom: pt.bottom,
                      width: pt.size,
                      height: pt.size,
                    }}
                    animate={
                      reduceMotion
                        ? undefined
                        : {
                          y: [0, -8, 0],
                          scale: [0.8, 1.25, 0.8],
                          opacity: [0.35, 1, 0.35],
                          rotate: [0, 45, 0],
                        }
                    }
                    transition={{
                      duration: 3.2 + idx * 0.35,
                      delay: pt.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <path
                      d='M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z'
                      fill={isWine ? '#FFFFFF' : '#800020'}
                    />
                  </m.svg>
                ))}
              </div>
              {!composition && IMAGES.portrait && (
                <CharacterPoseTransition
                  poseIndex={pendulum.poseIndex}
                  started={started}
                  reduceMotion={!!reduceMotion}
                  delay={delays.portrait}
                  alt={IMAGES.portrait.alt}
                  width={IMAGES.portrait.width}
                  height={IMAGES.portrait.height}
                  onTap={() => setPoseStep(prev => prev + 1)}
                />
              )}
            </div>
            <AuthorIntro titleX={firstX} titleY={firstY} />
            <RightShowcase />
            {BOOKS.length > 0 && (
              <OnScreenContext.Provider value={onScreen}>
                <FeaturedBook />
              </OnScreenContext.Provider>
            )}
            <SocialLinks />
          </m.div>
        </div>
      </HeroThemeContext.Provider>
    )
  }

  return (
    <section ref={sectionRef} id='top' aria-label={`${NAME.first} ${NAME.last}`}
      className='ea-hero bg-ea-page text-ea-ink font-ea-sans relative'>
      <AuthorInkFilters />
      {!prefersReduced && <InkSplash onOpen={handleSplashOpen} />}
      <IntroContext.Provider value={started}>
        {/* Theme A: Light Mode Base Layer */}
        <div
          aria-hidden={pendulum.isWine}
          className={pendulum.isWine ? 'pointer-events-none' : 'pointer-events-auto'}
        >
          {renderHeroLayer('light')}
        </div>

        {/* Theme B: Wine Red Mode Clipped by Character Hover/Tap Wipe */}
        <m.div
          aria-hidden={!pendulum.isWine}
          style={{ clipPath: pendulum.clipPath, WebkitClipPath: pendulum.clipPath }}
          className={`${pendulum.isWine ? 'pointer-events-auto' : 'pointer-events-none'} absolute inset-0 z-10 bg-[#800020]`}
        >
          {renderHeroLayer('wine')}
        </m.div>

        {/* Synchronized Character Pose Layer (above wipe layers on desktop) */}
        {IMAGES.portrait && composition && (
          <div className='pointer-events-none absolute inset-0 z-20 flex flex-col'>
            <div className='h-20 shrink-0' aria-hidden />
            <div className='ea-wrap ea-stage flex-1'>
              <m.div ref={canvasRef} className='ea-canvas' style={spotStyle}>
                <div className='ea-figure'>
                  <CharacterPoseTransition
                    poseIndex={pendulum.poseIndex}
                    started={started}
                    reduceMotion={!!reduceMotion}
                    delay={delays.portrait}
                    alt={IMAGES.portrait.alt}
                    width={IMAGES.portrait.width}
                    height={IMAGES.portrait.height}
                    onTap={() => setPoseStep(prev => prev + 1)}
                  />
                </div>
              </m.div>
            </div>
          </div>
        )}

        {/* Interactive Tap Hint Pill so visitors discover the theme/pose toggle */}
        <div className='pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-center px-4'>
          <m.button
            type='button'
            onClick={() => setPoseStep(prev => prev + 1)}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
            whileHover={prefersReduced ? undefined : { scale: 1.05, y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.96 }}
            className='pointer-events-auto group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#800020]/30 bg-white/95 px-4 py-2 font-sans text-xs font-bold tracking-wide text-[#800020] shadow-[0_12px_30px_-8px_rgba(128,0,32,0.32)] backdrop-blur-md transition-colors duration-300 hover:border-white hover:bg-[#800020] hover:text-white'
          >
            <span className='relative flex h-2.5 w-2.5' aria-hidden='true'>
              <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-[#800020] opacity-70 group-hover:bg-white' />
              <span className='relative inline-flex h-2.5 w-2.5 rounded-full bg-[#800020] group-hover:bg-white' />
            </span>
            <span>Tap me to switch theme</span>
          </m.button>
        </div>
      </IntroContext.Provider>
    </section>
  )
}

const FILL = { width: '100%' } as const

const BLOCK_CSS = `
[data-slot='elias'], .ea-hero {
  --color-ea-page: #FFFFFF; --color-ea-accent: #800020; --color-ea-ink: #800020;
  --color-ea-muted: #9E5A6B; --color-ea-paper: #FAF2F4;
  --font-ea-display: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-ea-sans: 'Figtree', ui-sans-serif, system-ui, sans-serif;
  --font-ea-mono: 'IBM Plex Mono', ui-monospace, 'Courier New', monospace;
}
@layer utilities {
  .bg-ea-page { background-color: var(--color-ea-page); }
  .bg-ea-ink { background-color: var(--color-ea-ink); }
  .bg-ea-accent { background-color: var(--color-ea-accent); }
  .text-ea-page { color: var(--color-ea-page); }
  .text-ea-page\\/70 { color: color-mix(in oklab, var(--color-ea-page) 70%, transparent); }
  .text-ea-ink { color: var(--color-ea-ink); }
  .text-ea-accent { color: var(--color-ea-accent); }
  .text-ea-muted { color: var(--color-ea-muted); }
  .border-ea-accent { border-color: var(--color-ea-accent); }
  .ring-ea-page { --tw-ring-color: var(--color-ea-page); }
  .font-ea-display { font-family: var(--font-ea-display); }
  .font-ea-sans { font-family: var(--font-ea-sans); }
  .font-ea-mono { font-family: var(--font-ea-mono); }
}
.ea-hero { --ea-gutter:16px;--ea-nav-h:84px;--ea-w:min(100cqw - 2*var(--ea-gutter),1440px);container-type:inline-size;min-height:100svh;overflow:clip; }
@media(min-width:640px){.ea-hero{--ea-gutter:24px;}}
@media(min-width:1024px){.ea-hero{--ea-gutter:40px;}}
.ea-wrap{width:var(--ea-w);margin-inline:auto;}
.ea-nav{container-type:inline-size;display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;align-items:center;row-gap:6px;padding-block:14px 6px;}
.ea-nav-logo{grid-row:1;grid-column:1/-1;justify-self:center;}
.ea-nav-cta{grid-row:1;grid-column:1/-1;justify-self:end;}
.ea-nav-left,.ea-nav-right{display:contents;white-space:nowrap;}
.ea-nav-left>li,.ea-nav-right>li{grid-row:2;}
@media(max-width:1023px){.ea-nav-cta .ea-cta{gap:0;padding:4px;}.ea-nav-cta .ea-cta-label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}}
.ea-nav-status{display:none;}
.ea-roll{position:relative;display:inline-block;overflow:hidden;line-height:1.25;}
.ea-roll>span{display:block;transition:transform 0.5s cubic-bezier(0.16,1,0.3,1);}
.ea-roll>span+span{position:absolute;inset:0;transform:translateY(100%);}
@media(hover:hover){.ea-nav-link:hover .ea-roll>span:first-child{transform:translateY(-100%);}.ea-nav-link:hover .ea-roll>span+span{transform:translateY(0);}}
.ea-nav-link{font-size:clamp(12px,3.4vw,13px);letter-spacing:0.06em;}
.ea-nav-logo{font-size:28px;}
@media(min-width:640px){
  .ea-nav{--ea-nav-u:calc(100cqw/1280);--ea-nav-gap:clamp(16px,2.6vw,28px);grid-template-columns:1fr auto 1fr;grid-template-areas:'left logo right';justify-content:normal;height:var(--ea-nav-h);padding-block:0;}
  .ea-nav-logo{grid-area:logo;}.ea-nav-left,.ea-nav-right{display:flex;}
  .ea-nav-left{grid-area:left;justify-self:end;gap:var(--ea-nav-gap);margin-right:var(--ea-nav-gap);}
  .ea-nav-right{grid-area:right;justify-self:start;gap:var(--ea-nav-gap);margin-left:var(--ea-nav-gap);}
  .ea-nav-cta{grid-area:right;}
  .ea-nav-link{font-size:clamp(13px,14*var(--ea-nav-u),15px);}
  .ea-nav-logo{font-size:clamp(26px,29*var(--ea-nav-u),32px);}
}
@media(min-width:1024px){.ea-nav{--ea-nav-gap:clamp(36px,64*var(--ea-nav-u),80px);}}
@media(min-width:1280px){
  .ea-nav-status{grid-area:left;justify-self:start;display:inline-flex;align-items:center;gap:8px;color:var(--color-ea-muted);font-size:11px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;white-space:nowrap;}
  .ea-nav-status-dot{position:relative;width:7px;height:7px;margin-right:2px;border-radius:50%;background:var(--color-ea-accent);}
  .ea-nav-status-dot::after{content:'';position:absolute;inset:0;border-radius:50%;background:var(--color-ea-accent);animation:ea-breathe 2.4s cubic-bezier(0.16,1,0.3,1) infinite;}
}
.ea-cta{--ea-cta-mark:34px;position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:14px;height:44px;padding-inline:20px 5px;overflow:hidden;border:1px solid rgb(23 20 18/0.4);border-radius:999px;color:var(--color-ea-ink);font-size:12.5px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;white-space:nowrap;transition:color 0.4s cubic-bezier(0.16,1,0.3,1),border-color 0.4s cubic-bezier(0.16,1,0.3,1);}
.ea-cta::before{content:'';position:absolute;z-index:-1;top:50%;right:calc(5px + var(--ea-cta-mark)/2);width:var(--ea-cta-mark);height:var(--ea-cta-mark);margin:calc(var(--ea-cta-mark)/-2) calc(var(--ea-cta-mark)/-2) 0 0;border-radius:50%;background:var(--color-ea-ink);transform:scale(0);transition:transform 0.65s cubic-bezier(0.16,1,0.3,1);}
.ea-cta-mark{position:relative;display:grid;place-items:center;width:var(--ea-cta-mark);height:var(--ea-cta-mark);overflow:hidden;border-radius:50%;background:var(--color-ea-accent);color:var(--color-ea-page);transition:transform 0.4s cubic-bezier(0.16,1,0.3,1);}
.ea-cta-arrow{position:absolute;width:44%;height:44%;transition:transform 0.5s cubic-bezier(0.16,1,0.3,1);}
.ea-cta-arrow-in{transform:translateX(-160%);}
.ea-cta-diagonal .ea-cta-arrow-in{transform:translate(-160%,160%);}
.ea-cta:disabled{opacity:0.4;}
@media(hover:hover){
  .ea-cta:not(:disabled):hover{border-color:var(--color-ea-ink);color:var(--color-ea-page);}
  .ea-cta:not(:disabled):hover::before{transform:scale(14);}
  .ea-cta:not(:disabled):hover .ea-cta-mark{transform:scale(1.06);}
  .ea-cta:not(:disabled):hover .ea-cta-arrow-out{transform:translateX(160%);}
  .ea-cta-diagonal:not(:disabled):hover .ea-cta-arrow-out{transform:translate(160%,-160%);}
  .ea-cta:not(:disabled):hover .ea-cta-arrow-in{transform:translate(0,0);}
}
.ea-cta:focus-visible{border-color:var(--color-ea-ink);color:var(--color-ea-page);outline:2px solid var(--color-ea-accent);outline-offset:3px;}
.ea-cta:focus-visible::before{transform:scale(14);}
.ea-stage{padding-block:32px 96px;}
.ea-canvas{display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:'intro''socials''figure''right';row-gap:22px;}
.ea-figure{grid-area:figure;position:relative;min-height:290px;overflow:hidden;container-type:inline-size;}
.ea-circle-ball{position:absolute;z-index:0;top:50%;left:50%;width:230px;height:230px;margin:-115px 0 0 -115px;}
.ea-orbit{position:absolute;z-index:0;top:50%;left:50%;width:300px;height:300px;margin:-150px 0 0 -150px;}
.ea-right{grid-area:right;}
.ea-layer{display:contents;}
.ea-ink-first,.ea-ink-last{color:var(--color-ea-accent);filter:url(#ea-ink-outline);}
.ea-ink-last{color:var(--color-ea-ink);}
.ea-ink-portrait{filter:url(#ea-ink-duotone);}
.ea-name{position:relative;display:flex;flex-direction:column;line-height:0.8;}
.ea-name-first,.ea-name-last{letter-spacing:0.02em;}
.ea-name{--ea-mask-top:0.015em;--ea-mask-bottom:0.015em;}
.ea-letter-mask{clip-path:inset(var(--ea-mask-top) -0.25em var(--ea-mask-bottom) -0.25em);}
.ea-name-first{font-size:27.4cqw;margin-left:-0.039em;}
.ea-name-last{align-self:flex-end;font-size:22.3cqw;margin-right:-0.05em;}
.ea-figure::after{display:none;}
.ea-portrait{position:absolute;z-index:2;top:8px;left:0;right:0;margin-inline:auto;height:calc(100% + 96px);width:auto;max-width:none;object-fit:contain;filter:drop-shadow(0 24px 36px rgb(23 23 23/0.16));}
.ea-intro{grid-area:intro;}
.ea-intro-roles{display:flex;flex-wrap:wrap;gap:0.75em;font-size:11px;letter-spacing:0.2em;margin-bottom:14px;}
.ea-intro-headline{font-size:24px;line-height:1.14;letter-spacing:-0.01em;margin-bottom:22px;}
.ea-intro-rule{width:52px;height:2px;margin-bottom:22px;}
.ea-intro-description{max-width:260px;font-size:15px;line-height:1.55;}
.ea-book{grid-area:book;}
.ea-book-frame{position:relative;aspect-ratio:324/207;border-radius:10px;background:var(--color-ea-paper);container-type:size;}
.ea-book-caption{margin-top:12px;}
.ea-socials{grid-area:socials;justify-self:center;}
@media(min-width:640px){
  .ea-canvas{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:'intro figure''socials figure''right right';column-gap:32px;}
  .ea-figure{min-height:360px;}
  .ea-socials{justify-self:start;}
}
.ea-pad{grid-area:pad;position:relative;}
.ea-pad-inner{display:flex;flex-direction:column;height:100%;min-height:380px;}
.ea-letter-sheet,.ea-letter-envelope-view{position:relative;display:flex;flex:1;flex-direction:column;}
.ea-letter-sheet{padding:24px 22px 18px;border-radius:4px;background:#FFFFFF;border:1px solid #E9DADD;box-shadow:0 18px 40px -18px rgb(128 0 32/0.25);}
.ea-letter-eyebrow{padding-right:64px;color:var(--color-ea-muted);font-size:11px;font-weight:600;letter-spacing:0.24em;text-transform:uppercase;}
.ea-letter-stamp{position:absolute;top:14px;right:14px;display:grid;place-items:center;width:76px;height:76px;padding:0 0 0 0.16em;border:2px solid var(--color-ea-accent);border-radius:50%;color:var(--color-ea-accent);font-size:10.5px;font-weight:700;line-height:1.3;text-align:center;letter-spacing:0.16em;text-transform:uppercase;transform:rotate(12deg);transition:transform 0.45s cubic-bezier(0.16,1,0.3,1),background-color 0.3s,color 0.3s,opacity 0.4s;opacity:0.35;}
.ea-letter-stamp.is-ready{opacity:1;}
.ea-letter-stamp.is-pressed{background:var(--color-ea-accent);color:var(--color-ea-page);transform:rotate(0deg) scale(0.86);}
.ea-letter-greeting{display:block;margin-top:20px;color:var(--color-ea-ink);font-family:var(--font-ea-mono);font-size:17px;}
.ea-letter-field{flex:1;width:100%;min-height:84px;margin-top:4px;padding:0;border:0;background:transparent;color:var(--color-ea-ink);caret-color:var(--color-ea-accent);font-family:var(--font-ea-mono);font-size:17px;line-height:1.65;resize:none;outline:none;}
.ea-letter-read{white-space:pre-wrap;}
.ea-letter-caret{display:inline-block;width:0.55em;height:1.1em;margin-left:2px;background:var(--color-ea-accent);vertical-align:-0.2em;animation:ea-caret 1s steps(2,jump-none) infinite;}
@keyframes ea-caret{50%{opacity:0;}}
.ea-letter-meta{margin-top:auto;color:var(--color-ea-muted);font-size:11px;font-weight:500;letter-spacing:0.18em;text-transform:uppercase;}
.ea-letter-envelope-view{align-items:center;justify-content:center;gap:18px;text-align:center;}
.ea-letter-envelope-view .ea-letter-eyebrow{padding-right:0;}
.ea-envelope{position:relative;display:block;width:min(100%,320px);aspect-ratio:1.62;border-radius:6px;background:#F6ECEF;box-shadow:0 22px 40px -22px rgb(128 0 32/0.35),0 2px 6px -2px rgb(128 0 32/0.15);container-type:inline-size;perspective:900px;}
.ea-envelope>span{position:absolute;}
.ea-envelope-letter{inset:6% 7% auto;height:86%;border-radius:3px;background:repeating-linear-gradient(to bottom,transparent 0 9cqw,rgb(128 0 32/0.22) 9cqw 9.6cqw) 12% 22%/62% 40% no-repeat,#FFFFFF;box-shadow:0 2px 6px rgb(128 0 32/0.15);}
.ea-envelope-side{inset:0;border-radius:6px;background:#FAF2F4;}
.ea-envelope-left{clip-path:polygon(0 0,52% 56%,0 100%);}
.ea-envelope-right{clip-path:polygon(100% 0,48% 56%,100% 100%);}
.ea-envelope-bottom{inset:0;border-radius:6px;background:#FDF9FA;clip-path:polygon(0 100%,50% 47%,100% 100%);}
.ea-envelope-flap{inset:0 0 auto;height:60%;filter:drop-shadow(0 3px 3px rgb(128 0 32/0.18));transform-origin:top center;}
.ea-envelope-flap-shape{position:absolute;inset:0;border-radius:6px 6px 0 0;background:linear-gradient(to bottom,#EFE0E4,#F6ECEF);clip-path:polygon(0 0,100% 0,50% 100%);}
.ea-wax-seal{top:60%;left:50%;display:grid;place-items:center;width:17cqw;aspect-ratio:1;margin:-8.5cqw 0 0 -8.5cqw;border-radius:50%;background:radial-gradient(circle at 35% 30%,#A32645,var(--color-ea-accent) 55%,#5B0018);box-shadow:0 3px 6px rgb(128 0 32/0.3),inset 0 0 0 0.9cqw rgb(255 255 255/0.16);color:rgb(255 255 255/0.92);font-size:7.5cqw;font-weight:900;line-height:1;}
.ea-postmark{right:7%;bottom:9%;display:grid;place-items:center;align-content:center;width:23cqw;aspect-ratio:1;border:0.5cqw solid var(--color-ea-accent);border-radius:50%;color:var(--color-ea-accent);font-size:2.6cqw;font-weight:700;line-height:1.35;letter-spacing:0.16em;text-transform:uppercase;opacity:0.88;}
.ea-postmark::before{content:'';position:absolute;inset:7%;border:0.25cqw solid currentColor;border-radius:50%;}
.ea-postmark::after{content:'';position:absolute;top:30%;right:100%;width:26cqw;height:40%;background:repeating-linear-gradient(to bottom,currentColor 0 0.4cqw,transparent 0.4cqw 2.2cqw);opacity:0.7;}
.ea-postmark-date{font-family:var(--font-ea-mono);font-weight:400;letter-spacing:0.04em;}
@media(min-width:1024px) and (min-aspect-ratio:5/4){
  .ea-hero{display:grid;grid-template-rows:auto 1fr;}
  .ea-stage{position:relative;min-height:calc(var(--ea-w)*621/1600 + 40px);padding:0;}
  .ea-canvas{--ea-u:max(min(100cqw/1280,(100cqh - 40px)/621),100cqw/1600);--ea-slack:max(0px,100cqh - 685*var(--ea-u));--ea-head:calc(55*var(--ea-u));--ea-portrait-max:max(738*var(--ea-u),640px);--ea-portrait-left:max(100cqw - 1070*var(--ea-u),221px);--ea-top:max(10*var(--ea-u) + var(--ea-slack)*0.15,100cqh - var(--ea-portrait-max) - var(--ea-head));--ea-portrait-h:min(100cqh - var(--ea-top) - var(--ea-head),var(--ea-portrait-max));--ea-last-top:calc(var(--ea-top) + 242*var(--ea-u));--ea-last-base:calc(var(--ea-top) + 406*var(--ea-u));position:absolute;inset:0;display:block;container-type:size;}
  .ea-figure{display:contents;}
  .ea-layer{position:absolute;inset:0;display:block;pointer-events:none;}
  .ea-layer-name{z-index:0;}.ea-layer-portrait{z-index:2;}
  .ea-layer-base{--ea-spot:radial-gradient(circle var(--ea-spot-r,0px) at var(--ea-spot-x,0px) var(--ea-spot-y,0px),transparent calc(var(--ea-spot-r,0px) - 1px),#000 calc(var(--ea-spot-r,0px) + 1px));mask-image:var(--ea-spot);-webkit-mask-image:var(--ea-spot);}
  .ea-layer-ink{--ea-spot:radial-gradient(circle var(--ea-spot-r,0px) at var(--ea-spot-x,0px) var(--ea-spot-y,0px),#000 calc(var(--ea-spot-r,0px) + 1px),transparent calc(var(--ea-spot-r,0px) + 2px));mask-image:var(--ea-spot);-webkit-mask-image:var(--ea-spot);}
  .ea-name{--ea-mask-top:0.115em;--ea-mask-bottom:0.115em;position:static;display:block;line-height:1;}
  .ea-name-first,.ea-name-last{position:absolute;white-space:nowrap;}
  .ea-name-first{top:calc(var(--ea-top) - 0.136em);left:-0.039em;margin:0;font-size:calc(302*var(--ea-u));}
  .ea-name-last{top:calc(var(--ea-last-top) - 0.136em);right:-0.05em;margin:0;font-size:calc(225*var(--ea-u));}
  .ea-figure::after{display:none;}
  .ea-pad{position:absolute;z-index:1;top:calc(var(--ea-last-base) + 16*var(--ea-u));left:calc(620*var(--ea-u));width:calc(100% - 620*var(--ea-u));height:calc(100% - var(--ea-last-base) - 16*var(--ea-u));}
  .ea-pad-inner{min-height:0;padding:calc(14*var(--ea-u)) calc(18*var(--ea-u)) 0 max(120*var(--ea-u),var(--ea-portrait-left) + var(--ea-portrait-h)*1072/1336 - 620*var(--ea-u) + 14px + 24*var(--ea-u));}
  .ea-letter-sheet{padding:calc(24*var(--ea-u)) calc(26*var(--ea-u)) calc(18*var(--ea-u));border-radius:4px 4px 0 0;}
  .ea-letter-eyebrow,.ea-letter-meta{font-size:max(10px,11*var(--ea-u));}
  .ea-letter-stamp{top:calc(16*var(--ea-u));right:calc(18*var(--ea-u));width:max(64px,78*var(--ea-u));height:max(64px,78*var(--ea-u));font-size:max(9px,10.5*var(--ea-u));}
  .ea-letter-greeting{margin-top:calc(22*var(--ea-u));font-size:max(14px,18*var(--ea-u));}
  .ea-letter-field{min-height:0;font-size:max(14px,18*var(--ea-u));}
  .ea-envelope{width:min(100%,330*var(--ea-u));}
  .ea-circle-ball{top:46%;left:50%;width:calc(365*var(--ea-u));height:calc(365*var(--ea-u));margin:calc(-182.5*var(--ea-u)) 0 0 calc(-182.5*var(--ea-u));}
  .ea-orbit{top:46%;left:50%;width:calc(460*var(--ea-u));height:calc(460*var(--ea-u));margin:calc(-230*var(--ea-u)) 0 0 calc(-230*var(--ea-u));}
  .ea-portrait{z-index:2;top:calc(100% - var(--ea-portrait-h) * 1.02);left:50%;margin-left:calc(var(--ea-portrait-h) * -0.46);transform:none;height:calc(var(--ea-portrait-h) * 1.38);width:auto;object-fit:contain;}
  .ea-intro{position:absolute;z-index:3;top:calc(var(--ea-top) + 36*var(--ea-u));left:calc(36*var(--ea-u));width:calc(390*var(--ea-u));}
  .ea-right{position:absolute;z-index:3;top:calc(var(--ea-top) + 36*var(--ea-u));right:calc(36*var(--ea-u));width:calc(400*var(--ea-u));}
  .ea-intro-roles{gap:0.4em 0.55em;font-size:max(10px,11*var(--ea-u));letter-spacing:0.15em;margin-bottom:calc(18*var(--ea-u));}
  .ea-intro-headline{font-size:max(19px,26*var(--ea-u));line-height:1.12;margin-bottom:calc(26*var(--ea-u));}
  .ea-intro-rule{width:calc(52*var(--ea-u));margin-bottom:calc(26*var(--ea-u));}
  .ea-intro-description{max-width:calc(240*var(--ea-u));font-size:max(14px,15.5*var(--ea-u));line-height:1.6;text-wrap:pretty;}
  .ea-book{position:absolute;z-index:1;top:var(--ea-top);right:0;width:calc(344*var(--ea-u));}
  .ea-book-frame{border-radius:calc(12*var(--ea-u));height:calc(200*var(--ea-u));aspect-ratio:auto;}
  .ea-book-caption{gap:calc(10*var(--ea-u));margin-top:calc(8*var(--ea-u));}
  .ea-book-label{font-size:max(12px,14*var(--ea-u));}
  .ea-book-topics{font-size:max(11px,12.5*var(--ea-u));}
  .ea-socials{position:absolute;z-index:3;font-size:max(13px,13*var(--ea-u));top:calc(var(--ea-top) + 474*var(--ea-u));left:calc(36*var(--ea-u));}
}
.ea-link{position:relative;}
.ea-book-arrow .ea-cta-mark{--ea-cta-mark:clamp(22px,28*var(--ea-u,1px),28px);}
@media(hover:hover){
  .ea-link::after{content:'';position:absolute;inset-inline:0;bottom:calc(50% - 0.95em);height:1px;background:currentColor;transform:scaleX(0);transform-origin:right;transition:transform 0.45s cubic-bezier(0.16,1,0.3,1);}
  .ea-link:hover::after{transform:scaleX(1);transform-origin:left;}
  .ea-book:hover .ea-book-arrow .ea-cta-arrow-out{transform:translate(160%,-160%);}
  .ea-book:hover .ea-book-arrow .ea-cta-arrow-in{transform:translate(0,0);}
}
.ea-splash-name{width:min(88vw,130svh);max-height:70%;height:auto;overflow:visible;}
@media(prefers-reduced-motion:reduce){.ea-splash{display:none;}}
.ea-has-cursor,.ea-has-cursor *{cursor:none;}
.ea-book-slot{position:absolute;inset:0;display:grid;place-items:center;transform-style:preserve-3d;}
.ea-book-stage{position:absolute;inset:0;text-align:left;display:grid;place-items:center;perspective:900px;}
.ea-book-shadow{position:absolute;bottom:9cqh;width:46cqh;height:7cqh;border-radius:50%;background:radial-gradient(closest-side,rgb(23 20 18/0.35),transparent);filter:blur(4px);}
.ea-book-3d{--ea-book-depth:9cqh;position:relative;display:block;height:74cqh;aspect-ratio:0.72;transform-style:preserve-3d;}
.ea-book-3d>span{position:absolute;}
.ea-book-back{display:block;inset:0;border-radius:2px 5px 5px 2px;background:color-mix(in srgb,var(--ea-cover,#171412) 78%,black);transform:translateZ(calc(var(--ea-book-depth)/-2));}
.ea-book-edge{display:block;top:2%;right:0;width:var(--ea-book-depth);height:96%;background:repeating-linear-gradient(to right,#f3eee6 0 1.5px,#ddd5c8 1.5px 2.5px);transform:translateX(50%) rotateY(90deg);}
.ea-book-spine{top:0;left:0;width:var(--ea-book-depth);height:100%;display:grid;place-items:center;overflow:hidden;background:var(--ea-spine,var(--color-ea-accent));transform:translateX(-50%) rotateY(-90deg);}
.ea-book-spine>span{color:var(--ea-cover-type,var(--color-ea-ink));font-size:3.4cqh;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;white-space:nowrap;transform:rotate(90deg);}
.ea-book-page{inset:2% 3% 2% 0;display:flex;flex-direction:column;justify-content:center;gap:2.5cqh;padding:0 10% 0 14%;background:linear-gradient(to right,rgb(23 20 18/0.12),transparent 14%),#fbf9f5;transform:translateZ(calc(var(--ea-book-depth)/2 - 2px));}
.ea-book-page-chapter{color:var(--color-ea-accent);font-size:3cqh;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;}
.ea-book-page-text{color:#2a2522;font-size:3.8cqh;line-height:1.5;}
.ea-book-folio{position:absolute;bottom:6%;left:0;right:0;color:var(--color-ea-muted);font-size:3cqh;text-align:center;}
.ea-book-hinge{inset:0;transform:translateZ(calc(var(--ea-book-depth)/2));transform-style:preserve-3d;}
.ea-book-cover{position:absolute;inset:0;transform-origin:left center;transform-style:preserve-3d;}
.ea-book-cover-front,.ea-book-cover-inside{position:absolute;inset:0;display:flex;flex-direction:column;backface-visibility:hidden;}
.ea-book-cover-front{justify-content:space-between;padding:11% 10% 9%;border-radius:2px 5px 5px 2px;overflow:hidden;background:var(--ea-cover,var(--color-ea-ink));color:var(--ea-cover-type,var(--color-ea-page));box-shadow:inset 3px 0 0 rgb(255 255 255/0.25);}
.ea-book-cover-inside{justify-content:center;gap:2.5cqh;padding:0 12%;border-radius:5px 2px 2px 5px;background:linear-gradient(to left,rgb(23 20 18/0.12),transparent 14%),#fbf9f5;transform:rotateY(180deg);}
.ea-book-inside-title{color:var(--color-ea-ink);font-size:8cqh;font-weight:900;line-height:0.95;letter-spacing:-0.02em;text-transform:uppercase;}
.ea-book-title{font-size:9.6cqh;font-weight:900;line-height:0.92;letter-spacing:-0.02em;text-transform:uppercase;}
.ea-book-byline{display:flex;align-items:flex-end;justify-content:space-between;font-size:2.8cqh;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;}
.ea-book-art{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;}
.ea-book-title,.ea-book-byline{position:relative;}
@keyframes ea-breathe{0%{opacity:0.55;transform:scale(1);}70%,100%{opacity:0;transform:scale(3);}}
@media(prefers-reduced-motion:reduce){.ea-nav-status-dot::after,.ea-letter-caret{animation:none;}}
`

const Elias = ({
  brand = { name: '', href: '#' },
  navLinks = { left: [], right: [] },
  navCta,
  navStatus = { label: '', detail: '' },
  name = { first: '', last: '' },
  intro = { roles: [], headline: [], description: '' },
  portrait,
  books = [],
  bookCard = { href: '#', open: 'Open', close: 'Close and show the next book', folio: '1' },
  letter,
  socialLinks = [],
  motion,
  splash,
  reducedMotion,
  className
}: EliasProps) => {
  const value: EliasContextValue = {
    BRAND: brand,
    NAV_LINKS: navLinks,
    NAV_CTA: navCta,
    NAV_STATUS: navStatus,
    NAME: name,
    INTRO: intro,
    IMAGES: { portrait },
    BOOKS: books,
    BOOK_CARD: bookCard,
    LETTER: letter ?? EMPTY_LETTER,
    SOCIAL_LINKS: socialLinks,
    MOTION: {
      ...DEFAULT_MOTION,
      ...motion,
      delays: { ...DEFAULT_MOTION.delays, ...motion?.delays },
      depth: { ...DEFAULT_MOTION.depth, ...motion?.depth },
      letter: { ...DEFAULT_MOTION.letter, ...motion?.letter },
      spotlight: { ...DEFAULT_MOTION.spotlight, ...motion?.spotlight },
      cursor: { ...DEFAULT_MOTION.cursor, ...motion?.cursor }
    },
    SPLASH: { ...DEFAULT_SPLASH, ...splash },
    REDUCED: reducedMotion
  }

  return (
    <EliasContext.Provider value={value}>
      <LazyMotion features={domAnimation}>
        <style>{BLOCK_CSS}</style>
        <main data-slot='elias' className={cn('bg-ea-page', className)} style={FILL}>
          <HeroSection />
        </main>
      </LazyMotion>
    </EliasContext.Provider>
  )
}

export { Elias }
export default Elias
