import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

// The Chrome Web Store listings and both extensions link here. Keep it in step with what they do.
export const metadata: Metadata = {
  title: "Privacy for the Chrome extensions – Copy Anywhere",
  description: "What the Copy Math and Snip extensions read, send and keep.",
  alternates: { canonical: "/privacy/extensions" },
};

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-3 scroll-mt-20">
      <h2 className="section-title text-xl">{title}</h2>
      {children}
    </section>
  );
}

const Item = ({ label, children }: { label: string; children: ReactNode }) => (
  <p>
    <strong className="font-semibold">{label}</strong>
    <br />
    {children}
  </p>
);

export default function ExtensionPrivacyPage() {
  return (
    <main className="wrap page"><div className="legal flex max-w-[68ch] flex-col gap-10 [&_a]:underline [&_a]:underline-offset-2">
      <div className="flex flex-col gap-3">
        <h1>Privacy for the Chrome extensions</h1>
        <p className="text-sm text-muted-foreground">Last updated: 29 December 2026</p>
        <p>
          This covers our two Chrome extensions, <a href="#copy">Copy Math</a>, previously called Copy
          Anywhere, and <a href="#snip">Snip</a>, listed as Math OCR in the Chrome Web Store. The website has <Link href="/privacy">its own policy</Link>. Neither extension has accounts, ads or analytics.
        </p>
      </div>

      <Section id="copy" title="Copy Math">
        <Item label="What it reads">
          When you copy on a website, it reads what you copied to keep the formatting. This happens in your browser. What
          you copy is not sent to us or anyone else.
        </Item>
        <Item label="Why it needs access to all websites">
          It has to be on the page when you copy. Many banking, health, government, password and email sites are skipped,
          and you can turn off any other site yourself.
        </Item>
        <Item label="What it keeps">
          Your settings, including the sites you turned off. They stay in your browser and are removed with the extension.
        </Item>
      </Section>

      <Section id="snip" title="Snip">
        <p>This also applies to capturing an area in Copy Anywhere versions before 2.0.</p>
        <Item label="What it reads">
          Nothing until you start a screenshot. Then it takes a picture of the visible part of that tab, and cuts out the
          area you selected in your browser.
        </Item>
        <Item label="What it sends">
          Only the selected area. It goes to our server, hosted by Supabase, and from there to Google’s Gemini on Google
          Cloud to be read. If that fails, it goes to Mathpix instead. We don’t save the picture or the text. Please don’t
          select anything you wouldn’t want these services to process.
        </Item>
        <Item label="What it keeps">
          A random ID, created when you first open it, and how many screenshots that ID took each day. We need this for the
          daily limit. It isn’t linked to your name or email. The counts stay in our database until you ask us to delete them.
        </Item>
      </Section>

      <Section title="Feedback">
        <p>
          If you send feedback from either extension, we store your message, any images you attach and your email address if
          you add one. We use them to fix problems and to reply, and keep them until you ask us to delete them.
        </p>
      </Section>

      <Section title="Services we use">
        <p>
          <a href="https://supabase.com/privacy">Supabase</a> runs our server and database.{" "}
          <a href="https://cloud.google.com/terms/cloud-privacy-notice">Google Cloud</a> and{" "}
          <a href="https://mathpix.com/privacy">Mathpix</a> read the areas you select in Snip. Like any online service, they
          receive technical data with a request, and Supabase’s logs can include your IP address. They may process data
          outside your country.
        </p>
        <p>We don’t sell your data, use it for ads or use it to decide whether someone gets credit.</p>
        <p>
          Our use of your data complies with the{" "}
          <a href="https://developer.chrome.com/docs/webstore/program-policies/policies">Chrome Web Store User Data Policy</a>
          , including the Limited Use requirements.
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          You can ask for a copy of your data, or ask us to correct or delete it. Write to info(at)copy-anywhere.com. For
          feedback, tell us the email address you used. For usage counts, ask us how to find your Snip ID.
        </p>
      </Section>

      <Section title="Changes">
        <p>If what the extensions do with your data changes, we update this page and the date at the top.</p>
      </Section>
    </div></main>
  );
}
