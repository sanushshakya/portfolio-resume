"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Award,
  BrainCircuit,
  Cloud,
  Code2,
  Database,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { Marquee } from "@/components/ui/marquee";
import { SectionHeading } from "@/components/ui/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { EASE } from "@/lib/motion";

export const skillsData: { name: string; icon: LucideIcon; items: string[] }[] = [
  {
    name: "Languages",
    icon: Code2,
    items: ["Python", "TypeScript", "JavaScript", "SQL", "HTML", "CSS"],
  },
  {
    name: "AI & Data",
    icon: BrainCircuit,
    items: [
      "LLMs",
      "Prompt Engineering",
      "Agentic AI",
      "crewAI",
      "LangChain",
      "Langfuse",
      "OpenAI API",
      "Ollama",
      "Pandas",
      "NumPy",
      "Seaborn",
      "Tableau",
    ],
  },
  {
    name: "Frameworks",
    icon: Layers,
    items: [
      "Django",
      "Django REST Framework",
      "Django-Tenants",
      "FastAPI",
      "NestJS",
      "Express.js",
      "React",
      "Next.js",
      "Tailwind CSS",
      "Material UI",
    ],
  },
  {
    name: "Cloud & DevOps",
    icon: Cloud,
    items: ["AWS EC2", "AWS RDS", "AWS S3", "Docker", "Git", "GitHub Actions", "Firebase", "OpenAPI"],
  },
  {
    name: "Databases & Tools",
    icon: Database,
    items: [
      "PostgreSQL",
      "SQLite",
      "MongoDB",
      "Redis",
      "Celery",
      "Sequelize ORM",
      "HubSpot CRM",
      "App Store Connect",
    ],
  },
];

const certifications = [
  { name: "Claude Code in Action", issuer: "Claude Academy" },
  { name: "Claude Code 101", issuer: "Claude Academy" },
  { name: "Multi AI Agent Systems with crewAI", issuer: "DeepLearning.AI" },
  { name: "LangChain Chat with Your Data", issuer: "DeepLearning.AI" },
  { name: "Generative AI and Prompt Engineering", issuer: "Udemy" },
  { name: "AWS S3 Basics", issuer: "" },
  { name: "Learning Python for Data Analysis and Visualization", issuer: "" },
  { name: "Introduction to CRM with HubSpot", issuer: "" },
];

const ticker = ["Python", "Django", "React", "Next.js", "LLMs", "LangChain", "crewAI", "PostgreSQL", "AWS", "Docker", "TypeScript", "FastAPI"];

const Skills = () => {
  return (
    <section id="skills" className="py-24 md:py-36">
      <div className="px-6 md:px-10">
        <SectionHeading
          eyebrow="Skills"
          title="Technical toolbox"
          intro="The languages, frameworks and platforms I use to take products from idea to production."
        />
      </div>

      <Marquee duration={45} className="mb-14 border-y border-border py-5 md:mb-20">
        {ticker.map((name) => (
          <span
            key={name}
            className="display flex items-center whitespace-nowrap text-[clamp(1.5rem,4vw,3rem)] text-muted-foreground"
          >
            <span className="px-5 md:px-8">{name}</span>
            <span className="text-primary" aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </Marquee>

      <div className="grid gap-4 px-6 sm:grid-cols-2 md:px-10 lg:grid-cols-3">
        {skillsData.map((group, i) => (
          <motion.div
            key={group.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: EASE }}
            className={i === 1 ? "lg:row-span-2" : ""}
          >
            <SpotlightCard className="h-full p-6 md:p-8">
              <div className="mb-6 flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <group.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-semibold md:text-2xl">
                  {group.name}
                </h3>
              </div>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-border px-3.5 py-1.5 text-sm transition-colors hover:border-primary hover:text-primary"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </motion.div>
        ))}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="sm:col-span-2 lg:col-span-3"
        >
          <SpotlightCard className="p-6 md:p-8">
            <div className="mb-6 flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Award className="h-6 w-6 shrink-0" aria-hidden="true" />
              </span>
              <h3 className="font-display text-xl font-semibold md:text-2xl">
                Certifications
              </h3>
            </div>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
              {certifications.map((c) => (
                <li key={c.name} className="border-l-2 border-primary/40 pl-4">
                  <p>{c.name}</p>
                  {c.issuer && (
                    <p className="mt-0.5 text-sm text-muted-foreground">{c.issuer}</p>
                  )}
                </li>
              ))}
            </ul>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;
