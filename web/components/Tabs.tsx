"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

interface TabItem { id: string; label: string; icon: ReactNode; panel: ReactNode }

export function Tabs({ label, items }: { label: string; items: TabItem[] }) {
  const [active, setActive] = useState(items[0].id);
  const listRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = (index + step + items.length) % items.length;
    setActive(items[next].id);
    listRef.current?.querySelectorAll("button")[next].focus();
  };

  return (
    <>
      <div className="tabs" role="tablist" aria-label={label} ref={listRef}>
        {items.map(({ id, label, icon }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={`panel-${id}`}
            aria-selected={id === active}
            tabIndex={id === active ? 0 : -1}
            onClick={() => setActive(id)}
            onKeyDown={(e) => onKeyDown(e, index)}
          >
            {icon}{label}
          </button>
        ))}
      </div>
      {items.map(({ id, panel }) => (
        <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={id !== active}>{panel}</div>
      ))}
    </>
  );
}
