import type { Metadata } from "next";
import { NotionImportTool } from "@/components/NotionImportTool";
import { ToolPage } from "@/components/ToolPage";
import { notionImportFacts } from "@/lib/pageContent";

export const metadata: Metadata = {
  title: "Export Notion Pages to Google Docs or Obsidian – Copy Anywhere",
  description:
    "Paste a public Notion page link and copy the content to Google Docs or Obsidian. Math, code, tables, and formatting preserved.",
  alternates: { canonical: "/notion-import" },
  openGraph: {
    title: "Export Notion Pages to Google Docs or Obsidian – Copy Anywhere",
    description:
      "Paste a public Notion page link and copy the content to Google Docs or Obsidian. Math, code, tables, and formatting preserved.",
  },
};

export default function NotionImportPage() {
  return (
    <ToolPage
      title="Move a Notion page to Google Docs or Obsidian"
      lead="Paste the link of a published page. Equations, tables and code come along."
      crumbs={[{ name: "Notion import", href: "/notion-import" }]}
      tool={<NotionImportTool />}
      factsHeading="Good to know"
      facts={notionImportFacts()}
      linksHeading="Pick one destination"
      links={[
        { href: "/notion-import/google-docs", label: "Notion to Google Docs" },
        { href: "/notion-import/pdf", label: "Notion to PDF" },
      ]}
    />
  );
}
