"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState } from "react";
import { NotionSeshPreview } from "@/components/NotionSeshPreview";
import { LogoIcon } from "@/components/LogoIcon";
import { FORMATS } from "@/lib/config/models";
import { blocksToMarkdown, buildNotionPayload, getBlockData } from "@/lib/parity/serialize";
import { buildClipboardHtmlFromBlocks } from "@/lib/parity/htmlClipboard";

const sanitizeLatex = (s: string) => s;

function tryCopy(types: Record<string, string>): boolean {
  let cdAvailable = false;
  const listener = (e: Event) => {
    const ce = e as ClipboardEvent;
    ce.preventDefault();
    ce.stopImmediatePropagation();
    const cd = ce.clipboardData;
    if (!cd) return;
    cdAvailable = true;
    for (const [mime, data] of Object.entries(types)) {
      cd.setData(mime, data);
    }
  };
  document.addEventListener("copy", listener, true);
  let ok = false;
  try {
    ok = document.execCommand("copy") && cdAvailable;
  } finally {
    document.removeEventListener("copy", listener, true);
  }
  return ok;
}

interface SharePageClientProps {
  blocks: any[];
}

export function SharePageClient({ blocks }: SharePageClientProps) {
  const [heading, setHeading] = useState("Where are you pasting it?");

  const report = (ok: boolean, destination: string) =>
    setHeading(ok ? `Copied. Now paste it in ${destination}.` : "Copying was blocked. Try again.");

  const handleCopyNotion = () => {
    const notion = buildNotionPayload(blocks);
    const md = blocksToMarkdown(blocks);
    const ok = tryCopy({
      "text/_notion-blocks-v3-production": notion,
      "text/plain": md,
      "text/markdown": md,
    });
    report(ok, "Notion");
  };

  const handleCopyMarkdown = () => {
    const md = blocksToMarkdown(blocks);
    const ok = tryCopy({ "text/plain": md, "text/markdown": md });
    report(ok, "Obsidian");
  };

  const handleCopyGoogleDocs = async () => {
    const md = blocksToMarkdown(blocks);
    const htmlContent = await buildClipboardHtmlFromBlocks(blocks, getBlockData, sanitizeLatex, { nativeMath: true }) || "";
    const ok = tryCopy({
      "text/html": htmlContent,
      "text/plain": md,
      "text/markdown": md,
    });
    report(ok, "Google Docs");
  };

  const formats = [
    { key: "notion", label: "Notion", logo: FORMATS.notion.logo, handler: handleCopyNotion },
    { key: "markdown", label: "Obsidian", logo: FORMATS.markdown.logo, handler: handleCopyMarkdown },
    { key: "google-docs", label: "Google Docs", logo: FORMATS["google-docs"].logo, handler: handleCopyGoogleDocs },
  ];

  return (
    <div className="result">
      <div className="result-bar brand-block">
        <h2 aria-live="polite">{heading}</h2>
        <div className="result-actions">
          <div className="group">
            {formats.map(({ key, label, logo, handler }) => (
              <button type="button" key={key} className="btn" onClick={handler} aria-label={`Copy for ${label}`}>
                <LogoIcon src={logo} alt="" size={20} shape="bare" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="result-body rounded-b-xl"><NotionSeshPreview blocks={blocks} /></div>
    </div>
  );
}
