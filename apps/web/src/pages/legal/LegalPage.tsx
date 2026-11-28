import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Footer from "../marketing/Footer";
import { LEGAL } from "./content";

export default function LegalPage() {
  const { slug = "" } = useParams();
  const doc = Object.prototype.hasOwnProperty.call(LEGAL, slug) ? LEGAL[slug] : null;

  return (
    <>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/" className="text-sm text-amber">← Back to home</Link>
        {doc ? (
          <>
            <div role="note" className="mt-5 rounded-xl border border-amber/60 bg-amber/10 px-4 py-3 text-sm text-amber">
              Draft — requires review by qualified counsel before launch.
            </div>
            <article className="doc mt-6">
              <h1>{doc.title}</h1>
              <p className="text-sm !text-muted">{doc.updated}</p>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{doc.body}</ReactMarkdown>
            </article>
          </>
        ) : (
          <div className="py-24 text-center">
            <h1 className="font-display text-5xl font-extrabold uppercase">Page not found</h1>
            <p className="mt-3 text-muted">We couldn't find that legal document.</p>
            <ul className="mt-6 space-y-2">
              {Object.entries(LEGAL).map(([s, d]) => (
                <li key={s}><Link className="text-amber underline" to={`/legal/${s}`}>{d.title}</Link></li>
              ))}
            </ul>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
