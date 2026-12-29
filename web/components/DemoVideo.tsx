"use client";

import { useEffect, useRef, useState } from "react";

/** Silent product demo. Starts by itself unless the visitor prefers reduced motion. */
export function DemoVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Browsers may refuse, for example in low power mode. The play button is there for that.
    video.current?.play().catch(() => {});
  }, []);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <div className="demo-video">
      <video
        ref={video}
        src="/demo.mp4"
        poster="/demo.jpg"
        width={1920}
        height={1080}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Demo: a PDF page pasted into Notion loses its heading, equation and code indentation. Dropped into Copy Anywhere first, it pastes with all of them intact."
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={toggle}
      />
      <button type="button" onClick={toggle} aria-label={playing ? "Pause demo" : "Play demo"}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4v16l13-8z"} />
        </svg>
      </button>
    </div>
  );
}
