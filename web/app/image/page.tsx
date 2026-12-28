import type { Metadata } from "next";
import { Destinations } from "@/components/Apps";
import { Converter } from "@/components/Converter";
import { Example } from "@/components/Examples";
import { ToolPage } from "@/components/ToolPage";
import { FORMAT_NAME, FORMAT_SLUGS, generalFacts } from "@/lib/pageContent";

const title = "Turn a Screenshot into Editable Text – Copy Anywhere";
const description = "Paste or drop an image and copy its text, equations, tables and code into Notion, Obsidian or Google Docs. Free, no account.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/image" },
  openGraph: { title, description },
};

export default function ImagePage() {
  return (
    <ToolPage
      title="Turn a screenshot into text you can edit"
      lead={<>From slides, scans and photos of printed pages into <Destinations />.</>}
      crumbs={[{ name: "Tools", href: "/tools" }, { name: "Image converter", href: "/image" }]}
      tool={<Converter source="image" />}
      example={<Example id="slide" />}
      factsHeading="Good to know"
      facts={generalFacts("files")}
      linksHeading="Pick one destination"
      links={FORMAT_SLUGS.map((format) => ({ href: `/image/${format}`, label: `Image to ${FORMAT_NAME[format]}` }))}
    />
  );
}
