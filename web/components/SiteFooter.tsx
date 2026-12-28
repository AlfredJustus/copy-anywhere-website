import Link from "next/link";
import { MODELS, SNIP_LISTING_URL } from "@/lib/config/models";

const COLUMNS: { heading: string; links: { href: string; label: string }[] }[] = [
  {
    heading: "Paste into",
    links: [
      { href: "/notion", label: "Notion" },
      { href: "/obsidian", label: "Obsidian" },
      { href: "/google-docs", label: "Google Docs" },
      { href: "/pdf-download", label: "Save as PDF" },
    ],
  },
  {
    heading: "Copy from",
    links: Object.entries(MODELS).map(([slug, { label }]) => ({ href: `/convert/${slug}`, label })),
  },
  {
    heading: "Tools",
    links: [
      { href: "/pdf", label: "PDF converter" },
      { href: "/image", label: "Image converter" },
      { href: "/notion-import", label: "Notion export" },
      { href: "/equation", label: "Equation editor" },
      { href: "/tools", label: "All converters" },
    ],
  },
  {
    heading: "Copy Anywhere",
    links: [
      { href: "/extension", label: "Chrome extension" },
      ...(SNIP_LISTING_URL ? [{ href: "/snip", label: "Screenshot extension" }] : []),
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        {COLUMNS.map(({ heading, links }) => (
          <nav key={heading} aria-label={heading}>
            <h2>{heading}</h2>
            <ul>
              {links.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
