"use client";

import { useEffect, useState } from "react";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("cookie-consent");
    if (!stored) setVisible(true);
  }, []);

  const respond = (choice: "granted" | "denied") => {
    localStorage.setItem("cookie-consent", choice);
    setVisible(false);
    window.dispatchEvent(new Event("cookie-consent-change"));
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3 text-[15px]">
        <p>
          Can we count visits with Google Analytics cookies? <a href="/privacy" className="text-link">Privacy</a>
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={() => respond("denied")} className="btn !min-h-10 border border-border">Decline</button>
          <button type="button" onClick={() => respond("granted")} className="btn !min-h-10 border border-border">Allow</button>
        </div>
      </div>
    </div>
  );
}
