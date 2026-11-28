import type { InputHTMLAttributes, ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-surface p-6 sm:p-8 ${className}`}>{children}</div>;
}

export function TextField({ label, error, hint, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const id = rest.id ?? `f-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-zinc-200">{label}</label>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined}
        className="w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-base text-white placeholder:text-zinc-500 focus:border-brand" {...rest} />
      {hint && !error && <p id={`${id}-h`} className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-e`} role="alert" className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export function ErrorNote({ children }: { children?: ReactNode }) {
  return children ? <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{children}</p> : null;
}

export function Button({ busy, children, variant = "brand", className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean; variant?: "brand" | "ghost" | "danger" }) {
  const base = variant === "brand" ? "btn-brand" : variant === "danger" ? "rounded-full bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-500" : "rounded-full border border-line px-6 py-3 font-semibold hover:border-brand";
  return <button {...rest} disabled={busy || rest.disabled} className={`${base} disabled:opacity-50 ${className}`}>{busy ? "Please wait…" : children}</button>;
}

export function Page({ children, narrow = true }: { children: ReactNode; narrow?: boolean }) {
  return <main className={`mx-auto px-4 py-10 ${narrow ? "max-w-md" : "max-w-3xl"}`}>{children}</main>;
}
