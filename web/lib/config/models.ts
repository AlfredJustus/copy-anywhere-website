export const MODELS = {
  chatgpt: { label: "ChatGPT", logo: "/logos/openai.svg",
    seo: "ChatGPT conversations" },
  claude: { label: "Claude", logo: "/logos/claude.svg",
    seo: "Claude responses" },
  gemini: { label: "Gemini", logo: "/logos/gemini.svg",
    seo: "Gemini conversations" },
  grok: { label: "Grok", logo: "/logos/xai.svg",
    seo: "Grok conversations" },
  deepseek: { label: "DeepSeek", logo: "/logos/deepseek.svg",
    seo: "DeepSeek conversations" },
} as const;

export const FORMATS = {
  notion: { label: "Notion", logo: "/logos/notion-logo.svg",
    seo: "Notion blocks" },
  markdown: { label: "Markdown", logo: "/logos/obsidian-logo.svg",
    seo: "clean Markdown for Obsidian or any editor" },
  "google-docs": { label: "Google Docs", logo: "/logos/docs.svg",
    seo: "formatted Google Docs content" },
  pdf: { label: "PDF", logo: "/logos/pdf.svg",
    seo: "a clean, formatted PDF document" },
} as const;

export type ModelSlug = keyof typeof MODELS;
export type FormatSlug = keyof typeof FORMATS;

export function isValidModel(slug: string): slug is ModelSlug {
  return slug in MODELS;
}

export function isValidFormat(slug: string): slug is FormatSlug {
  return slug in FORMATS;
}

export const PASTE_DESTINATIONS: Partial<Record<FormatSlug, string>> = {
  notion: "Notion",
  markdown: "Obsidian",
  "google-docs": "Google Docs",
};

export function buildFormatMetadata(displayName: string, seo: string, canonical: string) {
  const title = `Paste Anything into ${displayName} – Copy Anywhere`;
  const description = `Paste from any website, drop a PDF, or drop an image. Get clean ${seo} with math, code, and tables preserved.`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description },
  };
}

export const SITE_URL = "https://copy-anywhere.com";

export const CWS_LISTING_URL =
  "https://chromewebstore.google.com/detail/copy-anywhere-math-code-t/mkicjobmipolpogeimbgdhikjbiilked";

/** Screenshot extension. Empty until it is in the Chrome Web Store. While empty, /snip says "coming soon" and nothing links to it. */
export const SNIP_LISTING_URL: string = "";
