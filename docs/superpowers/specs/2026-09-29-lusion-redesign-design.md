# Lusion-Inspired Portfolio Redesign — Design Spec

Date: 2026-09-29
Status: Draft, awaiting user review

## Goal

Restyle the whole portfolio (Sanush Shakya) in the spirit of https://lusion.co: dark, gallery-like, oversized typography, scroll-driven motion, custom cursor, and an interactive three.js hero. Content, Firebase contact form and static-export constraint are unchanged.

Success criteria:
- Every section, the navbar, the footer and `/design` share one coherent Lusion-style visual language.
- `npm run build` (static export) and `npm run lint` pass.
- Site is usable at 375px and 1440px widths; respects `prefers-reduced-motion`.
- Existing content (projects, experience, skills, links, contact form behavior) is preserved.

Out of scope: new content, CMS/data layer, backend, tests framework, removing unused npm packages.

## Constraints

- `output: "export"`, `images.unoptimized: true`: no server-only features. Components using hooks/browser APIs start with `"use client"`.
- Not a git repo: files are edited in place (no commits).
- Icons stay `lucide-react`; animation stays `framer-motion` (already installed). New dependencies limited to `three`, `@react-three/fiber`, `@react-three/drei` (plus `@types/three` if required).
- Next 13.5.1 / React 18.2: pick versions of the three packages compatible with React 18 (r3f v8, drei v9).

## Visual system

- Palette (CSS variables in `globals.css`): background `#0a0a0b`, surface `#111114`, border `rgba(255,255,255,0.1)`, foreground `#f4f4f2`, muted `#8b8b93`, accent `#6f7cff`. Dark-first; the light theme and `ThemeToggle` are removed from the UI. `ThemeProvider` is set to `forcedTheme="dark"` so shadcn tokens resolve dark.
- Type: display face Space Grotesk, body Inter, both via `next/font/google`. Headlines `clamp(3rem, 12vw, 11rem)`, line-height ~0.9, tracking -0.04em. Small uppercase mono-ish labels for metadata.
- Layout: full-bleed sections, 12-col grid, generous vertical rhythm (`py-32`+), thin hairline dividers.
- Motion: ease `cubic-bezier(0.22, 1, 0.36, 1)`; reveals are translate+opacity on scroll via `framer-motion` `whileInView`. All motion disabled or reduced under `prefers-reduced-motion`.

## Global components

| Unit | Purpose | Notes |
|---|---|---|
| `app/layout.tsx` | Fonts, dark tokens, mounts Loader, Cursor, Navbar, Footer | Replaces Roboto |
| `components/Navbar.tsx` | Fixed minimal bar: name left, "Menu" + pill "Let's talk" CTA right | Uses `mix-blend-difference` so it reads on any section |
| `components/MenuOverlay.tsx` (new) | Full-screen menu, large staggered links, email + socials | Opens from Navbar; Esc/backdrop closes; focus trapped; body scroll locked |
| `components/Cursor.tsx` (new) | Custom dot/ring cursor, grows on `a, button, [data-cursor]`, shows label from `data-cursor-label` | Disabled on touch/coarse pointers; native cursor kept there |
| `components/Loader.tsx` (new) | Short intro counter/reveal (~1.2s), once per session | Skipped under reduced motion |
| `components/Footer.tsx` | Giant "Let's work together" link, email, socials, back-to-top | Replaces current footer |
| `components/ui/marquee.tsx` (new) | Reusable infinite marquee, direction/speed props | CSS-keyframe based, pauses on hover |
| `components/ui/reveal.tsx` | Existing; restyled to the new easing | Kept as the shared reveal primitive |

Smooth scroll: CSS `scroll-behavior: smooth` plus anchor offset for the fixed nav. No smooth-scroll library is added.

## Home page (`app/page.tsx`)

The tsparticles setup and `init` state gate are removed; `page.tsx` becomes a plain composition: `Hero → About → Experience → Projects → Skills → Contact`. Blue particle background and `container mx-auto` wrapper are removed; sections are full-bleed.

