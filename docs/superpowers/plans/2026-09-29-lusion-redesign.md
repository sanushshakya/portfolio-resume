# Lusion-Inspired Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the whole portfolio (home page sections, navbar, footer, `/design`) in the style of lusion.co, with an interactive three.js hero.

**Architecture:** Dark-only design tokens + two fonts in the layout shell; small single-purpose client components (Cursor, Loader, MenuOverlay, Marquee, Lightbox, HeroScene) composed by the existing section components. Content stays inline in the components exactly as today. Static export is preserved: no server features, `next/dynamic` with `ssr:false` for the WebGL scene.

**Tech Stack:** Next 13.5.1 (App Router, static export), React 18.2, TypeScript, Tailwind 3.3, framer-motion (existing), three + @react-three/fiber v8 + @react-three/drei v9 (new), Firebase Firestore (existing, untouched).

**Spec:** `docs/superpowers/specs/2026-09-29-lusion-redesign-design.md`

## Global Constraints

- `output: "export"`, `images.unoptimized: true`: no server-only features; every component using hooks/browser APIs starts with `"use client"`.
- Project is NOT a git repo: no commit steps; checkpoint = `npx tsc --noEmit` passing. Files are edited in place.
- New dependencies limited to `three`, `@react-three/fiber`, `@react-three/drei` (+ `@types/three`); must be React 18 compatible (r3f v8, drei v9).
- Palette: background `#0a0a0b`, surface `#111114`, border `rgba(255,255,255,0.1)`, foreground `#f4f4f2`, muted `#8b8b93`, accent `#6f7cff`. Dark only; theme toggle removed from UI, `ThemeProvider` uses `forcedTheme="dark"`.
- Fonts: Space Grotesk (display) + Inter (body) via `next/font/google`. Icons stay `lucide-react`; animation stays `framer-motion`.
- Easing `cubic-bezier(0.22, 1, 0.36, 1)`; everything animated respects `prefers-reduced-motion`.
- Hero 3D: `dpr` capped at 1.5; canvas not mounted below 768px, under reduced motion, or without WebGL.
- Existing content (projects, experience, skills, links, Firebase `contacts` form logic) is preserved; nothing is invented.
- No test suite exists and none is added. Verification = `npx tsc --noEmit`, `npm run build`, `npm run lint`, browser checks.

## Review Focus

Failure modes the spec implies but which are easy to miss (each is pinned by a check in the owning task):

1. WebGL unavailable / narrow viewport / reduced motion: hero must show the CSS orb, never a blank or broken canvas (Task 3).
2. Menu overlay: Esc closes, focus returns to the Menu button, body scroll lock is always released (Task 2).
3. Touch / coarse pointer: no custom cursor, native cursor untouched; `sessionStorage` throwing must not break the Loader (Task 2).
4. Project with `liveDemo: "#"` (Chatbot Assistant) or empty `codeLink` (M18 World Foods) must not render dead links (Task 5).
5. Contact form: empty submit shows "All fields are required." and does NOT call Firestore; Firestore failure shows an inline error (Task 6).

---

## File Structure

| File | Action | Responsibility |
|---|---|---|
| `package.json` | modify | add three deps |
| `tailwind.config.ts` | modify | font families |
| `app/globals.css` | rewrite | dark tokens, base, marquee keyframes, cursor rules |
| `app/layout.tsx` | rewrite | fonts, forced dark, mounts Loader/Cursor/Navbar/Footer |
| `app/page.tsx` | rewrite | plain composition of sections |
| `app/design/page.tsx` | rewrite | gallery + filter + lightbox |
| `lib/nav.ts` | create | shared `navLinks` |
| `lib/motion.ts` | create | shared `EASE` tuple |
| `components/Loader.tsx` | create | intro counter overlay |
| `components/Cursor.tsx` | create | custom cursor |
| `components/MenuOverlay.tsx` | create | full-screen menu dialog |
| `components/Navbar.tsx` | rewrite | fixed bar + overlay trigger |
| `components/Footer.tsx` | rewrite | big email link, socials, back-to-top |
| `components/ui/marquee.tsx` | create | reusable marquee |
| `components/ui/lightbox.tsx` | create | image lightbox dialog |
| `components/ui/reveal.tsx` | modify | new easing/duration |
| `components/HeroScene.tsx` | create | r3f canvas |
| `components/Hero.tsx` | rewrite | headline, CTAs, scene + fallback |
| `components/About.tsx` | rewrite | scroll-linked statement + facts |
| `components/Experience.tsx` | rewrite | numbered rows |
| `components/Card.tsx` | rewrite | `ProjectCard` only |
| `components/Projects.tsx` | modify | grid using new card |
| `components/Skills.tsx` | rewrite | marquee rows |
| `components/Contact.tsx` | rewrite | restyled markup, same logic |

Left untouched (still in repo, no longer used by pages): `theme-toggle.tsx`, `MobileDesign.tsx`, `ui/animated-testimonials.tsx`, `ui/apple-cards-carousel.tsx`, `ui/safari-mock.tsx`, `ui/dropdown-menu.tsx`. `magicui/safari.tsx` is reused by `/design`.

---

### Task 1: Foundation (deps, tokens, fonts, layout shell)

**Files:**
- Modify: `package.json` (via npm)
- Modify: `tailwind.config.ts`
- Rewrite: `app/globals.css`, `app/layout.tsx`
- Create: `lib/nav.ts`, `lib/motion.ts`
- Modify: `components/ui/reveal.tsx`

