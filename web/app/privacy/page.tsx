import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy – Copy Anywhere",
  description:
    "How Copy Anywhere handles your data. No accounts, no tracking — your content stays in your browser.",
  alternates: { canonical: "/privacy" },
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="section-title text-xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Bullet({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3 items-start">
      <span className="mt-[10px] size-[5px] min-w-[5px] rounded-full bg-current" />
      <span>
        <strong className="font-semibold">{label}</strong> — {children}
      </span>
    </li>
  );
}

export default function PrivacyPage() {
  return (
    <main className="wrap page"><div className="legal flex max-w-[68ch] flex-col gap-10">
      {/* Title block */}
      <div className="flex flex-col gap-2">
        <h1>
          Privacy Policy
        </h1>
        <p className="text-sm text-muted-foreground">
          Last updated: 1 April 2026
        </p>
        <p className="mt-1">
          Copy Anywhere converts content between formats for Notion, Markdown,
          Google Docs, and PDF. This policy explains what data we process, why,
          and your rights.
        </p>
        <p>
          The Chrome extensions have{" "}
          <Link href="/privacy/extensions" className="underline underline-offset-2">
            their own policy
          </Link>
          .
        </p>
      </div>

      {/* TLDR card */}
      <div className="rounded-xl bg-muted px-6 py-5 flex flex-col gap-2">
        <p className="text-sm font-semibold">The short version</p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          We don&apos;t have accounts and don&apos;t store your content. Most
          processing happens in your browser. We use cookies for rate limiting
          and analytics (with your consent).
        </p>
      </div>

      {/* Sections */}
      <div className="flex flex-col gap-8">
        <Section title="Content you provide">
          <p>
            When you paste text, drop a PDF, upload an image, or enter a Notion
            URL, your content is processed as follows:
          </p>
          <ul className="flex flex-col gap-2.5">
            <Bullet label="Pasted text and clipboard data">
              processed entirely in your browser. Nothing is sent to our
              servers.
            </Bullet>
            <Bullet label="PDF and image uploads">
              page images are sent to our OCR service (hosted on Supabase) to
              extract text. The images are processed in memory and not stored.
            </Bullet>
            <Bullet label="PDF export">
              when you download content as PDF, the generated LaTeX source is
              sent to texlive.net for compilation. The source is not stored.
            </Bullet>
            <Bullet label="Notion page imports">
              the page ID from your URL is sent to the Notion API to retrieve
              publicly available content.
            </Bullet>
          </ul>
          <p>
            All conversion output remains in your browser until you explicitly
            copy or download it.
          </p>
        </Section>

        <Section title="Cookies">
          <p>
            We use a single first-party cookie:
          </p>
          <div className="border border-border overflow-x-auto text-[15px]">
            <div className="grid grid-cols-[7.5rem_1fr_5.5rem] font-semibold">
              <span className="px-4 py-2.5 border-b border-r border-border">
                Name
              </span>
              <span className="px-4 py-2.5 border-b border-r border-border">
                Purpose
              </span>
              <span className="px-4 py-2.5 border-b border-border">
                Duration
              </span>
            </div>
            <div className="grid grid-cols-[7.5rem_1fr_5.5rem] border-b border-border">
              <span className="px-4 py-2.5 border-r border-border">
                <code className="text-sm bg-muted rounded px-1.5 py-0.5">
                  device_id
                </code>
              </span>
              <span className="px-4 py-2.5 border-r border-border text-muted-foreground">
                Rate limiting — caps usage at 2 PDFs and 5 images per day
              </span>
              <span className="px-4 py-2.5 text-muted-foreground">1 year</span>
            </div>
            <div className="grid grid-cols-[7.5rem_1fr_5.5rem]">
              <span className="px-4 py-2.5 border-r border-border">
                <code className="text-sm bg-muted rounded px-1.5 py-0.5">
                  _ga / _ga_*
                </code>
              </span>
              <span className="px-4 py-2.5 border-r border-border text-muted-foreground">
                Google Analytics — only set after you consent
              </span>
              <span className="px-4 py-2.5 text-muted-foreground">2 years</span>
            </div>
          </div>
          <p>
            This cookie contains a random identifier. It is not used for
            tracking or advertising and is not shared with third parties.
          </p>
        </Section>

        <Section title="Analytics">
          <p>
            We use <strong className="font-semibold text-foreground">Google Analytics</strong> to
            understand how visitors use the site (page views, scrolls, outbound
            clicks). Analytics cookies are only set after you give consent via
            the cookie banner. You can withdraw consent at any time by clearing
            your browser cookies — analytics tracking will stop until you
            consent again.
          </p>
          <p>
            We also use <strong className="font-semibold text-foreground">Vercel Analytics</strong> for
            aggregated performance metrics. Vercel Analytics does not use
            cookies and does not collect personally identifiable information.
          </p>
        </Section>

        <Section title="Third-party services">
          <p>
            The following services receive limited data during normal operation:
          </p>
          <ul className="flex flex-col gap-2.5">
            <Bullet label="Supabase">
              receives page images from uploaded PDFs and images for OCR
              processing.
            </Bullet>
            <Bullet label="texlive.net">
              receives LaTeX source when you export as PDF.
            </Bullet>
            <Bullet label="Notion API">
              receives page IDs when you import a public Notion page.
            </Bullet>
            <Bullet label="Google Analytics">
              receives anonymized usage data (page views, device type, country)
              when you consent to analytics cookies. See{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] underline underline-offset-2 decoration-[var(--accent)]/30 hover:decoration-[var(--accent)] transition-colors"
              >
                Google&apos;s Privacy Policy
              </a>
              .
            </Bullet>
            <Bullet label="Vercel Analytics">
              receives aggregated web vitals and page view counts. No cookies
              are used and no personally identifiable information is collected.
            </Bullet>
            <Bullet label="Google Fonts">
              loads typefaces used on this site. Your browser sends standard HTTP
              data (including your IP) to Google. See{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] underline underline-offset-2 decoration-[var(--accent)]/30 hover:decoration-[var(--accent)] transition-colors"
              >
                Google&apos;s Privacy Policy
              </a>
              .
            </Bullet>
            <Bullet label="unpkg CDN">
              serves the PDF.js library for in-browser PDF rendering.
            </Bullet>
          </ul>
        </Section>

        <Section title="Feedback">
          <p>
            After converting content, you may optionally rate the result using
            the thumbs-up or thumbs-down buttons.
          </p>
          <ul className="flex flex-col gap-2.5">
            <Bullet label="Thumbs up">
              we log the rating, the page URL, and your browser&apos;s user agent
              string. No content data is collected.
            </Bullet>
            <Bullet label="Thumbs down">
              if you submit negative feedback, we collect the rating, your
              optional comment, the converted content (the block data produced by
              the conversion), and the source input you pasted or uploaded. This
              allows us to reproduce and fix the issue.
            </Bullet>
          </ul>
          <p>
            Feedback is submitted only when you explicitly click the feedback
            buttons — it is never collected passively. Feedback data is stored in
            our database (Supabase) and used solely for improving conversion
            quality.
          </p>
        </Section>

        <Section title="Data retention">
          <p>
            We do not store your content. Uploaded files and conversion results
            exist only in your browser session. The rate-limit counter associated
            with your{" "}
            <code className="text-sm bg-muted rounded px-1.5 py-0.5">
              device_id
            </code>{" "}
            cookie resets daily and is held in server memory, not a database.
          </p>
        </Section>

        <Section title="Your rights">
          <p>
            Under the GDPR and other applicable data protection laws, you have
            the right to access, rectify, erase, restrict, or port your personal
            data, and to object to its processing. Because we do not store
            personal data beyond the{" "}
            <code className="text-sm bg-muted rounded px-1.5 py-0.5">
              device_id
            </code>{" "}
            cookie, exercising most of these rights is as simple as clearing your
            browser cookies. For questions or to exercise your rights, contact us
            below.
          </p>
        </Section>

        <Section title="Children&apos;s privacy">
          <p>
            Copy Anywhere is not directed at children under 16. We do not
            knowingly collect personal data from children.
          </p>
        </Section>

        <Section title="Changes to this policy">
          <p>
            We may update this policy from time to time. Material changes will be
            noted by updating the &quot;Last updated&quot; date at the top of
            this page.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            For privacy-related questions, reach us at{" "}
            <span className="text-[var(--accent)]">
              info(at)copy-anywhere.com
            </span>
            .
          </p>
        </Section>
      </div>
    </div></main>
  );
}
