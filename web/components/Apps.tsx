import { LogoIcon } from "@/components/LogoIcon";
import { FORMATS, type FormatSlug } from "@/lib/config/models";
import { FORMAT_NAME } from "@/lib/pageContent";

export function AppLogo({ format, size = 24 }: { format: FormatSlug; size?: number }) {
  return <LogoIcon src={FORMATS[format].logo} alt="" size={size} shape="bare" />;
}

const App = ({ format }: { format: FormatSlug }) => (
  <b className="app"><AppLogo format={format} /> {FORMAT_NAME[format]}</b>
);

/** "Notion, Obsidian and Google Docs", with their logos, for use inside a sentence. */
export function Destinations() {
  return <><App format="notion" />, <App format="markdown" /> and <App format="google-docs" /></>;
}
