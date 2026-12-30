"use client";

import { useRef, useState } from "react";

/** Silent demo that waits for a click. The still is its last frame, the finished result. */
export function DemoVideo({ name, label }: { name: "demo-pdf" | "demo-extension" | "demo-snip"; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const play = () => {
    setStarted(true);
    video.current?.play().catch(() => setStarted(false));
    video.current?.focus();
  };

  return (
    <div className="demo-video">
      {/* No playsInline: iPhones then open it full screen, where the text is big enough to read. */}
      <video
        ref={video}
        src={`/${name}.mp4`}
        poster={`/${name}.jpg`}
        width={1920}
        height={1080}
        muted
        preload="none"
        controls={started}
        tabIndex={started ? 0 : -1}
        aria-label={label}
      />
      {!started && (
        <button type="button" onClick={play} aria-label={`Play video. ${label}`}>
          <span><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>Play demo</span>
        </button>
      )}
    </div>
  );
}
