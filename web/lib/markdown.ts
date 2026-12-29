import katex from "katex";
import { jsonToNotionBlocks, parseMarkdownToBlocks, parseRichText } from "@/lib/parity/blockFactory";
import { prepareMarkdown, validateEquations } from "@/lib/parity/ocr-markdown";

export function markdownToBlocks(markdown: string) {
  const parsed = parseMarkdownToBlocks(prepareMarkdown(markdown));
  const blocks = jsonToNotionBlocks(parsed);
  return validateEquations(blocks, katex, parseRichText);
}
