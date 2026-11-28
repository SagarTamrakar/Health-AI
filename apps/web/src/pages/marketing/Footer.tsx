import { Link } from "react-router-dom";

// Placeholder handles — replace with real URLs (later: admin-configurable).
export const SOCIAL_LINKS = [
  { name: "Instagram", href: "https://instagram.com/fitfreakai", icon: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" },
  { name: "YouTube", href: "https://youtube.com/@fitfreakai", icon: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5 3-5 3Z" },
  { name: "X", href: "https://x.com/fitfreakai", icon: "M18.2 3h3l-6.6 7.5L22.4 21h-6.1l-4.8-6.3L6 21H3l7-8L2.6 3h6.2l4.3 5.7L18.2 3Zm-1 16.2h1.7L7.9 4.7H6.1l11.1 14.5Z" },
  { name: "Facebook", href: "https://facebook.com/fitfreakai", icon: "M13.5 21v-8h2.7l.4-3.2h-3.1V7.8c0-.9.3-1.5 1.6-1.5h1.7V3.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.4H7.7V13h2.7v8h3.1Z" },
  { name: "LinkedIn", href: "https://linkedin.com/company/fitfreakai", icon: "M4.5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3 9h3v12H3V9Zm6 0h2.9v1.7c.5-.9 1.7-2 3.6-2 3.4 0 4 2.2 4 5.1V21h-3v-6.2c0-1.5 0-3.3-2-3.300s-2.4 1.6-2.400 3.2V21H9V9Z" },
  { name: "Telegram", href: "https://t.me/fitfreakai", icon: "M21.5 4.5 2.9 11.7c-1.300.5-1.300 1.200-.2 1.5l4.700 1.5 1.800 5.600c.2.600.1.900.8.900.5 0 .8-.2 1.100-.5l2.300-2.300 4.800 3.600c.9.5 1.5.2 1.700-.8l3.100-14.800c.3-1.200-.5-1.800-1.5-1.400Z" },
];

const LEGAL = [
  ["Terms", "terms"],
  ["Privacy", "privacy"],
  ["Health-data consent", "health-data-consent"],
  ["Medical disclaimer", "medical-disclaimer"],
  ["AI use", "ai-use"],
  ["Cookies", "cookies"],
] as const;

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link to="/" className="font-display text-3xl font-extrabold uppercase">
              FitFreak<span className="text-brand">AI</span>
            </Link>
            <p className="mt-2 text-sm text-muted">AI-built training and Indian-food nutrition plans that adapt to your life.</p>
            <ul className="mt-4 flex flex-wrap gap-3" aria-label="Social media">
              {SOCIAL_LINKS.map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name} className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-brand hover:text-brand">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d={s.icon} /></svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Legal">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-amber">Legal</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-muted">
              {LEGAL.map(([label, slug]) => (
                <li key={slug}><Link className="hover:text-white" to={`/legal/${slug}`}>{label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-8 border-t border-line pt-6 text-xs leading-relaxed text-muted">
          FitFreakAI provides general fitness and wellness information, not medical advice, diagnosis or treatment. Consult a qualified doctor before starting any exercise or diet programme, especially if you have a medical condition. AI-generated images are illustrative only; results vary. © {new Date().getFullYear()} FitFreakAI.
        </p>
      </div>
    </footer>
  );
}
