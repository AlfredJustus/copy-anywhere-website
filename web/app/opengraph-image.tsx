import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Copy and paste without breaking the formatting";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#1d6b55", color: "#fff" }}>
        <div style={{ display: "flex", fontSize: 34 }}>Copy Anywhere</div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1.08, letterSpacing: "-2px" }}>
          Copy and paste without breaking the formatting
        </div>
      </div>
    ),
    { ...size }
  );
}
