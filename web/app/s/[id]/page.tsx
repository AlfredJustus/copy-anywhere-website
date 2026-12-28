import type { Metadata } from "next";
import Link from "next/link";
import { SharePageClient } from "./SharePageClient";
import { SITE_URL } from "@/lib/config/models";

const SUPABASE_URL = "https://cghzhnznfqjasjtimslq.supabase.co";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY!;

type Props = { params: Promise<{ id: string }> };

async function fetchShare(id: string) {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/web_shares?id=eq.${encodeURIComponent(id)}&select=*`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      next: { revalidate: 60 },
    }
  );

  if (!res.ok) return null;

  const rows = await res.json();
  if (!rows || rows.length === 0) return null;
  return rows[0];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const share = await fetchShare(id);

  if (!share) {
    return { title: "Share Not Found – Copy Anywhere" };
  }

  const title = share.title
    ? `${share.title} – Shared via Copy Anywhere`
    : "Shared Content – Copy Anywhere";

  return {
    title,
    description: "Copy this formatted content to Notion, Obsidian, or Google Docs. Shared via Copy Anywhere.",
    openGraph: { title, url: `${SITE_URL}/s/${id}` },
    robots: { index: false },
  };
}

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  const share = await fetchShare(id);

  // Not found
  if (!share) {
    return (
      <main className="wrap page">
        <h1>This link doesn’t work</h1>
        <p className="lead">It may be mistyped, or the content was removed.</p>
        <div className="mt-8"><Link href="/" className="btn btn-brand">Convert something yourself</Link></div>
      </main>
    );
  }

  // Expired
  const isExpired = new Date(share.expires_at) < new Date();
  if (isExpired) {
    return (
      <main className="wrap page">
        <h1>This link has expired</h1>
        <p className="lead">Shared content is available for 7 days. Ask the sender for a new link.</p>
        <div className="mt-8"><Link href="/" className="btn btn-brand">Convert something yourself</Link></div>
      </main>
    );
  }

  return (
    <main className="wrap page">
      <h1>{share.title || "Shared notes"}</h1>
      <p className="lead">Someone shared this with you. Copy it with its formatting.</p>
      <div className="tool"><SharePageClient blocks={share.blocks_json} /></div>
      <p className="note"><Link className="text-link" href="/">Convert something yourself</Link>. It’s free and needs no account.</p>
    </main>
  );
}
