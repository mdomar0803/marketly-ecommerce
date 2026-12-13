"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/**
 * Thin accent bar under the sticky header that fills as the page is scrolled.
 *
 * `useScroll` reports the window scroll progress (0 → 1) and `useSpring` gives
 * the fill a little inertia so it eases instead of snapping.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reduceMotion = useReducedMotion();

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="relative h-1 w-full overflow-hidden bg-primary/10"
    >
      <motion.div
        style={{ scaleX: reduceMotion ? scrollYProgress : smoothProgress }}
        className="absolute inset-0 origin-left bg-gradient-to-r from-primary via-primary/60 to-primary/20"
      />
    </div>
  );
}
