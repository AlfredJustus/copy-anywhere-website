import type { PageViewport, PDFPageProxy } from "pdfjs-dist";

type Rating = { number: string; title: string; stars: string };
const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

// A PDF can map both filled and hollow glyphs to the same character (⋆).
// Locate the run using the text layer, then sample its centers on the rendered page.
export async function readRatings(page: PDFPageProxy, viewport: PageViewport, ctx: CanvasRenderingContext2D) {
  const ratings: Rating[] = [];
  if (viewport.rotation !== 0) return ratings;
  const { items } = await page.getTextContent();
  let heading: { number: string; title: string; y: number } | undefined;
  for (const item of items) {
    if (!("str" in item)) continue;
    const [x, y] = viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
    const match = /^(\d+)\.\s+(.+)/.exec(item.str);
    if (match) heading = { number: match[1], title: words(match[2]), y };
    if (!heading || heading.title.length < 6 || Math.abs(heading.y - y) > 2 ||
        !/^[★☆⋆]{3,5}$/.test(item.str) || item.transform[0] <= 0) continue;

    const step = item.width * viewport.scale / item.str.length;
    const height = item.height * viewport.scale;
    if (step < 9 || step < height * 0.7 || step > height * 1.2) continue;
    let stars = "";
    for (let i = 0; i < item.str.length; i++) {
      const cx = Math.floor(x + (i + 0.5) * step);
      const cy = Math.floor(y - 0.35 * height);
      const { data } = ctx.getImageData(cx - 1, cy - 1, 3, 3);
      let ink = 0;
      for (let p = 0; p < data.length; p += 4) if (data[p] < 128) ink++;
      stars += ink >= 8 ? "★" : ink <= 1 ? "☆" : "?";
    }
    if (/^★+☆*$/.test(stars)) ratings.push({ number: heading.number, title: heading.title, stars });
    heading = undefined;
  }
  return ratings;
}

// Match by heading, never by order. Keep the printed number as part of the
// heading so intervening equations cannot restart the list at one.
export function restoreRatings(markdown: string, ratings: Rating[]) {
  if (!ratings.length) return markdown;
  return markdown.replace(/^([ \t#]*)(\*{0,2})\d+\.[ \t]+(\S.*)\(([^()\n]+)\)(\*{0,2})[ \t]*$/gm,
    (line, prefix, bold, title, symbols, end) => {
      if (!/[★☆⋆]|\\(?:bigstar|star)\b/.test(symbols)) return line;
      const key = words(title);
      const matches = ratings.filter(r => key.startsWith(r.title));
      if (matches.length !== 1) return line;
      const { number, stars } = matches[0];
      const label = bold ? bold + number + "." : "**" + number + ".**";
      return prefix + label + " " + title.trimEnd() + " (" + stars + ")" + end;
    });
}
