"use client";

import { forwardRef, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

/**
 * Shared Framer Motion building blocks.
 *
 * These are intentionally tiny client components so that server components can
 * keep rendering their content on the server and simply pass it through as
 * `children`. Animations are triggered when the element scrolls into view, and
 * they collapse to a plain element when the visitor prefers reduced motion.
 */

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Direction = "up" | "down" | "left" | "right" | "none";

function offsetFor(direction: Direction, distance: number) {
  switch (direction) {
    case "down":
      return { y: -distance };
    case "left":
      return { x: distance };
    case "right":
      return { x: -distance };
    case "none":
      return {};
    default:
      return { y: distance };
  }
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before the animation starts. */
  delay?: number;
  duration?: number;
  /** How far the element travels while fading in, in pixels. */
  distance?: number;
  direction?: Direction;
  once?: boolean;
  /** Portion of the element that must be visible to trigger. */
  amount?: number | "some" | "all";
}

export const Reveal = forwardRef<HTMLDivElement, RevealProps>(function Reveal(
  {
    children,
    className,
    delay = 0,
    duration = 0.55,
    distance = 24,
    direction = "up",
    once = true,
    amount = "some",
  },
  ref,
) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, ...offsetFor(direction, distance) }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
});

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  /** Delay between each child, in seconds. */
  stagger?: number;
  delay?: number;
  once?: boolean;
  amount?: number | "some" | "all";
  /**
   * Play the stagger on mount instead of when scrolled into view. Use this for
   * content that is already on screen and gets replaced in place (e.g. a
   * paginated grid), where children mounted after the group's in-view reveal
   * has already fired would otherwise stay hidden.
   */
  animateOnMount?: boolean;
}

/**
 * Reveals its `StaggerItem` children one after another when scrolled into view.
 * Wrap grids/lists with this and each card with `StaggerItem`.
 */
export const StaggerGroup = forwardRef<HTMLDivElement, StaggerGroupProps>(
  function StaggerGroup(
    {
      children,
      className,
      stagger = 0.08,
      delay = 0,
      once = true,
      amount = "some",
      animateOnMount = false,
    },
    ref,
  ) {
    const reduceMotion = useReducedMotion();

    if (reduceMotion) {
      return (
        <div ref={ref} className={className}>
          {children}
        </div>
      );
    }

    const variants: Variants = {
      hidden: {},
      show: {
        transition: { staggerChildren: stagger, delayChildren: delay },
      },
    };

    return (
      <motion.div
        ref={ref}
        className={className}
        variants={variants}
        initial="hidden"
        {...(animateOnMount
          ? { animate: "show" }
          : { whileInView: "show", viewport: { once, amount } })}
      >
        {children}
      </motion.div>
    );
  },
);

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  direction?: Direction;
  distance?: number;
  duration?: number;
}

/**
 * A single animated child of `StaggerGroup`. Must be rendered somewhere inside a
 * `StaggerGroup` to receive its stagger timing.
 */
export function StaggerItem({
  children,
  className,
  direction = "up",
  distance = 22,
  duration = 0.5,
}: StaggerItemProps) {
  const variants: Variants = {
    hidden: { opacity: 0, ...offsetFor(direction, distance) },
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { duration, ease: EASE },
    },
  };

  return (
    <motion.div className={className} variants={variants}>
      {children}
    </motion.div>
  );
}
