# sanushshakya.com.np

Personal portfolio of Sanush Shakya, AI & full-stack engineer. Built with Next.js 13 (App Router, static export), TypeScript, Tailwind CSS, framer-motion and react-three-fiber.

## Develop

```bash
cp .env.example .env   # Firebase web config for the contact form
npm ci
npm run dev
```

## Deploy

Every push to `main` is type-checked, linted, built and deployed to Netlify by GitHub Actions (`.github/workflows/deploy.yml`). Pull requests get a preview deploy and a comment with its URL.

Required repository secrets: `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID` and the `NEXT_PUBLIC_FIREBASE_*` values from `.env.example`.
