# Copy Anywhere Website

Website MVP for conversion tools based on Copy Anywhere parser logic and NotionSesh-style visual rendering.

## Included tools

- Universal LLM converter (`/convert/[model]`) for:
  - HTML/clipboard-like input -> Markdown
  - HTML/clipboard-like input -> Notion blocks JSON
- PDF to Notion (`/pdf-to-notion`):
  - Upload full PDF
  - Hard cap at 10 pages
  - OCR per page (Gemini first, Mathpix fallback)
  - Notion MIME copy + rendered preview

## Stack

- Next.js App Router + TypeScript
- KaTeX for math rendering
- pdfjs-dist for PDF page extraction in browser

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Image and PDF OCR

The Next.js route in `app/api/ocr/route.ts` handles the website quotas and sends each image or rendered PDF page to the Supabase `convert-to-notion` function. Configure `SUPABASE_FUNCTION_URL` and `SUPABASE_ANON_KEY` in the website environment.

Website requests omit the extension installation ID. The function uses untuned Gemini 3.5 Flash-Lite on global Vertex AI with minimal thinking, a 4,096-token output limit and the short Markdown formatting instruction. The same configuration serves Snip. Mathpix remains the fallback.

Provider credentials and the OCR prompt live on the server in the shared function maintained in `copy-anywhere-main/supabase/functions/convert-to-notion`. The tuned endpoint settings apply to older extension requests.
