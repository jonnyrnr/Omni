import React, { useState } from 'react';
import { GEAR } from '../data/catalog';
import { OwnerBlock, SavedRequest, byId, copyText, downloadText, sendByEmail, todayISO } from '../lib/store';
import { Btn, Field, inputCls, Section } from './ui';

export const MyRequests: React.FC<{ requests: SavedRequest[]; setRequests: (f: (r: SavedRequest[]) => SavedRequest[]) => void; toast: (m: string) => void }> = ({ requests, setRequests, toast }) => (
  <Section id="my-requests" kicker="06 · My requests" title="Requests sent from this device" sub="Saved in this browser only, so you can resend, copy or download them later.">
    {!requests.length ? <p className="text-muted">No requests yet. Send a <a className="underline" href="#request">rental request</a> or a <a className="underline" href="#web-quote">web quote</a>.</p> : (
      <ul className="space-y-3">
        {requests.map(r => (
          <li key={r.ref} className="bg-panel border border-line rounded-xl p-4">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <b>{r.ref}</b><span className="text-xs px-2 py-0.5 rounded-full bg-panel2 text-muted">{r.kind === 'rental' ? 'Gear rental' : 'Web development'}</span>
              <span className="text-sm text-muted">{new Date(r.created).toLocaleString()}</span>
            </div>
            <p className="text-sm mt-1">{r.summary}</p>
            <details className="mt-2 text-sm"><summary className="cursor-pointer text-muted">Show full request</summary><pre className="whitespace-pre-wrap mt-2 text-xs bg-panel2 p-3 rounded-lg">{r.body}</pre></details>
            <div className="flex flex-wrap gap-2 mt-3">
              <Btn kind="ghost" onClick={() => sendByEmail(`${r.kind === 'rental' ? 'Gear rental' : 'Web quote'} request ${r.ref}`, r.body)}>Email again</Btn>
              <Btn kind="ghost" onClick={async () => toast((await copyText(r.body)) ? 'Copied.' : 'Copy failed.')}>Copy</Btn>
              <Btn kind="ghost" onClick={() => downloadText(`${r.ref}.txt`, r.body)}>Download</Btn>
              <Btn kind="danger" onClick={() => { if (confirm(`Delete ${r.ref} from this device?`)) { setRequests(x => x.filter(y => y.ref !== r.ref)); toast(`${r.ref} deleted.`); } }}>Delete</Btn>
            </div>
          </li>
        ))}
      </ul>
    )}
  </Section>
);

export const OwnerTools: React.FC<{ blocks: OwnerBlock[]; setBlocks: (f: (b: OwnerBlock[]) => OwnerBlock[]) => void; toast: (m: string) => void }> = ({ blocks, setBlocks, toast }) => {
  const [b, setB] = useState<OwnerBlock>({ id: GEAR[0].id, qty: 1, from: todayISO(), to: todayISO(), note: '' });
  const [err, setErr] = useState('');
  const add = () => {
    if (!b.from || !b.to || b.to < b.from) { setErr('End date must be on or after the start date.'); return; }
    if (b.qty < 1 || b.qty > (byId(b.id)?.qty || 0)) { setErr(`Quantity must be 1–${byId(b.id)?.qty}.`); return; }
    setErr(''); setBlocks(x => [...x, b]); toast(`Blocked ${b.qty} × ${byId(b.id)!.name}, ${b.from} → ${b.to}.`);
  };
  const csv = () => downloadText('sonicscape-blocks.csv', ['item,qty,from,to,note', ...blocks.map(x => `"${byId(x.id)?.name}",${x.qty},${x.from},${x.to},"${x.note.replace(/"/g, "'")}"`)].join('\n'));
  return (
    <Section id="owner" kicker="Owner tools" title="Block out gear" sub="For the business owner: mark units as booked or in repair so the catalog shows them as unavailable. Saved in this browser only (there is no server), so use it on the device you quote from.">
      <div className="bg-panel border border-line rounded-xl p-5 grid sm:grid-cols-5 gap-3 items-end">
        <Field label="Item"><select value={b.id} onChange={e => setB({ ...b, id: e.target.value })} className={inputCls}>{GEAR.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></Field>
        <Field label="Units"><input type="number" min={1} value={b.qty} onChange={e => setB({ ...b, qty: +e.target.value })} className={inputCls} /></Field>
        <Field label="From"><input type="date" value={b.from} onChange={e => setB({ ...b, from: e.target.value })} className={inputCls} /></Field>
        <Field label="To"><input type="date" value={b.to} onChange={e => setB({ ...b, to: e.target.value })} className={inputCls} /></Field>
        <Field label="Reason"><input value={b.note} onChange={e => setB({ ...b, note: e.target.value })} placeholder="Repair / booked" className={inputCls} /></Field>
        <div className="sm:col-span-5 flex gap-2 flex-wrap"><Btn onClick={add}>Block these dates</Btn><Btn kind="ghost" onClick={csv} disabled={!blocks.length}>Export CSV</Btn>{err && <span className="text-sm text-red-300" role="alert">{err}</span>}</div>
      </div>
      {blocks.length > 0 && (
        <ul className="mt-4 divide-y divide-line text-sm">
          {blocks.map((x, i) => (
            <li key={i} className="py-2 flex items-center gap-3"><span className="flex-1">{x.qty} × {byId(x.id)?.name} · {x.from} → {x.to}{x.note && ` · ${x.note}`}</span>
              <button type="button" className="text-red-300" onClick={() => setBlocks(y => y.filter((_, j) => j !== i))}>Remove</button></li>
          ))}
        </ul>
      )}
    </Section>
  );
};
