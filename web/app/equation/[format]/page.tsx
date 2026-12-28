import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EquationEditor } from "@/components/EquationEditor";
import { ToolPage } from "@/components/ToolPage";
import { SITE_URL, type FormatSlug } from "@/lib/config/models";
import { EQUATION_FACTS, otherWaysInto } from "@/lib/pageContent";

/* URL slug → internal format slug (Obsidian URLs use "obsidian" but format is "markdown") */
const EQUATION_FORMATS: { urlSlug: string; formatSlug: FormatSlug; label: string }[] = [
  { urlSlug: "notion", formatSlug: "notion", label: "Notion" },
  { urlSlug: "obsidian", formatSlug: "markdown", label: "Obsidian" },
  { urlSlug: "google-docs", formatSlug: "google-docs", label: "Google Docs" },
];

function resolveFormat(urlSlug: string) {
  return EQUATION_FORMATS.find((f) => f.urlSlug === urlSlug.toLowerCase());
}

type Props = { params: Promise<{ format: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { format } = await params;
  const entry = resolveFormat(format);

  if (!entry) return { title: "Visual LaTeX Editor – Copy Anywhere" };

  const title = `LaTeX Equation Editor for ${entry.label} – Copy Anywhere`;
  const description = `Type math visually and copy equations directly to ${entry.label}. Fractions, integrals, Greek letters, and more. Free online tool.`;
  const url = `${SITE_URL}/equation/${entry.urlSlug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
  };
}

export function generateStaticParams() {
  return EQUATION_FORMATS.map(({ urlSlug }) => ({ format: urlSlug }));
}

export default async function EquationFormatPage({ params }: Props) {
  const { format } = await params;
  const entry = resolveFormat(format);

  if (!entry) redirect("/equation");

  const href = `/equation/${entry.urlSlug}`;
  return (
    <ToolPage
      title={`Type an equation, paste it into ${entry.label}`}
      lead={entry.formatSlug === "google-docs" ? "It arrives as a sharp image." : "It stays an equation you can edit."}
      crumbs={[{ name: "Equation editor", href: "/equation" }, { name: entry.label, href }]}
      tool={<EquationEditor formatSlug={entry.formatSlug} />}
      factsHeading="Good to know"
      facts={EQUATION_FACTS}
      linksHeading={`More ways into ${entry.label}`}
      links={otherWaysInto(entry.formatSlug, href)}
    />
  );
}
