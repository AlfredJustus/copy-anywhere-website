import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found – Copy Anywhere",
};

export default function NotFound() {
  return (
    <main className="wrap page">
      <h1>This page doesn’t exist</h1>
      <p className="lead">It may have moved, or the link may be wrong.</p>
      <div className="mt-8"><Link href="/" className="btn btn-brand">Open the converter</Link></div>
    </main>
  );
}
