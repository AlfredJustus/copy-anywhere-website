import type { Metadata } from "next";
import { FormatLandingPage } from "@/components/FormatLandingPage";

const FAQ_ITEMS = [
  {
    q: "What does the PDF look like?",
    a: "Like a page typeset with LaTeX: textbook-style equations, highlighted code and tables with borders.",
  },
  {
    q: "Can I name the file?",
    a: "Yes, before you download it. The name starts as the first heading in your content.",
  },
  {
    q: "Is there a limit on how many PDFs I can generate?",
    a: "No. The only limit is on images you add: 5 a day.",
  },
  {
    q: "Does code get syntax highlighting in the PDF?",
    a: "Yes. Code blocks include syntax highlighting based on the detected or specified programming language.",
  },
];

export const metadata: Metadata = {
  title: "Save as PDF – Copy Anywhere",
  description: "Paste an AI chat, a web page or an image and get a beautifully formatted PDF. Math rendered with LaTeX, code highlighted, tables intact.",
  alternates: { canonical: "/pdf-download" },
  openGraph: {
    title: "Save as PDF – Copy Anywhere",
    description: "Paste an AI chat, a web page or an image and get a beautifully formatted PDF. Math rendered with LaTeX, code highlighted, tables intact.",
  },
};

export default function PdfDownloadPage() {
  return (
    <FormatLandingPage
      formatSlug="pdf"
      title="Turn anything into a clean PDF"
      lead="Paste text or drop an image. Equations, tables and code are typeset properly."
      canonicalPath="/pdf-download"
      howTo={{
        name: "How to save any content as a formatted PDF",
        description: "Turn text or images into a typeset PDF with equations, highlighted code and tables.",
        steps: [
          { name: "Add your content", text: "Paste from any website or AI chat, or drop an image file." },
          { name: "Check the preview", text: "Copy Anywhere typesets your content and shows the PDF." },
          { name: "Download", text: "Click 'Download' to save the file." },
        ],
      }}
      faqItems={FAQ_ITEMS}
    />
  );
}
