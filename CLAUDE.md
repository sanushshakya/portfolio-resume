# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

A personal portfolio/resume site for Sanush Shakya (AI & full-stack engineer; content follows `Sanush_Shakya_Software_Engineer_CV.pdf`), built with Next.js 13 (App Router), TypeScript and Tailwind CSS, styled after lusion.co: dark-only, big type, glass/spotlight cards, aurora hero, scroll-driven motion, custom cursor, interactive three.js hero. Git repo on GitHub: `sanushshakya/portfolio-resume` (public, branch `main`).

## Commands

```bash
npm run dev      # start dev server (use -- -p 3001 if 3000 is taken)
npm run build    # static export build (outputs to out/)
npm run start    # serve out/ with `serve` (run npm run build first)
npm run lint     # next lint
python3 scripts/make-thumbs.py   # regenerate public/thumbs/* from the raw screenshots in public/
```

There is no test suite. Verify changes with `npx tsc --noEmit`, `npm run build` and `npm run lint`, then check in a browser.

`npm run dev` and `npm run build` share the `.next` folder: stop the dev server before building (and `rm -rf .next` before restarting dev after a build), or the dev server can serve pages with a missing client bundle.

## Architecture

- **Static export site**: `next.config.js` sets `output: "export"` (builds to `out/`), so there are no API routes, no server-only data fetching and no image optimization (`images.unoptimized: true`). Everything must work as static HTML/JS. Components using hooks or browser APIs need `"use client"`.
- **Pages**: `app/page.tsx` composes `Hero -> About -> Experience -> Projects -> Skills -> Contact`. `app/design/page.tsx` is a small server page exporting the page metadata and rendering the client component `app/design/DesignGallery.tsx` (web/mobile design gallery with All/Web/Mobile filter and a lightbox). `app/layout.tsx` sets the fonts, forces dark theme, and mounts `MotionProvider`, `Loader`, `Cursor`, `Navbar` and `Footer` around every page. Site title/description live in `app/layout.tsx`; the link-preview image is `app/opengraph-image.png`.
- **Content lives in the components** (no CMS): About statement and highlight cards in `components/About.tsx`, roles in `components/Experience.tsx`, skills and certifications in `components/Skills.tsx` (`skillsData`, `certifications`), projects in `components/Projects.tsx` (`projects` array; the first is shown as the wide featured card, and entries without `src` render an illustrated icon + stats panel instead of a screenshot), social links in `lib/socials.ts`, nav links in `lib/nav.ts`, footer text in `components/Footer.tsx`. To update portfolio content, edit those directly.
- **Favicon and link-preview image** are static files: `app/icon.png` (32x32) and `app/opengraph-image.png` (1200x630). They replaced generated `icon.tsx` / `opengraph-image.tsx` routes because dynamic metadata routes return a 500 in `next dev` when `output: "export"` is set. Replace the PNGs to change them.
- **Global chrome**: `ScrollProgress` (gradient progress bar at the top), `Navbar` (fixed bar + `MenuOverlay` full-screen menu dialog), `Cursor` (custom cursor, fine pointers only), `Loader` (intro counter, once per session), `MotionProvider` (`MotionConfig reducedMotion="user"` so framer-motion respects reduced-motion).
- **Hero**: `components/Hero.tsx` shows a CSS orb first and, on wide screens with WebGL and no reduced-motion, mounts `components/HeroScene.tsx` (react-three-fiber blob, dynamically imported with `ssr: false`, paused when off-screen) only after the page has loaded and the browser is idle, fading in over the orb. The headline reveal delay is short on repeat visits (loader skipped) and longer on a first visit.
- **Contact form -> Firebase**: `firebase.js` at the repo root initializes Firestore from `NEXT_PUBLIC_FIREBASE_*` env vars (see `.env.example`; these are Firebase *web* config values, public by design). `components/Contact.tsx` dynamically imports it on submit and writes exactly `{name,email,subject,message}` to the `contacts` collection client-side via `addDoc` (no backend). Protection: hidden honeypot field (a filled honeypot fakes success and sends nothing), trimming + length limits + email check, and a 60 s client cooldown. **Real protection is server-side**: deploy `firestore.rules` (create-only, exact fields, size limits; paste into Firebase console -> Firestore -> Rules) and restrict the API key to the site's domain in Google Cloud Console. There is no true rate limiting without App Check or a server function. **If the form shows "Error sending message", check the browser console: `permission-denied` means the deployed Firestore rules reject the write (publish `firestore.rules`).** Sends are raced against a 15 s timeout (the SDK otherwise retries forever when offline/blocked) and a failed send shows a mailto fallback.
- **UI primitives**: `components/ui/` holds `spotlight-card.tsx` (glass card with pointer-following glow, styles `.spotlight` in globals.css), `section-heading.tsx` (pill eyebrow + title), `social-icons.tsx` (icon-only social links, 44px touch targets on every screen size), `reveal.tsx` (scroll reveal), `marquee.tsx` (infinite marquee; renders the children twice, second copy `aria-hidden`) and `lightbox.tsx`. `components/magicui/safari.tsx` is the browser-chrome mockup used on `/design`. Path alias `@/*` maps to the repo root.
- **Project thumbnails**: the Projects cards use `public/thumbs/*.webp` (1600x1200, 4:3), generated by `scripts/make-thumbs.py` from the raw screenshots in `public/*.webp`. `/design` still uses the raw screenshots (in the lightbox), so do not delete them. The same script writes 1100 px-wide copies to `public/design/` that the `/design` card grid uses (the first card's image is in the server HTML, the rest load as they near the viewport via `LazySafari` in `DesignGallery.tsx`). To change an image, replace the raw screenshot and re-run the script (crop boxes and URL captions are in the script's `PROJECTS` table).
- **LCP note**: content that is visible on first paint must not be hidden by framer-motion `initial` states (they are applied in the server HTML and only lifted after JS hydrates, which delays LCP). The hero headline therefore animates with CSS (`.hero-line` in `globals.css`; `html.loader-skip` is set by a tiny inline script in `app/layout.tsx`), and the first `/design` card has no fade-in. Below-the-fold sections can keep `whileInView` reveals.
- **Styling**: Tailwind 3.3 with CSS-variable tokens in `app/globals.css` (dark-only palette: background `#0a0a0b`, accent `#6f7cff`), fonts Space Grotesk (`font-display`, `.display` utility) and Inter (`font-body`) via `next/font`, `.label` utility for small uppercase labels, marquee and reduced-motion rules also in `globals.css`. Animation is `framer-motion` plus CSS.

