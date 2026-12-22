import React, { useMemo, useState } from 'react';
import { GEAR, CATEGORIES, BUNDLES, SERVICES, GearCategory } from '../data/catalog';
import { CartLine, OwnerBlock, SavedRequest, byId, daysBetween, linePrice, unitsFree, money, newRef, sendByEmail, copyText, downloadText, todayISO } from '../lib/store';
import { Btn, Field, inputCls, Section } from './ui';

interface Props {
  cart: CartLine[]; setCart: (f: (c: CartLine[]) => CartLine[]) => void;
  dates: { from: string; to: string }; setDates: (d: { from: string; to: string }) => void;
  blocks: OwnerBlock[]; requests: SavedRequest[];
  onSaved: (r: SavedRequest) => void; toast: (m: string) => void;
}

const emptyContact = { name: '', email: '', phone: '', event: '', venue: '', notes: '' };

const Rentals: React.FC<Props> = ({ cart, setCart, dates, setDates, blocks, onSaved, toast }) => {
  const [cat, setCat] = useState<'All' | GearCategory>('All');
  const [q, setQ] = useState('');
  const [onlyFree, setOnlyFree] = useState(false);
  const [delivery, setDelivery] = useState(true);
  const [techHours, setTechHours] = useState(0);
  const [contact, setContact] = useState(emptyContact);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<SavedRequest | null>(null);

  const days = daysBetween(dates.from, dates.to);
  const datesOk = !!dates.from && !!dates.to && days > 0;
  const free = (id: string) => unitsFree(id, dates.from, dates.to, blocks);
  const inCart = (id: string) => cart.find(l => l.id === id)?.qty || 0;

  const list = useMemo(() => GEAR.filter(g =>
    (cat === 'All' || g.category === cat) &&
    (!q || (g.name + g.brand + g.specs).toLowerCase().includes(q.toLowerCase())) &&
    (!onlyFree || free(g.id) > 0)
  ), [cat, q, onlyFree, dates, blocks]);

  const add = (id: string, n = 1) => {
    const max = free(id);
    setCart(c => {
      const cur = c.find(l => l.id === id)?.qty || 0;
      const next = Math.min(max, cur + n);
      if (next === cur) { toast(`No more ${byId(id)?.name} free${datesOk ? ' for those dates' : ''}.`); return c; }
      return cur ? c.map(l => l.id === id ? { ...l, qty: next } : l) : [...c, { id, qty: next }];
    });
  };
  const setQty = (id: string, qty: number) => setCart(c => qty <= 0 ? c.filter(l => l.id !== id) : c.map(l => l.id === id ? { ...l, qty: Math.min(qty, free(id)) } : l));

  const addBundle = (bid: string) => {
    const b = BUNDLES.find(x => x.id === bid)!; const short: string[] = [];
    setCart(c => {
      let next = [...c];
      for (const it of b.items) {
        const cur = next.find(l => l.id === it.id)?.qty || 0;
        const want = Math.min(free(it.id), cur + it.qty);
        if (want < cur + it.qty) short.push(byId(it.id)!.name);
        next = cur ? next.map(l => l.id === it.id ? { ...l, qty: want } : l) : want > 0 ? [...next, { id: it.id, qty: want }] : next;
      }
      return next;
    });
    toast(short.length ? `Added "${b.name}", but short on: ${short.join(', ')}` : `Added "${b.name}" to your request.`);
    document.getElementById('request')?.scrollIntoView({ behavior: 'smooth' });
  };

  const gearTotal = cart.reduce((s, l) => s + linePrice(byId(l.id)!, Math.max(days, 1), l.qty), 0);
  const total = gearTotal + (delivery && cart.length ? SERVICES.delivery.price : 0) + techHours * SERVICES.tech.perHour;
  const deposit = Math.round(total * SERVICES.depositPct) / 100;
  const overbooked = cart.filter(l => l.qty > free(l.id));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!cart.length) e.cart = 'Add at least one item.';
    if (!datesOk) e.dates = 'Pick a start and end date (end on or after start).';
    else if (dates.from < todayISO()) e.dates = 'Start date is in the past.';
    if (overbooked.length) e.cart = `Not enough free for those dates: ${overbooked.map(l => byId(l.id)!.name).join(', ')}.`;
    if (contact.name.trim().length < 2) e.name = 'Your name, please.';
    if (!/^\S+@\S+\.\S+$/.test(contact.email)) e.email = 'A valid email so we can reply.';
    if (contact.phone && contact.phone.replace(/\D/g, '').length < 10) e.phone = 'Phone looks short (10 digits).';
    setErrors(e);
    if (Object.keys(e).length) { toast('Please fix the highlighted fields.'); return; }
    const ref = newRef('RENT');
    const lines = cart.map(l => { const g = byId(l.id)!; return `- ${l.qty} x ${g.name} (${money(g.dayRate)}/day, ${money(g.weekRate)}/week) = ${money(linePrice(g, days, l.qty))}`; });
    const body = [
      `Gear rental request ${ref}`,
      `Dates: ${dates.from} to ${dates.to} (${days} day${days > 1 ? 's' : ''})`, '',
      ...lines, '',
      delivery ? `Delivery, setup & pickup: ${money(SERVICES.delivery.price)}` : 'Pickup by customer (no delivery)',
      techHours ? `On-site sound tech: ${techHours} hr x ${money(SERVICES.tech.perHour)} = ${money(techHours * SERVICES.tech.perHour)}` : 'No on-site tech',
      `Estimated total: ${money(total)} (deposit ${SERVICES.depositPct}%: ${money(deposit)})`, '',
      `Name: ${contact.name}`, `Email: ${contact.email}`, `Phone: ${contact.phone || '-'}`,
      `Event: ${contact.event || '-'}`, `Venue / address: ${contact.venue || '-'}`, `Notes: ${contact.notes || '-'}`, '',
      'Estimate only. SonicScape Media will confirm availability and send a final quote. No payment has been taken.',
    ].join('\n');
    const req: SavedRequest = { ref, kind: 'rental', created: new Date().toISOString(), status: 'Sent to email', summary: `${cart.reduce((s, l) => s + l.qty, 0)} items, ${dates.from} → ${dates.to}, est. ${money(total)}`, body, total, from: dates.from, to: dates.to, lines: cart };
    onSaved(req);
    sendByEmail(`Gear rental request ${ref} (${dates.from})`, body);
    setSent(req); setCart(() => []); setContact(emptyContact); setTechHours(0);
    toast(`Request ${ref} saved. Your email app should open with it filled in.`);
  };

  const c = (k: keyof typeof contact) => ({ value: contact[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setContact({ ...contact, [k]: e.target.value }), className: inputCls });

  return (
    <>
      <Section id="rentals" kicker="01 · Audio gear rental" title="Rent PA, mics, mixers and lights" sub="Pick your dates first: every item shows how many units are free for exactly those days. Build a request, then send it. Nothing is charged online; you get a confirmed quote back by email.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-panel border border-line rounded-xl p-4">
          <Field label="Start date" error={errors.dates}><input id="date-from" type="date" min={todayISO()} value={dates.from} onChange={e => setDates({ from: e.target.value, to: dates.to && dates.to < e.target.value ? e.target.value : dates.to })} className={inputCls} /></Field>
          <Field label="End date"><input id="date-to" type="date" min={dates.from || todayISO()} value={dates.to} onChange={e => setDates({ ...dates, to: e.target.value })} className={inputCls} /></Field>
          <Field label="Search"><input value={q} onChange={e => setQ(e.target.value)} placeholder="e.g. wireless, sub, X32" className={inputCls} /></Field>
          <label className="flex items-end gap-2 text-sm pb-2 cursor-pointer"><input type="checkbox" checked={onlyFree} onChange={e => setOnlyFree(e.target.checked)} className="h-4 w-4 accent-violet" /> Only show items free for my dates</label>
        </div>
        <p className="mt-2 text-sm text-muted">{datesOk ? `${days} day${days > 1 ? 's' : ''} selected. 7+ days are billed at the weekly rate.` : 'No dates yet: showing total units owned.'}</p>

        <div className="flex flex-wrap gap-2 mt-4" role="tablist" aria-label="Category">
          {(['All', ...CATEGORIES] as const).map(k => (
            <button key={k} type="button" role="tab" aria-selected={cat === k} onClick={() => setCat(k)}
              className={`px-3 py-1.5 rounded-full text-sm border ${cat === k ? 'bg-cyan text-black border-cyan font-semibold' : 'border-line text-muted hover:text-ink'}`}>{k}</button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {list.map(g => {
            const f = free(g.id), n = inCart(g.id);
            return (
              <article key={g.id} className="bg-panel border border-line rounded-xl p-4 flex flex-col">
                <div className="flex items-start gap-3">
                  <div className="text-3xl w-12 h-12 grid place-items-center rounded-lg bg-panel2" aria-hidden>{g.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-bold leading-tight">{g.name}</h3>
                    <p className="text-xs text-muted">{g.category} · {g.specs}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="text-xl font-extrabold">{money(g.dayRate)}<span className="text-sm text-muted font-normal">/day</span></span>
                  <span className="text-sm text-muted">{money(g.weekRate)}/week</span>
                </div>
                <p className={`mt-1 text-sm ${f === 0 ? 'text-red-300' : 'text-emerald-300'}`}>
                  {f === 0 ? 'Booked for these dates' : `${f} of ${g.qty} free${datesOk ? ' for your dates' : ''}`}
                </p>
                <div className="mt-auto pt-3 flex items-center gap-2">
                  {n > 0 ? (
                    <div className="flex items-center gap-2">
                      <Btn kind="ghost" aria-label={`Remove one ${g.name}`} onClick={() => setQty(g.id, n - 1)}>−</Btn>
                      <span className="w-6 text-center" aria-label="quantity">{n}</span>
                      <Btn kind="ghost" aria-label={`Add one more ${g.name}`} disabled={n >= f} onClick={() => add(g.id)}>+</Btn>
                      <span className="text-xs text-muted">in request</span>
                    </div>
                  ) : (
                    <Btn disabled={f === 0} onClick={() => add(g.id)}>Add to request</Btn>
                  )}
                </div>
              </article>
            );
          })}
          {!list.length && <p className="text-muted">Nothing matches. <button type="button" className="underline" onClick={() => { setCat('All'); setQ(''); setOnlyFree(false); }}>Clear filters</button></p>}
        </div>
      </Section>

      <Section id="packages" kicker="02 · Ready-made packages" title="Packages for common events" sub="One tap adds the whole kit to your request. You can change quantities afterwards.">
        <div className="grid md:grid-cols-3 gap-4">
          {BUNDLES.map(b => {
            const perDay = b.items.reduce((s, it) => s + byId(it.id)!.dayRate * it.qty, 0);
            const short = b.items.filter(it => free(it.id) < it.qty);
            return (
              <article key={b.id} className="bg-panel border border-line rounded-xl p-5 flex flex-col">
                <h3 className="text-lg font-bold">{b.name}</h3>
                <p className="text-sm text-muted">{b.fits}</p>
                <ul className="mt-3 text-sm space-y-1 flex-1">{b.items.map(it => <li key={it.id}>{it.qty} × {byId(it.id)!.name}</li>)}</ul>
                <p className="mt-3 font-extrabold text-xl">{money(perDay)}<span className="text-sm font-normal text-muted">/day</span></p>
                {short.length > 0 && <p className="text-xs text-amber-300 mt-1">Short for your dates: {short.map(s => byId(s.id)!.name).join(', ')}</p>}
                <Btn className="mt-3" onClick={() => addBundle(b.id)}>Add package to request</Btn>
              </article>
            );
          })}
        </div>
      </Section>

      <Section id="request" kicker="03 · Your rental request" title="Review and send" sub={`Estimate only. A ${SERVICES.depositPct}% deposit holds the gear once we confirm by email. No card is taken on this site.`}>
        {sent && (
          <div className="mb-6 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4" role="status">
            <p className="font-bold">Request {sent.ref} saved on this device.</p>
            <p className="text-sm text-muted">Your email app should have opened with the request filled in; press Send there. If it didn't open, copy or download it and email it to jonnywiese68@gmail.com.</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Btn kind="ghost" onClick={() => sendByEmail(`Gear rental request ${sent.ref}`, sent.body)}>Open email again</Btn>
              <Btn kind="ghost" onClick={async () => toast((await copyText(sent.body)) ? 'Request copied.' : 'Copy failed. Use Download.')}>Copy request</Btn>
              <Btn kind="ghost" onClick={() => downloadText(`${sent.ref}.txt`, sent.body)}>Download .txt</Btn>
              <Btn kind="ghost" onClick={() => setSent(null)}>Start a new request</Btn>
            </div>
          </div>
        )}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-panel border border-line rounded-xl p-5">
            <h3 className="font-bold text-lg">Items {datesOk && <span className="text-sm font-normal text-muted">· {dates.from} → {dates.to} ({days} days)</span>}</h3>
            {errors.cart && <p className="text-sm text-red-300 mt-1" role="alert">{errors.cart}</p>}
            {!cart.length ? <p className="text-muted mt-3">Nothing yet. <a className="underline" href="#rentals">Browse gear</a> or <a className="underline" href="#packages">add a package</a>.</p> : (
              <ul className="mt-3 divide-y divide-line">
                {cart.map(l => { const g = byId(l.id)!; const over = l.qty > free(l.id); return (
                  <li key={l.id} className="py-2 flex items-center gap-2 text-sm">
                    <span className="flex-1">{g.name}{over && <span className="text-red-300"> (only {free(l.id)} free)</span>}</span>
                    <input aria-label={`Quantity of ${g.name}`} type="number" min={0} max={g.qty} value={l.qty} onChange={e => setQty(l.id, +e.target.value)} className={inputCls + ' !w-16 !py-1'} />
                    <span className="w-20 text-right">{money(linePrice(g, Math.max(days, 1), l.qty))}</span>
                    <button type="button" aria-label={`Remove ${g.name}`} onClick={() => setQty(l.id, 0)} className="text-red-300 px-2">✕</button>
                  </li>); })}
              </ul>
            )}
            <div className="mt-4 space-y-2 text-sm">
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={delivery} onChange={e => setDelivery(e.target.checked)} className="accent-violet" /> {SERVICES.delivery.label} (+{money(SERVICES.delivery.price)})</label>
              <label className="flex items-center gap-2">On-site sound tech <input aria-label="Tech hours" type="number" min={0} max={16} value={techHours} onChange={e => setTechHours(Math.max(0, Math.min(16, +e.target.value)))} className={inputCls + ' !w-16 !py-1'} /> hours × {money(SERVICES.tech.perHour)}</label>
            </div>
            <div className="mt-4 border-t border-line pt-3 text-sm space-y-1">
              <p className="flex justify-between"><span>Gear{datesOk ? '' : ' (1 day, no dates yet)'}</span><span>{money(gearTotal)}</span></p>
              <p className="flex justify-between text-lg font-extrabold"><span>Estimated total</span><span id="est-total">{money(total)}</span></p>
              <p className="flex justify-between text-muted"><span>Deposit to hold ({SERVICES.depositPct}%)</span><span>{money(deposit)}</span></p>
            </div>
          </div>
          <form className="bg-panel border border-line rounded-xl p-5 grid sm:grid-cols-2 gap-3" onSubmit={e => { e.preventDefault(); submit(); }} noValidate>
            <Field label="Name *" error={errors.name}><input {...c('name')} autoComplete="name" /></Field>
            <Field label="Email *" error={errors.email}><input {...c('email')} type="email" autoComplete="email" /></Field>
            <Field label="Phone" error={errors.phone}><input {...c('phone')} type="tel" autoComplete="tel" /></Field>
            <Field label="Event type"><input {...c('event')} placeholder="Wedding, band show, meeting…" /></Field>
            <div className="sm:col-span-2"><Field label="Venue / delivery address"><input {...c('venue')} placeholder="City or full address" /></Field></div>
            <div className="sm:col-span-2"><Field label="Notes"><textarea {...c('notes')} rows={3} placeholder="Load-in time, power, stairs, anything we should know" /></Field></div>
            <div className="sm:col-span-2 flex flex-wrap gap-2 items-center">
              <button type="submit" className="px-5 py-2.5 rounded-lg font-bold bg-violet text-white hover:brightness-110">Send rental request</button>
              <span className="text-xs text-muted">Opens your email app addressed to SonicScape Media and saves a copy under "My requests".</span>
            </div>
          </form>
        </div>
      </Section>
    </>
  );
};

export default Rentals;