1. **Hero** (`Hero.tsx` + new `components/HeroScene.tsx`)
   - Full-viewport. Headline: "Software developer building intelligent web products." Sub-line keeps the existing LLM / multi-tenancy / RBAC positioning text, shortened to one paragraph. CTAs: "Let's talk" (#contact) and "View designs" (/design). "Scroll to explore" indicator at the bottom.
   - `HeroScene`: r3f `<Canvas>` with a distorted icosahedron (drei `MeshDistortMaterial`), soft lights, pointer-based parallax rotation, `dpr` capped at 1.5. Loaded via `next/dynamic` with `ssr: false`.
   - Fallback (mobile <768px, `prefers-reduced-motion`, or WebGL unavailable): static CSS radial-gradient orb, no canvas mounted.
2. **About** — large statement paragraph whose words fade from muted to foreground as you scroll (scroll-linked, `useScroll` + per-word opacity). Below it, 3 stat counters. Stats use only facts already in the codebase; any figure not present in existing content is not invented (unknown stats are dropped, not guessed).
3. **Experience** — numbered rows (01, 02…), role + company in large type, period right-aligned, description expands or highlights on hover; rows separated by hairlines. Content from existing `Experience.tsx`.
4. **Projects** — 2-column large-format grid (1 column on mobile). Each card: screenshot with slow zoom on hover, project number, title, tech tags, cursor label "View", links to live demo and code. Content and images from existing `Projects.tsx`/`public/*.webp`. `Card.tsx` is restyled or replaced accordingly.
5. **Skills** — grouped oversized text in 2–3 marquee rows alternating direction. Content from existing `Skills.tsx`.
6. **Contact** — big "Let's work together" heading; existing `react-hook-form` + Firebase `addDoc('contacts')` logic untouched, only markup/styling changes: underline-only inputs, large pill submit button, inline success/error state.

## `/design` page (`app/design/page.tsx`)

Current: Splide carousel of Safari mockups (5 web designs) + Apple-cards carousel of 3 mobile UI designs whose modal content is lorem-ipsum placeholder.

New:
- Same nav/footer/cursor as home. Page hero: giant "Designs" title with a one-line subtitle and a back link.
- **Web designs**: the same 5 entries in a large-format grid (reusing the `SafariDemo` browser-chrome frame per item), with hover zoom and cursor label; click opens a lightbox showing the image large with its URL.
- **Mobile UI designs**: the same 3 entries as tall cards in a horizontal scroll strip / grid; card click opens the lightbox. The lorem-ipsum `DummyContent` modal is removed (placeholder text only; the real title/category/image are kept).
- Splide and the Apple-cards carousel are no longer used by this page; the component files stay in the repo unless found unused after the change (then flagged to the user, not silently deleted).
- Filter chips (All / Web / Mobile) at the top.

## Error handling and edge cases

- WebGL context failure: `HeroScene` error boundary renders the CSS fallback.
- Contact form: unchanged validation; Firestore failure shows an inline error message (existing behavior preserved).
- Touch devices: no custom cursor; hover effects degrade to tap states.
- Menu overlay: accessible (`role="dialog"`, `aria-modal`, Esc to close, focus return to trigger).
- Images: `next/image` with `unoptimized`, explicit sizes to avoid layout shift.

## Verification plan

No test suite exists and none is added. Verification is:
1. `npm run build` succeeds and produces `out/`.
2. `npm run lint` passes.
3. Manual browser check of `/` and `/design` at 1440px and 375px: hero scene renders, fallback shows on mobile, menu overlay opens/closes, marquee runs, contact form submits path renders (submission itself not exercised against production Firebase without user consent), lightbox opens on `/design`.
4. Reduced-motion check (emulated) disables canvas and animations.

## Implementation order (for the plan)

1. Tokens, fonts, layout shell (`globals.css`, `layout.tsx`, dark forced theme).
2. Global components: Navbar, MenuOverlay, Cursor, Loader, Footer, Marquee.
3. Hero + HeroScene (install three deps).
4. About, Experience, Projects, Skills, Contact.
5. `/design` page.
6. Build, lint, browser verification, cleanup of dead imports.
