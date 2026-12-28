import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NotionImportTool } from "@/components/NotionImportTool";
import { ToolPage } from "@/components/ToolPage";
import { FORMATS, SITE_URL, isValidFormat, type FormatSlug } from "@/lib/config/models";
import { FORMAT_NAME, notionImportFacts, otherWaysInto } from "@/lib/pageContent";

type Props = { params: Promise<{ format: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { format } = await params;
  const formatSlug = format.toLowerCase();

  if (!isValidFormat(formatSlug) || formatSlug === "notion") {
    return { title: "Notion Import – Copy Anywhere" };
  }

  const f = FORMATS[formatSlug];

  const title = `Export Notion Pages to ${f.label} – Copy Anywhere`;
  const description = `Import any public Notion page and convert it to ${f.seo}. Math, code, tables, and formatting preserved. Free online tool.`;
  const url = `${SITE_URL}/notion-import/${formatSlug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
  };
}

const ALLOWED_FORMATS: FormatSlug[] = ["google-docs", "pdf"];

export function generateStaticParams() {
  return ALLOWED_FORMATS.map((format) => ({ format }));
}

export default async function NotionImportFormatPage({ params }: Props) {
  const { format } = await params;
  const formatSlug = format.toLowerCase() as FormatSlug;

  if (!ALLOWED_FORMATS.includes(formatSlug)) redirect("/notion-import");

  const name = FORMAT_NAME[formatSlug];
  const href = `/notion-import/${formatSlug}`;
  const isPdf = formatSlug === "pdf";

  return (
    <ToolPage
      title={isPdf ? "Turn a Notion page into a clean PDF" : `Move a Notion page to ${name}`}
      lead="Paste the link of a published page. Equations, tables and code come along."
      crumbs={[{ name: "Notion import", href: "/notion-import" }, { name: `Notion to ${name}`, href }]}
      tool={<NotionImportTool formatSlug={formatSlug} />}
      factsHeading="Good to know"
      facts={notionImportFacts(formatSlug)}
      linksHeading={isPdf ? "Other ways to make a PDF" : `More ways into ${name}`}
      links={otherWaysInto(formatSlug, href)}
    />
  );
}
