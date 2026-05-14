# CV Studio

A single-page web app that parses any CV (text, PDF, DOCX, or image) and renders it through twelve ATS-friendly templates across six industries. Exports to PDF and Word.

```
.
├── index.html        ← Standalone frontend (all CSS + JS inline)
├── api/
│   └── parse-cv.js   ← Vercel serverless function (Anthropic API proxy)
└── README.md
```

## How it works

The frontend loads React, Tailwind, and Mammoth from CDNs and runs JSX in the browser via Babel Standalone. When the user clicks "Parse CV", the frontend `POST`s to `/api/parse-cv`, which forwards the request to the Anthropic API with the server-side API key. The key never reaches the browser.

## Deploy to Vercel

1. **Push to GitHub.** Make a new repo and push these three files. Folder structure must match exactly — Vercel auto-detects `index.html` as a static page and `api/*.js` as serverless functions.

2. **Import to Vercel.** At [vercel.com/new](https://vercel.com/new), import the repo. Accept all defaults — there's no build step, no framework preset needed.

3. **Set the API key.** In **Project → Settings → Environment Variables**, add:

   | Name                 | Value                                              | Environments       |
   |----------------------|----------------------------------------------------|--------------------|
   | `ANTHROPIC_API_KEY`  | Your key from [console.anthropic.com](https://console.anthropic.com) | Production, Preview, Development |

   Then **Deployments → ⋯ → Redeploy** so the function picks it up.

That's it. The site is live at `https://your-project.vercel.app`.

## Local development

```bash
npm i -g vercel
vercel dev
```

This runs both the static `index.html` and the serverless function locally. You'll be prompted to link the project; pick or create one and set `ANTHROPIC_API_KEY` in `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
```

Open the URL `vercel dev` prints (usually `http://localhost:3000`).

## Notes

**Cost & rate limiting.** The proxy has no auth or rate limiting, so anyone hitting your deployed URL can call your API key. For a personal portfolio link this is fine; if you share it broadly, consider:
- Adding a simple shared password (check a header in `parse-cv.js`)
- Wrapping with Vercel's Edge Middleware for basic rate limiting
- Using Cloudflare Turnstile for bot protection

**Model.** The function defaults to `claude-sonnet-4-20250514`. To use a newer model (e.g. `claude-opus-4-7`, `claude-sonnet-4-6`, `claude-haiku-4-5-20251001`), either change the `model` field in the `callParser` body inside `index.html`, or just edit the default in `api/parse-cv.js` and the frontend value is ignored.

**Tailwind Play CDN warning.** You'll see a console warning that `cdn.tailwindcss.com` is for development. It works fine in production for personal projects; if you want it gone, run a one-time Tailwind build and replace the CDN script with a local stylesheet.

**Bundle size.** First load pulls Babel (~700KB) and Tailwind (~400KB) from CDNs. If you care about cold-start performance, the natural next step is to convert to a real React build (Vite/Next.js) — but for a portfolio tool this is more than fine.

## Files at a glance

- **`index.html`** — entire frontend. To change templates, fonts, colors, or copy, edit this file directly. No build step.
- **`api/parse-cv.js`** — sanitises and forwards requests to Anthropic. To rate-limit, swap models, or restrict origins, edit here.
