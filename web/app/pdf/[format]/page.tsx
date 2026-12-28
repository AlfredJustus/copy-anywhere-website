import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Converter } from "@/components/Converter";
import { Example } from "@/components/Examples";
import type { FAQItem } from "@/components/PageFAQ";
import { ToolPage } from "@/components/ToolPage";
import { FORMATS, SITE_URL, isValidFormat, type FormatSlug } from "@/lib/config/models";
import { FORMAT_NAME, otherWaysInto, toolFacts } from "@/lib/pageContent";

type Props = { params: Promise<{ format: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { format } = await params;
  const formatSlug = format.toLowerCase();

  if (!isValidFormat(formatSlug)) {
    return { title: "PDF Converter – Copy Anywhere" };
  }

  const f = FORMATS[formatSlug];

  const title = `Convert Any PDF to ${f.label} – Copy Anywhere`;
  const description = `Upload any PDF and convert it to ${f.seo} with OCR-powered accuracy. Math, code, tables, and formatting preserved. Free online tool.`;
  const url = `${SITE_URL}/pdf/${formatSlug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
  };
}

export function generateStaticParams() {
  return Object.keys(FORMATS).filter((f) => f !== "pdf").map((format) => ({ format }));
}

export default async function PdfFormatPage({ params }: Props) {
  const { format } = await params;
  const formatSlug = format.toLowerCase() as FormatSlug;

  if (!isValidFormat(formatSlug) || formatSlug === "pdf") redirect("/pdf/notion");

  const name = FORMAT_NAME[formatSlug];

  const faqItems: FAQItem[] = [
    {
      q: `How does PDF to ${name} work?`,
      a: `Drop your PDF file and each page is read automatically. You check the result, copy it and paste it into ${name}.`,
    },
    {
      q: "How accurate are the equations?",
      a: "Very accurate for printed and typed equations. Handwritten math may have lower accuracy. Check the result before you use it.",
    },
    {
      q: "What's the page limit for PDFs?",
      a: "Up to 10 pages per PDF, with a daily limit of 2 PDF conversions for free users. The limit resets daily.",
    },
  ];

  const href = `/pdf/${formatSlug}`;
  return (
    <ToolPage
      title={`Turn a PDF into ${name} text you can edit`}
      lead="Equations, tables and code keep their structure."
      crumbs={[{ name: "Tools", href: "/tools" }, { name: `PDF to ${name}`, href }]}
      howTo={{
        name: `How to convert a PDF to ${name}`,
        description: `Turn a PDF into text, equations, tables and code you can edit in ${name}.`,
        steps: [
          { name: "Add a PDF", text: "Drop a PDF on the page or choose a file. It can have up to 10 pages." },
          { name: "Check the result", text: "Each page is read and shown as text, equations, tables and code." },
          { name: `Copy it to ${name}`, text: `Click 'Copy for ${name}' and paste into ${name}.` },
        ],
      }}
      tool={<Converter formatSlug={formatSlug} source="pdf" />}
      example={<Example id="pdf" format={formatSlug} />}
      factsHeading="Good to know"
      facts={toolFacts(formatSlug, "files")}
      faq={faqItems}
      linksHeading={`More ways into ${name}`}
      links={otherWaysInto(formatSlug, href)}
    />
  );
}
