import React, { useState } from 'react';
import { GEAR } from '../data/catalog';
import { CartLine, byId } from '../lib/store';
import { geminiJSON, hasGeminiKey, openKeyPanel, errorText } from '../lib/gemini';
import { Btn, Field, inputCls, Section } from './ui';

type Rec = { id: string; qty: number; reason: string };
const EVENTS = ['Speech / meeting', 'Wedding ceremony + reception', 'Party / DJ', 'Live band', 'Acoustic / coffee-shop set', 'Movie night'];

/** Rule-based planner: works with no AI key. */
export function planLocally(event: string, people: number, outdoor: boolean, wireless: number, lights: boolean): Rec[] {
  const r: Rec[] = []; const push = (id: string, qty: number, reason: string) => qty > 0 && r.push({ id, qty, reason });
  const loud = event === 'Live band' || event === 'Party / DJ';
  const big = people > 150 || (outdoor && people > 80);
  const tops = people > 300 ? 4 : 2;
  if (people <= 40 && !loud) push('jbl-eon710', 1, 'One 10" speaker covers a small room for speech.');
  else push('qsc-k122', tops, `${tops} main speakers for ${people} people${outdoor ? ' outdoors' : ''}.`);
  if (people > 40 || loud) push('speaker-stand', Math.ceil((people <= 40 && !loud ? 1 : tops) / 2), 'Stands lift the speakers above the crowd so the back can hear.');
  if (loud || big) push('qsc-ks118', loud && big ? 2 : 1, 'Subwoofer for full-range music.');
  if (event === 'Live band') {
    push('x32-compact', 1, 'Enough inputs for a full band, with recallable scenes.');
    push('snake-16', 1, 'Runs stage inputs back to the mixer.');
    push('qsc-cp8', 4, 'Monitors so the band hears itself.');
    push('beta91-kit', 1, 'Drum mics.'); push('sm58', 4, 'Vocal mics.'); push('sm57', 3, 'Guitar amp / snare mics.');
    push('di-box', 3, 'Keys, bass and playback.'); push('mic-stand', 7, 'One per mic.');
  } else if (event === 'Party / DJ') {
    push('ddj-flx6', 1, 'DJ controller (bring a laptop with rekordbox or Serato).');
    push('sm58', 1, 'MC mic for announcements.');
  } else if (event === 'Acoustic / coffee-shop set') {
    push('xr18', 1, 'Small digital mixer, mix from a phone or tablet.');
    push('sm58', 2, 'Vocal mics.'); push('di-box', 2, 'Acoustic guitar / keys DI.'); push('mic-stand', 2, 'Mic stands.'); push('qsc-cp8', 1, 'One monitor for the performer.');
  } else if (event === 'Movie night') {
    push('projector', 1, 'Projector and 100" screen.');
    push('mg10xu', 1, 'Small mixer to feed laptop audio to the speakers.');
  } else {
    push('mg10xu', 1, 'Simple mixer for mics and background music.');
  }
  if (event.startsWith('Speech') || event.startsWith('Wedding')) push('blx-wireless', Math.max(1, wireless), 'Wireless handhelds for speeches and toasts.');
  else if (wireless > 0) push('blx-wireless', wireless, 'Wireless handhelds as requested.');
  if (event.startsWith('Wedding')) { push('mic-stand', 1, 'Stand for the officiant.'); push('ddj-flx6', 1, 'For reception music.'); }
  if (lights) push(people > 120 ? 'uplights' : 'par-pack', 1, people > 120 ? 'Wireless uplights for room color.' : 'LED washes for the stage or dance floor.');
  // merge duplicates and clamp to stock
  const merged: Record<string, Rec> = {};
  for (const x of r) { merged[x.id] = merged[x.id] ? { ...merged[x.id], qty: merged[x.id].qty + x.qty } : x; }
  return Object.values(merged).map(x => ({ ...x, qty: Math.min(x.qty, byId(x.id)?.qty || 0) }));
}

