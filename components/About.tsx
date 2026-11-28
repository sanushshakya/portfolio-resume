"use client";

import React, { useRef } from "react";
import { motion, MotionValue, useScroll, useTransform } from "framer-motion";
import {
  BrainCircuit,
  GraduationCap,
  Layers,
  MapPin,
  Palette,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { EASE } from "@/lib/motion";

const statement =
  "I'm an AI and full-stack engineer who turns real business problems into production software: LLM-powered tools, multi-tenant SaaS and e-commerce platforms that non-technical teams can actually run.";

const highlights: {
  icon: LucideIcon;
  title: string;
  body: string;
  span?: string;
}[] = [
  {
    icon: BrainCircuit,
    title: "AI & LLM engineering",
    body: "Agentic AI with crewAI and LangChain, prompt engineering, local models through Ollama, and an MSc dissertation on schema-aware Text-to-SQL.",
    span: "md:col-span-2",
  },
  {
    icon: MapPin,
    title: "Based in Harlow, UK",
    body: "Previously Kathmandu, Nepal. Comfortable working on-site, hybrid or remote with UK and international teams.",
  },
  {
    icon: Layers,
    title: "Full-stack, end to end",
    body: "Django, DRF and Django-Tenants on PostgreSQL, React and Next.js on the front, Docker on AWS (EC2, RDS, S3), with Celery and Redis for background work.",
  },
  {
    icon: Palette,
    title: "Designer's eye",
    body: "Started out in graphic and UI/UX design (Figma, Adobe XD, Illustrator), so the products I build are pleasant to use, not just functional.",
  },
  {
    icon: GraduationCap,
    title: "Education",
    body: "MSc Information Technology, University of the West of Scotland (2026). BIM, Prime College, Tribhuvan University (CGPA 3.34).",
  },
];

function Word({
  children,
  range,
  progress,
}: {
  children: string;
  range: [number, number];
  progress: MotionValue<number>;
}) {
  // Reduced motion is handled in CSS (`.word-reveal` in globals.css forces full
  // opacity), so server and client render identical markup.
  // Start at 0.42 (not lower) so unrevealed words still meet the 3:1 contrast
  // ratio for large text on the dark background.
  const opacity = useTransform(progress, range, [0.42, 1]);
  return (
    <span className="mr-[0.25em] inline-block">
      <motion.span className="word-reveal" style={{ opacity }}>
        {children}
      </motion.span>
    </span>
  );
}

const About = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.5"],
  });
  const words = statement.split(" ");

  return (
    <section id="about" className="px-6 py-24 md:px-10 md:py-36">
      <p className="pill mb-10">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
        About
      </p>
      <p
        ref={ref}
        className="display max-w-6xl text-[clamp(1.6rem,4vw,3.75rem)] !leading-[1.12]"
      >
        {words.map((word, i) => {
          const start = i / words.length;
          const end = start + 1 / words.length;
          return (
            <Word key={i} range={[start, end]} progress={scrollYProgress}>
              {word}
            </Word>
          );
        })}
      </p>

      <div className="mt-16 grid gap-4 sm:grid-cols-2 md:mt-24 md:grid-cols-3">
        {highlights.map((h, i) => (
          <motion.div
            key={h.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: EASE }}
            className={`${h.span ?? ""} ${i === 0 ? "sm:col-span-2" : ""}`}
          >
            <SpotlightCard className="flex h-full flex-col p-6 md:p-8">
              <span className="mb-6 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <h.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
              </span>
              <h3 className="font-display text-xl font-semibold md:text-2xl">
                {h.title}
              </h3>
              <p className="mt-3 text-muted-foreground">{h.body}</p>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default About;
