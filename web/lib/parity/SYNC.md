# Sync the clipboard parser

Run these commands from `web/`. The default source is the sibling checkout
`../../Chrome Extensions/copy-anywhere-main`. Set `COPY_ANYWHERE_EXTENSION` to
the absolute path of another checkout when needed. Sync reads the current
working tree, including any local edits.

```sh
npm run sync:parser
npm run sync:parser -- --check
npm run build
```

Commit the generated files with the website. Building and serving the site only
requires this repo. The check compares the generated code without writing and
fails if the mirror is stale. If a source boundary changes, update the named
sections in `scripts/sync-parser.mjs` before regenerating. Generation trims
trailing whitespace and removes the unused `_` binding in catch clauses.

| Generated file | Extension sources | Website adaptations |
| --- | --- | --- |
| `ocr-markdown.js` | `utils/ocr-markdown.js` | Same Markdown cleanup and validation as Snip. Each client passes its own KaTeX and rich-text parser. |
| `htmlParser.js` | `utils/tex-commands.js`, `math-utils.js`, `math-dom.js`, `html-parser.js` | The classic scripts share a module-local namespace. Only the HTML parser is exported. |
| `clipboardSerialize.js` | Table normalization, numbering, block access, Markdown and Notion helpers in `content.js` | Imports UUID and rich text helpers from the website's `blockFactory.ts`. |
| `htmlClipboard.js` | `utils/html-clipboard.js` | Imports the existing MathJax CDN loader and common PDF/Docs helpers from `mathRender.ts`. Exposes the list marker formatter for preview. The site passes `nativeMath` where the destination is Google Docs. |

The browser converter receives pasted HTML. It cannot read the original page's
live selection, styles or shadow roots. Clipboard event handling stays in the
extension. The website keeps its TypeScript block factory and LaTeX export. For an OCR-only
change, run `npm run sync:parser -- --ocr-only` and `npm run sync:parser -- --ocr-only --check`.
Run `npm run sync` in Snip to pull the same module. The website and Snip both
prepare Markdown before building blocks, then validate all parsed equations,
including table cells, before preview or copy. Unsupported expressions retain
their original source as editable code.

## Exercise the converter

With Chrome installed, install the extension test dependencies once and start
the local production build.

```sh
npm --prefix "${COPY_ANYWHERE_EXTENSION:-../../Chrome Extensions/copy-anywhere-main}/tests/parser" ci
npm run start -- --hostname 127.0.0.1 --port 3000
```

In another terminal, from `web/`, run `npm run test:parser`. Specify `PORT` if
needed. The test loads the home and ChatGPT-to-Markdown pages in headless Chrome,
injects a paste, checks preview content, clicks the copy buttons, and inspects
the resulting Markdown, Notion and Google Docs data. It supplies the extension's
local MathJax bundle and captures copy events without writing to the OS clipboard.
Use the extension's own browser tests for native clipboard behavior.
