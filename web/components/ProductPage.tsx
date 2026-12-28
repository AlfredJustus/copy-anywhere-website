import type { ReactNode } from "react";
import Image from "next/image";
import styles from "./ProductPage.module.css";

const EQUATION =
  '<math display="block"><mi>T</mi><mo>=</mo><mn>2</mn><mi>π</mi><msqrt><mfrac><mi>L</mi><mi>g</mi></mfrac></msqrt></math>';
const L = "<math><mi>L</mi></math>";
const G = "<math><mi>g</mi></math>";
const G_VALUE = "<math><mi>g</mi><mo>=</mo><mn>9.81</mn></math>";

function MathML({ html }: { html: string }) {
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

function AppName({ logo, children }: { logo: string; children: string }) {
  return (
    <span className={styles.app}>
      <Image src={`/logos/${logo}`} alt="" width={19} height={19} />
      {children}
    </span>
  );
}

export const Destinations = () => (
  <>
    <AppName logo="notion-logo.svg">Notion</AppName>, <AppName logo="docs.svg">Google Docs</AppName> and{" "}
    <AppName logo="obsidian-logo.svg">Obsidian</AppName>
  </>
);

/** What both products produce from the same notes. */
export const CleanNotes = ({ table = false }: { table?: boolean }) => (
  <div className={styles.sample}>
    <h2>The simple pendulum</h2>
    <p>
      For small swings, the period depends only on the length <MathML html={L} /> and gravity <MathML html={G} />:
    </p>
    <div dangerouslySetInnerHTML={{ __html: EQUATION }} />
    <p>Measured with <MathML html={G_VALUE} /> m/s².</p>
    {table && (
      <table>
        <thead>
          <tr><th>Length</th><th>Period</th></tr>
        </thead>
        <tbody>
          <tr><td>0.25 m</td><td>1.00 s</td></tr>
          <tr><td>0.50 m</td><td>1.42 s</td></tr>
          <tr><td>1.00 m</td><td>2.01 s</td></tr>
        </tbody>
      </table>
    )}
  </div>
);

interface ProductPageProps {
  color: "green" | "yellow";
  title: string;
  lead: ReactNode;
  action: ReactNode;
  before: { content: ReactNode; caption: string; image?: boolean };
  after: { content: ReactNode; caption: string };
  facts: { term: string; text: ReactNode }[];
  other?: ReactNode;
}

export function ProductPage({ color, title, lead, action, before, after, facts, other }: ProductPageProps) {
  return (
    <main className={`${styles.page} ${styles[color]}`}>
      <h1>{title}</h1>
      <p className={styles.lead}>{lead}</p>
      <div className={styles.actions}>{action}</div>

      <div className={styles.demo}>
        <figure>
          <div className={`${styles.before} ${before.image ? styles.image : ""}`}>{before.content}</div>
          <figcaption>{before.caption}</figcaption>
        </figure>
        <figure>
          <div className={styles.after}>{after.content}</div>
          <figcaption>{after.caption}</figcaption>
        </figure>
      </div>

      <dl className={styles.facts}>
        {facts.map(({ term, text }) => (
          <div key={term} style={{ display: "contents" }}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>

      {other && <p className={styles.other}>{other}</p>}
    </main>
  );
}

export function StoreLink({ href }: { href: string }) {
  return (
    <a className={styles.button} href={href} target="_blank" rel="noopener noreferrer">
      Add to Chrome
    </a>
  );
}

/** What ChatGPT puts on the clipboard: LaTeX source instead of equations (checked December 2026). */
export const BrokenNotes = () => (
  <div className={styles.sample}>
    <h2>The simple pendulum</h2>
    <p>{"For small swings, the period depends only on the length \\(L\\) and gravity \\(g\\):"}</p>
    <p>{"\\[ T = 2\\pi \\sqrt{\\frac{L}{g}} \\]"}</p>
    <p>{"Measured with \\(g = 9.81\\) m/s²."}</p>
  </div>
);
