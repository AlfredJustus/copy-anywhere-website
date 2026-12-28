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
    return { title: "Image Converter – Copy Anywhere" };
  }

  const f = FORMATS[formatSlug];

  const title = `Turn an Image into ${f.label} – Copy Anywhere`;
  const description = `Upload any image and convert it to ${f.seo} with OCR-powered accuracy. Math, code, tables, and formatting preserved. Free online tool.`;
  const url = `${SITE_URL}/image/${formatSlug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
  };
}

export function generateStaticParams() {
  return Object.keys(FORMATS).map((format) => ({ format }));
}

export default async function ImageFormatPage({ params }: Props) {
  const { format } = await params;
  const formatSlug = format.toLowerCase() as FormatSlug;

  if (!isValidFormat(formatSlug)) redirect("/image/notion");

  const name = FORMAT_NAME[formatSlug];

  const faqItems: FAQItem[] = [
    {
      q: `How does image to ${name} work?`,
      a: `Drop or select an image file (PNG, JPG, WEBP, and more). Its text, equations, tables and code are read automatically. You check the result before you use it.`,
    },
    {
      q: "How accurate are the equations?",
      a: "Very accurate for printed and typed equations. Handwritten math may have lower accuracy. Check the result before you use it.",
    },
    {
      q: "What image formats are supported?",
      a: "PNG, JPG, WEBP and other common formats. If one doesn't work, take a screenshot of it and paste that.",
    },
  ];

  const href = `/image/${formatSlug}`;
  const isPdf = formatSlug === "pdf";
  return (
    <ToolPage
      title={isPdf ? "Turn a screenshot into a clean PDF" : `Turn a screenshot into ${name} text you can edit`}
      lead="Works with slides, scans and photos of printed pages."
      crumbs={[{ name: "Tools", href: "/tools" }, { name: `Image to ${name}`, href }]}
      howTo={{
        name: `How to convert an image to ${name}`,
        description: `Turn an image into text, equations, tables and code for ${name}.`,
        steps: [
          { name: "Add an image", text: "Paste a screenshot, drop an image on the page or choose a file." },
          { name: "Check the result", text: "The image is read and shown as text, equations, tables and code." },
          isPdf
            ? { name: "Download the PDF", text: "Click 'Download' to save the file." }
            : { name: `Copy it to ${name}`, text: `Click 'Copy for ${name}' and paste into ${name}.` },
        ],
      }}
      tool={<Converter formatSlug={formatSlug} source="image" />}
      example={<Example id="slide" format={formatSlug} />}
      factsHeading="Good to know"
      facts={toolFacts(formatSlug, "files")}
      faq={faqItems}
      linksHeading={isPdf ? "Other ways to make a PDF" : `More ways into ${name}`}
      links={otherWaysInto(formatSlug, href)}
    />
  );
}