## Hosting, security headers and audits

- **CI/CD**: `.github/workflows/deploy.yml` runs `tsc`, lint and build on every push and PR. Pushes to `main` deploy `out/` to Netlify production with `netlify-cli deploy --prod`; PRs get a preview deploy and a comment with its URL. It needs repo secrets `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID` and the seven `NEXT_PUBLIC_FIREBASE_*` values (the deploy steps are skipped, not failed, while the Netlify secrets are missing). `netlify.toml` only matters if Netlify ever builds the repo itself; keep Netlify's own builds off to avoid double deploys.
- Deployed on **Netlify** (static files from `out/`). Because this is a static export, `next.config.js` cannot set headers; they live in `public/_headers` (copied to `out/_headers`): CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, and cache rules (`/_next/static/*` immutable for a year; images one week + stale-while-revalidate; HTML `max-age=0, must-revalidate`). The CSP needs `'unsafe-inline'` for scripts/styles (Next inlines its bootstrap; a static export cannot use nonces). If you add a third-party script, image host or API, widen the matching CSP directive or it will be blocked. After deploying, check with `curl -sI https://sanushshakya.com.np`.
- `public/robots.txt` and `public/sitemap.xml` are hand-written; update the sitemap if you add a page. Canonical URLs and the JSON-LD `Person` block are in `app/layout.tsx` / `app/design/page.tsx`.
- Dependencies: `next` is pinned to the last 13.x patch (13.5.11). `npm audit` still lists Next advisories that are only fixed in Next 15/16; they concern Next's server features (Server Actions, image optimizer, middleware, rewrites), which do not exist in a static export served by Netlify. Do not run `npm audit fix --force` (it jumps to Next 16 / React 19).
- Lighthouse: build, serve `out/` locally (any static server that gzips and applies `_headers`), then `npx lighthouse@11 http://localhost:PORT/ --preset=desktop` (omit the preset for mobile). Headless Chrome has no GPU, so WebGL runs in software and inflates Total Blocking Time on the home page.

## Gotchas

- Tailwind is **3.3.3**: there are no `size-*` utilities, and arbitrary values like `duration-[900ms]` or `ease-[cubic-bezier(...)]` are ambiguous and generate no CSS. Use `[transition-duration:900ms]` / `[transition-timing-function:...]` instead. Do not use `border-border/50`-style opacity modifiers: `--border` includes its own alpha.
- Chrome pauses animations in background tabs (`document.visibilityState === "hidden"`), so screenshots of a backgrounded automation tab show the loader stuck at "0" and half-faded sections. That is not a site bug.
- The PDFs in the repo root (`linkedin-export.pdf`, `Sanush_Shakya_Software_Engineer_CV.pdf`) contain a phone number (and the CV a referee's email); they are not in `public/` and must not be published, nor those details copied into the site.

## Conventions carried over from the original scaffold (`.bolt/prompt`)

- Use Tailwind CSS and `lucide-react` for icons; avoid introducing new UI/icon/theming libraries unless clearly necessary.
- Use Unsplash for stock photos, only with URLs known to be valid.
