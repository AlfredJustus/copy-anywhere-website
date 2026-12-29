import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbSchema } from "@/components/BreadcrumbSchema";
import { DemoVideo } from "@/components/DemoVideo";
import { Destinations, ProductPage, StoreLink } from "@/components/ProductPage";
import { CWS_LISTING_URL, SNIP_LISTING_URL } from "@/lib/config/models";

const title = "Copy from any website without breaking the math – Copy Anywhere";
const description =
  "A Chrome extension that keeps equations, tables and code intact when you copy from ChatGPT, Claude, Gemini and other websites.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/extension" },
  openGraph: { title, description },
};

export default function ExtensionPage() {
  return (
    <>
      <BreadcrumbSchema items={[{ name: "Chrome Extension", href: "/extension" }]} />
      <ProductPage
        color="green"
        title="Copy from any website without breaking the math"
        lead={<>Works in ChatGPT, Claude, Gemini, Wikipedia and most other sites. Equations, tables and code stay intact in <Destinations />.</>}
        action={<><StoreLink href={CWS_LISTING_URL} /><span>Free, no account</span></>}
        demo={<DemoVideo name="demo-extension" label="A ChatGPT answer copied into Notion twice. Without the extension the equations turn into code. With it they stay equations." />}
        facts={[
          { term: "Nothing new to learn", text: "Copy and paste as you always do. A short note tells you when formatting was kept." },
          { term: "Where it works", text: "ChatGPT, Claude, Gemini, Wikipedia, documentation and most other websites." },
          { term: "Google Docs", text: "Equations paste as images there. Turn this on first from the toolbar icon. It’s off when you install." },
          { term: "What you copy stays with you", text: "Everything happens in your browser. Many banking, health and other private sites are off from the start, and you can turn off any other site yourself." },
        ]}
        other={SNIP_LISTING_URL && <>Need to copy from a PDF, slide or image? <Link href="/snip">Use the screenshot extension</Link>.</>}
      />
    </>
  );
}
