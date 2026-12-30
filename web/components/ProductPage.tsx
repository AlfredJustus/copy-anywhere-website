import type { ReactNode } from "react";
import Image from "next/image";
import styles from "./ProductPage.module.css";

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

interface ProductPageProps {
  title: string;
  lead: ReactNode;
  action: ReactNode;
  demo: ReactNode;
  facts: { term: string; text: ReactNode }[];
  other?: ReactNode;
}

export function ProductPage({ title, lead, action, demo, facts, other }: ProductPageProps) {
  return (
    <main className={styles.page}>
      <h1>{title}</h1>
      <p className={styles.lead}>{lead}</p>
      <div className={styles.actions}>{action}</div>

      <div className={styles.video}>{demo}</div>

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
