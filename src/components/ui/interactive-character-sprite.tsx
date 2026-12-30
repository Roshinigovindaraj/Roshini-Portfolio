"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import Image from "next/image";
import { m } from "motion/react";
import spriteMeta from "../../../public/images/character-sprite.json";

export interface SpriteSheetMetadata {
  spriteUrl: string;
  frameCount: number;
  frameWidth: number;
  frameHeight: number;
  sheetWidth: number;
  sheetHeight: number;
  fps: number;
  defaultFrame: number;
}

export const CHARACTER_SPRITE_META: SpriteSheetMetadata = spriteMeta;

interface InteractiveCharacterSpriteProps {
  /** Ref to the container element used for horizontal mouse tracking */
  trackingTargetRef?: RefObject<HTMLElement | null>;
  /** Whether the hero intro has started */
  started: boolean;
  /** Respect user/system reduced-motion preference */
  reduceMotion: boolean;
  /** Entrance animation delay in seconds */
  delay: number;
  /** Accessible alt / label for the character */
  alt: string;
  /** Optional click/tap handler (preserves existing hero theme toggle) */
  onTap?: () => void;
  /** Optional metadata override */
  metadata?: SpriteSheetMetadata;
  /** Optional static fallback image shown while sprite sheet decodes */
  fallbackSrc?: string;
  /** Optional container className override (defaults to hero .ea-portrait) */
  className?: string;
  /** Skip the hero spring entrance animation when embedded inline */
  disableEntrance?: boolean;
  /** Play the animation once automatically when visible so visitors notice it */
  playIntroOnce?: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * InteractiveCharacterSprite — renders a horizontal WebP sprite sheet onto an
 * HTML5 Canvas and smoothly interpolates between character poses based on the
 * user's horizontal pointer position within the target container.
 *
 * Uses vanilla JavaScript + requestAnimationFrame with zero React re-renders
 * during pointer tracking, and pauses automatically when off-screen.
 */
export function InteractiveCharacterSprite({
  trackingTargetRef,
  started,
  reduceMotion,
  delay,
  alt,
  onTap,
  metadata = CHARACTER_SPRITE_META,
  fallbackSrc = "/images/portfolio-character.png",
  className,
  disableEntrance = false,
  playIntroOnce = true,
}: InteractiveCharacterSpriteProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spriteReady, setSpriteReady] = useState(false);
  const startedRef = useRef(started);

  useEffect(() => {
    startedRef.current = started;
  }, [started]);

  const {
    spriteUrl,
    frameCount,
    frameWidth,
    frameHeight,
    defaultFrame,
  } = metadata;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    let destroyed = false;
    let rafId: number | null = null;
    let isVisible = true;
    let inViewport = false;
    let introPlaying = false;
    let introPlayed = false;
    let introStartTime = 0;
    let userInteracted = false;
    let currentFrame = defaultFrame;
    let targetFrame = defaultFrame;
    let lastDrawnFrame = -1;
    let lastTimestamp = 0;

    const spriteImage = new window.Image();
    spriteImage.decoding = "async";

    const drawFrame = (frameIndex: number) => {
      if (destroyed || !spriteImage.complete || spriteImage.naturalWidth === 0) {
        return;
      }
      const safeIndex = clamp(Math.round(frameIndex), 0, frameCount - 1);
      if (safeIndex === lastDrawnFrame) return;

      const sx = safeIndex * frameWidth;
      ctx.clearRect(0, 0, frameWidth, frameHeight);
      ctx.drawImage(
        spriteImage,
        sx,
        0,
        frameWidth,
        frameHeight,
        0,
        0,
        frameWidth,
        frameHeight
      );
      lastDrawnFrame = safeIndex;
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = 0;
    };

