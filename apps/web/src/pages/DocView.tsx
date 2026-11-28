import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import type { DocMeta } from "@fitfreakai/shared";
import Toc, { useToc } from "../components/Toc";

type Doc = DocMeta & { content: string };
const storeKey = (slug: string) => `fitfreakai:checks:${slug}`;

export default function DocView() {
  const { slug = "" } = useParams();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing" | "error">("loading");
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [tocOpen, setTocOpen] = useState(false);
  const [query, setQuery] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setState("loading");
    fetch(`/api/docs/${encodeURIComponent(slug)}`)
      .then(async (r) => {
        if (r.status === 404) return setState("missing");
        if (!r.ok) throw new Error();
        setDoc(await r.json());
        setState("ok");
      })
      .catch(() => setState("error"));
    try { setChecks(JSON.parse(localStorage.getItem(storeKey(slug)) ?? "{}")); } catch { setChecks({}); }
  }, [slug]);

  const { items, active } = useToc(bodyRef as React.RefObject<HTMLElement>, [doc]);

  const totalTasks = useMemo(() => (doc?.content.match(/^\s*[-*] \[[ xX]\]/gm) ?? []).length, [doc]);
  const doneTasks = Object.values(checks).filter(Boolean).length;

  const toggle = (key: string) => {
    const next = { ...checks, [key]: !checks[key] };
    setChecks(next);
    localStorage.setItem(storeKey(slug), JSON.stringify(next));
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const root = bodyRef.current;
    if (q.length < 2 || !root) return [];
    return Array.from(root.querySelectorAll<HTMLElement>("p, li, td, h2, h3, h4"))
      .filter((el) => el.textContent?.toLowerCase().includes(q))
      .slice(0, 15)
      .map((el) => ({ el, text: (el.textContent ?? "").slice(0, 110) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, doc]);

  const jump = (el: HTMLElement) => {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  };

  const download = () => {
    if (!doc) return;
    const url = URL.createObjectURL(new Blob([doc.content], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${doc.slug}.md` });
    a.click();
    URL.revokeObjectURL(url);
  };

  if (state === "loading") return <p className="p-10 text-center text-muted">Loading…</p>;
  if (state === "missing") return <p className="p-10 text-center text-muted">Document not found. <Link className="text-amber underline" to="/docs">Back to docs</Link></p>;
  if (state === "error" || !doc) return <p role="alert" className="p-10 text-center text-red-400">Could not load this document. Is the API running?</p>;

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[260px_1fr]">
      <aside className="no-print lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto">
        <button className="mb-3 w-full rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm font-semibold lg:hidden" aria-expanded={tocOpen} onClick={() => setTocOpen((o) => !o)}>
          {tocOpen ? "Hide" : "Show"} contents
        </button>
        <div className={`${tocOpen ? "block" : "hidden"} lg:block`}>
          <Link to="/docs" className="mb-3 block text-sm text-amber">← All docs</Link>
          <label className="sr-only" htmlFor="doc-search">Search in document</label>
          <input id="doc-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search in this doc…" className="mb-3 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm placeholder:text-muted" />
          {results.length > 0 ? (
            <ul className="space-y-1 text-sm" aria-label="Search results">
              {results.map((r, i) => (
                <li key={i}><button className="w-full rounded px-2 py-1 text-left text-muted hover:bg-surface-2 hover:text-white" onClick={() => { jump(r.el); setTocOpen(false); }}>{r.text}…</button></li>
              ))}
            </ul>
          ) : query.trim().length >= 2 ? (
            <p className="text-sm text-muted">No matches.</p>
          ) : (
            <Toc items={items} active={active} onNavigate={() => setTocOpen(false)} />
          )}
        </div>
      </aside>

      <main className="min-w-0">
        <div className="no-print mb-4 flex flex-wrap items-center gap-3">
          <button onClick={download} className="rounded-full border border-line px-4 py-1.5 text-sm hover:border-brand">Download .md</button>
          <button onClick={() => window.print()} className="rounded-full border border-line px-4 py-1.5 text-sm hover:border-brand">Print</button>
          {totalTasks > 0 && (
            <div className="flex min-w-[200px] flex-1 items-center gap-3" aria-label={`Progress ${doneTasks} of ${totalTasks} tasks`}>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full bg-gradient-to-r from-brand to-amber transition-all" style={{ width: `${(doneTasks / totalTasks) * 100}%` }} />
              </div>
              <span className="text-xs text-muted">{doneTasks}/{totalTasks} done</span>
            </div>
          )}
        </div>
        <article className="doc" ref={bodyRef}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeSlug, [rehypeAutolinkHeadings, { behavior: "append", properties: { className: "anchor", ariaLabel: "Link to section" }, content: { type: "text", value: "#" } }]]}
            components={{
              table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
              a: ({ node: _node, href = "", children, ...rest }) =>
                href.startsWith("/") ? <Link to={href}>{children}</Link>
                : href.startsWith("#") ? <a href={href} {...rest}>{children}</a>
                : <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>,
              input: ({ node, type, checked }) => {
                if (type !== "checkbox") return <input type={type} readOnly />;
                const key = `L${node?.position?.start.line ?? 0}`;
                return <input type="checkbox" checked={checks[key] ?? !!checked} onChange={() => toggle(key)} aria-label="Mark task done" />;
              },
            }}
          >
            {doc.content}
          </ReactMarkdown>
        </article>
      </main>
    </div>
  );
}
