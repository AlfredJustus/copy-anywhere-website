"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="wrap site-header">
      <Link
        href="/"
        className="brand"
        onClick={() => { if (pathname === "/") window.dispatchEvent(new Event("site-header:logo-click")); }}
      >
        <Image src="/logo.svg" alt="" width={32} height={32} priority />
        Copy Anywhere
      </Link>
      <nav aria-label="Main">
        {pathname === "/extension"
          ? <Link href="/">Use the web version</Link>
          : <Link href="/extension">Chrome extension</Link>}
      </nav>
    </header>
  );
}