**Interfaces:**
- Produces: `navLinks: { href: string; label: string }[]` from `@/lib/nav`; `EASE: [number, number, number, number]` from `@/lib/motion`; Tailwind classes `font-display`, `font-body`, utilities `.display`, `.label`, `.marquee`, `.marquee-track`, `.marquee-reverse`; body class `has-cursor` hides the native cursor on fine pointers.

- [ ] **Step 1: Back up current source outside the project**

Not a git repo, so keep a copy for rollback.

```bash
cd /Users/sushil/Desktop/myProjects/portfolio-resume
B=/private/tmp/claude-501/-Users-sushil-Desktop-myProjects-portfolio-resume/15805766-eb52-4cad-abe4-93b4e22199c0/scratchpad/backup
mkdir -p "$B" && cp -R app components lib "$B"/ && ls "$B"
```
Expected: `app components lib` listed.

- [ ] **Step 2: Install dependencies**

```bash
npm install three@0.160.0 @react-three/fiber@8.15.19 @react-three/drei@9.99.0 && npm install -D @types/three@0.160.0
```
Expected: installs without ERESOLVE. If peer-dep errors mention React 18.2, keep these versions (they are the r3f v8 / drei v9 line).

- [ ] **Step 3: Add font families to Tailwind**

In `tailwind.config.ts`, replace

```ts
    extend: {
      backgroundImage: {
```
with
```ts
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
      },
      backgroundImage: {
```

- [ ] **Step 4: Create shared modules**

`lib/nav.ts`:
```ts
export const navLinks = [
  { href: "/#about", label: "About" },
  { href: "/#experience", label: "Experience" },
  { href: "/#projects", label: "Projects" },
  { href: "/#skills", label: "Skills" },
  { href: "/design", label: "Designs" },
  { href: "/#contact", label: "Contact" },
];
```

`lib/motion.ts`:
```ts
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
```

- [ ] **Step 5: Rewrite `app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html {
  scroll-behavior: smooth;
  scroll-padding-top: 6rem;
  background: #0a0a0b;
}

@layer base {
  :root {
    --background: 240 6% 4%;
    --foreground: 60 8% 95%;
    --card: 240 6% 7%;
    --card-foreground: 60 8% 95%;
    --popover: 240 6% 7%;
    --popover-foreground: 60 8% 95%;
    --primary: 234 100% 72%;
    --primary-foreground: 240 6% 4%;
    --secondary: 240 5% 10%;
    --secondary-foreground: 60 8% 95%;
    --muted: 240 5% 10%;
    --muted-foreground: 240 3% 56%;
    --accent: 234 100% 72%;
    --accent-foreground: 240 6% 4%;
    --destructive: 0 62.8% 45%;
    --destructive-foreground: 60 8% 95%;
    --border: 0 0% 100% / 0.1;
    --input: 0 0% 100% / 0.1;
    --ring: 234 100% 72%;
    --radius: 0.75rem;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background font-body text-foreground antialiased;
  }
  ::selection {
    background: #6f7cff;
    color: #0a0a0b;
  }
}

@layer utilities {
  .display {
    font-family: var(--font-display), sans-serif;
    font-weight: 600;
    letter-spacing: -0.04em;
    line-height: 0.92;
  }
  .label {
    font-size: 0.75rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: hsl(var(--muted-foreground));
  }
}

@keyframes marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}
.marquee-track {
  animation: marquee var(--marquee-duration, 40s) linear infinite;
}
.marquee-reverse {
  animation-direction: reverse;
}
.marquee:hover .marquee-track {
  animation-play-state: paused;
}

@media (pointer: fine) {
  body.has-cursor,
  body.has-cursor a,
  body.has-cursor button,
  body.has-cursor input,
  body.has-cursor textarea {
    cursor: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  .marquee-track {
    animation: none;
  }
}
```

Note: `border`/`input` tokens use the `H S L / A` form, which works because Tailwind emits `hsl(var(--border))`; if the build rejects it, change both to `0 0% 18%`.

- [ ] **Step 6: Rewrite `app/layout.tsx`**

`Loader`, `Cursor`, `Navbar`, `Footer` are created in Tasks 2; to keep this task type-checkable, create them first as stubs only if executing Task 1 in isolation. When following the plan in order, do Task 2's files before running `tsc`. Write the layout now:

```tsx
import "./globals.css";
import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import Loader from "@/components/Loader";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

const siteUrl = "https://sanushshakya.com.np";
const title = "Sanush's Portfolio";
const description =
  "A professional portfolio showcasing software development skills and experience";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: title,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider
          attribute="class"
          forcedTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <Loader />
          <Cursor />
          <Navbar />
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 7: Update `components/ui/reveal.tsx` motion**

Replace the className template
```tsx
      className={`transition-all duration-500 ease-out ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      } ${className}`}
```
with
```tsx
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      } ${className}`}
```

- [ ] **Step 8: Checkpoint**

Deferred until Task 2 files exist (layout imports them). After Task 2: `npx tsc --noEmit` → expected no output.

---

### Task 2: Global chrome (Navbar, MenuOverlay, Cursor, Loader, Footer, Marquee)

**Files:**
- Create: `components/Loader.tsx`, `components/Cursor.tsx`, `components/MenuOverlay.tsx`, `components/ui/marquee.tsx`
- Rewrite: `components/Navbar.tsx`, `components/Footer.tsx`

**Interfaces:**
- Consumes: `navLinks` (`@/lib/nav`), `EASE` (`@/lib/motion`).
- Produces: default exports `Loader`, `Cursor`, `Navbar`, `Footer`, `MenuOverlay({open, onClose, returnFocusRef})`; named export `Marquee({ children, reverse?, duration?, className? })` from `@/components/ui/marquee`. Any element with attribute `data-cursor` (or `a`, `button`, `input`, `textarea`) enlarges the cursor; `data-cursor-label="X"` shows label X.

