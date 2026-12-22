import React, { useCallback, useEffect, useRef, useState } from 'react';
import Rentals from './components/Rentals';
import WebDev from './components/WebDev';
import Planner from './components/Planner';
import { MyRequests, OwnerTools } from './components/Account';
import { Toast } from './components/ui';
import { CartLine, OwnerBlock, SavedRequest, useLocal, byId } from './lib/store';
import { CONTACT_EMAIL } from './data/catalog';

const NAV = [['#rentals', 'Gear rental'], ['#packages', 'Packages'], ['#webdev', 'Web development'], ['#planner', 'Planner'], ['#my-requests', 'My requests']];

const App: React.FC = () => {
  const [cart, setCart] = useLocal<CartLine[]>('ssm.cart', []);
  const [dates, setDates] = useLocal('ssm.dates', { from: '', to: '' });
  const [requests, setRequests] = useLocal<SavedRequest[]>('ssm.requests', []);
  const [blocks, setBlocks] = useLocal<OwnerBlock[]>('ssm.blocks', []);
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<number>();
  const toast = useCallback((m: string) => { setMsg(m); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setMsg(null), 3500); }, []);
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const [showOwner, setShowOwner] = useState(() => location.hash === '#owner');
  useEffect(() => { const h = () => location.hash === '#owner' && setShowOwner(true); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);

  const addLines = (lines: CartLine[]) => setCart(c => {
    let next = [...c];
    for (const l of lines) {
      const cur = next.find(x => x.id === l.id);
      const max = byId(l.id)?.qty || 0;
      next = cur ? next.map(x => x.id === l.id ? { ...x, qty: Math.min(max, x.qty + l.qty) } : x) : [...next, { id: l.id, qty: Math.min(max, l.qty) }];
    }
    return next;
  });

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-50 bg-bg/80 backdrop-blur border-b border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <a href="#top" className="font-extrabold text-lg whitespace-nowrap"><span className="text-violet">◉</span> SonicScape <span className="text-muted font-medium">Media</span></a>
          <nav className="flex-1 overflow-x-auto"><ul className="flex gap-4 text-sm text-muted whitespace-nowrap">{NAV.map(([h, l]) => <li key={h}><a href={h} className="hover:text-ink">{l}</a></li>)}</ul></nav>
          <a href="#request" className="text-sm px-3 py-1.5 rounded-full border border-line whitespace-nowrap" aria-label={`Rental request, ${count} items`}>Request <span className="ml-1 inline-block min-w-5 px-1.5 rounded-full bg-violet text-white text-xs">{count}</span></a>
        </div>
      </header>

      <main id="top">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <p className="font-mono text-xs tracking-[0.25em] uppercase text-cyan">Phoenix · Tempe · Mesa</p>
          <h1 className="mt-3 text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">Audio gear rental<br /><span className="bg-gradient-to-r from-violet to-cyan bg-clip-text text-transparent">& web development.</span></h1>
          <p className="mt-5 text-lg text-muted max-w-2xl">SonicScape Media rents PA systems, mics, mixers and lights for events around the Valley, with delivery and an on-site tech if you want one. We also build fast websites and booking apps for local businesses.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#rentals" className="px-5 py-3 rounded-lg font-bold bg-violet text-white hover:brightness-110">Rent gear</a>
            <a href="#webdev" className="px-5 py-3 rounded-lg font-bold border border-line hover:bg-white/5">Get a website quote</a>
            <a href="#planner" className="px-5 py-3 rounded-lg font-bold border border-line hover:bg-white/5">Help me choose gear</a>
          </div>
        </section>

        <Rentals cart={cart} setCart={setCart} dates={dates} setDates={setDates} blocks={blocks} requests={requests}
          onSaved={r => setRequests(x => [r, ...x])} toast={toast} />
        <WebDev onSaved={r => setRequests(x => [r, ...x])} toast={toast} />
        <Planner addLines={addLines} toast={toast} />
        <MyRequests requests={requests} setRequests={setRequests} toast={toast} />
        {showOwner ? <OwnerTools blocks={blocks} setBlocks={setBlocks} toast={toast} /> : null}

        <section id="contact" className="border-t border-line py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid md:grid-cols-3 gap-6 text-sm">
            <div><h2 className="font-bold text-lg">SonicScape Media</h2><p className="text-muted mt-1">Audio gear rental and web development, Phoenix metro, Arizona.</p></div>
            <div><h3 className="font-bold">Contact</h3><p className="mt-1"><a className="underline" href={`mailto:${CONTACT_EMAIL}?subject=SonicScape%20Media%20question`}>{CONTACT_EMAIL}</a></p><p className="text-muted">Replies within one business day.</p></div>
            <div><h3 className="font-bold">More</h3>
              <ul className="mt-1 space-y-1">
                <li><a className="underline" href="https://jonnyrnr.github.io/sonicScapeMedia/">Main site & portfolio</a></li>
                <li><a className="underline" href="https://github.com/jonnyrnr/Omni">Source code</a></li>
                <li><button type="button" className="underline" onClick={() => { setShowOwner(s => !s); setTimeout(() => document.getElementById('owner')?.scrollIntoView({ behavior: 'smooth' }), 50); }}>{showOwner ? 'Hide owner tools' : 'Owner tools'}</button></li>
              </ul></div>
          </div>
          <p className="text-center text-xs text-muted mt-10">© {new Date().getFullYear()} SonicScape Media · Prices are estimates until confirmed by email · No payments are taken on this site</p>
        </section>
      </main>
      <Toast msg={msg} />
    </div>
  );
};
export default App;
