"use client";

import { motion, useScroll, useSpring } from "framer-motion";

// Thin gradient bar at the top of the viewport that tracks page scroll.
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-[#6f7cff] via-[#b38cff] to-[#ff8fd8]"
    />
  );
}
