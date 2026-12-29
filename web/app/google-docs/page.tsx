import type { Metadata } from "next";
import { FORMATS, buildFormatMetadata } from "@/lib/config/models";
import { FormatLandingPage } from "@/components/FormatLandingPage";

const f = FORMATS["google-docs"];

export const metadata: Metadata = buildFormatMetadata(f.label, f.seo, "/google-docs");

export default function GoogleDocsPage() {
  return (
    <FormatLandingPage
      formatSlug="google-docs"
      title="Paste into Google Docs with the formatting intact"
      lead="Tables stay tables, and equations stay readable."
      canonicalPath="/google-docs"
      howTo={{
        name: "How to paste anything into Google Docs with formatting",
        description: "Convert any content into formatted HTML that pastes perfectly into Google Docs with math, code, and tables.",
        steps: [
          { name: "Copy your content", text: "Select and copy content from any website, AI chat, PDF, or image." },
          { name: "Paste into Copy Anywhere", text: "Paste or drop your content into the converter on this page." },
          { name: "Copy to Google Docs", text: "Click 'Copy for Google Docs'." },
          { name: "Paste into Google Docs", text: "Press Cmd+V (or Ctrl+V) in Google Docs. Your content appears with all formatting intact." },
        ],
      }}
      faqItems={[
        {
          q: "How do I paste formatted content into Google Docs?",
          a: "Copy your content with the Google Docs option in Copy Anywhere, then press Cmd+V (or Ctrl+V) in Google Docs. Formatting, tables, and math equations are all preserved as styled HTML.",
        },
        {
          q: "How are equations rendered in Google Docs?",
          a: "Most equations become native Google Docs equations that you can edit. Matrices, aligned equations and others that Google Docs can’t show yet arrive as sharp images.",
        },
        {
          q: "Can I paste a full AI conversation into Google Docs?",
          a: "Yes. The entire conversation — including code blocks with syntax highlighting, tables, and math — pastes with proper formatting into Google Docs.",
        },
        {
          q: "Do tables keep their structure?",
          a: "Yes. Tables paste as native Google Docs tables with borders, headers, and cell content intact.",
        },
      ]}
    />
  );
}
