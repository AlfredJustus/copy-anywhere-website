"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { NotionSeshPreview } from "@/components/NotionSeshPreview";
import { LogoIcon } from "@/components/LogoIcon";
import { blocksToMarkdown, buildNotionPayload, getBlockData } from "@/lib/parity/serialize";
import { buildClipboardHtmlFromBlocks } from "@/lib/parity/htmlClipboard";
import { usePrecomputedHtml } from "@/components/usePrecomputedHtml";
import { FORMATS, PASTE_DESTINATIONS, type FormatSlug } from "@/lib/config/models";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { renderPdfBlob, downloadBlob, type PdfProgress } from "@/lib/pdf/renderPdf";

const sanitizeLatex = (s: string) => s;

/* ── Clipboard helper ─────────────────────────────────── */

interface CopyResult {
  ok: boolean;
  wrote: Record<string, boolean>;
}

function tryCopy(types: Record<string, string>): CopyResult {
  const wrote: Record<string, boolean> = {};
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
      wrote[mime] = cd.getData(mime) !== "";
    }
  };
  document.addEventListener("copy", listener, true);
  let ok = false;
  try {
    ok = document.execCommand("copy") && cdAvailable;
  } finally {
    document.removeEventListener("copy", listener, true);
  }
  return { ok, wrote };
}

type CopyFeedback = null
  | { status: "success" }
  | { status: "partial"; message: string }
  | { status: "failed" };

const FORMAT_LOGOS: { key: FormatSlug; logo: string }[] = [
  { key: "notion", logo: FORMATS.notion.logo },
  { key: "markdown", logo: FORMATS.markdown.logo },
  { key: "google-docs", logo: FORMATS["google-docs"].logo },
];

const PROGRESS_LABELS: Record<PdfProgress, string> = {
  preparing: "Preparing your PDF",
  generating: "Making your PDF",
};

interface ResultPreviewProps {
  blocks: any[];
  formatSlug?: FormatSlug;
  onReset: () => void;
  sourceHtml?: string;
  inputSource?: string;
}

function deriveTitle(blocks: any[]): string {
  for (const block of blocks) {
    const data = getBlockData(block);
    if (data.type === "header" || data.type === "sub_header" || data.type === "sub_sub_header") {
      const text = data.title?.[0]?.[0];
      if (text && typeof text === "string" && text.trim()) return text.trim();
    }
  }
  return "Copy Anywhere";
}

