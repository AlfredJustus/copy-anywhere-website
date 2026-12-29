import Link from "next/link";
import { AppLogo, Destinations } from "@/components/Apps";
import { Converter } from "@/components/Converter";
import { DemoVideo } from "@/components/DemoVideo";
import { Example } from "@/components/Examples";
import { LogoIcon } from "@/components/LogoIcon";
import { Tabs } from "@/components/Tabs";
import { ExtensionNote, Facts } from "@/components/ToolPage";
import { FORMATS, MODELS } from "@/lib/config/models";
import { KEEPS, LIMITS, PRIVACY } from "@/lib/pageContent";

const DESTINATION_PAGES = [
  { href: "/notion", format: "notion", label: "Notion" },
  { href: "/obsidian", format: "markdown", label: "Obsidian" },
  { href: "/google-docs", format: "google-docs", label: "Google Docs" },
] as const;

const ChatIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /><path d="M8 9h8M8 12.5h5" />
  </svg>
);

const ImageIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="m4 18 5-4 3 2 4-5 4 5" />
  </svg>
);

export default function Home() {
  return (
    <main className="wrap page">
      <div className="until-ready">
        <h1>Copy and paste without breaking the formatting</h1>
        <p className="lead">From AI chats, websites, screenshots and PDFs into <Destinations />.</p>
      </div>
      <div className="tool"><Converter autoFocus /></div>

      <div className="until-ready">
        <section className="block">
          <h2>See it work</h2>
          <DemoVideo name="demo-pdf" label="A PDF page pasted into Notion loses its heading, equation and code indentation. Dropped into Copy Anywhere first, it keeps them." />
        </section>

        <section className="block">
          <h2>Before and after</h2>
          <Tabs
            label="Examples"
            items={[
              { id: "chat", label: "An AI answer", icon: ChatIcon,
                panel: <Example id="chat" after={<><AppLogo format="notion" /> The same answer in Notion</>} /> },
              { id: "slide", label: "A screenshot", icon: ImageIcon,
                panel: <Example id="slide" after={<><AppLogo format="google-docs" /> Text and a real table in Google Docs</>} /> },
              { id: "pdf", label: "A PDF", icon: <LogoIcon src={FORMATS.pdf.logo} alt="" size={24} shape="bare" />,
                panel: <Example id="pdf" after={<><AppLogo format="markdown" /> Clean Markdown in Obsidian</>} /> },
            ]}
          />
        </section>

        <section className="block">
          <h2>Good to know</h2>
          <Facts
            items={[
              {
                term: "Copy from",
                text: (
                  <>
                    <span className="apps">
                      {Object.entries(MODELS).map(([slug, { label, logo }]) => (
                        <Link key={slug} href={`/convert/${slug}`}><LogoIcon src={logo} alt="" size={24} shape="bare" />{label}</Link>
                      ))}
                    </span>
                    <span className="fact-note">And websites, documents, screenshots and PDFs.</span>
                  </>
                ),
              },
              {
                term: "Paste into",
                text: (
                  <>
                    <span className="apps">
                      {DESTINATION_PAGES.map(({ href, format, label }) => (
                        <Link key={href} href={href}><AppLogo format={format} />{label}</Link>
                      ))}
                    </span>
                    <span className="fact-note">Or <Link className="text-link" href="/pdf-download">save it as a PDF</Link>.</span>
                  </>
                ),
              },
              KEEPS,
              LIMITS,
              { term: "What happens to your content", text: PRIVACY.both },
            ]}
          />
        </section>
      </div>
      <ExtensionNote />
    </main>
  );
}
