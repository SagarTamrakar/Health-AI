import type { Field } from "@fitfreakai/shared";

const base = "w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-base text-white placeholder:text-zinc-500 focus:border-brand";

export default function FieldInput({ field, value, onChange, error }: { field: Field; value: any; onChange: (v: any) => void; error?: string }) {
  const id = `q-${field.key}`;
  const label = <label htmlFor={id} className="mb-1 block text-sm font-medium text-zinc-200">{field.label}{field.required && <span className="text-brand"> *</span>}{field.unit && <span className="text-muted"> ({field.unit})</span>}</label>;
  const hint = field.help && <p className="mt-1 text-xs text-muted">{field.help}</p>;
  const err = error && <p role="alert" className="mt-1 text-xs text-red-400">{error}</p>;

  if (field.type === "boolean") {
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-zinc-200">{field.label}{field.required && <span className="text-brand"> *</span>}</legend>
        <div className="flex gap-3">
          {[true, false].map((b) => (
            <button type="button" key={String(b)} aria-pressed={value === b} onClick={() => onChange(b)}
              className={`rounded-full border px-6 py-2 text-sm font-semibold ${value === b ? "border-brand bg-brand text-black" : "border-line text-muted hover:border-brand"}`}>{b ? "Yes" : "No"}</button>
          ))}
        </div>{hint}{err}
      </fieldset>
    );
  }
  if (field.type === "scale") {
    const min = field.min ?? 1, max = field.max ?? 5;
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-zinc-200">{field.label}{field.required && <span className="text-brand"> *</span>}</legend>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
            <button type="button" key={n} aria-pressed={value === n} onClick={() => onChange(n)}
              className={`h-11 w-11 rounded-full border text-sm font-bold ${value === n ? "border-brand bg-brand text-black" : "border-line text-muted hover:border-brand"}`}>{n}</button>
          ))}
        </div>{hint}{err}
      </fieldset>
    );
  }
  if (field.type === "multiselect") {
    const cur: string[] = value ?? [];
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-zinc-200">{field.label}{field.required && <span className="text-brand"> *</span>}</legend>
        <div className="flex flex-wrap gap-2">
          {field.options!.map((o) => {
            const on = cur.includes(o.value);
            return <button type="button" key={o.value} aria-pressed={on} onClick={() => onChange(on ? cur.filter((x) => x !== o.value) : [...cur, o.value])}
              className={`rounded-full border px-4 py-2 text-sm ${on ? "border-brand bg-brand/20 text-white" : "border-line text-muted hover:border-brand"}`}>{o.label}</button>;
          })}
        </div>{hint}{err}
      </fieldset>
    );
  }
  if (field.type === "select") {
    return <div>{label}<select id={id} className={base} value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)}><option value="">Select…</option>{field.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>{hint}{err}</div>;
  }
  if (field.type === "textarea") {
    return <div>{label}<textarea id={id} rows={3} className={base} placeholder={field.placeholder} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />{hint}{err}</div>;
  }
  if (field.type === "number") {
    return <div>{label}<input id={id} type="number" inputMode="decimal" step="any" min={field.min} max={field.max} className={base} placeholder={field.placeholder} value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))} />{hint}{err}</div>;
  }
  return <div>{label}<input id={id} type="text" className={base} placeholder={field.placeholder} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />{hint}{err}</div>;
}
