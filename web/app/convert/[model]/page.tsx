import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Destinations } from "@/components/Apps";
import { Converter } from "@/components/Converter";
import { Example } from "@/components/Examples";
import { ToolPage } from "@/components/ToolPage";
import { MODELS, isValidModel } from "@/lib/config/models";
import { FORMAT_NAME, FORMAT_SLUGS, generalFacts } from "@/lib/pageContent";

type Props = { params: Promise<{ model: string }> };

export function generateStaticParams() {
  return Object.keys(MODELS).map((model) => ({ model }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).model.toLowerCase();
  if (!isValidModel(slug)) return {};
  const title = `Copy from ${MODELS[slug].label} Without Breaking the Formatting – Copy Anywhere`;
  const description = `Paste a ${MODELS[slug].label} answer and copy it into Notion, Obsidian or Google Docs with its equations, tables and code. Free, no account.`;
  return { title, description, alternates: { canonical: `/convert/${slug}` }, openGraph: { title, description } };
}

export default async function ModelPage({ params }: Props) {
  const slug = (await params).model.toLowerCase();
  if (!isValidModel(slug)) redirect("/");
  const { label } = MODELS[slug];
  return (
    <ToolPage
      title={`Copy from ${label} without breaking the formatting`}
      lead={<>Equations, tables and code stay intact in <Destinations />.</>}
      crumbs={[{ name: "Tools", href: "/tools" }, { name: label, href: `/convert/${slug}` }]}
      tool={<Converter source="text" from={slug} />}
      example={<Example id="chat" before={slug === "chatgpt" ? "Pasted straight from ChatGPT" : "Text with unconverted equations"} />}
      factsHeading="Good to know"
      facts={generalFacts("text")}
      linksHeading="Pick one destination"
      links={FORMAT_SLUGS.map((format) => ({ href: `/convert/${slug}/${format}`, label: `${label} to ${FORMAT_NAME[format]}` }))}
    />
  );
}
