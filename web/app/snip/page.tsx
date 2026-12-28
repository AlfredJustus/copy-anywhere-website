import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BreadcrumbSchema } from "@/components/BreadcrumbSchema";
import { CleanNotes, Destinations, ProductPage, StoreLink } from "@/components/ProductPage";
import { SNIP_LISTING_URL } from "@/lib/config/models";

const title = "Turn a screenshot into notes you can edit – Copy Anywhere";
const description =
  "A Chrome extension for PDFs, slides and images. Select an area and paste it into Notion, Google Docs or Obsidian as text, equations, tables and code.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/snip" },
  openGraph: { title, description },
  // Listed in search once people can install it.
  robots: SNIP_LISTING_URL ? undefined : { index: false },
};

export default function SnipPage() {
  return (
    <>
      <BreadcrumbSchema items={[{ name: "Screenshot extension", href: "/snip" }]} />
      <ProductPage
        color="yellow"
        title="Turn a screenshot into notes you can edit"
        lead={<>Select an area of any page. Paste it into <Destinations />.</>}
        action={
          SNIP_LISTING_URL ? (
            <><StoreLink href={SNIP_LISTING_URL} /><span>10 a day for free, no account</span></>
          ) : (
            <span>Coming soon to Chrome. Until then, <Link href="/">convert an image or PDF here</Link>.</span>
          )
        }
        before={{
          image: true,
          content: <Image src="/slide.png" alt="Lecture slide about the simple pendulum with an equation and a table" width={1200} height={900} priority />,
          caption: "A slide you can’t copy from",
        }}
        after={{ content: <CleanNotes table />, caption: "What you paste" }}
        facts={[
          { term: "What it reads", text: "Lecture slides, PDFs, scans, images and paused videos. Equations, tables and code keep their structure." },
          { term: "Only when you ask", text: "It can’t see a page until you click the icon or press the shortcut, and then only that tab." },
          { term: "What gets sent", text: "The area you select goes to Google’s Gemini to be read, or to Mathpix if that fails. We don’t keep it." },
        ]}
        other={<>Copying from ChatGPT or a website? <Link href="/extension">Use the copy extension</Link>.</>}
      />
    </>
  );
}
