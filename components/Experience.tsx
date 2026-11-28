"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Briefcase, MapPin } from "lucide-react";
import { EASE } from "@/lib/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";

type Role = {
  title: string;
  company: string;
  location: string;
  duration: string;
  current?: boolean;
  points: string[];
  tools: string[];
};

const experiences: Role[] = [
  {
    title: "E-commerce Manager (Part-time)",
    company: "M18 Foods",
    location: "Harlow, UK",
    duration: "Jan 2026 – Present",
    current: true,
    points: [
      "Own and develop the e-commerce platform for a Harlow-based world-foods retailer, covering catalogue, checkout, delivery options and order management across the website and third-party marketplaces.",
      "Built an installable Progressive Web App with offline-aware caching and web push notifications (pywebpush / VAPID), backed by Celery and Redis workers.",
      "Designed and shipped a loyalty and rewards system with EAN-13 barcodes, idempotent point awarding, Stripe webhooks and a staff barcode-scanning interface.",
      "Containerised services with Docker Compose on AWS (EC2, RDS, S3) and audited cloud spend to remove redundant infrastructure.",
      "Ran a UX and analytics audit (GA4 purchase tracking, delivery-cost visibility, Google Ads conversions) and built Tableau dashboards combining in-store POS, Deliveroo and website sales.",
      "Designed workflows that let non-technical staff manage products, stock, orders and accounts, with daily stock updates and promotions driven by POS demand data.",
    ],
    tools: ["React", "Django REST Framework", "PostgreSQL", "Docker", "AWS", "Stripe", "Celery", "Redis", "GA4", "Tableau"],
  },
  {
    title: "Backend Developer",
    company: "Codesc Nepal",
    location: "Kathmandu, Nepal",
    duration: "Feb 2025 – Dec 2025",
    points: [
      "Led delivery of Saleshop, a multi-tenant inventory, billing and accounting platform for small and medium-sized businesses; owned the architecture, user stories, daily stand-ups and documentation.",
      "Built Django and Django-Tenants services on PostgreSQL for stock, billing, financial reporting and record keeping, with a React and TypeScript frontend.",
      "Containerised the application with Docker and set up Git-based team workflows.",
    ],
    tools: ["Python", "Django", "Django-Tenants", "React", "TypeScript", "PostgreSQL", "Docker", "Git"],
  },
  {
    title: "Software Engineer",
    company: "Tantrik",
    location: "Kathmandu, Nepal",
    duration: "May 2024 – Oct 2024",
    points: [
      "Led client projects and system architecture, and mentored interns in frontend and backend development.",
      "Delivered websites and product-management tools for marketing agencies, helping clients promote products and handle customer enquiries.",
      "Built the backend for a mobile app that encourages meditation and wellbeing.",
    ],
    tools: [],
  },
  {
    title: "Associate Software Developer",
    company: "Paper2Product",
    location: "London, UK (Remote)",
    duration: "Jan 2024 – Feb 2025",
    points: [
      "Designed the UI/UX for an e-commerce platform and built responsive React components, integrating new features to improve the user experience.",
      "Applied generative AI tooling to speed up delivery of product components.",
      "Practised application deployment on AWS.",
    ],
    tools: ["Python", "Django", "React", "Tailwind CSS", "PostgreSQL", "AWS"],
  },
  {
    title: "Freelance UI/UX Designer",
    company: "Self-employed",
    location: "Kathmandu, Nepal",
    duration: "Jun 2021 – Dec 2022",
    points: [
      "Designed responsive web and mobile interfaces for e-commerce clients, including a sunglasses store, a clothing retail app and a music app.",
      "Produced wireframes and high-fidelity prototypes, iterating with clients and developers.",
      "Created logos, icons and brand systems to keep products visually consistent.",
    ],
    tools: ["Figma", "Adobe XD", "Illustrator"],
  },
  {
    title: "AI Video Editor",
    company: "Fusemachines",
    location: "Kathmandu, Nepal",
    duration: "Mar 2019 – Mar 2021",
    points: [
      "Edited and produced video content for the Fuse.AI team after a three-month graphic design internship.",
      "Practised Django web development and explored data visualisation and machine learning with Python.",
    ],
    tools: ["Premiere Pro", "Photoshop", "Illustrator", "Adobe XD", "Python"],
  },
];

const Experience = () => {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 0.7", "end 0.6"],
  });
  const lineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="experience" className="px-6 py-24 md:px-10 md:py-36">
      <SectionHeading
        eyebrow="Experience"
        title="Where I've worked"
        intro="From design and video at an AI company to leading backend delivery and running a live e-commerce platform."
      />

      <ol ref={listRef} className="relative space-y-8 pl-8 md:space-y-10 md:pl-14">
        {/* Timeline rail, filled as you scroll. */}
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-[7px] top-2 w-px bg-border md:left-[15px]"
        />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: lineScale }}
          className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gradient-to-b from-[#6f7cff] via-[#b38cff] to-[#ff8fd8] md:left-[15px]"
        />

        {experiences.map((exp) => (
          <motion.li
            key={exp.title + exp.company}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: EASE }}
            className="relative"
          >
            <span
              aria-hidden="true"
              className={`absolute -left-8 top-8 flex h-[15px] w-[15px] items-center justify-center rounded-full border-2 md:-left-14 md:h-[31px] md:w-[31px] ${
                exp.current
                  ? "border-primary bg-primary/30"
                  : "border-border bg-background"
              }`}
            >
              <Briefcase className="hidden h-3.5 w-3.5 shrink-0 text-primary md:block" />
            </span>

            <SpotlightCard className="p-6 md:p-10">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="font-display text-2xl font-semibold leading-tight md:text-3xl">
                    {exp.title}
                  </h3>
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                    <span className="text-foreground">{exp.company}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {exp.location}
                    </span>
                  </p>
                </div>
                <span
                  className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full px-3 py-1 text-xs ${
                    exp.current
                      ? "bg-primary/15 text-primary"
                      : "border border-border text-muted-foreground"
                  }`}
                >
                  {exp.current && (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                  )}
                  {exp.duration}
                </span>
              </div>

              <ul className="mt-6 space-y-2.5 text-muted-foreground">
                {exp.points.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-primary"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {exp.tools.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tools used">
                {exp.tools.map((t) => (
                  <li
                    key={t}
                    className="rounded-full bg-white/5 px-3 py-1 text-xs text-muted-foreground"
                  >
                    {t}
                  </li>
                ))}
              </ul>
              )}
            </SpotlightCard>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};

export default Experience;
