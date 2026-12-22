import React, { useState } from 'react';
import { WEB_PACKAGES } from '../data/catalog';
import { SavedRequest, newRef, sendByEmail, copyText } from '../lib/store';
import { Btn, Field, inputCls, Section } from './ui';

const empty = { name: '', email: '', business: '', pkg: 'business', budget: '', timeline: '', site: '', details: '' };

const WebDev: React.FC<{ onSaved: (r: SavedRequest) => void; toast: (m: string) => void }> = ({ onSaved, toast }) => {
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<SavedRequest | null>(null);

  const pick = (id: string) => { setF(x => ({ ...x, pkg: id })); document.getElementById('web-quote')?.scrollIntoView({ behavior: 'smooth' }); toast(`${WEB_PACKAGES.find(p => p.id === id)!.name} selected in the quote form.`); };

  const submit = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Your name, please.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'A valid email so we can reply.';
    if (f.details.trim().length < 15) e.details = 'A sentence or two about what you need (15+ characters).';
    if (f.site && !/^https?:\/\/\S+\.\S+/.test(f.site) && !/^\S+\.\S+$/.test(f.site)) e.site = 'Looks like an invalid web address.';
    setErrors(e);
    if (Object.keys(e).length) { toast('Please fix the highlighted fields.'); return; }
    const p = WEB_PACKAGES.find(x => x.id === f.pkg)!;
    const ref = newRef('WEB');
    const body = [
      `Web development quote request ${ref}`, '',
      `Package: ${p.name} (${p.price}, ${p.timeline})`,
      `Budget: ${f.budget || '-'}`, `Timeline: ${f.timeline || '-'}`, `Current site: ${f.site || '-'}`, '',
      'What they need:', f.details, '',
      `Name: ${f.name}`, `Business: ${f.business || '-'}`, `Email: ${f.email}`, '',
      'Sent from the SonicScape Media site. No payment has been taken.',
    ].join('\n');
    const req: SavedRequest = { ref, kind: 'web', created: new Date().toISOString(), status: 'Sent to email', summary: `${p.name}${f.business ? ' for ' + f.business : ''}`, body };
    onSaved(req); sendByEmail(`Web quote request ${ref}: ${p.name}`, body);
    setSent(req); setF(empty);
    toast(`Quote request ${ref} saved. Your email app should open with it filled in.`);
  };
  const b = (k: keyof typeof f) => ({ value: f[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value }), className: inputCls });

  return (
    <Section id="webdev" kicker="04 · Web development" title="Websites and web apps" sub="Fast, mobile-first sites for local businesses, artists and venues, plus custom booking systems like the rental tool on this page.">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {WEB_PACKAGES.map(p => (
          <article key={p.id} className={`bg-panel border rounded-xl p-5 flex flex-col ${f.pkg === p.id ? 'border-violet' : 'border-line'}`}>
            <h3 className="font-bold text-lg">{p.name}</h3>
            <p className="text-2xl font-extrabold mt-1">{p.price}</p>
            <p className="text-xs text-muted">{p.timeline} · {p.bestFor}</p>
            <ul className="mt-3 text-sm space-y-1 flex-1">{p.includes.map(i => <li key={i}>✓ {i}</li>)}</ul>
            <Btn className="mt-4" kind={f.pkg === p.id ? 'primary' : 'ghost'} onClick={() => pick(p.id)}>{f.pkg === p.id ? 'Selected' : 'Choose this'}</Btn>
          </article>
        ))}
      </div>

      <div id="web-quote" className="scroll-mt-24 mt-8">
        {sent && (
          <div className="mb-4 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4" role="status">
            <p className="font-bold">Quote request {sent.ref} saved.</p>
            <p className="text-sm text-muted">Press Send in the email that opened. No email app? Copy it and send it to jonnywiese68@gmail.com.</p>
            <div className="flex gap-2 mt-2 flex-wrap">
              <Btn kind="ghost" onClick={() => sendByEmail(`Web quote request ${sent.ref}`, sent.body)}>Open email again</Btn>
              <Btn kind="ghost" onClick={async () => toast((await copyText(sent.body)) ? 'Copied.' : 'Copy failed.')}>Copy request</Btn>
            </div>
          </div>
        )}
        <form className="bg-panel border border-line rounded-xl p-5 grid sm:grid-cols-2 gap-3" onSubmit={e => { e.preventDefault(); submit(); }} noValidate>
          <h3 className="sm:col-span-2 font-bold text-lg">Request a web quote</h3>
          <Field label="Name *" error={errors.name}><input {...b('name')} autoComplete="name" /></Field>
          <Field label="Email *" error={errors.email}><input {...b('email')} type="email" autoComplete="email" /></Field>
          <Field label="Business / project"><input {...b('business')} /></Field>
          <Field label="Package"><select {...b('pkg')}>{WEB_PACKAGES.map(p => <option key={p.id} value={p.id}>{p.name} ({p.price})</option>)}</select></Field>
          <Field label="Budget"><input {...b('budget')} placeholder="e.g. $500–$1,000" /></Field>
          <Field label="Timeline"><input {...b('timeline')} placeholder="e.g. live by March" /></Field>
          <div className="sm:col-span-2"><Field label="Current website (if any)" error={errors.site}><input {...b('site')} placeholder="https://" /></Field></div>
          <div className="sm:col-span-2"><Field label="What do you need? *" error={errors.details}><textarea {...b('details')} rows={4} placeholder="Pages, booking, payments, logins, examples you like…" /></Field></div>
          <div className="sm:col-span-2"><button type="submit" className="px-5 py-2.5 rounded-lg font-bold bg-violet text-white hover:brightness-110">Send quote request</button></div>
        </form>
      </div>
    </Section>
  );
};
export default WebDev;
