import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export function PageHeader({ title, children, actions }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-[1.8rem]">{title}</h1>
        {children && <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ title, aside, children, className = '', tone = 'plain' }) {
  const tones = {
    plain: 'bg-white border-line',
    ledger: 'bg-white border-amber/40',
  };
  return (
    <section className={`rounded-2xl border ${tones[tone]} shadow-sm ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          {aside}
        </div>
      )}
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

export function Button({ variant = 'primary', className = '', children, ...props }) {
  const styles = {
    primary: 'bg-blue-600 text-white shadow-sm hover:bg-blue-700 disabled:bg-ink-faint',
    ghost: 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 disabled:text-ink-faint',
    danger: 'border border-alarm/40 bg-alarm-wash text-alarm hover:bg-alarm hover:text-white',
    ledger: 'border border-amber/40 bg-amber-wash text-amber-deep hover:bg-amber hover:text-white',
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Hash({ value, n = 10, className = '' }) {
  const [copied, setCopied] = useState(false);
  if (!value) return <span className="text-ink-faint">–</span>;
  return (
    <button
      type="button"
      title={`${value} (click to copy)`}
      onClick={() => { navigator.clipboard?.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1200); }}
      className={`inline-flex items-center gap-1 font-mono text-[0.78rem] text-ink-soft hover:text-ink ${className}`}
    >
      {value.slice(0, n)}…{value.slice(-4)}
      {copied ? <Check size={12} className="text-teal" /> : <Copy size={12} className="opacity-40" />}
    </button>
  );
}

const TYPE_STYLES = {
  GENESIS: 'bg-ink text-white',
  CONSENT: 'bg-teal-wash text-teal-deep',
  AGGREGATION: 'bg-amber-wash text-amber-deep',
  MODEL_UPDATE: 'bg-amber-wash text-amber-deep',
  ACCESS: 'bg-[#E4EAF7] text-[#2B59C3]',
  NODE: 'bg-[#EEE6F3] text-[#6E3587]',
  RESET: 'bg-alarm-wash text-alarm',
};
const TYPE_NAMES = {
  GENESIS: 'Genesis', CONSENT: 'Consent', AGGREGATION: 'Model round', MODEL_UPDATE: 'Model update',
  ACCESS: 'Record access', NODE: 'Node change', RESET: 'Model reset',
};
export const blockTypeName = (t) => TYPE_NAMES[t] || t;

export function TypeBadge({ type }) {
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${TYPE_STYLES[type] || 'bg-paper'}`}>{blockTypeName(type)}</span>;
}

export function StatusDot({ tone = 'ok', children }) {
  const c = { ok: 'bg-teal', bad: 'bg-alarm', warn: 'bg-amber', idle: 'bg-ink-faint' }[tone];
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className={`h-2 w-2 rounded-full ${c}`} />
      {children}
    </span>
  );
}

export function Empty({ children, action }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-md border border-dashed border-line px-5 py-8 text-sm text-ink-soft">
      <p>{children}</p>
      {action}
    </div>
  );
}

export function ErrorNote({ message }) {
  if (!message) return null;
  return <div className="mb-6 rounded-md border border-alarm/30 bg-alarm-wash px-4 py-3 text-sm text-alarm">{message}</div>;
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm font-medium">
        {label}
        {hint && <span className="font-mono text-xs text-ink-soft">{hint}</span>}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

export const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
