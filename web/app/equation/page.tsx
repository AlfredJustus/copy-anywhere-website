import type { Metadata } from "next";
import { EquationEditor } from "@/components/EquationEditor";
import { ToolPage } from "@/components/ToolPage";
import { SITE_URL } from "@/lib/config/models";
import { EQUATION_FACTS } from "@/lib/pageContent";

const FAQ_ITEMS = [
  {
    q: "How do I type an equation?",
    a: "Click the equation field and start typing. Use LaTeX commands or the symbol keyboard. The equation takes shape as you type.",
  },
  {
    q: "Can I copy the equation to Notion?",
    a: "Yes. Click \"Copy equation\" and paste into Notion. It becomes a Notion equation you can keep editing.",
  },
  {
    q: "What LaTeX commands are supported?",
    a: "All standard LaTeX math commands including fractions, integrals, matrices, summations, Greek letters, roots, and more. The editor is powered by MathLive.",
  },
];

export const metadata: Metadata = {
  title: "Visual LaTeX Equation Editor – Copy Anywhere",
  description:
    "Type math visually and get LaTeX output instantly. Copy equations to Notion, Obsidian, or Google Docs with one click. Free online tool.",
  alternates: { canonical: `${SITE_URL}/equation` },
  openGraph: {
    title: "Visual LaTeX Equation Editor – Copy Anywhere",
    description:
      "Type math visually and get LaTeX output instantly. Copy equations to Notion, Obsidian, or Google Docs with one click.",
  },
};

export default function EquationPage() {
  return (
    <ToolPage
      title="Type an equation, copy the LaTeX"
      lead="Or paste it straight into Notion, Obsidian or Google Docs."
      crumbs={[{ name: "Equation editor", href: "/equation" }]}
      howTo={{
        name: "How to write and copy a LaTeX equation",
        description: "Type an equation and copy it as LaTeX, or to Notion, Obsidian or Google Docs.",
        steps: [
          { name: "Type your equation", text: "Click the box and type. Use LaTeX commands or the symbol keyboard." },
          { name: "Copy it", text: "Click 'Copy LaTeX' for the source, or 'Copy equation' to paste it into Notion, Obsidian or Google Docs." },
        ],
      }}
      tool={<EquationEditor />}
      factsHeading="Good to know"
      facts={EQUATION_FACTS}
      faq={FAQ_ITEMS}
      linksHeading="For one app"
      links={[
        { href: "/equation/notion", label: "Equations for Notion" },
        { href: "/equation/obsidian", label: "Equations for Obsidian" },
        { href: "/equation/google-docs", label: "Equations for Google Docs" },
      ]}
    />
  );
}
