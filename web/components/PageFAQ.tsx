export interface FAQItem {
  q: string;
  a: string;
}

export function PageFAQ({ items, heading = "Questions" }: { items: FAQItem[]; heading?: string }) {
  return (
    <section className="block">
      <h2>{heading}</h2>
      <div className="faq">
        {items.map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map(({ q, a }) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            })),
          }),
        }}
      />
    </section>
  );
}
