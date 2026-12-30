'use client'

import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Code2,
  Cpu,
  Database,
  Globe,
  GraduationCap,
  Layers,
  MapPin,
  Monitor,
  Network,
} from 'lucide-react'

const SPRING = { type: 'spring', stiffness: 320, damping: 25 } as const

interface LookbookCardPair {
  id: string
  topLabel: string
  topIcon: ReactNode
  bottomLabel: string
  bottomIcon: ReactNode
}

interface LookbookFolder {
  id: string
  number: string
  label: string
  icon: ReactNode
  cards: [LookbookCardPair, LookbookCardPair, LookbookCardPair]
}

const EDUCATION_FOLDERS: LookbookFolder[] = [
  {
    id: 'degree',
    number: '01',
    label: 'Degree',
    icon: <GraduationCap className='w-5 h-5' strokeWidth={1.75} />,
    cards: [
      {
        id: 'deg-1',
        topLabel: 'B.E. Computer Science',
        topIcon: <GraduationCap className='w-4 h-4' />,
        bottomLabel: 'Engineering Degree',
        bottomIcon: <BookOpen className='w-4 h-4' />,
      },
      {
        id: 'deg-2',
        topLabel: 'Dhirajlal Gandhi',
        topIcon: <Award className='w-4 h-4' />,
        bottomLabel: 'College of Technology',
        bottomIcon: <Layers className='w-4 h-4' />,
      },
      {
        id: 'deg-3',
        topLabel: 'Salem Campus',
        topIcon: <MapPin className='w-4 h-4' />,
        bottomLabel: 'Tamil Nadu, India',
        bottomIcon: <Globe className='w-4 h-4' />,
      },
    ],
  },
  {
    id: 'academics',
    number: '02',
    label: 'Academics',
    icon: <Award className='w-5 h-5' strokeWidth={1.75} />,
    cards: [
      {
        id: 'acad-1',
        topLabel: 'Academic Year',
        topIcon: <Calendar className='w-4 h-4' />,
        bottomLabel: '2022 – 2026',
        bottomIcon: <GraduationCap className='w-4 h-4' />,
      },
      {
        id: 'acad-2',
        topLabel: 'CGPA: 8.1',
        topIcon: <Award className='w-4 h-4' />,
        bottomLabel: 'Strong Standing',
        bottomIcon: <BookOpen className='w-4 h-4' />,
      },
      {
        id: 'acad-3',
        topLabel: 'Concentration',
        topIcon: <Code2 className='w-4 h-4' />,
        bottomLabel: 'Software Development',
        bottomIcon: <Layers className='w-4 h-4' />,
      },
    ],
  },
  {
    id: 'technical-skills',
    number: '03',
    label: 'Technical Skills',
    icon: <Cpu className='w-5 h-5' strokeWidth={1.75} />,
    cards: [
      {
        id: 'ts-1',
        topLabel: 'Frontend Development',
        topIcon: <Monitor className='w-4 h-4' />,
        bottomLabel: 'React · Next.js · UI',
        bottomIcon: <Code2 className='w-4 h-4' />,
      },
      {
        id: 'ts-2',
        topLabel: 'Backend Development',
        topIcon: <Cpu className='w-4 h-4' />,
        bottomLabel: 'Django REST · Node.js',
        bottomIcon: <Network className='w-4 h-4' />,
      },
      {
        id: 'ts-3',
        topLabel: 'Database & Cloud',
        topIcon: <Database className='w-4 h-4' />,
        bottomLabel: 'PostgreSQL · AWS',
        bottomIcon: <Globe className='w-4 h-4' />,
      },
    ],
  },
  {
    id: 'projects',
    number: '04',
    label: 'Projects',
    icon: <Layers className='w-5 h-5' strokeWidth={1.75} />,
    cards: [
      {
        id: 'proj-1',
        topLabel: 'Corporate Website',
        topIcon: <Globe className='w-4 h-4' />,
        bottomLabel: 'E-commerce Development',
        bottomIcon: <Layers className='w-4 h-4' />,
      },
      {
        id: 'proj-2',
        topLabel: 'ERP Management System',
        topIcon: <Database className='w-4 h-4' />,
        bottomLabel: 'Event Booking Application',
        bottomIcon: <Calendar className='w-4 h-4' />,
      },
      {
        id: 'proj-3',
        topLabel: 'Client Showcase Platform',
        topIcon: <Monitor className='w-4 h-4' />,
        bottomLabel: 'Full-Stack Solutions',
        bottomIcon: <Code2 className='w-4 h-4' />,
      },
    ],
  },
]

