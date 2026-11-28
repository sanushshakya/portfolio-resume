"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { SocialIcons } from "@/components/ui/social-icons";

const HeroScene = dynamic(() => import("@/components/HeroScene"), {
  ssr: false,
});

function Orb({ hidden = false }: { hidden?: boolean }) {
  return (
    <div
      aria-hidden="true"
      // Phones: a smaller orb in the empty space above the headline so it never sits behind text.
      className={`absolute right-[-20%] top-[13%] h-[40vmin] w-[40vmin] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_30%_30%,#8f99ff,#6f7cff_40%,#1a1c3a_75%)] transition-opacity duration-1000 md:right-[4%] md:top-[45%] md:h-[50vmin] md:w-[50vmin] ${
        hidden ? "opacity-0" : "opacity-80"
      }`}
    />
  );
}

class SceneBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function canUseWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// "full-stack" is kept unbreakable so the line never splits at the hyphen.
const lines: React.ReactNode[] = [
  <>
    AI &amp; <span className="whitespace-nowrap">full-stack</span>
  </>,
  <span key="g" className="text-gradient">
    engineer
  </span>,
  "shipping real products.",
];

const stats = [
  { value: "5+", label: "Years designing & building for the web" },
  { value: "MSc", label: "Information Technology, UWS (2026)" },
  { value: "444", label: "Tests in Conductor, my open-source course" },
];

const Hero = () => {
  const [use3d, setUse3d] = useState(false);

  // Progressive enhancement: the CSS orb shows first; the heavy three.js scene is
  // only loaded once the page has finished loading and the browser is idle, so it
  // never competes with first paint, hydration or early interaction.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!wide || reduced || !canUseWebGL()) return;

    // Safari lacks requestIdleCallback: fall back to a short timeout there.
    const hasIdle = "requestIdleCallback" in window;
    let cancelled = false;
    let id = 0;
    const start = () => {
      if (!cancelled) setUse3d(true);
    };
    const arm = () => {
      id = hasIdle
        ? window.requestIdleCallback(start, { timeout: 3000 })
        : window.setTimeout(start, 1500);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", arm);
      if (hasIdle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, []);

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-6 pb-12 pt-28 md:px-10 md:pb-16 md:pt-32"
    >
      <div className="absolute inset-0" aria-hidden="true">
        <div className="dot-grid absolute inset-0" />
        <div className="aurora left-[-10%] top-[-10%] h-[45vmax] w-[45vmax] bg-[#3b45c9]" />
        <div className="aurora bottom-[-20%] right-[-10%] h-[40vmax] w-[40vmax] bg-[#7a3fb8] [animation-delay:-6s]" />
        <div className="aurora left-[30%] top-[40%] h-[25vmax] w-[25vmax] bg-[#c2408f] opacity-30 [animation-delay:-12s]" />
      </div>
      <div className="absolute inset-0">
        <Orb hidden={use3d} />
        {use3d && (
          <SceneBoundary fallback={<Orb />}>
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
            >
              <HeroScene />
            </motion.div>
          </SceneBoundary>
        )}
      </div>
      {/* Fades the background into the page so the next section starts cleanly. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background"
      />

      <div className="relative">
        <p className="pill mb-8 !normal-case !tracking-normal text-foreground">
          <span className="relative flex h-2 w-2">
            <span className="ping absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Open to AI &amp; full-stack roles · Harlow, UK
        </p>

        <h1 className="display text-[clamp(2.6rem,6.8vw,6.5rem)]">
          {lines.map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.08em]">
              {/* CSS animation (globals.css .hero-line): runs without waiting for JS. */}
              <span
                className="hero-line block"
                style={{ ["--i" as string]: i } as React.CSSProperties}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>

        <p className="mt-8 max-w-xl text-base text-muted-foreground md:text-lg">
          I build LLM-powered applications and multi-tenant SaaS platforms with
          Python, Django, React and AWS, turning business problems into
          scalable, production-ready software.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground shadow-[0_0_40px_-8px_#6f7cff] transition-transform hover:scale-[1.03]"
          >
            See my work <ArrowUpRight className="h-4 w-4 shrink-0" />
          </Link>
          <Link
            href="/#contact"
            className="glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm transition-colors hover:bg-foreground hover:text-background"
          >
            Let&apos;s talk
          </Link>
          <SocialIcons className="sm:ml-2" />
        </div>

        <dl className="mt-12 grid max-w-3xl grid-cols-3 gap-2 sm:gap-4 md:mt-14">
          {stats.map((s) => (
            <div key={s.label} className="glass rounded-2xl px-3 py-3 sm:px-5 sm:py-4">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="display block text-2xl sm:text-3xl md:text-4xl">
                  {s.value}
                </span>
                <span className="mt-1 block text-[11px] leading-snug text-muted-foreground sm:text-sm">
                  {s.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="label mt-10 hidden items-center gap-2 md:flex">
          Scroll to explore <ArrowDown className="h-3.5 w-3.5 shrink-0 animate-bounce motion-reduce:animate-none" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
