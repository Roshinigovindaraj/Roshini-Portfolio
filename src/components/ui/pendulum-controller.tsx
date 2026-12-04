"use client";

import { useEffect } from "react";
import { AnimatePresence, animate, m, useMotionValue } from "motion/react";

export type CharacterPoseId =
  | "idle"
  | "looking"
  | "wink"
  | "thinking"
  | "confident";

export const CHARACTER_POSES: readonly { id: CharacterPoseId; src: string; label: string }[] = [
  { id: "idle", src: "/images/character-idle.png", label: "Standing pose" },
  { id: "looking", src: "/images/character-looking.png", label: "Looking pose" },
  { id: "wink", src: "/images/character-wink.png", label: "Friendly wink pose" },
  { id: "thinking", src: "/images/character-thinking.png", label: "Thinking pose" },
  { id: "confident", src: "/images/character-confident.png", label: "Confident pose" },
] as const;

export const SYNC_DURATION = 2.0;
export const SYNC_EASE = [0.42, 0, 0.40, 1.5] as const;
const MAX_ANGLE_DEG = 34;

export function getThemeForStep(step: number) {
  return {
    isWine: step % 2 === 1,
  };
}

/**
 * PendulumController — drives the diagonal pendulum wipe (clipPath) on tap
 * over the exact same 0.95s timeline as the character and text transitions.
 */
export function usePendulumController(step: number, reducedMotion: boolean) {
  const { isWine } = getThemeForStep(step);
  const poseIndex =
    ((step % CHARACTER_POSES.length) + CHARACTER_POSES.length) %
    CHARACTER_POSES.length;

  const progress = useMotionValue(0);
  const angle = useMotionValue(-MAX_ANGLE_DEG);
  const clipPath = useMotionValue("polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)");

  useEffect(() => {
    const applyProgress = (p: number) => {
      const deg = (p * 2 - 1) * MAX_ANGLE_DEG;
      const tilt = Math.sin((deg * Math.PI) / 180) * 14;
      const base = p * 136 - 18;
      const topX = Math.max(0, Math.min(100, base - tilt));
      const botX = Math.max(0, Math.min(100, base + tilt));

      angle.set(deg);
      clipPath.set(
        `polygon(0% 0%, ${topX.toFixed(2)}% 0%, ${botX.toFixed(2)}% 100%, 0% 100%)`
      );
    };

    const unsub = progress.on("change", applyProgress);
    return () => unsub();
  }, [progress, angle, clipPath]);

  useEffect(() => {
    const target = isWine ? 1 : 0;

    if (reducedMotion) {
      progress.set(target);
      return;
    }

    const controls = animate(progress, target, {
      duration: SYNC_DURATION,
      ease: SYNC_EASE,
    });
    return () => controls.stop();
  }, [isWine, reducedMotion, progress]);

  return {
    progress,
    angle,
    clipPath,
    isWine,
    poseIndex: reducedMotion ? 0 : poseIndex,
  };
}

interface CharacterPoseTransitionProps {
  poseIndex: number;
  started: boolean;
  reduceMotion: boolean;
  delay: number;
  alt: string;
  width: number;
  height: number;
  onTap: () => void;
}

/**
 * CharacterPoseTransition — preloads all five transparent PNG pose images and
 * runs the 3D vertical slide-up jump in lockstep with the 0.95s theme wipe.
 */
export function CharacterPoseTransition({
  poseIndex,
  started,
  reduceMotion,
  delay,
  alt,
  width,
  height,
  onTap,
}: CharacterPoseTransitionProps) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    CHARACTER_POSES.forEach((item) => {
      const img = new window.Image();
      img.src = item.src;
    });
  }, []);

  const safeIndex =
    ((poseIndex % CHARACTER_POSES.length) + CHARACTER_POSES.length) %
    CHARACTER_POSES.length;
  const currentPose = reduceMotion ? CHARACTER_POSES[0] : CHARACTER_POSES[safeIndex];

  return (
    <m.div
      role="button"
      tabIndex={0}
      aria-label="Tap to change character pose and theme"
      onClick={onTap}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onTap();
        }
      }}
      className="ea-portrait pointer-events-auto origin-bottom cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#800020]"
      style={{ aspectRatio: `${width} / ${height}`, perspective: "1000px" }}
      initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 80 }}
      animate={started ? { opacity: 1, y: 0 } : undefined}
      transition={
        reduceMotion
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
      <AnimatePresence mode="wait">
        <m.img
          key={currentPose.id}
          src={currentPose.src}
          alt={alt}
          width={width}
          height={height}
          decoding="async"
          fetchPriority="high"
          className="pointer-events-none h-full w-full object-contain object-bottom"
          style={{ transformStyle: "preserve-3d" }}
          initial={
            reduceMotion
              ? { y: 0, opacity: 1, rotateX: 0, scale: 1 }
              : { y: 110, opacity: 0, rotateX: -18, scale: 0.94 }
          }
          animate={{ y: 0, opacity: 1, rotateX: 0, scale: 1 }}
          exit={
            reduceMotion
              ? { y: 0, opacity: 0, rotateX: 0, scale: 1 }
              : {
                y: -80,
                opacity: 0,
                rotateX: 18,
                scale: 0.96,
                transition: { duration: 0.45, ease: SYNC_EASE },
              }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                duration: 1.45,
                ease: SYNC_EASE,
              }
          }
          draggable={false}
        />
      </AnimatePresence>
    </m.div>
  );
}
