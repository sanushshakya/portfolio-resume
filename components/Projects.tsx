"use client";

import { DatabaseZap, Terminal } from "lucide-react";
import { ProjectCard, type Project } from "@/components/Card";
import { SectionHeading } from "@/components/ui/section-heading";

// Projects with no `src` render an illustrated panel (icon + stats) instead of a
// screenshot. Thumbnails come from scripts/make-thumbs.py (public/thumbs/*.webp).
const projects: Project[] = [
  {
    title: "Conductor",
    tag: "Open source",
    year: "2026",
    description:
      "A browser-based programming course that takes beginners from zero to a deployed app, fully client-side with no account or install. Runs CPython through Pyodide (WebAssembly) in a Web Worker so runaway code can be stopped, with SQLite compiled to WASM for the database track and a two-origin CSP sandbox for learner JavaScript. Every lesson is validated in CI against 92 reference solutions; ships as an Electron app and a Cloudflare Pages site.",
    technologies: ["TypeScript", "Pyodide", "WebAssembly", "SQLite (WASM)", "Electron", "Cloudflare Pages", "GitHub Actions"],
    codeLink: "https://github.com/sanushshakya/conductor",
    liveDemo: "https://course-coding.pages.dev/",
    icon: Terminal,
    stats: [
      { value: "61", label: "Lessons, 8 tracks" },
      { value: "92", label: "Graded solutions in CI" },
      { value: "444", label: "Automated tests" },
    ],
  },
  {
    title: "Text-to-SQL with LLMs",
    tag: "MSc research",
    year: "2026",
    description:
      "MSc dissertation evaluating lightweight schema-aware prompting and SQL validation for LLM-based Text-to-SQL on business data. Compares baseline, schema-aware, and schema-aware with validation and retry on 110 hand-reviewed questions (Northwind and a custom UK grocery database), using local Qwen 7B and 14B models through Ollama.",
    technologies: ["Python", "PostgreSQL", "Ollama", "Qwen", "Prompt Engineering"],
    codeLink: "",
    liveDemo: "",
    icon: DatabaseZap,
    stats: [
      { value: "110", label: "Hand-reviewed questions" },
      { value: "3", label: "Pipeline configs" },
      { value: "2", label: "Local Qwen models" },
    ],
  },
  {
    title: "M18 World Foods",
    tag: "Live product",
    year: "2024 – now",
    description:
      "Full-stack grocery delivery platform for a UK world-foods retailer: product search, secure Stripe checkout, delivery options, an installable PWA with push notifications, and a barcode-based loyalty and rewards system.",
    technologies: ["React", "Python", "Django", "PostgreSQL", "Stripe", "AWS"],
    codeLink: "",
    liveDemo: "https://www.m18foods.co.uk/",
    src: "/thumbs/m18.webp",
  },
  {
    title: "Esports Card Nepal",
    tag: "Live product",
    year: "2023 – now",
    description:
      "E-token and gift-card store with a secure wallet-recharge approval workflow, token-based authentication and transaction processing.",
    technologies: ["Python", "Django", "Next.js", "PostgreSQL", "Vercel"],
    codeLink: "https://github.com/sanushshakya/esports",
    liveDemo: "https://www.esportscardnepal.com/",
    src: "/thumbs/esports.webp",
  },
  {
    title: "Saleshop Nepal",
    tag: "SaaS",
    year: "2025",
    description:
      "Multi-tenant inventory, billing and accounting platform for small and medium-sized businesses, delivered while leading the team at Codesc Nepal.",
    technologies: ["Python", "Django-Tenants", "React", "TypeScript", "PostgreSQL", "Docker"],
    // Removed dead links (checked 2026-09-29): saleshopnepal.com no longer resolves and
    // the GitHub repo returns 404. Add working URLs here to show the buttons again.
    codeLink: "",
    liveDemo: "",
    src: "/thumbs/saleshop.webp",
  },
  {
    title: "Truck Driver ELD System",
    tag: "Web app",
    description:
      "Takes trip details as input and returns route instructions plus drawn ELD (electronic logging device) logs for truck drivers.",
    technologies: ["Python", "Django", "Next.js", "SQLite", "Leaflet", "OpenRouteService"],
    codeLink: "https://github.com/sanushshakya/trip-log",
    liveDemo: "https://trip-log-fe.vercel.app/",
    src: "/thumbs/eld.webp",
  },
  {
    title: "Smart Kitchen Assistant",
    tag: "AI app",
    description:
      "An AI assistant that suggests a diet plan and a weekly grocery budget from your preferences.",
    technologies: ["Next.js", "Supabase", "OpenAI", "Prompt Engineering"],
    codeLink: "https://github.com/sanushshakya/smart-kitchen",
    liveDemo: "https://smart-kitchen-s087.netlify.app/",
    src: "/thumbs/kitchen.webp",
  },
  {
    title: "Chatbot Assistant",
    tag: "AI app",
    description:
      "A private chatbot that runs entirely on your machine using a local DeepSeek model through Ollama.",
    technologies: ["React", "Ollama", "DeepSeek"],
    codeLink: "https://github.com/sanushshakya/free-chat-assistant",
    liveDemo: "",
    src: "/thumbs/chatbot.webp",
  },
  {
    title: "OzAutoBook",
    tag: "Website",
    description:
      "Static site for auto-service appointments: browse services, sign up for early access and personalised offers, with contact, early-access and mechanic forms stored in Firebase.",
    technologies: ["Next.js", "TypeScript", "Firebase", "Tailwind CSS"],
    // The GitHub repo returns 404 (private or removed): link removed.
    codeLink: "",
    liveDemo: "https://ozautobook.com/",
    src: "/thumbs/ozauto.webp",
  },
  {
    title: "Snooozle",
    tag: "Website",
    description:
      "Landing site for a white-noise app, with a question form that stores submissions in Firebase.",
    technologies: ["Next.js", "TypeScript", "Firebase", "Tailwind CSS"],
    // The GitHub repo returns 404 (private or removed): link removed.
    codeLink: "",
    liveDemo: "https://snooozle.com/",
    src: "/thumbs/snooozle.webp",
  },
  {
    title: "Finance Tracker",
    tag: "Web app",
    description: "Track expenses and income and plan budgets.",
    technologies: ["React", "Supabase"],
    codeLink: "https://github.com/sanushshakya/finance-tracker",
    liveDemo: "https://financetracker000.netlify.app/",
    src: "/thumbs/finance.webp",
  },
];

export function Projects() {
  const [featured, ...rest] = projects;
  return (
    <section id="projects" className="px-6 py-24 md:px-10 md:py-36">
      <SectionHeading
        eyebrow="Selected work"
        title="Projects"
        intro="Open-source tools, research and live products, from LLM experiments to platforms real customers use every day."
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-3">
          <ProjectCard index={0} featured {...featured} />
        </div>
        {rest.map((project, i) => (
          <ProjectCard key={project.title} index={i} {...project} />
        ))}
      </div>
    </section>
  );
}
