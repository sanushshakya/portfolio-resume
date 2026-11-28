"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Github, type LucideIcon } from "lucide-react";
import { EASE } from "@/lib/motion";
import { SpotlightCard } from "@/components/ui/spotlight-card";

export interface Project {
  title: string;
  tag: string;
  year?: string;
  description: string;
  technologies: string[];
  codeLink: string;
  liveDemo: string;
  /** Screenshot thumbnail (4:3). Projects without one get an illustrated panel. */
  src?: string;
  /** Icon and key numbers shown on the illustrated panel. */
  icon?: LucideIcon;
  stats?: { value: string; label: string }[];
}

const isLink = (url: string) => Boolean(url) && url !== "#";

function Visual({ title, icon: Icon, stats }: Project) {
  return (
    <div className="absolute inset-0 flex flex-col justify-between bg-[radial-gradient(circle_at_20%_20%,rgba(111,124,255,0.35),transparent_55%),radial-gradient(circle_at_85%_90%,rgba(255,143,216,0.25),transparent_50%)] p-6 pt-14 md:p-8 md:pt-16">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className="glass flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-primary md:h-14 md:w-14">
            <Icon className="h-6 w-6 shrink-0 md:h-7 md:w-7" aria-hidden="true" />
          </span>
        )}
        <span className="font-display text-lg font-semibold md:text-xl">{title}</span>
      </div>
      {stats && (
        <dl className="grid grid-cols-3 gap-2 md:gap-3">
          {stats.map((s) => (
            <div key={s.label} className="glass rounded-xl p-3 md:p-4">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="display block text-2xl md:text-4xl">{s.value}</span>
                <span className="mt-1 block text-[11px] leading-tight text-muted-foreground md:text-xs">
                  {s.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export const ProjectCard: React.FC<
  Project & { index: number; featured?: boolean }
> = ({
  index,
  featured = false,
  ...project
}) => {
  const { title, tag, year, description, technologies, codeLink, liveDemo, src } =
    project;
  const hasCode = isLink(codeLink);
  const hasLive = isLink(liveDemo);

  const media = (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary">
      {src ? (
        <Image
          src={src}
          alt={`${title} screenshot`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform [transition-duration:900ms] ease-out group-hover:scale-105"
        />
      ) : (
        <Visual {...project} />
      )}
      <span className="glass absolute left-3 top-3 rounded-full px-3 py-1 text-xs">
        {tag}
      </span>
    </div>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.08, ease: EASE }}
      className="h-full"
    >
      <SpotlightCard
        className={`group flex h-full flex-col p-3 hover:-translate-y-1 ${
          featured ? "lg:grid lg:grid-cols-2 lg:items-center lg:gap-6" : ""
        }`}
      >
        {hasLive ? (
          <a
            href={liveDemo}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor
            data-cursor-label="Visit"
            aria-label={`${title}: live site`}
            className="block"
          >
            {media}
          </a>
        ) : (
          media
        )}

        <div className={`flex flex-1 flex-col px-3 pb-3 pt-5 ${featured ? "lg:pr-6 lg:pt-3" : ""}`}>
          <div className="flex items-baseline justify-between gap-4">
            <h3
              className={`font-display font-semibold ${
                featured ? "text-2xl md:text-4xl" : "text-2xl"
              }`}
            >
              {title}
            </h3>
            {year && <span className="label shrink-0">{year}</span>}
          </div>
          <p className="mt-3 text-muted-foreground">{description}</p>

          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
            {technologies.map((tech) => (
              <li
                key={tech}
                className="rounded-full bg-white/5 px-3 py-1 text-xs text-muted-foreground"
              >
                {tech}
              </li>
            ))}
          </ul>

          {(hasLive || hasCode) && (
            <div className="mt-auto flex flex-wrap gap-3 pt-6 text-sm">
              {hasLive && (
                <a
                  href={liveDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-primary"
                >
                  Live site
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              )}
              {hasCode && (
                <a
                  href={codeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 transition-colors hover:border-primary hover:text-primary"
                >
                  <Github className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Code
                </a>
              )}
            </div>
          )}
        </div>
      </SpotlightCard>
    </motion.article>
  );
};
