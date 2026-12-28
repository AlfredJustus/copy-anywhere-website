import katex from "katex";
import { LogoIcon } from "@/components/LogoIcon";

const EQUATION = katex.renderToString(String.raw`T = 2\pi\sqrt{\frac{L}{g}}`);

/** Cut-outs of the things people copy. Decoration only: the text next to it says the same. */
export function Scraps() {
  return (
    <div className="scraps" aria-hidden="true">
      <div className="scrap scrap-code">{"for x in data:\n    total += x"}</div>
      <div className="scrap scrap-table">
        <table>
          <tbody>
            <tr><th>Length</th><th>Period</th></tr>
            <tr><td>0.25 m</td><td>1.00 s</td></tr>
            <tr><td>0.50 m</td><td>1.42 s</td></tr>
          </tbody>
        </table>
      </div>
      <div className="scrap scrap-equation" dangerouslySetInnerHTML={{ __html: EQUATION }} />
    </div>
  );
}

/** The logo of the app you copy from, on one piece of paper. */
export function LogoScrap({ logo }: { logo: string }) {
  return (
    <div className="scraps" aria-hidden="true">
      <div className="scrap scrap-back" />
      <div className="scrap scrap-logo"><LogoIcon src={logo} alt="" size={84} shape="bare" /></div>
    </div>
  );
}

const FOLDED_PAGE = (
  <>
    <path d="M3 3h112l46 46v160H3z" fill="#fff" stroke="#1d6b55" strokeWidth="3" strokeLinejoin="round" />
    <path d="M115 3v46h46z" fill="#ffd44d" stroke="#1d6b55" strokeWidth="3" strokeLinejoin="round" />
  </>
);

export function Sheet({ kind }: { kind: "pdf" | "image" }) {
  return (
    <svg className="sheet" viewBox="0 0 164 212" aria-hidden="true">
      {FOLDED_PAGE}
      {kind === "pdf" ? (
        <>
          <text x="20" y="44" fontWeight="700" fontSize="27" fill="#1d6b55">PDF</text>
          <path d="M20 74h118M20 90h118M20 106h84" stroke="#b9c9c2" strokeWidth="5" />
          <path d="M20 162v-28M42 162v-18M64 162v-38M86 162v-26" stroke="#1d6b55" strokeWidth="13" />
        </>
      ) : (
        <>
          <circle cx="48" cy="58" r="15" fill="#ffd44d" stroke="#1d6b55" strokeWidth="3" />
          <path d="m4 168 46-54 32 32 34-44 45 54v52H4z" fill="#1d6b55" />
        </>
      )}
    </svg>
  );
}
