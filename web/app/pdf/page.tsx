import type { Metadata } from "next";
import { Destinations } from "@/components/Apps";
import { Converter } from "@/components/Converter";
import { Example } from "@/components/Examples";
import { ToolPage } from "@/components/ToolPage";
import { FORMAT_NAME, FORMAT_SLUGS, generalFacts } from "@/lib/pageContent";

const title = "Turn a PDF into Editable Text – Copy Anywhere";
const description = "Drop a PDF and copy its text, equations, tables and code into Notion, Obsidian or Google Docs. Free, no account.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/pdf" },
  openGraph: { title, description },
};

export default function PdfPage() {
  return (
    <ToolPage
      title="Turn a PDF into text you can edit"
      lead={<>Equations, tables and code keep their structure in <Destinations />.</>}
      crumbs={[{ name: "Tools", href: "/tools" }, { name: "PDF converter", href: "/pdf" }]}
      tool={<Converter source="pdf" />}
      example={<Example id="pdf" />}
      factsHeading="Good to know"
      facts={generalFacts("files")}
      linksHeading="Pick one destination"
      links={FORMAT_SLUGS.filter((format) => format !== "pdf").map((format) => ({ href: `/pdf/${format}`, label: `PDF to ${FORMAT_NAME[format]}` }))}
    />
  );
}
