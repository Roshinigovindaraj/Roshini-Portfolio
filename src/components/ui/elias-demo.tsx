'use client'

import { useState } from 'react'
import Elias from '@/components/ui/elias-author-hero'

/**
 * Elias demo — the original author hero with inline fonts and portrait.
 * Requires: motion, lucide-react
 */

const isCapture = () => typeof window !== 'undefined' && /[?&]capture=1/.test(window.location.search)

export default function EliasDemo() {
  const [capture] = useState(isCapture)
  return (
    <Elias
      reducedMotion={capture ? true : undefined}
      brand={{ name: 'Roshini G', href: '#top' }}
      navLinks={{
        left: [
          { label: 'Home', href: '#top', active: true },
          { label: 'About', href: '#about' }
        ],
        right: [
          { label: 'Projects', href: '#projects' },
          { label: 'Journal', href: '#journal' }
        ]
      }}
      navCta={{ label: 'Contact Me', href: '#contact' }}
      navStatus={{ label: 'Available for Work', detail: 'Developer' }}
      name={{ first: 'Roshini', last: 'G' }}
      portrait={{
        src: '/images/portfolio-character.png',
        alt: '3D character portrait of Roshini G',
        width: 682,
        height: 1024
      }}
      intro={{
        roles: ['HI, I’M', 'Developer'],
        headline: ['Building modern,', 'user-centric web', 'applications.'],
        description: 'I build modern, user-centric web applications that are thoughtful, scalable, and visually engaging.'
      }}
      books={[]}
      letter={{
        eyebrow: 'Featured Quote & Stats · 10+ Projects · 2+ Years Learning · 100% Passion',
        greeting: 'DevPortfolio —',
        stamp: 'View Work',
        postmark: '10+ Projects',
        seal: 'RG',
        sealing: '100% Passion',
        messages: [
          'Code is my way of turning ideas into real, useful experiences.',
          'A modern, responsive portfolio built with React and Tailwind.',
          'Thoughtful, scalable, and visually engaging web applications.',
          '10+ Projects · 2+ Years Learning · 100% Passion.'
        ],
        counter: 'Note'
      }}
      socialLinks={[
        { label: 'GitHub', href: 'https://github.com' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com' },
        { label: 'Instagram', href: 'https://www.instagram.com' },
        { label: 'X', href: 'https://x.com' }
      ]}
    />
  )
}
