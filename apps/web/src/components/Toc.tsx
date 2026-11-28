import { useEffect, useState } from "react";

export interface TocItem { id: string; text: string; level: number }

export function useToc(containerRef: React.RefObject<HTMLElement>, deps: unknown[]) {
  const [items, setItems] = useState<TocItem[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const heads = Array.from(el.querySelectorAll<HTMLElement>("h2, h3"));
    setItems(heads.map((h) => ({ id: h.id, text: h.textContent?.replace(/#$/, "") ?? "", level: Number(h.tagName[1]) })));
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-80px 0px -70% 0px" },
    );
    heads.forEach((h) => obs.observe(h));
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { items, active };
}

export default function Toc({ items, active, onNavigate }: { items: TocItem[]; active: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Table of contents">
      <ul className="space-y-1 text-sm">
        {items.map((i) => (
          <li key={i.id} className={i.level === 3 ? "ml-4" : ""}>
            <a
              href={`#${i.id}`}
              onClick={onNavigate}
              className={`block rounded px-2 py-1 transition ${active === i.id ? "bg-brand/15 font-semibold text-brand" : "text-muted hover:text-white"}`}
            >
              {i.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
