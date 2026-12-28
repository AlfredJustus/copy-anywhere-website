# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Copy Anywhere Website — a Next.js web app that converts any pasted or dropped content (HTML/text, PDFs, images) into Notion blocks, Markdown, or Google Docs HTML. Preserves rich formatting including math equations, code blocks, and tables. The conversion logic is mirrored from the Copy Anywhere Chrome extension.

## Commands

All commands run from `web/`:

```bash
npm run dev      # Dev server with Turbopack on localhost:3000
npm run build    # Production build
npm run lint     # ESLint (flat config, v9)
```

No test framework is configured.

## Architecture

### App Router Structure

- `/` — Home page with `Converter` (paste, PDF upload, image upload)
- `/tools` — Browse all converters
- `/convert/[model]` and `/convert/[model]/[format]` — Converter for one AI chat, for any or one destination
- `/pdf` and `/pdf/[format]` — PDF converter pages
- `/image` and `/image/[format]` — Image converter pages

Dynamic routes use `generateStaticParams()` for SSG. Models: chatgpt, claude, gemini, grok, deepseek. Formats: notion, markdown, google-docs.

### Conversion Pipeline

```
Input (paste HTML | PDF | image)
  → Parse to intermediate block structure
  → Render preview via NotionSeshPreview (KaTeX math, syntax highlighting, tables)
  → Copy as: Notion JSON (custom MIME), Markdown (text/plain), or Google Docs HTML (text/html)
```

- **Paste input**: `parseHtmlToBlocks()` or `parseMarkdownToBlocks()` (client-side)
- **PDF input**: pdfjs-dist extracts pages in-browser → OCR each page via Supabase edge function → parse markdown
- **Image input**: OCR via Supabase edge function → parse markdown
- Only OCR requires a server call; all other processing is client-side

### Parser Parity (`web/lib/parity/`)

These files are **verbatim mirrors** of the Chrome extension's conversion logic. See `web/lib/parity/SYNC.md` for the file mapping and the minimal adaptations made. When updating parsers, copy from the extension source and apply only the documented deviations.

### Key Components

- **Converter** — The converter on every page; `source` sets which input boxes show, `formatSlug` limits it to one destination
- **ToolPage** — Shared layout for converter pages (tool, example, facts, FAQ, links); wording lives in `web/lib/pageContent.ts`
- **ResultPreview** — Converted content with the copy, PDF, share and feedback actions
- **NotionSeshPreview** — Rich block renderer (math, code, tables, nested lists)

All interactive components are `"use client"`.

### Styling

Tailwind CSS v4 + shadcn/ui (base-nova style). Custom CSS variables and the site's component styles are defined in `web/app/globals.css`. Uses CVA for component variants.

### External Services

- **Supabase edge function** for OCR (Gemini primary, Mathpix fallback) — URL and anon key in `web/lib/config/supabase.ts`
- **pdfjs-dist** worker loaded from unpkg CDN
- **MathJax** CDN for HTML clipboard rendering

## Important Notes

- **Next.js version**: This project uses Next.js 16 which has breaking changes from earlier versions. Read `node_modules/next/dist/docs/` before writing Next.js-specific code.
- **Path alias**: `@/*` maps to `web/*` root
- **Type conventions**: Model/format slugs are typed unions (`ModelSlug`, `FormatSlug`) with type guards in `web/lib/config/models.ts`