- [ ] **Step 1: `components/ui/marquee.tsx`**

```tsx
import React from "react";

interface MarqueeProps {
  children: React.ReactNode;
  reverse?: boolean;
  duration?: number;
  className?: string;
}

export function Marquee({
  children,
  reverse = false,
  duration = 40,
  className = "",
}: MarqueeProps) {
  return (
    <div
      className={`marquee flex overflow-hidden ${className}`}
      style={{ ["--marquee-duration" as string]: `${duration}s` }}
    >
      <div
        className={`marquee-track flex w-max ${reverse ? "marquee-reverse" : ""}`}
      >
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: `components/Loader.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const KEY = "loader-seen";
const DURATION = 1100;

export default function Loader() {
  const [done, setDone] = useState(false);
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
      setDone(true);
      return;
    }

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
        setDone(true);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          aria-hidden="true"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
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
```

- [ ] **Step 3: `components/Cursor.tsx`**

```tsx
"use client";

import { useEffect, useRef, useState } from "react";

const INTERACTIVE = "a,button,[data-cursor],input,textarea";

export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    document.body.classList.add("has-cursor");

    let x = -100;
    let y = -100;
    let rx = -100;
    let ry = -100;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
    };
    const onOver = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(INTERACTIVE);
      setActive(Boolean(el));
      setLabel(el?.dataset.cursorLabel ?? "");
    };
    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(raf);
      document.body.classList.remove("has-cursor");
    };
  }, []);

  if (!enabled) return null;

  const size = active ? (label ? 88 : 48) : 14;

  return (
    <div
      ref={ring}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[100] flex items-center justify-center rounded-full transition-[width,height,background-color] duration-300 ${
        label ? "bg-primary" : "bg-white mix-blend-difference"
      }`}
      style={{ width: size, height: size }}
    >
      {label && (
        <span className="text-[10px] font-medium uppercase tracking-widest text-black">
          {label}
        </span>
      )}
    </div>
  );
}
```

- [ ] **Step 4: `components/MenuOverlay.tsx`**

```tsx
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks } from "@/lib/nav";
import { EASE } from "@/lib/motion";

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLElement>;
}

export default function MenuOverlay({
  open,
  onClose,
  returnFocusRef,
}: MenuOverlayProps) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = returnFocusRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables =
        panel.current?.querySelectorAll<HTMLElement>("a[href],button");
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      trigger?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="fixed inset-0 z-[60] flex flex-col bg-background px-6 py-5 md:px-10"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-semibold tracking-tight">
              Sanush Shakya
            </span>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background"
            >
              Close
            </button>
          </div>

          <nav className="flex flex-1 flex-col justify-center gap-1">
            {navLinks.map((link, i) => (
              <div key={link.href} className="overflow-hidden">
                <motion.div
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: EASE }}
                >
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="display block text-[clamp(2.5rem,9vw,7rem)] transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              </div>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
            <a href="mailto:shakyasanush7@gmail.com" className="hover:text-foreground">
              shakyasanush7@gmail.com
            </a>
            <div className="flex gap-6">
              <a
                href="https://github.com/sanushshakya?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/sanush-shakya-5305771aa/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 5: Rewrite `components/Navbar.tsx`**

```tsx
"use client";

import React, { useCallback, useRef, useState } from "react";
import Link from "next/link";
import MenuOverlay from "@/components/MenuOverlay";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 text-white mix-blend-difference md:px-10">
        <Link
          href="/"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Sanush Shakya
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/#contact"
            className="hidden rounded-full border border-white/70 px-5 py-2 text-sm transition-colors hover:bg-white hover:text-black sm:inline-block"
          >
            Let&apos;s talk
          </Link>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="rounded-full bg-white px-5 py-2 text-sm font-medium text-black"
          >
            Menu
          </button>
        </div>
      </header>
      <MenuOverlay open={open} onClose={close} returnFocusRef={triggerRef} />
    </>
  );
};

export default Navbar;
```

- [ ] **Step 6: Rewrite `components/Footer.tsx`**

Deviation from spec (flagged for the user): the giant "Let's work together" heading lives in the Contact section; the footer's giant element is the email link, to avoid saying the same thing twice at the bottom of the page.

```tsx
"use client";

import React from "react";

const Footer = () => {
  return (
    <footer className="border-t border-border px-6 pb-8 pt-24 md:px-10">
      <p className="label mb-6">Have a project in mind?</p>
      <a
        href="mailto:shakyasanush7@gmail.com"
        data-cursor
        data-cursor-label="Email"
        className="display block break-all text-[clamp(2rem,7.5vw,7rem)] transition-colors hover:text-primary"
      >
        shakyasanush7@gmail.com
      </a>

      <div className="mt-20 flex flex-col gap-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>© 2025 Sanush Shakya. All rights reserved.</p>
        <div className="flex gap-6">
          <a
            href="https://github.com/sanushshakya?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/sanush-shakya-5305771aa/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            LinkedIn
          </a>
        </div>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="text-left hover:text-foreground"
        >
          Back to top ↑
        </button>
      </div>
    </footer>
  );
};

