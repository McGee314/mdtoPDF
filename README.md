# Markdown to PDF Converter

Split-screen Markdown editor with a live HTML preview and one-click PDF export, built with Next.js (App Router), TypeScript, and Tailwind CSS. Designed to deploy on Vercel Serverless Functions without exceeding bundle size limits.

## Stack

- **Frontend**: Next.js App Router, TypeScript, Tailwind CSS v4 (+ `@tailwindcss/typography` for the preview pane)
- **Markdown parsing**: [`marked`](https://www.npmjs.com/package/marked), sanitized with `isomorphic-dompurify`
- **PDF rendering**: [`puppeteer-core`](https://www.npmjs.com/package/puppeteer-core) + [`@sparticuz/chromium`](https://www.npmjs.com/package/@sparticuz/chromium) — a Chromium binary purpose-built for serverless platforms, kept out of the Next.js webpack bundle via automatic `serverExternalPackages` handling

## Local development

The production code path (`src/lib/get-browser.ts`) uses `@sparticuz/chromium`'s Linux binary, which only runs on Vercel's serverless environment — not on macOS/Windows. For local development, download a matching Chromium build once:

```bash
npm install
npm run setup:chromium   # downloads a local Chromium build into .cache/chromium (gitignored)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `get-browser.ts` auto-detects: on Vercel it launches `@sparticuz/chromium`; locally it uses the `.cache/chromium` build (or `CHROME_EXECUTABLE_PATH` env var if set, or a system Chrome/Chromium install as a fallback).

## How it works

1. `src/lib/markdown.ts` — parses Markdown to HTML with `marked` and sanitizes it with DOMPurify (used both client-side for the live preview and server-side before PDF rendering).
2. `src/lib/pdf-document.ts` — wraps the sanitized HTML in a standalone document with print-tuned CSS (A4 page size, margins, system font stack, code word-wrap, table/code/blockquote page-break avoidance).
3. `src/app/api/convert/route.ts` — a Route Handler (`POST`) that renders the HTML in headless Chromium via Puppeteer and streams back a PDF (`application/pdf`, `Content-Disposition: attachment`).
4. `src/app/page.tsx` — the split-screen UI: a `<textarea>` on the left, a live-rendered preview on the right, and a "Download PDF" button that posts the Markdown to the API route and triggers a browser download of the returned PDF blob.

## Deploying to Vercel

1. Push this repo to GitHub/GitLab/Bitbucket and import it in Vercel, or run `vercel` from the project root.
2. No environment variables are required by default.
3. `vercel.json` pre-configures the `/api/convert` function with 1536 MB memory and a 60s `maxDuration` (headless Chromium needs more than the default 1024 MB/10s). Adjust based on your Vercel plan's limits.
4. Once deployed, point your `msamudera.dev` custom domain at the Vercel project from the Vercel dashboard (Project → Settings → Domains).

## Notes on Vercel bundle limits

`puppeteer-core` and `@sparticuz/chromium` are both in Next.js's built-in `serverExternalPackages` list, so they're `require`d natively at runtime instead of being bundled by webpack/Turbopack — this is what keeps the Route Handler's compiled bundle small despite the Chromium binary being ~65 MB. The full Chromium binary is only read from disk when the function actually invokes it.
