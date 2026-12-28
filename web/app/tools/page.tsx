import type { Metadata } from "next";
import { AppLogo } from "@/components/Apps";
import { BreadcrumbSchema } from "@/components/BreadcrumbSchema";
import { ExtensionNote, LinkList } from "@/components/ToolPage";
import { MODELS, type FormatSlug } from "@/lib/config/models";
import { FORMAT_NAME, otherWaysInto } from "@/lib/pageContent";

export const metadata: Metadata = {
  title: "Browse All Converters – Copy Anywhere",
  description:
    "Browse every converter: paste, PDF, or image to Notion, Obsidian, Google Docs, or PDF. Math, code, and tables preserved.",
  alternates: { canonical: "/tools" },
  openGraph: {
    title: "Browse All Converters – Copy Anywhere",
    description:
      "Browse every converter: paste, PDF, or image to Notion, Obsidian, Google Docs, or PDF. Math, code, and tables preserved.",
  },
};

const DESTINATIONS: { format: FormatSlug; heading: string; all: string }[] = [
  { format: "notion", heading: "Into Notion", all: "/notion" },
  { format: "markdown", heading: "Into Obsidian", all: "/obsidian" },
  { format: "google-docs", heading: "Into Google Docs", all: "/google-docs" },
  { format: "pdf", heading: "Into a PDF", all: "/pdf-download" },
];

export default function ToolsPage() {
  return (
    <main className="wrap page">
      <BreadcrumbSchema items={[{ name: "Tools", href: "/tools" }]} />
      <h1>All converters</h1>
      <p className="lead">Pick where you want to paste.</p>
      <section className="mt-14">
        <h2>Into any of them</h2>
        <LinkList
          items={[
            ...Object.entries(MODELS).map(([slug, { label }]) => ({ href: `/convert/${slug}`, label: `From ${label}` })),
            { href: "/pdf", label: "From a PDF" },
            { href: "/image", label: "From an image" },
            { href: "/notion-import", label: "From Notion" },
            { href: "/equation", label: "Equation editor" },
          ]}
        />
      </section>
      {DESTINATIONS.map(({ format, heading, all }) => (
        <section key={format} className="mt-14">
          <h2 className="flex items-center gap-2"><AppLogo format={format} size={34} />{heading}</h2>
          <LinkList items={[{ href: all, label: format === "pdf" ? "Anything to PDF" : `Anything to ${FORMAT_NAME[format]}` }, ...otherWaysInto(format)]} />
        </section>
      ))}
      <ExtensionNote />
    </main>
  );
}