export default Footer;
```

- [ ] **Step 7: Type-check**

Run: `npx tsc --noEmit`
Expected: no output. (Existing pages still compile at this point; old `Hero` etc. are untouched.)

- [ ] **Step 8: Review-Focus checks (browser, after Task 7 when the dev server is meaningful; record results)**

Run `npm run dev`, open `http://localhost:3000`:
1. Click Menu → overlay opens; press Esc → closes and focus is on the Menu button; `document.body.style.overflow` is `""` afterwards (javascript_tool / DevTools).
2. Open overlay, press Tab repeatedly → focus cycles only among overlay controls.
3. Emulate touch (DevTools device mode) → no cursor ring element, native cursor visible; `document.body.classList.contains('has-cursor')` is false.
4. In DevTools console run `Object.defineProperty(window, 'sessionStorage', { get(){ throw new Error('blocked') } })` then reload-free is not possible; instead verify by code review that both storage calls are inside `try/catch` (they are in Step 2).

---

### Task 3: Hero with three.js scene

**Files:**
- Create: `components/HeroScene.tsx`
- Rewrite: `components/Hero.tsx`

**Interfaces:**
- Consumes: `EASE` (`@/lib/motion`).
- Produces: default export `HeroScene` (no props; fills its positioned parent); default export `Hero`.

- [ ] **Step 1: `components/HeroScene.tsx`**

```tsx
"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import type { Mesh } from "three";

function Blob() {
  const mesh = useRef<Mesh>(null);

  useFrame((state, delta) => {
    const m = mesh.current;
    if (!m) return;
    m.rotation.y += (state.pointer.x * 0.8 - m.rotation.y) * 0.05;
    m.rotation.x += (-state.pointer.y * 0.8 - m.rotation.x) * 0.05;
    m.rotation.z += delta * 0.1;
  });

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={1}>
      <mesh ref={mesh} scale={2.1}>
        <icosahedronGeometry args={[1, 8]} />
        <MeshDistortMaterial
          color="#6f7cff"
          distort={0.45}
          speed={2}
          roughness={0.15}
          metalness={0.6}
        />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 45 }}
      eventSource={document.body}
      eventPrefix="client"
      className="!pointer-events-none"
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 5]} intensity={2.5} />
      <pointLight position={[-4, -2, -3]} color="#ff8fd8" intensity={20} />
      <group position={[2.2, 0, 0]}>
        <Blob />
      </group>
    </Canvas>
  );
}
```

- [ ] **Step 2: Rewrite `components/Hero.tsx`**

```tsx
"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { EASE } from "@/lib/motion";

const HeroScene = dynamic(() => import("@/components/HeroScene"), {
  ssr: false,
});

function Orb() {
  return (
    <div
      aria-hidden="true"
      className="absolute right-[-15%] top-1/2 h-[60vmin] w-[60vmin] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_30%_30%,#8f99ff,#6f7cff_40%,#1a1c3a_75%)] opacity-80 md:right-[5%]"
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

const lines = ["Software developer", "building intelligent", "web products."];

const Hero = () => {
  const [use3d, setUse3d] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setUse3d(wide && !reduced && canUseWebGL());
  }, []);

  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-end overflow-hidden px-6 pb-16 pt-32 md:px-10"
    >
      <div className="absolute inset-0">
        {use3d ? (
          <SceneBoundary fallback={<Orb />}>
            <HeroScene />
          </SceneBoundary>
        ) : (
          <Orb />
        )}
      </div>

      <div className="relative">
        <h1 className="display text-[clamp(3rem,11vw,10rem)]">
          {lines.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className="block"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ delay: 0.9 + i * 0.1, duration: 0.9, ease: EASE }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <p className="mt-8 max-w-xl text-base text-muted-foreground md:text-lg">
          Leveraging LLMs to build intelligent, AI-powered tools. Architecting
          scalable web platforms with multi-tenancy, secure authentication and
          role-based access control.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.03]"
          >
            Let&apos;s talk <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/design"
            className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm transition-colors hover:bg-foreground hover:text-background"
          >
            View designs
          </Link>
        </div>

        <div className="label mt-16 flex items-center gap-2">
          Scroll to explore <ArrowDown className="h-3.5 w-3.5" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
```

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit`
Expected: no output. If `eventSource={document.body}` errors on types, cast: `eventSource={document.body as HTMLElement}`.

- [ ] **Step 4: Review-Focus check (after Task 7)**

1. At 1440px: `document.querySelector('canvas')` is non-null and blob follows the mouse.
2. At 375px (resize window): `document.querySelector('canvas')` is `null` and the orb is visible.
3. With reduced motion emulated (DevTools Rendering → Emulate `prefers-reduced-motion: reduce`, then reload): no canvas, orb shown, headline visible (Framer still animates the headline once; acceptable, text is never hidden permanently).
4. Block WebGL (Chrome `chrome://flags` "Disable WebGL" or `HTMLCanvasElement.prototype.getContext = () => null` in console before hydration is not practical) — verify by code review that `canUseWebGL()` gates mounting and `SceneBoundary` catches render-time failures.

---

### Task 4: About and Experience

**Files:**
- Rewrite: `components/About.tsx`, `components/Experience.tsx`

**Interfaces:**
- Consumes: `EASE`.
- Produces: default exports `About`, `Experience`. Section ids `about`, `experience` (nav anchors).

- [ ] **Step 1: Rewrite `components/About.tsx`**

Facts are the existing ones; the stray `, ,` in Interests and the backtick in "I`ve" are corrected. No invented statistics.

