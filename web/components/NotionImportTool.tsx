"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useRef, useCallback } from "react";
import { ResultPreview } from "@/components/ResultPreview";
import { extractNotionPageId, recordMapToBlocks } from "@/lib/parity/notionImport";
import { type FormatSlug } from "@/lib/config/models";

type Phase = "idle" | "processing" | "ready" | "error";

interface NotionImportToolProps {
  formatSlug?: FormatSlug | undefined;
}

export function NotionImportTool({ formatSlug }: NotionImportToolProps) {
  const [blocks, setBlocks] = useState<any[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [url, setUrl] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  const handleImport = useCallback(async (notionUrl: string) => {
    const pageId = extractNotionPageId(notionUrl);
    if (!pageId) {
      setErrorMessage("That doesn’t look like a Notion link. In Notion, open Share, then Publish, and copy the link.");
      setPhase("error");
      return;
    }

    setBlocks([]);
    setErrorMessage("");
    setPhase("processing");

    try {
      const res = await fetch("/api/notion-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageId }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Failed to fetch page (${res.status})`);
      }

      const data = await res.json();
      const importedBlocks = recordMapToBlocks(data.recordMap, pageId);

      if (importedBlocks.length === 0) {
        throw new Error("There’s no text on this page. Databases and embeds can’t be moved.");
      }

      setBlocks(importedBlocks);
      setPhase("ready");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The page couldn’t be opened. Check that it’s published, then try again.");
      setPhase("error");
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) handleImport(url.trim());
  };

  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text/plain").trim();
    if (pasted && (pasted.includes("notion.so") || pasted.includes("notion.site"))) {
      e.preventDefault();
      setUrl(pasted);
      handleImport(pasted);
    }
  }, [handleImport]);

  const handleReset = () => {
    setBlocks([]);
    setPhase("idle");
    setErrorMessage("");
    setUrl("");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <div className="converter" data-phase={phase}>
      <div role="alert">{phase === "error" && <p className="converter-error">{errorMessage}</p>}</div>

      {(phase === "idle" || phase === "error") && (
        <form onSubmit={handleSubmit} className="working brand-block">
          <h2 className="flex-1"><label htmlFor="notion-url">Paste a Notion link</label></h2>
          <div className="url-form">
            <input
              id="notion-url"
              ref={inputRef}
              type="text"
              inputMode="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onPaste={handlePaste}
              placeholder="notion.site/Your-page"
            />
            <button type="submit" className="btn">Get page</button>
          </div>
        </form>
      )}

      {phase === "processing" && (
        <div className="working brand-block"><h2 role="status">Getting your page</h2></div>
      )}

      {phase === "ready" && blocks.length > 0 && (
        <ResultPreview blocks={blocks} formatSlug={formatSlug} onReset={handleReset} />
      )}
    </div>
  );
}
