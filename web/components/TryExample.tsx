"use client";

import { EXAMPLES, EXAMPLE_EVENT, type ExampleId } from "@/lib/examples";

export function TryExample({ id }: { id: ExampleId }) {
  return (
    <button
      type="button"
      className="btn-plain"
      aria-label={`Try this example: ${EXAMPLES[id].heading}`}
      onClick={() => window.dispatchEvent(new CustomEvent(EXAMPLE_EVENT, { detail: id }))}
    >
      Try this example
    </button>
  );
}