```tsx
"use client";

import React, { useRef } from "react";
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Reveal } from "@/components/ui/reveal";

const statement =
  "I'm a passionate software developer with expertise in building modern web applications. With a strong foundation in both frontend and backend technologies, I create scalable, user-friendly solutions that solve real-world problems.";

const facts = [
  { label: "Location", value: "Jagati, Bhaktapur" },
  { label: "Experience", value: "2+ years" },
  {
    label: "Education",
    value: "Bachelor in Information Management, Tribhuvan University",
  },
  {
    label: "Interests",
    value: "Web Development, Generative AI, LLMs, Open source",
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
  const reduced = useReducedMotion();
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <span className="mr-[0.25em] inline-block">
      <motion.span style={{ opacity: reduced ? 1 : opacity }}>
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
    <section id="about" className="px-6 py-24 md:px-10 md:py-40">
      <p className="label mb-10">About</p>
      <p
        ref={ref}
        className="display max-w-6xl text-[clamp(1.75rem,4.6vw,4.25rem)] !leading-[1.08]"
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

      <Reveal className="mt-24 grid gap-16 md:grid-cols-2">
        <div className="space-y-6 text-lg text-muted-foreground">
          <p>
            My journey in software development began with a curiosity about how
            things work, which evolved into a career building digital
            experiences that make a difference. Over the years, I&apos;ve honed
            my skills in web development and design, building solutions that
            solve real-world problems. I thrive in collaborative environments,
            leveraging strong communication, organizational, and research
            skills to drive project success. Always eager to learn and
            innovate, I strive to make a meaningful impact in the IT industry.
          </p>
          <p>
            When I&apos;m not coding, you can find me exploring new
            technologies, contributing to open-source projects, or enjoying the
            outdoors.
          </p>
        </div>

        <dl className="divide-y divide-border border-y border-border">
          {facts.map((f) => (
            <div
              key={f.label}
              className="grid grid-cols-3 gap-4 py-5 text-base"
            >
              <dt className="label pt-1">{f.label}</dt>
              <dd className="col-span-2">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
};

export default About;
```

- [ ] **Step 2: Rewrite `components/Experience.tsx`**

Data copied verbatim from the current file (typos in descriptions are the author's content and are preserved).

```tsx
"use client";

import React from "react";
import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";

const experiences = [
  {
    title: "Backend Developer",
    company: "Codesc Nepal",
    duration: "Feb 2024 - Present",
    description:
      "Software developer leading a team with an inhouse project. Developing app to provide Nepali businesses with an affordable, intuitive, and intelligent inventory and accounting software solution that simplifies stock management, financial management, billing system and offers actionable insights through automated report generation.",
    responsibilities: [
      "Leading the project with a team of 3 developers.",
      "Designing of system architecture and development of new system.",
      "Mentoring and assinging task to junior developers and conducting code reviews.",
      "Initiation the daily stand up meeting.",
      "Documentation of the project and system testing.",
      "Creating and managing the sprint ticket, kanban board and tracking project in Notion.",
    ],
  },
  {
    title: "Associate Software Developer",
    company: "Paper2Product (Remote)",
    duration: "Jan 2024 - Dec 2024",
    description:
      "Lead developer and designer for the company's flagship product, responsible for architecture decisions and implementation of new features.",
    responsibilities: [
      "Designed and developed a new e-commerce site for a online grocery supermarket.",
      "Mentored junior developers and conducted code reviews",
    ],
  },
  {
    title: "UI/UX Designer",
    company: "Remote Work (Freelance)",
    duration: "Jun 2021 - Dec 2022",
    description:
      "Desigend multiple mobile and web applicaiton's UI/UX for CMS, E-Commerce and E-Wallet",
    responsibilities: [
      "Designed a project management tool's UI/UX for both web and mobile version",
      "Designed e-wallet UI/UX for mobile application.",
      "Designed online baby clothes store UI/UX for mobile application.",
      "Designed e-commerce UI/UX for e-gaming site, and grocery store for web app and it's mobile responsive.",
    ],
  },
];

const Experience = () => {
  return (
    <section id="experience" className="px-6 py-24 md:px-10 md:py-40">
      <p className="label mb-6">Experience</p>
      <h2 className="display mb-20 text-[clamp(2.5rem,8vw,7rem)]">
        Where I&apos;ve worked
      </h2>

      <ol className="border-b border-border">
        {experiences.map((exp, i) => (
          <motion.li
            key={exp.title + exp.company}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: EASE }}
            className="group grid gap-6 border-t border-border py-10 md:grid-cols-12 md:py-14"
          >
            <span className="label md:col-span-1">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="md:col-span-6">
              <h3 className="display text-[clamp(1.75rem,4.5vw,3.75rem)] transition-colors duration-300 group-hover:text-primary">
                {exp.title}
              </h3>
              <p className="mt-3 text-muted-foreground">{exp.company}</p>
            </div>
            <div className="md:col-span-5">
              <p className="label mb-4">{exp.duration}</p>
              <p className="mb-4">{exp.description}</p>
              <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                {exp.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};

export default Experience;
```

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit`
Expected: no output. (Old `Card.tsx` still exports `ExperienceCard`; unused for now, fine.)

---

### Task 5: Projects and Skills

**Files:**
- Rewrite: `components/Card.tsx`, `components/Skills.tsx`
- Modify: `components/Projects.tsx`

**Interfaces:**
- Consumes: `Marquee` (`@/components/ui/marquee`), `EASE`.
- Produces: `ProjectCard` (named export from `@/components/Card`) with props `{ index: number; title: string; description: string; technologies: string[]; codeLink: string; liveDemo: string; src: string }`; `Projects` (named export); default `Skills`. Section ids `projects`, `skills`. `SkillCard` and `ExperienceCard` are removed from Card.tsx (no remaining importers after Task 4 and this task).

- [ ] **Step 1: Rewrite `components/Card.tsx`**

```tsx
"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";

interface ProjectProps {
  index: number;
  title: string;
  description: string;
  technologies: string[];
  codeLink: string;
  liveDemo: string;
  src: string;
}

const isLink = (url: string) => Boolean(url) && url !== "#";

export const ProjectCard: React.FC<ProjectProps> = ({
  index,
  title,
  description,
  technologies,
  codeLink,
  liveDemo,
  src,
}) => {
  const hasCode = isLink(codeLink);
  const hasLive = isLink(liveDemo);

  const media = (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary">
      <Image
        src={src}
        alt={title}
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
      />
    </div>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: EASE }}
      className={`group ${index % 2 === 1 ? "md:mt-24" : ""}`}
    >
      {hasLive ? (
        <a
          href={liveDemo}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor
          data-cursor-label="Visit"
          aria-label={`${title} — live demo`}
          className="block"
        >
          {media}
        </a>
      ) : (
        media
      )}

      <div className="mt-6 flex items-baseline gap-4">
        <span className="label">{String(index + 1).padStart(2, "0")}</span>
        <h3 className="display text-[clamp(1.75rem,3.2vw,2.75rem)]">{title}</h3>
      </div>
      <p className="mt-4 max-w-xl text-muted-foreground">{description}</p>

      <ul className="mt-5 flex flex-wrap gap-2">
        {technologies.map((tech) => (
          <li
            key={tech}
            className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
          >
            {tech}
          </li>
        ))}
      </ul>

      {(hasLive || hasCode) && (
        <div className="mt-6 flex gap-6 text-sm">
          {hasLive && (
            <a
              href={liveDemo}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 hover:text-primary hover:underline"
            >
              Live demo ↗
            </a>
          )}
          {hasCode && (
            <a
              href={codeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 hover:text-primary hover:underline"
            >
              Code ↗
            </a>
          )}
        </div>
      )}
    </motion.article>
  );
};
```

- [ ] **Step 2: Modify `components/Projects.tsx`**

Keep the `testimonials` array untouched. Replace the imports at the top:
```tsx
import { ProjectCard } from "@/components/Card";
import { Reveal } from "@/components/ui/reveal";
```
with:
```tsx
import { ProjectCard } from "@/components/Card";
```
and replace the whole `return (...)` block at the end of `Projects`:
```tsx
  return (
    <section id="projects" className="py-20">
      <Reveal>
        <h2 className="mb-8">Projects</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((project) => (
            <ProjectCard key={project.title} {...project} />
          ))}
        </div>
      </Reveal>
    </section>
  );