    const tick = (timestamp: number) => {
      if (destroyed || !isVisible) {
        rafId = null;
        return;
      }

      if (introPlaying && !userInteracted) {
        if (introStartTime === 0) {
          introStartTime = timestamp;
        }
        const elapsed = (timestamp - introStartTime) / 1000;
        const introDuration = 3.2;
        if (elapsed >= introDuration) {
          introPlaying = false;
          introPlayed = true;
          targetFrame = defaultFrame;
          currentFrame = defaultFrame;
          drawFrame(defaultFrame);
          rafId = null;
          lastTimestamp = 0;
          return;
        }
        const progress = elapsed / introDuration;
        const introFrame = progress * (frameCount - 1);
        currentFrame = introFrame;
        targetFrame = introFrame;
        drawFrame(introFrame);
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
      }
      const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      lastTimestamp = timestamp;

      const smoothing = 11;
      const alpha = 1 - Math.exp(-smoothing * dt);
      currentFrame += (targetFrame - currentFrame) * alpha;

      if (Math.abs(targetFrame - currentFrame) < 0.01) {
        currentFrame = targetFrame;
        drawFrame(currentFrame);
        rafId = null;
        lastTimestamp = 0;
        return;
      }

      drawFrame(currentFrame);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (destroyed || reduceMotion || !isVisible || rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const maybeStartIntro = () => {
      if (
        !playIntroOnce ||
        introPlayed ||
        introPlaying ||
        userInteracted ||
        !inViewport ||
        !startedRef.current ||
        !spriteImage.complete ||
        spriteImage.naturalWidth === 0
      ) {
        return;
      }
      introPlaying = true;
      introStartTime = 0;
      startLoop();
    };

    spriteImage.onload = () => {
      if (destroyed) return;
      drawFrame(defaultFrame);
      setSpriteReady(true);
      maybeStartIntro();
    };
    spriteImage.src = spriteUrl;

    const shouldReduceMotion =
      reduceMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (shouldReduceMotion) {
      return () => {
        destroyed = true;
        stopLoop();
      };
    }

    const targetEl =
      trackingTargetRef?.current ??
      canvas.closest("section") ??
      document.documentElement;

    const handlePointerMove = (event: Event) => {
      const e = event as PointerEvent;
      if (e.pointerType === "touch") return;
      const rect = targetEl.getBoundingClientRect();
      if (rect.width <= 0) return;

      userInteracted = true;
      introPlaying = false;
      introPlayed = true;
      const normalizedX = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      targetFrame = normalizedX * (frameCount - 1);
      startLoop();
    };

    const handlePointerLeave = () => {
      targetFrame = defaultFrame;
      startLoop();
    };

    targetEl.addEventListener("pointermove", handlePointerMove, { passive: true });
    targetEl.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    let intersectionObserver: IntersectionObserver | null = null;
    const handleContentVisibility = (event: Event) => {
      const cvEvent = event as Event & { skipped?: boolean };
      if (cvEvent.skipped) {
        isVisible = false;
        stopLoop();
      } else {
        isVisible = true;
        if (Math.abs(targetFrame - currentFrame) >= 0.01) {
          startLoop();
        }
      }
    };

    const supportsContentVisibility =
      "contentVisibility" in document.documentElement.style;

    if (supportsContentVisibility) {
      targetEl.addEventListener(
        "contentvisibilityautostatechange",
        handleContentVisibility
      );
    }

    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              isVisible = true;
              inViewport = true;
              maybeStartIntro();
              if (Math.abs(targetFrame - currentFrame) >= 0.01) {
                startLoop();
              }
            } else {
              isVisible = false;
              inViewport = false;
              stopLoop();
            }
          }
        },
        { threshold: 0.2 }
      );
      intersectionObserver.observe(targetEl);
    } else {
      inViewport = true;
      maybeStartIntro();
    }

    const startedCheckTimer = !startedRef.current && playIntroOnce
      ? window.setInterval(() => {
          if (startedRef.current) {
            window.clearInterval(startedCheckTimer);
            maybeStartIntro();
          }
        }, 120)
      : undefined;

    return () => {
      destroyed = true;
      if (startedCheckTimer !== undefined) {
        window.clearInterval(startedCheckTimer);
      }
      stopLoop();
      targetEl.removeEventListener("pointermove", handlePointerMove);
      targetEl.removeEventListener("pointerleave", handlePointerLeave);
      if (supportsContentVisibility) {
        targetEl.removeEventListener(
          "contentvisibilityautostatechange",
          handleContentVisibility
        );
      }
      intersectionObserver?.disconnect();
    };
  }, [
    trackingTargetRef,
    reduceMotion,
    playIntroOnce,
    spriteUrl,
    frameCount,
    frameWidth,
    frameHeight,
    defaultFrame,
  ]);

  return (
    <m.div
      role={onTap ? "button" : undefined}
      tabIndex={onTap ? 0 : undefined}
      aria-label={onTap ? `${alt} — tap to toggle theme` : alt}
      onClick={onTap}
      onKeyDown={
        onTap
          ? (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onTap();
            }
          }
          : undefined
      }
      className={
        className ??
        "ea-portrait pointer-events-auto origin-bottom cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#800020]"
      }
      style={{ aspectRatio: `${frameWidth} / ${frameHeight}` }}
      initial={
        disableEntrance || reduceMotion
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 80 }
      }
      animate={started ? { opacity: 1, y: 0 } : undefined}
      transition={
        disableEntrance || reduceMotion
          ? { duration: 0 }
          : {
            type: "spring",
            stiffness: 320,
            damping: 20,
            mass: 0.8,
            delay: delay * 0.5,
          }
      }
    >
      {!spriteReady && fallbackSrc && (
        <Image
          src={fallbackSrc}
          alt={alt}
          width={frameWidth}
          height={frameHeight}
          priority
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom"
        />
      )}
      <canvas
        ref={canvasRef}
        width={frameWidth}
        height={frameHeight}
        aria-label={alt}
        className="pointer-events-none h-full w-full object-contain object-bottom"
      />
    </m.div>
  );
}
