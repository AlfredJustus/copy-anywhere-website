import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Converter } from "@/components/Converter";
import { Example } from "@/components/Examples";
import type { FAQItem } from "@/components/PageFAQ";
import { ToolPage } from "@/components/ToolPage";
import {
  MODELS, FORMATS, SITE_URL,
  isValidModel, isValidFormat,
  type ModelSlug, type FormatSlug,
} from "@/lib/config/models";
import { FORMAT_NAME, otherWaysInto, toolFacts } from "@/lib/pageContent";

type Props = { params: Promise<{ model: string; format: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { model, format } = await params;
  const modelSlug = model.toLowerCase();
  const formatSlug = format.toLowerCase();

  if (!isValidModel(modelSlug) || !isValidFormat(formatSlug)) {
    return { title: "Converter – Copy Anywhere" };
  }

  const m = MODELS[modelSlug];
  const f = FORMATS[formatSlug];

  const title = `${m.label} to ${f.label}, Perfectly Formatted – Copy Anywhere`;
  const description = formatSlug === "pdf"
    ? `Convert ${m.seo} to ${f.seo} with math, code, tables, and formatting preserved. Free online tool.`
    : `Copy math, code, tables, and formatted text from ${m.seo}. Paste perfectly as ${f.seo}. Free online tool.`;
  const url = `${SITE_URL}/convert/${modelSlug}/${formatSlug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
  };
}

export function generateStaticParams() {
  return Object.keys(MODELS).flatMap((model) =>
    Object.keys(FORMATS).map((format) => ({ model, format }))
  );
}

export default async function ModelFormatPage({ params }: Props) {
  const { model, format } = await params;
  const modelSlug = model.toLowerCase() as ModelSlug;
  const formatSlug = format.toLowerCase() as FormatSlug;

  if (!isValidModel(modelSlug)) redirect("/convert/chatgpt/notion");
  if (!isValidFormat(formatSlug)) redirect(`/convert/${modelSlug}/notion`);

  const m = MODELS[modelSlug];
  const name = FORMAT_NAME[formatSlug];

  const faqItems: FAQItem[] = [
    {
      q: `How do I copy a ${m.label} conversation to ${name}?`,
      a: `Open your ${m.label} conversation, select the content you want (or press Cmd+A to select all), then press Cmd+C. Paste it on this page, and Copy Anywhere will convert it. ${formatSlug === "pdf" ? "Download the formatted PDF." : `Click "Copy for ${name}" and paste into ${name}.`}`,
    },
    {
      q: `Does it preserve ${m.label}'s code blocks and math?`,
      a: `Yes. Code blocks stay code blocks. LaTeX equations are converted to ${formatSlug === "pdf" ? "typeset equations" : (formatSlug === "google-docs" ? "images, which is what Google Docs accepts" : `equations ${name} can display`)}.`,
    },
    {
      q: `Can I copy just part of a ${m.label} conversation?`,
      a: `Yes. Select the specific portion you want in ${m.label}, copy it, and paste it here. Only the selected content is converted.`,
    },
  ];

    const howToSteps = formatSlug === "pdf"
    ? [
        { name: `Copy from ${m.label}`, text: `Open your ${m.label} conversation, select the content, and press Cmd+C (or Ctrl+C).` },
        { name: "Paste into Copy Anywhere", text: "Paste your content into the converter on this page." },
        { name: "Download PDF", text: "Click 'Download' to save the file." },
      ]
    : [
        { name: `Copy from ${m.label}`, text: `Open your ${m.label} conversation, select the content, and press Cmd+C (or Ctrl+C).` },
        { name: "Paste into Copy Anywhere", text: "Paste your content into the converter on this page." },
        { name: `Copy to ${name}`, text: `Click 'Copy for ${name}'.` },
        { name: `Paste into ${name}`, text: `Press Cmd+V (or Ctrl+V) in ${name}. Your content appears with all formatting intact.` },
      ];

  const href = `/convert/${modelSlug}/${formatSlug}`;
  return (
    <ToolPage
      title={formatSlug === "pdf" ? `Save a ${m.label} answer as a clean PDF` : `Copy from ${m.label} to ${name} without breaking the formatting`}
      lead={formatSlug === "pdf" ? "Equations, tables and code are typeset properly." : "Equations, tables and code stay intact."}
      crumbs={[{ name: "Tools", href: "/tools" }, { name: `${m.label} to ${name}`, href }]}
      howTo={{
        name: `How to copy from ${m.label} to ${name}`,
        description: `Keep equations, code and tables when you move an answer from ${m.label} to ${name}.`,
        steps: howToSteps,
      }}
      tool={<Converter formatSlug={formatSlug} source="text" from={modelSlug} />}
      example={
        <Example
          id="chat"
          before={modelSlug === "chatgpt" ? "Pasted straight from ChatGPT" : "Text with unconverted equations"}
          format={formatSlug}
        />
      }
      factsHeading="Good to know"
      facts={toolFacts(formatSlug, "text")}
      faq={faqItems}
      linksHeading={formatSlug === "pdf" ? "Other ways to make a PDF" : `More ways into ${name}`}
      links={otherWaysInto(formatSlug, href)}
    />
  );
}