const Planner: React.FC<{ addLines: (l: CartLine[]) => void; toast: (m: string) => void }> = ({ addLines, toast }) => {
  const [event, setEvent] = useState(EVENTS[0]);
  const [people, setPeople] = useState(60);
  const [outdoor, setOutdoor] = useState(false);
  const [wireless, setWireless] = useState(1);
  const [lights, setLights] = useState(false);
  const [details, setDetails] = useState('');
  const [recs, setRecs] = useState<Rec[] | null>(null);
  const [source, setSource] = useState<'local' | 'ai'>('local');
  const [aiNote, setAiNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const runLocal = () => { setErr(''); setAiNote(''); setSource('local'); setRecs(planLocally(event, people, outdoor, wireless, lights)); };

  const runAI = async () => {
    setErr('');
    if (!hasGeminiKey()) { setErr('AI refinement needs a Gemini key. Add one with the 🔑 button, or use the built-in planner (no key needed).'); openKeyPanel(); return; }
    setBusy(true);
    try {
      const catalog = GEAR.map(g => `${g.id}: ${g.name} (${g.specs}; ${g.qty} owned)`).join('\n');
      const out = await geminiJSON<{ items: Rec[]; note: string }>(
        `Event: ${event}. Guests: ${people}. ${outdoor ? 'Outdoors.' : 'Indoors.'} Wireless mics wanted: ${wireless}. Lighting: ${lights ? 'yes' : 'no'}. Extra details: ${details || 'none'}.\n\nRental catalog (id: name):\n${catalog}\n\nRecommend a kit using ONLY ids from the catalog, never more than the owned quantity. Return {"items":[{"id","qty","reason"}],"note":"one short tip"}.`,
        { system: 'You are an experienced live-sound tech for SonicScape Media, an audio rental company in Phoenix, AZ. Be practical and concise.', temperature: 0.4,
          schema: { type: 'OBJECT', properties: { items: { type: 'ARRAY', items: { type: 'OBJECT', properties: { id: { type: 'STRING' }, qty: { type: 'INTEGER' }, reason: { type: 'STRING' } }, required: ['id', 'qty', 'reason'] } }, note: { type: 'STRING' } }, required: ['items', 'note'] } });
      const clean = (out.items || []).filter(i => byId(i.id)).map(i => ({ ...i, qty: Math.max(1, Math.min(i.qty, byId(i.id)!.qty)) }));
      if (!clean.length) throw new Error('The AI returned no items from the catalog. Showing the built-in plan instead.');
      setRecs(clean); setSource('ai'); setAiNote(out.note || '');
    } catch (e) {
      setErr(errorText(e)); setRecs(planLocally(event, people, outdoor, wireless, lights)); setSource('local');
    } finally { setBusy(false); }
  };

  return (
    <Section id="planner" kicker="05 · Gear planner" title="Not sure what to rent?" sub="Describe the event and get a kit list from what's actually in stock. The built-in planner works instantly; with a Gemini key you can also ask the AI to refine it.">
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-panel border border-line rounded-xl p-5 grid sm:grid-cols-2 gap-3">
          <Field label="Event"><select value={event} onChange={e => setEvent(e.target.value)} className={inputCls}>{EVENTS.map(x => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Guests"><input type="number" min={5} max={1000} value={people} onChange={e => setPeople(Math.max(5, Math.min(1000, +e.target.value || 5)))} className={inputCls} /></Field>
          <Field label="Wireless mics"><input type="number" min={0} max={4} value={wireless} onChange={e => setWireless(Math.max(0, Math.min(4, +e.target.value || 0)))} className={inputCls} /></Field>
          <div className="flex flex-col justify-end gap-2 text-sm">
            <label className="flex gap-2 items-center cursor-pointer"><input type="checkbox" checked={outdoor} onChange={e => setOutdoor(e.target.checked)} className="accent-violet" /> Outdoors</label>
            <label className="flex gap-2 items-center cursor-pointer"><input type="checkbox" checked={lights} onChange={e => setLights(e.target.checked)} className="accent-violet" /> Add lighting</label>
          </div>
          <div className="sm:col-span-2"><Field label="Anything else (used by AI refine)"><input value={details} onChange={e => setDetails(e.target.value)} placeholder="e.g. ceremony in the courtyard, reception inside" className={inputCls} /></Field></div>
          <div className="sm:col-span-2 flex flex-wrap gap-2">
            <Btn onClick={runLocal}>Plan my gear</Btn>
            <Btn kind="ghost" onClick={runAI} disabled={busy}>{busy ? 'Asking Gemini…' : '✨ Refine with AI'}</Btn>
          </div>
          {err && <p className="sm:col-span-2 text-sm text-amber-300" role="alert">{err}</p>}
        </div>
        <div className="bg-panel border border-line rounded-xl p-5" aria-live="polite">
          {!recs ? <p className="text-muted">Your kit list appears here.</p> : (
            <>
              <p className="text-xs font-mono uppercase tracking-widest text-cyan">{source === 'ai' ? 'Gemini suggestion' : 'Built-in planner (no AI key needed)'}</p>
              <ul className="mt-3 space-y-2 text-sm">{recs.map(r => <li key={r.id}><b>{r.qty} × {byId(r.id)!.name}</b><br /><span className="text-muted">{r.reason}</span></li>)}</ul>
              {aiNote && <p className="mt-3 text-sm italic text-muted">Tip: {aiNote}</p>}
              <Btn className="mt-4" onClick={() => { addLines(recs.map(r => ({ id: r.id, qty: r.qty }))); toast('Kit added to your rental request.'); document.getElementById('request')?.scrollIntoView({ behavior: 'smooth' }); }}>Add all to my request</Btn>
            </>
          )}
        </div>
      </div>
    </Section>
  );
};
export default Planner;
