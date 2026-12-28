import { Converter } from "@/components/Converter";
import { Example } from "@/components/Examples";
import { ToolPage } from "@/components/ToolPage";
import type { FAQItem } from "@/components/PageFAQ";
import type { FormatSlug } from "@/lib/config/models";
import { FORMAT_NAME, otherWaysInto, toolFacts } from "@/lib/pageContent";

interface FormatLandingPageProps {
  formatSlug: FormatSlug;
  title: string;
  lead: string;
  canonicalPath: string;
  howTo: { name: string; description: string; steps: { name: string; text: string }[] };
  faqItems: FAQItem[];
}

export function FormatLandingPage({ formatSlug, title, lead, canonicalPath, howTo, faqItems }: FormatLandingPageProps) {
  const name = FORMAT_NAME[formatSlug];
  return (
    <ToolPage
      title={title}
      lead={lead}
      crumbs={[{ name: formatSlug === "pdf" ? "Save as PDF" : name, href: canonicalPath }]}
      howTo={howTo}
      tool={<Converter formatSlug={formatSlug} />}
      example={<Example id="slide" format={formatSlug} />}
      factsHeading="Good to know"
      facts={toolFacts(formatSlug, "both")}
      faq={faqItems}
      linksHeading={formatSlug === "pdf" ? "Start from something specific" : `More ways into ${name}`}
      links={otherWaysInto(formatSlug)}
    />
  );
}
