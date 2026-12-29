"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useRef } from "react";
import { MathLiveField } from "@/components/MathLiveField";
import { BlockFactory } from "@/lib/parity/blockFactory";
import { buildNotionPayload, blocksToMarkdown, getBlockData } from "@/lib/parity/serialize";
import { buildClipboardHtmlFromBlocks } from "@/lib/parity/htmlClipboard";
import { PASTE_DESTINATIONS, type FormatSlug } from "@/lib/config/models";

const sanitizeLatex = (s: string) => s;

interface EquationEditorProps {
  formatSlug?: FormatSlug;
}

export function EquationEditor({ formatSlug }: EquationEditorProps) {
  const [latex, setLatex] = useState("");
  const [copiedLatex, setCopiedLatex] = useState(false);
  const [copiedAnywhere, setCopiedAnywhere] = useState(false);
  const latexTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const anywhereTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const editorRef = useRef<HTMLDivElement>(null);

  /** Read LaTeX directly from the math-field DOM element as source of truth */
  const getRawLatex = (): string => {
    const mf = editorRef.current?.querySelector("math-field") as any;
    if (mf?.getValue) return mf.getValue("latex") ?? "";
    if (mf?.value) return mf.value;
    return latex;
  };

  /** Strip \; thick spaces from math (artifact of mathModeSpace UX), preserve spaces inside \text{} */
  const getCleanLatex = (): string => {
    const raw = getRawLatex();
    // Strip \; outside \text{} blocks
    let cleaned = raw.replace(/(\\text\{[^}]*\})|\\;/g, (match, textBlock) => {
      if (textBlock) return textBlock;
      return "";
    });
    // Remove empty groups left behind: ^{} or _{}
    cleaned = cleaned.replace(/[\^_]\{\}/g, "");
    return cleaned;
  };

  const flashLatex = () => {
    clearTimeout(latexTimer.current);
    setCopiedLatex(true);
    latexTimer.current = setTimeout(() => setCopiedLatex(false), 2000);
  };

  const flashAnywhere = () => {
    clearTimeout(anywhereTimer.current);
    setCopiedAnywhere(true);
    anywhereTimer.current = setTimeout(() => setCopiedAnywhere(false), 2000);
  };

  const handleCopyLatex = async () => {
    const val = getCleanLatex();
    if (!val.trim()) return;
    await navigator.clipboard.writeText(val);
    flashLatex();
  };

  const handleCopyAnywhere = async () => {
    const val = getCleanLatex();
    if (!val.trim()) return;
    try {
      const block = BlockFactory.math(val);
      const blocks = [block];

      const needNotion = !formatSlug || formatSlug === "notion";
      const needHtml = !formatSlug || formatSlug === "google-docs";

      const notionPayload = needNotion ? buildNotionPayload(blocks) : null;
      const md = blocksToMarkdown(blocks);
      const html = needHtml
        ? await buildClipboardHtmlFromBlocks(blocks, getBlockData, sanitizeLatex, { nativeMath: formatSlug === "google-docs" })
        : null;

      const listener = (e: Event) => {
        const ce = e as ClipboardEvent;
        ce.preventDefault();
        ce.stopImmediatePropagation();
        if (notionPayload) ce.clipboardData?.setData("text/_notion-blocks-v3-production", notionPayload);
        if (html) ce.clipboardData?.setData("text/html", html);
        ce.clipboardData?.setData("text/plain", md);
        ce.clipboardData?.setData("text/markdown", md);
      };
      document.addEventListener("copy", listener, true);
      try {
        document.execCommand("copy");
        flashAnywhere();
      } finally {
        document.removeEventListener("copy", listener, true);
      }
    } catch { /* */ }
  };

  const destination = formatSlug && PASTE_DESTINATIONS[formatSlug];
  const empty = !latex.trim();

  return (
    <div>
      <div ref={editorRef}>
        <MathLiveField value={latex} onChange={setLatex} className="equation-editor-wrap" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" className="btn btn-brand" onClick={handleCopyAnywhere} disabled={empty} aria-live="polite">
          {copiedAnywhere ? `Copied. Now paste it${destination ? ` in ${destination}` : ""}.` : destination ? `Copy for ${destination}` : "Copy equation"}
        </button>
        <button type="button" className="btn-plain" onClick={handleCopyLatex} disabled={empty} aria-live="polite">
          {copiedLatex ? "LaTeX copied" : "Copy LaTeX"}
        </button>
      </div>
    </div>
  );
}
