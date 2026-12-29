import type { Fact, ToolLink } from "@/components/ToolPage";
import { FORMATS, MODELS, type FormatSlug } from "@/lib/config/models";

/** What people call each destination. Markdown is the format, Obsidian is where most people paste it. */
export const FORMAT_NAME: Record<FormatSlug, string> = {
  notion: "Notion",
  markdown: "Obsidian",
  "google-docs": "Google Docs",
  pdf: "PDF",
};

export const FORMAT_SLUGS = Object.keys(FORMATS) as FormatSlug[];

const ARRIVES_AS: Record<FormatSlug, string> = {
  notion: "Real Notion blocks. Equations and tables stay editable.",
  markdown: "Markdown, with equations as LaTeX between dollar signs. It works in other Markdown editors too.",
  "google-docs": "Formatted text with real tables. Most equations become Google Docs equations you can edit. Matrices and others it can’t show arrive as sharp images.",
  pdf: "A document typeset with LaTeX, so equations look like they do in a textbook. You can name the file before you download it.",
};

export const KEEPS: Fact = { term: "What it keeps", text: "Headings, lists, tables, equations, code, links, bold and italics." };
export const LIMITS: Fact = { term: "What it costs", text: "Nothing, and there’s no account. You can add 5 images and 2 PDFs a day, with up to 10 pages in each PDF. Text has no limit." };
const IMAGE_LIMITS: Fact = { term: "What it costs", text: "Nothing, and there’s no account. You can add 5 images a day. Text has no limit." };
const FREE: Fact = { term: "What it costs", text: "Nothing, and there’s no account or limit." };
export const PRIVACY = {
  text: "Your text is converted in your browser.",
  files: "Your file is sent to our reading service and isn’t stored.",
  both: "Text is converted in your browser. Images and PDFs are sent to our reading service and aren’t stored.",
};
const TEXT_AND_IMAGE_PRIVACY = "Text is converted in your browser. Images are sent to our reading service and aren’t stored.";
const PDF_PRIVACY = "Making a PDF sends the text to texlive.net, which typesets it.";

export function toolFacts(format: FormatSlug, reads: keyof typeof PRIVACY): Fact[] {
  return [
    KEEPS,
    { term: format === "pdf" ? "What the PDF looks like" : `How it arrives in ${FORMAT_NAME[format]}`, text: ARRIVES_AS[format] },
    reads === "text" ? FREE : format === "pdf" ? IMAGE_LIMITS : LIMITS,
    { term: "What happens to your content", text: format === "pdf" ? `${reads === "both" ? TEXT_AND_IMAGE_PRIVACY : PRIVACY[reads]} ${PDF_PRIVACY}` : PRIVACY[reads] },
  ];
}

/** For pages that aren't about one destination. */
export function generalFacts(reads: keyof typeof PRIVACY): Fact[] {
  return [KEEPS, reads === "text" ? FREE : LIMITS, { term: "What happens to your content", text: PRIVACY[reads] }];
}

/** Other ways into the same destination, without the page you are on. */
export function otherWaysInto(format: FormatSlug, currentHref?: string): ToolLink[] {
  const name = FORMAT_NAME[format];
  const links: ToolLink[] = [
    ...Object.entries(MODELS).map(([slug, { label }]) => ({ href: `/convert/${slug}/${format}`, label: `${label} to ${name}` })),
    ...(format === "pdf" ? [] : [{ href: `/pdf/${format}`, label: `PDF to ${name}` }]),
    { href: `/image/${format}`, label: `Image to ${name}` },
    ...(format === "google-docs" || format === "pdf" ? [{ href: `/notion-import/${format}`, label: `Notion to ${name}` }] : []),
    ...(format === "pdf" ? [] : [{ href: `/equation/${format === "markdown" ? "obsidian" : format}`, label: `Equation to ${name}` }]),
  ];
  return links.filter(({ href }) => href !== currentHref);
}

export function notionImportFacts(format?: FormatSlug): Fact[] {
  return [
    { term: "Publish the page first", text: "In Notion, open Share, then Publish. Copy the link it gives you. You can unpublish the page afterwards." },
    KEEPS,
    ...(format ? [{ term: format === "pdf" ? "What the PDF looks like" : `How it arrives in ${FORMAT_NAME[format]}`, text: ARRIVES_AS[format] }] : []),
    { term: "What it costs", text: "Nothing, and there’s no account." },
  ];
}

export const EQUATION_FACTS: Fact[] = [
  { term: "How to type", text: "Type / for a fraction, ^ for a power and _ for an index. LaTeX commands such as \\sqrt work too, and there’s a symbol keyboard." },
  { term: "What it can write", text: "Fractions, roots, Greek letters, integrals, sums, limits and matrices." },
  { term: "What it costs", text: "Nothing, and there’s no account or limit." },
];
