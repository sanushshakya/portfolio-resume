"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const KEY = "loader-seen";
const DURATION = 650;

export default function Loader() {
  const [mode, setMode] = useState<"pending" | "playing" | "skipped" | "done">(
    "pending"
  );
  const [count, setCount] = useState(0);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {
      seen = false;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (seen || reduced) {
      setMode("skipped");
      return;
    }

    setMode("playing");
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min((now - start) / DURATION, 1);
      setCount(Math.round(p * 100));
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {
          /* storage unavailable: loader just plays again next visit */
        }
        setMode("done");
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (mode === "skipped") return null;

  return (
    <AnimatePresence>
      {(mode === "pending" || mode === "playing") && (
        <motion.div
          key="loader"
          aria-hidden="true"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[90] flex items-end justify-between bg-background p-6 md:p-10"
        >
          <span className="label">Sanush Shakya — Portfolio</span>
          <span className="display text-[clamp(4rem,14vw,12rem)] tabular-nums">
            {count}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
