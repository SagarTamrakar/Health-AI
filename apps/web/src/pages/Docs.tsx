import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import type { DocMeta } from "@fitfreakai/shared";

export default function Docs() {
  const [docs, setDocs] = useState<DocMeta[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/docs")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setDocs)
      .catch(() => setError(true));
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-5xl font-extrabold uppercase">Documentation</h1>
      <p className="mt-2 text-muted">Everything about what we are building and how we will deliver it.</p>
      {error && <p role="alert" className="mt-8 text-red-400">Could not load docs. Is the API running?</p>}
      {!docs && !error && <p className="mt-8 text-muted">Loading…</p>}
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {docs?.map((d, i) => (
          <motion.div key={d.slug} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Link to={`/docs/${d.slug}`} className="block h-full rounded-2xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:border-brand hover:shadow-[0_0_30px_rgba(255,77,28,.25)]">
              <h2 className="font-display text-3xl font-extrabold uppercase text-brand">{d.title}</h2>
              <p className="mt-2 text-sm text-muted">{d.description}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-amber">Open →</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </main>
  );
}
