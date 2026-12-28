import { jsonToNotionBlocks, parseMarkdownToBlocks } from "@/lib/parity/blockFactory";

/**
 * The Markdown parser reads $…$ but not \(…\), which is how ChatGPT writes inline equations.
 * Code is matched first so that its backslashes stay as they are.
 */
const CODE_OR_INLINE_MATH = /```[\s\S]*?(?:```|$)|`[^`\n]*`|\\\(\s*([^\n]+?)\s*\\\)/g;

/** A boxed array, {|l|l|} with \hline. Matrices have no outer lines, so they never match. */
const CODE_OR_BOXED_ARRAY =
  /```[\s\S]*?(?:```|$)|\$\$\s*\\begin\{(array|tabular)\}\{(\|[^{}]*\|)\}([\s\S]*?)\\end\{\1\}\s*\$\$/g;

function tableCell(source: string): string {
  const cell = source.trim();
  const text = cell.replace(/\\(?:text|textbf|mathbf|textrm|mathrm)\{([^{}]*)\}/g, "$1").trim();
  // Words and plain numbers become text. Anything still using LaTeX stays an equation.
  if (/^\d[\d.,]*(\s.*)?$/.test(text) && !/[\\^_{}]/.test(text)) return text.replaceAll("|", "\\|");
  if (/^\\(?:text|textbf|textrm)\{[^{}]*\}$/.test(cell) || !text) return text.replaceAll("|", "\\|");
  return `$${cell.replaceAll("|", "\\vert ")}$`;
}

/** The reading service returns some tables as one LaTeX equation. Turn those back into tables. */
function boxedArrayToTable(match: string, _env?: string, columns?: string, body?: string): string {
  if (!columns || !body || !body.includes("\\hline") || /\\(begin|multicolumn|multirow|cline)/.test(body)) return match;
  const rows = body
    .replaceAll("\\hline", "")
    .split("\\\\")
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row) => row.split(/(?<!\\)&/).map(tableCell));
  const width = columns.replace(/[^lcr]/g, "").length;
  if (rows.length < 2 || rows.some((row) => row.length !== width)) return match;
  const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
  return `\n\n${[line(rows[0]), line(rows[0].map(() => "---")), ...rows.slice(1).map(line)].join("\n")}\n\n`;
}

export function markdownToBlocks(markdown: string) {
  const text = markdown
    .replace(CODE_OR_INLINE_MATH, (match, math?: string) => (math ? `$${math}$` : match))
    .replace(CODE_OR_BOXED_ARRAY, boxedArrayToTable);
  return jsonToNotionBlocks(parseMarkdownToBlocks(text));
}
