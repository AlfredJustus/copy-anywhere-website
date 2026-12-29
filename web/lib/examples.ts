/** Example inputs shown on the site. `markdown` is what the converter turns into the "after" side. */
export const EXAMPLES = {
  chat: {
    heading: "An answer from an AI chat",
    before: "Pasted without Copy Anywhere",
    image: null,
    markdown: String.raw`## Bayes’ theorem

It turns \(P(B \mid A)\) into \(P(A \mid B)\):

\[ P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)} \]

If 1% of people are ill, a test that finds 99% of them with 5% false alarms is right about a positive result only **17%** of the time.`,
  },
  slide: {
    heading: "A screenshot of a slide",
    before: "The screenshot",
    image: { src: "/slide.png", alt: "Lecture slide about the simple pendulum, with an equation and a table", width: 1200, height: 900 },
    markdown: String.raw`## The simple pendulum

For small swings, the period depends only on the length $L$ and gravity $g$:

$$T = 2\pi \sqrt{\frac{L}{g}}$$

Measured with $g = 9.81$ m/s².

| Length | Period |
|---|---|
| 0.25 m | 1.00 s |
| 0.50 m | 1.42 s |
| 1.00 m | 2.01 s |`,
  },
  pdf: {
    heading: "A page from a PDF",
    before: "The PDF page",
    image: { src: "/examples/binary-search.png", alt: "PDF page about binary search, with an equation and Python code", width: 1200, height: 899 },
    markdown: [
      "## Binary search",
      "Each step halves a **sorted** list, so finding one of $n$ items takes at most:",
      String.raw`$$S(n) = \lceil \log_2(n + 1) \rceil$$`,
      "```python\nwhile low <= high:\n    mid = (low + high) // 2\n    if items[mid] == target:\n        return mid\n    if items[mid] < target:\n        low = mid + 1\n    else:\n        high = mid - 1\n```",
    ].join("\n\n"),
  },
} as const;

export type ExampleId = keyof typeof EXAMPLES;

/** Sent by an example's button, picked up by the converter on the same page. */
export const EXAMPLE_EVENT = "copy-anywhere:example";
