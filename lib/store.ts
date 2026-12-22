import { useEffect, useState } from 'react';
import { GEAR, EXISTING_BOOKINGS, GearItem, CONTACT_EMAIL, BUSINESS } from '../data/catalog';

/** useState that persists to localStorage. */
export function useLocal<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [val, setVal] = useState<T>(() => {
    try { const s = localStorage.getItem(key); return s ? (JSON.parse(s) as T) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* storage full / private mode */ } }, [key, val]);
  return [val, setVal];
}

export type CartLine = { id: string; qty: number };

export interface SavedRequest {
  ref: string;
  kind: 'rental' | 'web';
  created: string;
  status: 'Sent to email' | 'Draft';
  summary: string;
  body: string;
  total?: number;
  // rental-only, used for availability holds on this device
  from?: string; to?: string; lines?: CartLine[];
}

export interface OwnerBlock { id: string; qty: number; from: string; to: string; note: string }

export const byId = (id: string): GearItem | undefined => GEAR.find(g => g.id === id);

export function daysBetween(from: string, to: string): number {
  if (!from || !to) return 0;
  const a = new Date(from + 'T00:00:00'), b = new Date(to + 'T00:00:00');
  const d = Math.round((b.getTime() - a.getTime()) / 86400000) + 1; // inclusive
  return d > 0 ? d : 0;
}

/** Price for N days: whole weeks at the week rate, leftover days at the day rate, capped at one more week. */
export function linePrice(item: GearItem, days: number, qty: number): number {
  if (days <= 0) return 0;
  const weeks = Math.floor(days / 7), rest = days % 7;
  const per = weeks * item.weekRate + Math.min(rest * item.dayRate, item.weekRate);
  return per * qty;
}

const overlaps = (a1: string, a2: string, b1: string, b2: string) => a1 <= b2 && b1 <= a2;

/** Units of an item still free across the whole date range. */
export function unitsFree(id: string, from: string, to: string, ownerBlocks: OwnerBlock[] = []): number {
  const item = byId(id); if (!item) return 0;
  if (!from || !to) return item.qty;
  const taken = [...EXISTING_BOOKINGS, ...ownerBlocks]
    .filter(b => b.id === id && overlaps(from, to, b.from, b.to))
    .reduce((s, b) => s + b.qty, 0);
  return Math.max(0, item.qty - taken);
}

export const newRef = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`;

export function mailtoHref(subject: string, body: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Opens the visitor's email app with the request filled in. Returns the href used. */
export function sendByEmail(subject: string, body: string): string {
  const href = mailtoHref(subject, body);
  const a = document.createElement('a');
  a.href = href; a.style.display = 'none';
  document.body.appendChild(a); a.click(); a.remove();
  return href;
}

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try {
      const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
    } catch { return false; }
  }
}

export function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
export { BUSINESS };