```
with:
```tsx
  return (
    <section id="projects" className="px-6 py-24 md:px-10 md:py-40">
      <p className="label mb-6">Selected work</p>
      <h2 className="display mb-20 text-[clamp(2.5rem,8vw,7rem)]">Projects</h2>
      <div className="grid grid-cols-1 gap-x-8 gap-y-20 pb-24 md:grid-cols-2">
        {testimonials.map((project, i) => (
          <ProjectCard key={project.title} index={i} {...project} />
        ))}
      </div>
    </section>
  );
```

- [ ] **Step 3: Rewrite `components/Skills.tsx`**

Skill names are kept; the percentage bars are dropped (marquee rows show names only).

```tsx
"use client";

import React from "react";
import { Marquee } from "@/components/ui/marquee";

const skillsData: Record<string, string[]> = {
  languages: ["Python", "TypeScript", "JavaScript", "HTML/CSS"],
  frameworks: ["Django", "React", "Next.js", "Express"],
  tools: ["Git", "Docker", "AWS", "CI/CD"],
  "ai & others": ["crewAI", "Langchain", "Prompt Engineering", "GenAI"],
};

const Skills = () => {
  return (
    <section id="skills" className="py-24 md:py-40">
      <div className="px-6 md:px-10">
        <p className="label mb-6">Skills</p>
        <h2 className="display mb-20 text-[clamp(2.5rem,8vw,7rem)]">
          Technical toolbox
        </h2>
      </div>

      <div className="space-y-12">
        {Object.entries(skillsData).map(([category, names], i) => {
          const items = names.concat(names);
          return (
            <div key={category}>
              <p className="label mb-3 px-6 md:px-10">{category}</p>
              <Marquee reverse={i % 2 === 1} duration={35 + i * 6}>
                {items.map((name, j) => (
                  <span
                    key={`${name}-${j}`}
                    className="display flex items-center whitespace-nowrap text-[clamp(3rem,8vw,7rem)]"
                  >
                    <span className="px-6 md:px-10">{name}</span>
                    <span className="text-primary">✦</span>
                  </span>
                ))}
              </Marquee>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Skills;
```

- [ ] **Step 4: Type-check**

Run: `npx tsc --noEmit`
Expected: no output.

- [ ] **Step 5: Review-Focus check (after Task 7)**

In the browser on `/`:
1. "Chatbot Assistant" card: image is NOT a link, no "Live demo" (its `liveDemo` is `"#"`), has "Code ↗".
2. "M18 World Foods" card: has "Live demo ↗", no "Code ↗" (empty `codeLink`).
3. Run in console: `[...document.querySelectorAll('#projects a')].filter(a => a.getAttribute('href') === '#' || !a.getAttribute('href'))` → expected `[]`.

---

### Task 6: Contact

**Files:**
- Rewrite: `components/Contact.tsx`

**Interfaces:**
- Consumes: `db, collection, addDoc` from `../firebase` (unchanged); `Reveal`.
- Produces: default export `Contact`; section id `contact`. Firestore write contract unchanged: `addDoc(collection(db, "contacts"), { name, email, subject, message })`.

- [ ] **Step 1: Rewrite `components/Contact.tsx`**

Logic (state, `validateForm`, `handleSubmit`, messages) is identical to the current file; only markup and classes change.

```tsx
"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { db, collection, addDoc } from "../firebase";

const fieldClass =
  "w-full border-0 border-b border-border bg-transparent py-3 text-lg outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e: { target: { name: any; value: any } }) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const { name, email, subject, message } = formData;
    if (!name || !email || !subject || !message) {
      setError("All fields are required.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }

    try {
      await addDoc(collection(db, "contacts"), formData);
      setSuccess("Message sent successfully!");
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      setError("Error sending message. Please try again.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="px-6 py-24 md:px-10 md:py-40">
      <Reveal>
        <p className="label mb-6">Contact</p>
        <h2 className="display mb-20 text-[clamp(3rem,10vw,9rem)]">
          Let&apos;s work
          <br />
          together
        </h2>

        <div className="grid gap-16 md:grid-cols-12">
          <div className="space-y-8 md:col-span-4">
            <p className="text-lg text-muted-foreground">
              Interested in working together or have a question? Reach out
              using the form or through any of the channels below.
            </p>
            <div className="space-y-3 text-base">
              <a
                href="mailto:shakyasanush7@gmail.com"
                className="block hover:text-primary"
              >
                shakyasanush7@gmail.com
              </a>
              <a
                href="https://github.com/sanushshakya?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-primary"
              >
                github.com/sanushshakya
              </a>
              <a
                href="https://www.linkedin.com/in/sanush-shakya-5305771aa/"
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-primary"
              >
                linkedin.com/in/sanush-shakya
              </a>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-8 md:col-span-7 md:col-start-6"
          >
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  className={fieldClass}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="email" className="label">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={fieldClass}
                  placeholder="Your email"
                />
              </div>
            </div>
            <div>
              <label htmlFor="subject" className="label">
                Subject
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange}
                className={fieldClass}
                placeholder="Subject"
              />
            </div>
            <div>
              <label htmlFor="message" className="label">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                value={formData.message}
                onChange={handleChange}
                className={`${fieldClass} resize-none`}
                placeholder="Your message"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-3 rounded-full bg-primary px-9 py-4 font-medium text-primary-foreground transition-transform hover:scale-[1.03] disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Send message"}
              <ArrowUpRight className="h-5 w-5" />
            </button>

            {success && (
              <p role="status" className="text-green-400">
                {success}
              </p>
            )}
            {error && (
              <p role="alert" className="text-red-400">
                {error}
              </p>
            )}
          </form>
        </div>
      </Reveal>
    </section>
  );
};

export default Contact;
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no output.

- [ ] **Step 3: Review-Focus check (after Task 7)**

1. In the browser, click "Send message" with all fields empty → text "All fields are required." appears with `role="alert"`; Network panel shows no request to `firestore.googleapis.com`.
2. Fill the fields but do NOT submit against the production Firebase project without the owner's consent. Failure path is verified by code review: `catch` sets "Error sending message. Please try again."

---

### Task 7: Home page composition and `/design` page

**Files:**
- Rewrite: `app/page.tsx`, `app/design/page.tsx`
- Create: `components/ui/lightbox.tsx`

**Interfaces:**
- Consumes: `Hero`, `About`, `Experience`, `Projects` (named), `Skills`, `Contact`; `Safari` from `@/components/magicui/safari` with props `{ url: string; imageSrc: string; className?: string }` (the same props `SafariDemo` passes today); `EASE`.
- Produces: `Lightbox({ item, onClose })` where `item: { src: string; caption: string } | null`.

- [ ] **Step 1: Rewrite `app/page.tsx`**

```tsx
import Hero from "@/components/Hero";
import About from "@/components/About";
import Experience from "@/components/Experience";
import { Projects } from "@/components/Projects";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <Contact />
    </main>
  );
}
```

- [ ] **Step 2: `components/ui/lightbox.tsx`**

```tsx
"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

export interface LightboxItem {
  src: string;
  caption: string;
}

export function Lightbox({
  item,
  onClose,
}: {
  item: LightboxItem | null;
  onClose: () => void;
}) {
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/90 p-6"
        >
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            className="absolute right-6 top-5 rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background"
          >
            Close
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.src}
            alt={item.caption}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80vh] max-w-full rounded-xl object-contain"
          />
          <p className="label mt-6">{item.caption}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 3: Rewrite `app/design/page.tsx`**

Web design entries and mobile entries are the existing ones; the lorem-ipsum modal content is dropped.

```tsx
"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Safari } from "@/components/magicui/safari";
import { Lightbox, LightboxItem } from "@/components/ui/lightbox";
import { EASE } from "@/lib/motion";

const webDesigns = [
  { src: "/m18.webp", url: "m18foods.co.uk" },
  { src: "/esports.webp", url: "esportcardnepal.com" },
  { src: "/chatbot.webp", url: "localhost:3000/demo" },
  { src: "/finance.webp", url: "https://financetracker000.netlify.app/" },
  { src: "/kitchen.webp", url: "https://smart-kitchen-s087.netlify.app/#" },
];

const mobileDesigns = [
  {
    category: "Artificial Intelligence",
    title: "Smart Kitchen Grocery App.",
    src: "/mkitchen.webp",
  },
  {
    category: "E-Commerce",
    title: "World Foods at same place.",
    src: "/mm18.webp",
  },
  {
    category: "E-Gaming",
    title: "E-sports tokens to buy your favourites.",
    src: "/msport.webp",
  },
];

type Filter = "all" | "web" | "mobile";
const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "web", label: "Web" },
  { id: "mobile", label: "Mobile" },
];

const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.8, ease: EASE },
};

const Page = () => {
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState<LightboxItem | null>(null);
  const close = useCallback(() => setActive(null), []);

  return (
    <main className="px-6 pb-32 pt-40 md:px-10">
      <Link href="/" className="label hover:text-foreground">
        ← Back home
      </Link>
      <h1 className="display mt-8 text-[clamp(4rem,16vw,14rem)]">Designs</h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        Web and mobile UI/UX work: interfaces for e-commerce, gaming, finance
        and AI products.
      </p>

      <div className="mb-16 mt-12 flex gap-3" role="group" aria-label="Filter designs">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-5 py-2 text-sm transition-colors ${
              filter === f.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border hover:bg-foreground hover:text-background"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filter !== "mobile" && (
        <section aria-label="Web designs" className="mb-32">
          <p className="label mb-8">Web</p>
          <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
            {webDesigns.map((d) => (
              <motion.button
                key={d.url}
                type="button"
                {...fadeUp}
                onClick={() => setActive({ src: d.src, caption: d.url })}
                data-cursor
                data-cursor-label="View"
                className="group text-left"
                aria-label={`Open ${d.url} design`}
              >
                <div className="overflow-hidden rounded-2xl transition-transform duration-700 ease-out group-hover:scale-[1.02]">
                  <Safari url={d.url} imageSrc={d.src} className="size-full" />
                </div>
                <p className="label mt-4">{d.url}</p>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {filter !== "web" && (
        <section aria-label="Mobile designs">
          <p className="label mb-8">Mobile UI / UX</p>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {mobileDesigns.map((d) => (
              <motion.button
                key={d.src}
                type="button"
                {...fadeUp}
                onClick={() => setActive({ src: d.src, caption: d.title })}
                data-cursor
                data-cursor-label="View"
                className="group text-left"
                aria-label={`Open ${d.title}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-secondary">
                  <Image
                    src={d.src}
                    alt={d.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
                  />
                </div>
                <p className="label mt-4">{d.category}</p>
                <h2 className="display mt-2 text-2xl">{d.title}</h2>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      <Lightbox item={active} onClose={close} />
    </main>
  );
};

export default Page;
```

- [ ] **Step 4: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: tsc silent; build finishes and lists `/` and `/design` as static (○), `out/` regenerated. If the build fails on `Safari` props, open `components/magicui/safari.tsx` and match its actual prop names.

- [ ] **Step 5: Lint**

Run: `npm run lint`
Expected: no errors (warnings about `<img>` are suppressed by the inline disable). Fix any real errors in files touched by this plan.

---

### Task 8: Browser verification and cleanup

**Files:** none created; fixes go into whichever file a check exposes.

- [ ] **Step 1: Start the dev server**

Run: `npm run dev` (background). Expected: `Ready` on `http://localhost:3000`.

- [ ] **Step 2: Desktop pass (1440px)**

Open `/` in Chrome (Claude-in-Chrome tools). Confirm in order: loader counts to 100 then slides away; headline lines rise in; blob is rendered and follows the mouse; About words brighten while scrolling; Experience rows highlight title on hover; Projects grid shows 9 cards staggered, hover zooms image, cursor shows "Visit"; Skills marquee rows move in alternating directions and pause on hover; Contact form styled; footer shows the email link. Check console for errors via `read_console_messages` (pattern `error|Error`).

- [ ] **Step 3: Mobile pass (375px)**

Resize to 375×812. Confirm: no horizontal scroll (`document.documentElement.scrollWidth <= innerWidth`), orb instead of canvas, Menu overlay works, "Let's talk" pill hidden in header but present in menu/hero, project grid single column with no stagger offset.

- [ ] **Step 4: `/design` pass**

Open `/design`. Confirm: Web/Mobile filter chips hide/show sections and `aria-pressed` flips; clicking an item opens the lightbox; Esc closes it and page scroll is restored (`document.body.style.overflow === ""`).

- [ ] **Step 5: Run the Review-Focus checks recorded in Tasks 2, 3, 5, 6**

Record pass/fail for each. Fix failures and re-run `npx tsc --noEmit`.

- [ ] **Step 6: Final build and cleanup report**

Run: `npm run build`
Expected: success. Then report (do not delete) any files that are now unreferenced: `components/theme-toggle.tsx`, `components/MobileDesign.tsx`, `components/ui/animated-testimonials.tsx`, `components/ui/apple-cards-carousel.tsx`, `components/ui/safari-mock.tsx`, `components/ui/dropdown-menu.tsx`, and the unused packages `@tsparticles/*`, `@splidejs/*`, `@tabler/icons-react`. Ask the user whether to remove them.

---

## Self-Review Notes

- **Spec coverage:** visual system (Task 1), navbar/menu/cursor/loader/footer/marquee/reveal (Tasks 1–2), Hero + 3D + fallback (Task 3), About/Experience (Task 4), Projects/Skills (Task 5), Contact (Task 6), home composition + `/design` with filter and lightbox (Task 7), verification plan (Task 8). Smooth scroll = CSS only (Task 1). ThemeProvider forced dark (Task 1).
- **Deliberate deviations from the spec (tell the user):** (1) Footer's giant element is the email address; "Let's work together" is the Contact heading, to avoid duplicating the phrase at the page bottom. (2) Skill percentage bars are dropped; the marquee shows names only. (3) About "stat counters" are replaced by the existing quick-facts list because no honest numeric stats exist beyond "2+ years". (4) Typos `I\`ve` and `, ,` in About are fixed; typos in Experience data are preserved.
- **Type consistency:** `EASE` tuple, `navLinks`, `Marquee` props, `ProjectCard` props (`index` added), `Lightbox`/`LightboxItem` names are used identically wherever referenced.
- **Placeholders:** none.
