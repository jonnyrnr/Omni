import React from 'react';

export const Section: React.FC<{ id: string; kicker: string; title: string; sub?: string; children: React.ReactNode }> = ({ id, kicker, title, sub, children }) => (
  <section id={id} className="scroll-mt-20 py-16 md:py-20 border-t border-line">
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      <p className="font-mono text-xs tracking-[0.25em] uppercase text-cyan mb-2">{kicker}</p>
      <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">{title}</h2>
      {sub && <p className="mt-3 text-muted max-w-2xl">{sub}</p>}
      <div className="mt-8">{children}</div>
    </div>
  </section>
);

export const Btn: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'ghost' | 'danger' }> = ({ kind = 'primary', className = '', ...p }) => {
  const k = kind === 'primary' ? 'bg-violet text-white hover:brightness-110'
    : kind === 'danger' ? 'border border-red-500/40 text-red-300 hover:bg-red-500/10'
    : 'border border-line text-ink hover:bg-white/5';
  return <button type="button" {...p} className={`px-4 py-2 rounded-lg font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed ${k} ${className}`} />;
};

export const Field: React.FC<{ label: string; error?: string; children: React.ReactNode; hint?: string }> = ({ label, error, children, hint }) => (
  <label className="block text-sm">
    <span className="text-muted">{label}</span>
    <div className="mt-1">{children}</div>
    {hint && !error && <span className="text-xs text-muted">{hint}</span>}
    {error && <span className="text-xs text-red-300" role="alert">{error}</span>}
  </label>
);

export const inputCls = 'w-full rounded-lg bg-panel2 border border-line px-3 py-2 text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-violet';

export const Toast: React.FC<{ msg: string | null }> = ({ msg }) =>
  msg ? <div role="status" className="fixed left-1/2 -translate-x-1/2 bottom-16 z-[60] bg-panel border border-cyan/40 text-ink px-4 py-2 rounded-lg shadow-2xl max-w-[90vw] text-sm">{msg}</div> : null;