export function ResultPreview({ blocks, formatSlug, onReset, sourceHtml, inputSource }: ResultPreviewProps) {
  const isPdfMode = formatSlug === "pdf";
  const forDocs = formatSlug === "google-docs";
  const precomputed = usePrecomputedHtml(blocks, forDocs);
  const precomputedDocs = usePrecomputedHtml(blocks, true);

  const defaultTitle = useMemo(() => deriveTitle(blocks), [blocks]);
  const [pdfTitle, setPdfTitle] = useState(defaultTitle);
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback>(null);
  const [pdfState, setPdfState] = useState<"idle" | "generating" | "done" | "error">("idle");
  const [pdfProgress, setPdfProgress] = useState<PdfProgress>("preparing");
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  // In standard mode: "blocks" = normal preview, "pdf" = inline PDF viewer
  const [viewMode, setViewMode] = useState<"blocks" | "pdf">(isPdfMode ? "pdf" : "blocks");
  const [shareState, setShareState] = useState<"idle" | "sharing" | "shared">("idle");
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copiedFormat, setCopiedFormat] = useState<FormatSlug | null>(null);
  const copiedFormatTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerRef.current?.scrollIntoView({ block: "start" });
  }, []);

  // Revoke blob URL on unmount
  useEffect(() => {
    return () => {
      if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
    };
  }, [pdfBlobUrl]);

  // Update blob URL when title changes (so PDF viewer shows the new filename)
  useEffect(() => {
    if (!pdfBlob || pdfState !== "done") return;
    const file = new File([pdfBlob], `${pdfTitle || "Copy Anywhere"}.pdf`, { type: "application/pdf" });
    const url = URL.createObjectURL(file);
    setPdfBlobUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  }, [pdfTitle, pdfBlob, pdfState]);

  const generatePdf = useCallback(async () => {
    if (pdfState === "generating") return;
    setPdfState("generating");
    setPdfProgress("preparing");
    setPdfError(null);

    if (pdfBlobUrl) {
      URL.revokeObjectURL(pdfBlobUrl);
      setPdfBlobUrl(null);
    }

    try {
      const blob = await renderPdfBlob(blocks, (step) => setPdfProgress(step));
      const file = new File([blob], `${pdfTitle || "Copy Anywhere"}.pdf`, { type: "application/pdf" });
      const url = URL.createObjectURL(file);
      setPdfBlob(blob);
      setPdfBlobUrl(url);
      setPdfState("done");
    } catch (err) {
      console.error("[Copy Anywhere] PDF generation failed:", err);
      setPdfError(err instanceof Error ? err.message : "PDF generation failed");
      setPdfState("error");
    }
  }, [blocks, pdfBlobUrl, pdfState]);

  // Auto-generate PDF when in PDF mode
  useEffect(() => {
    if (isPdfMode && blocks.length > 0 && pdfState === "idle") {
      generatePdf();
    }
  }, [isPdfMode, blocks, pdfState, generatePdf]);

  const flash = (fb: CopyFeedback, ms = 6000) => {
    clearTimeout(feedbackTimer.current);
    setCopyFeedback(fb);
    feedbackTimer.current = setTimeout(() => setCopyFeedback(null), ms);
  };

  const handleCopy = async () => {
    try {
      const needNotion = !formatSlug || formatSlug === "notion";
      const needHtml = !formatSlug || formatSlug === "google-docs";

      const notionPayload = needNotion ? buildNotionPayload(blocks) : null;
      const md = blocksToMarkdown(blocks);
      const html = needHtml
        ? (precomputed.html ?? await buildClipboardHtmlFromBlocks(blocks, getBlockData, sanitizeLatex, { nativeMath: forDocs }))
        : null;

      const types: Record<string, string> = { "text/plain": md, "text/markdown": md };
      if (notionPayload) types["text/_notion-blocks-v3-production"] = notionPayload;
      if (html) types["text/html"] = html;

      const { ok, wrote } = tryCopy(types);

      if (!ok || !wrote["text/plain"]) {
        flash({ status: "failed" }, 3000);
      } else {
        const richFailed =
          (notionPayload && !wrote["text/_notion-blocks-v3-production"]) ||
          (html && !wrote["text/html"]);
        if (richFailed) {
          flash({ status: "partial", message: "Copied as plain text. Rich formatting did not copy." }, 3000);
        } else {
          flash({ status: "success" });
        }
      }
    } catch {
      flash({ status: "failed" }, 3000);
    }
  };

  const handleCopyFormat = async (fmt: FormatSlug) => {
    try {
      const md = blocksToMarkdown(blocks);
      const types: Record<string, string> = { "text/plain": md, "text/markdown": md };

      if (fmt === "notion") {
        types["text/_notion-blocks-v3-production"] = buildNotionPayload(blocks);
      } else if (fmt === "google-docs") {
        const html = precomputedDocs.html ?? await buildClipboardHtmlFromBlocks(blocks, getBlockData, sanitizeLatex, { nativeMath: true });
        if (html) types["text/html"] = html;
      }

      const { ok } = tryCopy(types);
      if (!ok) return flash({ status: "failed" }, 4000);
      clearTimeout(copiedFormatTimer.current);
      setCopyFeedback(null);
      setCopiedFormat(fmt);
      copiedFormatTimer.current = setTimeout(() => setCopiedFormat(null), 6000);
    } catch {
      flash({ status: "failed" }, 4000);
    }
  };

  const handlePdfDownload = () => {
    if (pdfBlob) {
      downloadBlob(pdfBlob, `${pdfTitle || "Copy Anywhere"}.pdf`);
    }
  };

  // Standard mode: switch to PDF view and generate if needed
  const handleSwitchToPdf = () => {
    setViewMode("pdf");
    if (pdfState === "idle") {
      generatePdf();
    }
  };

  const handleSwitchToBlocks = () => {
    setViewMode("blocks");
  };

  const handleReset = () => {
    setCopyFeedback(null);
    setPdfState("idle");
    setViewMode(isPdfMode ? "pdf" : "blocks");
    if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
    setPdfBlobUrl(null);
    setPdfBlob(null);
    setPdfError(null);
    onReset();
  };

  const handleShare = async () => {
    if (shareState === "sharing") return;
    setShareState("sharing");
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blocksJson: blocks,
          title: defaultTitle !== "Copy Anywhere" ? defaultTitle : null,
          inputSource,
        }),
      });
      const data = await res.json();
      if (data.id) {
        const url = `${window.location.origin}/s/${data.id}`;
        setShareUrl(url);
        await navigator.clipboard.writeText(url);
        setShareState("shared");
        setTimeout(() => setShareState("idle"), 3000);
      } else {
        setShareState("idle");
      }
    } catch {
      setShareState("idle");
    }
  };

  const showingPdf = isPdfMode || viewMode === "pdf";
  const destination = formatSlug ? PASTE_DESTINATIONS[formatSlug] : undefined;

  const heading = showingPdf
    ? pdfState === "done" ? "Your PDF is ready" : pdfState === "error" ? "The PDF couldn’t be made" : PROGRESS_LABELS[pdfProgress]
    : copyFeedback?.status === "failed" ? "Copying was blocked. Try again."
    : copyFeedback?.status === "partial" ? copyFeedback.message
    : copiedFormat ? `Copied. Now paste it in ${PASTE_DESTINATIONS[copiedFormat]}.`
    : destination ? (copyFeedback?.status === "success" ? `Copied. Now paste it in ${destination}.` : "Ready to copy")
    : "Where are you pasting it?";

  return (
    <div className="result" ref={containerRef}>
      <div className="result-bar brand-block">
        <h2 aria-live="polite">{heading}</h2>
        <div className="result-actions">
          {showingPdf ? (
            <div className="group">
              <label className="file-name">
                <span className="sr-only">File name</span>
                <input type="text" value={pdfTitle} onChange={(e) => setPdfTitle(e.target.value)} />
                .pdf
              </label>
              <button type="button" className="btn" onClick={handlePdfDownload} disabled={!pdfBlob}>Download</button>
            </div>
          ) : destination && formatSlug ? (
            <button type="button" className="btn" onClick={handleCopy}>
              <LogoIcon src={FORMATS[formatSlug].logo} alt="" size={20} shape="bare" />
              Copy for {destination}
            </button>
          ) : (
            <div className="group">
              {FORMAT_LOGOS.map(({ key, logo }) => (
                <button type="button" key={key} className="btn" onClick={() => handleCopyFormat(key)} aria-label={`Copy for ${PASTE_DESTINATIONS[key]}`}>
                  <LogoIcon src={logo} alt="" size={20} shape="bare" />
                  {PASTE_DESTINATIONS[key]}
                </button>
              ))}
            </div>
          )}
          {!formatSlug && (
            <button type="button" className="btn-plain" onClick={showingPdf ? handleSwitchToBlocks : handleSwitchToPdf}>
              {showingPdf ? "Copy instead" : "Save as PDF"}
            </button>
          )}
          <button type="button" className="btn-plain" onClick={handleReset}>Start over</button>
        </div>
      </div>

      {!showingPdf ? (
        <div className="result-body"><NotionSeshPreview blocks={blocks} /></div>
      ) : pdfState === "done" && pdfBlobUrl ? (
        <div className="result-body flush"><iframe src={`${pdfBlobUrl}#toolbar=0`} title="PDF preview" /></div>
      ) : (
        <div className="result-body">
          {pdfState === "error" ? (
            <>
              <p>{pdfError}</p>
              <button type="button" className="btn-plain" onClick={() => { setPdfState("idle"); generatePdf(); }}>Try again</button>
            </>
          ) : (
            <div className="pdf-wait">
              <div className="bar-moving" role="progressbar" aria-label="Making your PDF"><i /></div>
              <p>Typesetting your document. Longer ones take a little more time.</p>
            </div>
          )}
        </div>
      )}

      <div className="result-foot">
        <FeedbackWidget blocks={blocks} sourceHtml={sourceHtml} inputSource={inputSource} />
        {!showingPdf && (
          <button type="button" className="btn-plain" onClick={handleShare} disabled={shareState === "sharing"} aria-live="polite">
            {shareState === "shared" ? "Link copied. It works for 7 days." : shareState === "sharing" ? "Creating a link…" : "Share as a link"}
          </button>
        )}
      </div>
    </div>
  );
}