export default function FrostedFolderLookbook() {
  const prefersReduced = !!useReducedMotion()
  const [activeId, setActiveId] = useState<string>('technical-skills')
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null)

  const stageRef = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 240, damping: 26 })
  const sy = useSpring(py, { stiffness: 240, damping: 26 })
  const stageRotateY = useTransform(sx, [-0.5, 0.5], [-4, 4])
  const stageRotateX = useTransform(sy, [-0.5, 0.5], [4, -4])

  const handleStageMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    px.set((e.clientX - rect.left) / rect.width - 0.5)
    py.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleStageLeave = () => {
    px.set(0)
    py.set(0)
  }

  const activeIndex = Math.max(
    0,
    EDUCATION_FOLDERS.findIndex((f) => f.id === activeId)
  )
  const activeFolder = EDUCATION_FOLDERS[activeIndex]

  const cycleNextFolder = () => {
    const nextIdx = (activeIndex + 1) % EDUCATION_FOLDERS.length
    setActiveId(EDUCATION_FOLDERS[nextIdx].id)
  }

  return (
    <LazyMotion features={domAnimation}>
      <div className='relative select-none pt-4'>
        {/* Top Open Frosted Folder Showcase with 3D Pointer Tilt */}
        <div style={{ perspective: '1100px' }} className='relative mx-auto max-w-[540px] pt-8'>
          <m.div
            ref={stageRef}
            onPointerMove={handleStageMove}
            onPointerLeave={handleStageLeave}
            style={
              prefersReduced
                ? undefined
                : {
                    rotateX: stageRotateX,
                    rotateY: stageRotateY,
                    transformStyle: 'preserve-3d',
                  }
            }
            className='relative'
          >
            {/* Animated top-right burst marks */}
            <m.div
              aria-hidden='true'
              animate={
                prefersReduced
                  ? undefined
                  : { rotate: [0, 8, -4, 0], scale: [1, 1.12, 1] }
              }
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              className='pointer-events-none hidden sm:flex flex-col gap-1.5 absolute -top-8 -right-1 z-30'
            >
              <span className='w-3 h-0.5 rounded-full bg-[#800020] -rotate-45 translate-x-1' />
              <span className='w-3.5 h-0.5 rounded-full bg-[#800020] -rotate-12 translate-x-2' />
              <span className='w-2.5 h-0.5 rounded-full bg-[#800020] rotate-25 translate-x-1' />
            </m.div>

            {/* Back wine-red open folder shell */}
            <div className='relative rounded-3xl bg-gradient-to-br from-[#6B001A] via-[#570015] to-[#3B000D] p-3 sm:p-4 pt-5 shadow-[0_24px_60px_-20px_rgba(91,0,24,0.45)]'>
              {/* Back folder tab */}
              <div
                className='absolute -top-4 left-4 w-32 h-6 rounded-t-2xl bg-[#6B001A]'
                style={{
                  clipPath: 'polygon(0 0, 78% 0, 100% 100%, 0% 100%)',
                }}
              />

              {/* Gently pulsing curved upward arrows */}
              <m.svg
                aria-hidden='true'
                viewBox='0 0 30 56'
                fill='none'
                animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className='pointer-events-none hidden sm:block absolute -left-7 bottom-20 w-6 h-12 text-[#800020]/70'
              >
                <path
                  d='M22 50 C6 38, 6 16, 18 6 M12 8 L19 5 L18 13'
                  stroke='currentColor'
                  strokeWidth='1.75'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </m.svg>
              <m.svg
                aria-hidden='true'
                viewBox='0 0 30 56'
                fill='none'
                animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
                transition={{
                  duration: 2.8,
                  delay: 0.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className='pointer-events-none hidden sm:block absolute -right-7 bottom-20 w-6 h-12 text-[#800020]/70'
              >
                <path
                  d='M8 50 C24 38, 24 16, 12 6 M18 8 L11 5 L12 13'
                  stroke='currentColor'
                  strokeWidth='1.75'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </m.svg>

              {/* 3 Fanned Education Cards with Depth-of-Field Hover Focus */}
              <AnimatePresence mode='wait'>
                <m.div
                  key={activeFolder.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
                  transition={SPRING}
                  className='relative z-10 grid grid-cols-3 gap-2 sm:gap-3 -mt-8 sm:-mt-10 px-1 sm:px-2 pb-16 sm:pb-20'
                >
                  {activeFolder.cards.map((card, idx) => {
                    const isHovered = hoveredCardId === card.id
                    const baseRotate = idx === 0 ? -5 : idx === 2 ? 5 : 0
                    const baseY = idx === 1 ? -10 : 2

                    return (
                      <m.div
                        key={card.id}
                        initial={
                          prefersReduced
                            ? false
                            : { opacity: 0, y: 26, rotate: baseRotate * 1.4 }
                        }
                        animate={{
                          opacity: 1,
                          y: isHovered ? baseY - 14 : baseY,
                          rotate: isHovered ? 0 : baseRotate,
                          scale: isHovered ? 1.06 : 1,
                        }}
                        transition={{ ...SPRING, delay: idx * 0.04 }}
                        onMouseEnter={() => setHoveredCardId(card.id)}
                        onMouseLeave={() => setHoveredCardId(null)}
                        className={`group/card relative min-w-0 rounded-2xl bg-gradient-to-b from-white via-white to-[#FDF6F7] border border-white p-2.5 sm:p-4 flex flex-col justify-between min-h-[152px] sm:min-h-[178px] shadow-[0_14px_32px_-8px_rgba(30,0,8,0.38)] transition-shadow duration-200 ${
                          isHovered
                            ? 'z-30 shadow-[0_24px_48px_-8px_rgba(30,0,8,0.5)] ring-2 ring-[#800020]/30'
                            : 'z-10'
                        }`}
                      >
                        <div className='min-w-0 space-y-1.5'>
                          <div
                            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                              isHovered
                                ? 'bg-[#800020] text-white'
                                : 'bg-[#800020]/12 text-[#800020]'
                            }`}
                          >
                            {card.topIcon}
                          </div>
                          <p className='font-serif text-[10px] sm:text-[14px] font-bold leading-snug tracking-tight sm:tracking-normal text-[#141414]'>
                            {card.topLabel}
                          </p>
                        </div>

                        <div className='my-1.5 sm:my-2 h-px w-full bg-[#800020]/15' />

                        <div className='min-w-0 space-y-1.5'>
                          <div
                            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                              isHovered
                                ? 'bg-[#800020] text-white'
                                : 'bg-[#800020]/12 text-[#800020]'
                            }`}
                          >
                            {card.bottomIcon}
                          </div>
                          <p className='text-[10px] sm:text-[13px] font-bold leading-snug tracking-tight sm:tracking-normal text-[#800020]'>
                            {card.bottomLabel}
                          </p>
                        </div>
                      </m.div>
                    )
                  })}
                </m.div>
              </AnimatePresence>

              {/* Front Frosted Wine-Red Folder Lip */}
              <div className='absolute inset-x-0 bottom-0 z-20 rounded-b-3xl rounded-t-xl bg-gradient-to-r from-[#9E1F3B]/95 via-[#7A001E]/95 to-[#5B0018]/95 backdrop-blur-md border-t border-white/30 px-5 sm:px-6 py-4 flex items-center justify-between shadow-[0_-10px_30px_rgba(40,0,10,0.28)]'>
                <div className='flex items-center gap-3 text-white'>
                  <m.span
                    key={activeFolder.number}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={SPRING}
                    className='font-serif italic text-2xl sm:text-3xl font-bold leading-none'
                  >
                    {activeFolder.number}
                  </m.span>
                  <span className='h-5 w-px bg-white/35' />
                  <m.span
                    key={activeFolder.label}
                    initial={prefersReduced ? false : { opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={SPRING}
                    className='text-sm sm:text-base font-bold tracking-wide text-white/95'
                  >
                    {activeFolder.label}
                  </m.span>
                </div>

                <m.button
                  type='button'
                  onClick={cycleNextFolder}
                  whileHover={prefersReduced ? undefined : { scale: 1.04 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                  className='group/btn inline-flex items-center gap-1.5 rounded-full bg-white text-[#800020] px-4 py-1.5 text-[11px] font-bold tracking-wide shadow-sm hover:bg-[#FAF2F3] transition-colors cursor-pointer'
                >
                  <span>View Details</span>
                  <ArrowRight className='w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5' />
                </m.button>
              </div>
            </div>
          </m.div>
        </div>

        {/* Bottom 4 Folder Selector Row with Gliding Active Pill */}
        <div className='mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-3.5'>
          {EDUCATION_FOLDERS.map((folder) => {
            const isActive = folder.id === activeFolder.id

            return (
              <m.button
                key={folder.id}
                type='button'
                onMouseEnter={() => setActiveId(folder.id)}
                onFocus={() => setActiveId(folder.id)}
                onClick={() => setActiveId(folder.id)}
                whileHover={prefersReduced ? undefined : { y: -5, scale: 1.02 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                transition={SPRING}
                className='group relative pt-3 text-left cursor-pointer focus:outline-none'
              >
                {/* Sculpted Folder Tab */}
                <div
                  className={`absolute top-0 left-0 right-3 h-5 rounded-t-xl transition-colors duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#5B0018] to-[#7A001E]'
                      : 'bg-gradient-to-r from-[#800020] to-[#9E1C38]'
                  }`}
                >
                  <div
                    className={`absolute top-0 left-0 w-[52%] h-5 rounded-tl-xl ${
                      isActive ? 'bg-[#6B001A]' : 'bg-[#800020]'
                    }`}
                    style={{
                      clipPath: 'polygon(0 0, 80% 0, 100% 100%, 0% 100%)',
                    }}
                  />
                </div>

                {/* Folder Body */}
                <div className='relative z-10 rounded-2xl rounded-tl-md p-4 min-h-[104px] flex flex-col justify-between overflow-hidden bg-gradient-to-br from-white/95 via-[#FAF0F2]/90 to-[#F3E2E6]/85 backdrop-blur-xl border border-white ring-1 ring-[#800020]/12 shadow-[0_12px_28px_-10px_rgba(128,0,32,0.14)] group-hover:ring-[#800020]/30'>
                  {/* Gliding Wine-Red Frosted Fill for Active Folder */}
                  {isActive && (
                    <m.div
                      layoutId='active-education-folder-bg'
                      transition={SPRING}
                      className='absolute inset-0 bg-gradient-to-br from-[#8F1934] via-[#7A001E] to-[#4E0012] shadow-[0_18px_36px_-10px_rgba(128,0,32,0.55)]'
                    >
                      <div
                        aria-hidden='true'
                        className='pointer-events-none absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-transparent via-[#FFD8DF] to-transparent opacity-90 blur-[1px]'
                      />
                    </m.div>
                  )}

                  <div className='relative z-10 flex items-start justify-between gap-2'>
                    <span
                      className={`font-serif italic text-2xl sm:text-[26px] font-bold leading-none transition-colors duration-200 ${
                        isActive ? 'text-white' : 'text-[#800020]'
                      }`}
                    >
                      {folder.number}
                    </span>
                    <span
                      className={`transition-all duration-200 group-hover:scale-110 group-hover:-rotate-6 ${
                        isActive
                          ? 'text-white/90'
                          : 'text-[#800020]/45 group-hover:text-[#800020]/80'
                      }`}
                    >
                      {folder.icon}
                    </span>
                  </div>

                  <span
                    className={`relative z-10 mt-3 text-sm sm:text-[15px] font-bold tracking-tight transition-colors duration-200 ${
                      isActive ? 'text-white' : 'text-[#211719] group-hover:text-[#800020]'
                    }`}
                  >
                    {folder.label}
                  </span>
                </div>
              </m.button>
            )
          })}
        </div>
      </div>
    </LazyMotion>
  )
}
