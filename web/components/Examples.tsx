import type { ReactNode } from "react";
import Image from "next/image";
import { AppLogo } from "@/components/Apps";
import { NotionSeshPreview } from "@/components/NotionSeshPreview";
import { TryExample } from "@/components/TryExample";
import { EXAMPLES, type ExampleId } from "@/lib/examples";
import type { FormatSlug } from "@/lib/config/models";
import { FORMAT_NAME } from "@/lib/pageContent";
import { markdownToBlocks } from "@/lib/markdown";

/** The text as it looks when nothing converts it: headings survive, LaTeX stays as source. */
function RawText({ markdown }: { markdown: string }) {
  return markdown.split("\n\n").map((part) =>
    part.startsWith("## ") ? <h3 key={part}>{part.slice(3)}</h3> : <p key={part}>{part.replaceAll("**", "")}</p>
  );
}

interface ExampleProps {
  id: ExampleId;
  before?: string;
  after?: ReactNode;
  /** Writes the "after" caption for pages about one destination. */
  format?: FormatSlug;
}

export function Example({ id, before, after = "What you paste", format }: ExampleProps) {
  const example = EXAMPLES[id];
  // The "after" side is real converter output, so it can't promise more than the tool does.
  const blocks = markdownToBlocks(example.markdown);
  return (
    <div className="example">
      <div className="pair">
        <figure>
          {example.image
            ? <div className="before image"><Image {...example.image} alt={example.image.alt} /></div>
            : <div className="before"><RawText markdown={example.markdown} /></div>}
          <figcaption>{before ?? example.before}</figcaption>
        </figure>
        <figure>
          <div className="after brand-block"><NotionSeshPreview blocks={blocks} /></div>
          <figcaption>
            {format ? <><AppLogo format={format} /> {format === "pdf" ? "What goes into the PDF" : `What you paste into ${FORMAT_NAME[format]}`}</> : after}
          </figcaption>
        </figure>
      </div>
      <TryExample id={id} />
    </div>
  );
}
