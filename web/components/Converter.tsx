"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LogoScrap, Scraps, Sheet } from "@/components/Paper";
import { ResultPreview } from "@/components/ResultPreview";
import { parseHtmlToBlocks } from "@/lib/parity/htmlParser";
import { markdownToBlocks } from "@/lib/markdown";
import { ocrImage, readFileAsBase64, checkQuota } from "@/lib/ocr";
import { EXAMPLES, EXAMPLE_EVENT, type ExampleId } from "@/lib/examples";
import { MODELS, type FormatSlug, type ModelSlug } from "@/lib/config/models";

type Phase = "idle" | "processing" | "ready";
type InputSource = "clipboard" | "pdf" | "image" | "example";

interface ConverterProps {
  formatSlug?: FormatSlug;
  /** What this page is about. Every page still accepts text, images and PDFs, except that PDFs can't be turned into PDFs. */
  source?: "any" | "text" | "pdf" | "image";
  /** The app people copy from, for source="text". */
  from?: ModelSlug;
  autoFocus?: boolean;
}

const COARSE = "(pointer: coarse)";
const subscribeCoarse = (onChange: () => void) => {
  const query = matchMedia(COARSE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const never = () => () => {};

const isTypingElsewhere = (target: EventTarget | null, own: HTMLElement | null) => {
  if (!(target instanceof HTMLElement) || target === own) return false;
  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable || target.tagName === "MATH-FIELD";
};

export function Converter({ formatSlug, source = "any", from = "chatgpt", autoFocus = false }: ConverterProps) {
  const acceptsPdf = formatSlug !== "pdf";
  const wantsImage = source === "image" || !acceptsPdf;
  const [blocks, setBlocks] = useState<any[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [inputSource, setInputSource] = useState<InputSource>("clipboard");
  const [status, setStatus] = useState({ text: "", done: 0 });
  const [error, setError] = useState("");
  const [typed, setTyped] = useState("");
  const [dragOver, setDragOver] = useState<false | "box" | "page">(false);

  const touch = useSyncExternalStore(subscribeCoarse, () => matchMedia(COARSE).matches, () => false);
  const pasteKey = useSyncExternalStore(never, () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘V" : "Ctrl+V"), () => "");

  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  /** Goes up when a conversion starts or is cancelled, so late results are dropped. */
  const runRef = useRef(0);

  const reset = useCallback(() => {
    runRef.current += 1;
    setBlocks([]);
    setPhase("idle");
    setError("");
    setTyped("");
  }, []);

  const fail = useCallback((message: string) => {
    runRef.current += 1;
    setError(message);
    setPhase("idle");
  }, []);

  const start = useCallback((from: InputSource, text: string) => {
    setInputSource(from);
    setError("");
    setStatus({ text, done: 0 });
    setPhase("processing");
    return ++runRef.current;
  }, []);

  const finish = useCallback((result: any[]) => {
    setBlocks(result);
    setTyped("");
    setPhase("ready");
  }, []);

  const convertText = useCallback((html: string, plain: string) => {
    if (!html && !plain.trim()) return fail("Your clipboard is empty. Copy something first, then paste it here.");
    let result: any[] | null = null;
    try {
      if (html) result = parseHtmlToBlocks(html);
      if (!result?.length) result = markdownToBlocks(plain);
    } catch (e) {
      console.error("[Copy Anywhere] Conversion failed:", e);
    }
    if (!result?.length) return fail("There was nothing to convert in what you pasted. Try copying it again.");
    runRef.current += 1;
    setInputSource("clipboard");
    setError("");
    finish(result);
  }, [fail, finish]);

  const convertImage = useCallback(async (file: File) => {
    const run = start("image", "Reading your image");
    try {
      const quota = await checkQuota();
      if (run !== runRef.current) return;
      if (quota.remainingImage <= 0) return fail("You’ve used today’s 5 images. The limit resets at midnight UTC.");
      const base64 = await readFileAsBase64(file);
      setStatus({ text: "Reading your image", done: 0.4 });
      const markdown = await ocrImage(base64, "image");
      if (run !== runRef.current) return;
      if (!markdown.trim()) return fail("No text was found in this image. Try a sharper or larger one.");
      finish(markdownToBlocks(markdown));
    } catch (e) {
      if (run === runRef.current) fail(e instanceof Error ? e.message : "The image couldn’t be read. Try again.");
    }
  }, [fail, finish, start]);

  const convertPdf = useCallback(async (file: File) => {
    const run = start("pdf", "Opening your PDF");
    try {
      const quota = await checkQuota();
      if (run !== runRef.current) return;
      if (quota.remainingPdf <= 0) return fail("You’ve used today’s 2 PDFs. The limit resets at midnight UTC.");

      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc =
        "https://unpkg.com/pdfjs-dist@5.5.207/legacy/build/pdf.worker.min.mjs";
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const total = pdf.numPages;
      if (run !== runRef.current) return;
      if (total > 10) return fail(`This PDF has ${total} pages. The limit is 10, so split it and add one part at a time.`);

      // Read each page as soon as it is drawn, so drawing and network time overlap.
      let read = 0;
      const pages: Promise<string>[] = [];
      for (let i = 1; i <= total; i += 1) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Your browser couldn’t draw this PDF.");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        if (run !== runRef.current) return;
        pages.push(ocrImage(canvas.toDataURL("image/png").split(",")[1], "pdf", i).then((markdown) => {
          read += 1;
          if (run === runRef.current) setStatus({ text: `Read ${read} of ${total} ${total === 1 ? "page" : "pages"}`, done: 0.2 + 0.8 * (read / total) });
          return markdown;
        }));
        if (read === 0) setStatus({ text: total === 1 ? "Reading your PDF" : `Reading ${total} pages`, done: 0.2 * (i / total) });
      }

      const markdown = (await Promise.all(pages))
        .map((text) => (text || "").trim().replace(/(?:^|\n)[ \t]*\\?<div\s+align=["']center["']>\s*\d{1,4}\s*\\?<\/div>$/i, ""))
        .filter(Boolean)
        .join("\n\n")
        .replace(/^\s*Page\s+\d+\s*$/gim, "")
        .replace(/^\s*\d{1,4}\s*$/gm, "")
        .trim();
      if (run !== runRef.current) return;
      if (!markdown) return fail("No text was found in this PDF.");
      finish(markdownToBlocks(markdown));
    } catch (e) {
      if (run === runRef.current) fail(e instanceof Error ? e.message : "The PDF couldn’t be read. Try again.");
    }
  }, [fail, finish, start]);

  const convertFile = useCallback((file: File) => {
    if (file.type === "application/pdf") {
      if (acceptsPdf) return convertPdf(file);
      return fail(`“${file.name}” is already a PDF. Add text or an image instead.`);
    }
    if (file.type.startsWith("image/")) return convertImage(file);
    fail(`“${file.name}” isn’t ${acceptsPdf ? "a PDF or image" : "an image"}. Open it, copy the text and paste that instead.`);
  }, [acceptsPdf, convertImage, convertPdf, fail]);

  // Paste works anywhere on the page
  useEffect(() => {
    if (phase !== "idle") return;
    const onPaste = (e: ClipboardEvent) => {
      if (isTypingElsewhere(e.target, textRef.current) || !e.clipboardData) return;
      e.preventDefault();
      const file = e.clipboardData.files[0];
      if (file) return void convertFile(file);
      convertText(e.clipboardData.getData("text/html"), e.clipboardData.getData("text/plain"));
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [phase, convertFile, convertText]);

  // So does dropping a file
  useEffect(() => {
    if (phase === "processing") return;
    let depth = 0;
    // The drop box reacts by itself. When it is out of view, the whole window says where to drop.
    const dropBoxVisible = () => {
      const box = dropRef.current?.getBoundingClientRect();
      return !!box && box.bottom > 120 && box.top < innerHeight - 120;
    };
    const hasFile = (e: DragEvent) => !!e.dataTransfer?.types.includes("Files");
    const onEnter = (e: DragEvent) => { if (hasFile(e)) { e.preventDefault(); depth += 1; if (depth === 1) setDragOver(dropBoxVisible() ? "box" : "page"); } };
    const onLeave = (e: DragEvent) => { if (hasFile(e) && --depth <= 0) { depth = 0; setDragOver(false); } };
    const onOver = (e: DragEvent) => { if (hasFile(e)) e.preventDefault(); };
    const onDrop = (e: DragEvent) => {
      if (!hasFile(e)) return;
      e.preventDefault();
      depth = 0;
      setDragOver(false);
      const file = e.dataTransfer?.files[0];
      if (file) convertFile(file);
    };
    document.addEventListener("dragenter", onEnter);
    document.addEventListener("dragleave", onLeave);
    document.addEventListener("dragover", onOver);
    document.addEventListener("drop", onDrop);
    return () => {
      document.removeEventListener("dragenter", onEnter);
      document.removeEventListener("dragleave", onLeave);
      document.removeEventListener("dragover", onOver);
      document.removeEventListener("drop", onDrop);
    };
  }, [phase, convertFile]);

  useEffect(() => {
    const onExample = (e: Event) => {
      const example = EXAMPLES[(e as CustomEvent<ExampleId>).detail];
      if (!example) return;
      runRef.current += 1;
      setInputSource("example");
      setError("");
      finish(markdownToBlocks(example.markdown));
    };
    window.addEventListener(EXAMPLE_EVENT, onExample);
    window.addEventListener("site-header:logo-click", reset);
    return () => {
      window.removeEventListener(EXAMPLE_EVENT, onExample);
      window.removeEventListener("site-header:logo-click", reset);
    };
  }, [finish, reset]);

  useEffect(() => {
    if (autoFocus && !matchMedia(COARSE).matches) textRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const pasteFromButton = async () => {
    if (typed.trim()) return convertText("", typed);
    try {
      let html = "", plain = "", image: File | null = null;
      for (const item of await navigator.clipboard.read()) {
        const imageType = item.types.find((t) => t.startsWith("image/"));
        if (item.types.includes("text/html")) html = await (await item.getType("text/html")).text();
        if (item.types.includes("text/plain")) plain = await (await item.getType("text/plain")).text();
        if (imageType) image = new File([await item.getType(imageType)], "image", { type: imageType });
      }
      if (image && !plain) await convertImage(image);
      else convertText(html, plain);
    } catch {
      fail(touch ? "Paste was blocked. Press and hold in the green box, then choose Paste." : `Paste was blocked. Press ${pasteKey} instead.`);
      textRef.current?.focus();
    }
  };

  const pasteLabel = source === "text" ? `Paste from ${MODELS[from].label}` : source === "image" ? "Paste an image" : "Paste text or an image";
  const fileLabel = `${touch ? "Upload" : "Drop"} ${wantsImage ? "an image" : "a PDF"}`;

  return (
    <div className="converter" data-phase={phase}>
      {dragOver === "page" && <div className="drop-overlay">{acceptsPdf ? "Drop your PDF or image" : "Drop your image"}</div>}

      <div role="alert">{error && <p className="converter-error">{error}</p>}</div>

      {phase === "idle" && (
        <div className="halves">
          {source !== "pdf" && (
            <div className="half half-paste" onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) textRef.current?.focus(); }}>
              <textarea
                ref={textRef}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={pasteLabel}
                aria-label={pasteLabel}
                spellCheck={false}
              />
              {source === "any" && <Scraps />}
              {source === "text" && <LogoScrap logo={MODELS[from].logo} />}
              <button type="button" className="btn" onClick={pasteFromButton}>
                {typed.trim() ? "Convert" : <>Paste {!touch && pasteKey && <kbd>{pasteKey}</kbd>}</>}
              </button>
            </div>
          )}
          {source !== "text" && (
            <div ref={dropRef} className={`half half-file${dragOver ? " is-dragging" : ""}`} onClick={() => fileRef.current?.click()}>
              <h2>{dragOver ? "Drop it here" : fileLabel}</h2>
              <Sheet kind={wantsImage ? "image" : "pdf"} />
              <button type="button" className="btn btn-brand" onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}>
                Choose file
              </button>
              <input
                ref={fileRef}
                type="file"
                accept={acceptsPdf ? "application/pdf,image/*" : "image/*"}
                hidden
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) convertFile(file);
                }}
              />
            </div>
          )}
        </div>
      )}

      {phase === "processing" && (
        <div className="working brand-block">
          <div role="status">
            <h2>{status.text}</h2>
            <div className="bar"><i style={{ width: `${Math.max(status.done, 0.04) * 100}%` }} /></div>
          </div>
          <button type="button" className="btn-plain" onClick={reset}>Cancel</button>
        </div>
      )}

      {phase === "ready" && (
        <ResultPreview blocks={blocks} formatSlug={formatSlug} onReset={reset} inputSource={inputSource} />
      )}
    </div>
  );
}
