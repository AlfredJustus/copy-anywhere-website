import type { ReactNode } from "react";
import Link from "next/link";
import { BreadcrumbSchema } from "@/components/BreadcrumbSchema";
import { HowToSchema } from "@/components/HowToSchema";
import { PageFAQ, type FAQItem } from "@/components/PageFAQ";

export interface Fact { term: string; text: ReactNode }
export interface ToolLink { href: string; label: string }

export function Facts({ items }: { items: Fact[] }) {
  return (
    <dl className="facts">
      {items.map(({ term, text }) => (
        <div key={term} className="contents">
          <dt>{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LinkList({ items }: { items: ToolLink[] }) {
  return (
    <ul className="links">
      {items.map(({ href, label }) => (
        <li key={href}>
          <Link href={href}>{label}</Link>
        </li>
      ))}
    </ul>
  );
}

export function ExtensionNote({ children = "Do this often?" }: { children?: ReactNode }) {
  return (
    <p className="note">
      {children} <Link className="text-link" href="/extension">The Chrome extension</Link> keeps the formatting when you copy, so you can skip this page. For slides and images in your browser, use <Link className="text-link" href="/snip">the screenshot extension</Link>.
    </p>
  );
}

interface ToolPageProps {
  title: string;
  lead: ReactNode;
  crumbs?: { name: string; href: string }[];
  howTo?: { name: string; description: string; steps: { name: string; text: string }[] };
  tool: ReactNode;
  example?: ReactNode;
  factsHeading?: string;
  facts: Fact[];
  faq?: FAQItem[];
  linksHeading?: string;
  links?: ToolLink[];
}

/** Every converter page: the tool first, then what it does, then where else to go. */
export function ToolPage({ title, lead, crumbs, howTo, tool, example, factsHeading = "How it works", facts, faq, linksHeading, links }: ToolPageProps) {
  return (
    <main className="wrap page">
      {crumbs && <BreadcrumbSchema items={crumbs} />}
      {howTo && <HowToSchema {...howTo} />}
      <div className="until-ready">
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
      </div>
      <div className="tool">{tool}</div>
      <div className="until-ready">
        {example && (
          <section className="block">
            <h2>What you get</h2>
            {example}
          </section>
        )}
        <section className="block">
          <h2>{factsHeading}</h2>
          <Facts items={facts} />
        </section>
        {faq && <PageFAQ items={faq} />}
        {links && (
          <section className="block">
            <h2>{linksHeading}</h2>
            <LinkList items={links} />
          </section>
        )}
      </div>
      <ExtensionNote />
    </main>
  );
}
