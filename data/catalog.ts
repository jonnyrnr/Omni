// SonicScape Media rental catalog and web-development packages.
// Edit this one file to change gear, quantities, rates, packages or prices.
// Rates are in USD. Week rate = what a 7-day rental costs (typically 3x the day rate).

export type GearCategory = 'Speakers & PA' | 'Mixers' | 'Microphones' | 'Stands & Cables' | 'Lighting' | 'DJ & Playback';

export interface GearItem {
  id: string;
  name: string;
  category: GearCategory;
  brand: string;
  dayRate: number;
  weekRate: number;
  qty: number;           // units owned
  specs: string;
  icon: string;
}

export const GEAR: GearItem[] = [
  { id: 'qsc-k122', name: 'QSC K12.2 powered speaker', category: 'Speakers & PA', brand: 'QSC', dayRate: 45, weekRate: 135, qty: 4, specs: '2000 W, 12" woofer, 132 dB peak', icon: '🔊' },
  { id: 'qsc-ks118', name: 'QSC KS118 powered subwoofer', category: 'Speakers & PA', brand: 'QSC', dayRate: 65, weekRate: 195, qty: 2, specs: '3600 W, 18" driver, 136 dB peak', icon: '🔈' },
  { id: 'jbl-eon710', name: 'JBL EON710 powered speaker', category: 'Speakers & PA', brand: 'JBL', dayRate: 35, weekRate: 105, qty: 2, specs: '1300 W, 10", Bluetooth control', icon: '🔊' },
  { id: 'qsc-cp8', name: 'QSC CP8 stage monitor', category: 'Speakers & PA', brand: 'QSC', dayRate: 25, weekRate: 75, qty: 4, specs: '1000 W, 8", wedge or pole', icon: '📢' },
  { id: 'x32-compact', name: 'Behringer X32 Compact digital mixer', category: 'Mixers', brand: 'Behringer', dayRate: 85, weekRate: 255, qty: 1, specs: '40 inputs, 16 mic pres, iPad control', icon: '🎛️' },
  { id: 'xr18', name: 'Behringer XR18 rack mixer', category: 'Mixers', brand: 'Behringer', dayRate: 55, weekRate: 165, qty: 1, specs: '18 channels, Wi-Fi tablet mixing', icon: '🎛️' },
  { id: 'mg10xu', name: 'Yamaha MG10XU analog mixer', category: 'Mixers', brand: 'Yamaha', dayRate: 25, weekRate: 75, qty: 1, specs: '10 channels, FX, USB audio', icon: '🎚️' },
  { id: 'sm58', name: 'Shure SM58 vocal mic', category: 'Microphones', brand: 'Shure', dayRate: 8, weekRate: 24, qty: 8, specs: 'Dynamic cardioid, cable included', icon: '🎤' },
  { id: 'sm57', name: 'Shure SM57 instrument mic', category: 'Microphones', brand: 'Shure', dayRate: 8, weekRate: 24, qty: 6, specs: 'Dynamic, for amps and snare', icon: '🎙️' },
  { id: 'blx-wireless', name: 'Shure BLX24/SM58 wireless mic', category: 'Microphones', brand: 'Shure', dayRate: 30, weekRate: 90, qty: 4, specs: 'Handheld, 300 ft range', icon: '📡' },
  { id: 'beta91-kit', name: 'Drum mic kit (7 pieces)', category: 'Microphones', brand: 'Shure', dayRate: 40, weekRate: 120, qty: 1, specs: 'Kick, snare, 3 toms, 2 overheads', icon: '🥁' },
  { id: 'di-box', name: 'Radial ProDI direct box', category: 'Stands & Cables', brand: 'Radial', dayRate: 6, weekRate: 18, qty: 6, specs: 'Passive DI for keys, bass, laptop', icon: '🔌' },
  { id: 'mic-stand', name: 'K&M boom mic stand', category: 'Stands & Cables', brand: 'K&M', dayRate: 5, weekRate: 15, qty: 10, specs: 'Tripod base, telescoping boom', icon: '🎙️' },
  { id: 'speaker-stand', name: 'Speaker stand (pair)', category: 'Stands & Cables', brand: 'Ultimate', dayRate: 12, weekRate: 36, qty: 3, specs: 'Up to 6.5 ft, 150 lb each', icon: '📐' },
  { id: 'snake-16', name: '16x4 stage snake, 100 ft', category: 'Stands & Cables', brand: 'Hosa', dayRate: 25, weekRate: 75, qty: 1, specs: '16 sends, 4 returns', icon: '🧵' },
  { id: 'par-pack', name: 'LED PAR wash lights (4-pack)', category: 'Lighting', brand: 'Chauvet', dayRate: 40, weekRate: 120, qty: 2, specs: 'RGB, DMX or sound-active, stands', icon: '💡' },
  { id: 'uplights', name: 'Wireless battery uplights (8)', category: 'Lighting', brand: 'Chauvet', dayRate: 80, weekRate: 240, qty: 1, specs: '8 hr battery, app color control', icon: '🌈' },
  { id: 'ddj-flx6', name: 'Pioneer DDJ-FLX6 DJ controller', category: 'DJ & Playback', brand: 'Pioneer DJ', dayRate: 45, weekRate: 135, qty: 1, specs: '4-channel, rekordbox / Serato', icon: '🎧' },
  { id: 'projector', name: 'Projector + 100" screen', category: 'DJ & Playback', brand: 'Epson', dayRate: 75, weekRate: 225, qty: 1, specs: '4000 lumens, HDMI, tripod screen', icon: '📽️' },
];

export const CATEGORIES: GearCategory[] = ['Speakers & PA', 'Mixers', 'Microphones', 'Stands & Cables', 'Lighting', 'DJ & Playback'];

export interface Bundle { id: string; name: string; fits: string; items: { id: string; qty: number }[]; }

export const BUNDLES: Bundle[] = [
  { id: 'speech', name: 'Speech & meeting PA', fits: 'Up to 75 people: talks, ceremonies, meetings', items: [{ id: 'qsc-k122', qty: 2 }, { id: 'speaker-stand', qty: 1 }, { id: 'mg10xu', qty: 1 }, { id: 'blx-wireless', qty: 2 }] },
  { id: 'party', name: 'Party & DJ package', fits: 'Up to 150 people: parties, quinceañeras, DJ sets', items: [{ id: 'qsc-k122', qty: 2 }, { id: 'qsc-ks118', qty: 1 }, { id: 'speaker-stand', qty: 1 }, { id: 'ddj-flx6', qty: 1 }, { id: 'par-pack', qty: 1 }, { id: 'sm58', qty: 1 }] },
  { id: 'band', name: 'Live band package', fits: '4–5 piece band, up to 250 people', items: [{ id: 'qsc-k122', qty: 2 }, { id: 'qsc-ks118', qty: 2 }, { id: 'qsc-cp8', qty: 4 }, { id: 'x32-compact', qty: 1 }, { id: 'snake-16', qty: 1 }, { id: 'sm58', qty: 4 }, { id: 'sm57', qty: 3 }, { id: 'beta91-kit', qty: 1 }, { id: 'di-box', qty: 3 }, { id: 'mic-stand', qty: 7 }, { id: 'speaker-stand', qty: 1 }] },
];

// Dates already taken, so the availability check has real data. Format YYYY-MM-DD, inclusive.
export const EXISTING_BOOKINGS: { id: string; qty: number; from: string; to: string }[] = [
  { id: 'x32-compact', qty: 1, from: '2027-01-09', to: '2027-01-10' },
  { id: 'qsc-k122', qty: 2, from: '2026-12-31', to: '2027-01-01' },
  { id: 'qsc-ks118', qty: 2, from: '2026-12-31', to: '2027-01-01' },
  { id: 'ddj-flx6', qty: 1, from: '2026-12-31', to: '2027-01-01' },
  { id: 'uplights', qty: 1, from: '2027-01-16', to: '2027-01-17' },
];

export const SERVICES = {
  delivery: { label: 'Delivery, setup & pickup (Phoenix metro)', price: 75 },
  tech: { label: 'On-site sound tech', perHour: 45 },
  depositPct: 25,
};

export interface WebPackage { id: string; name: string; price: string; priceNum: number; timeline: string; bestFor: string; includes: string[]; }

export const WEB_PACKAGES: WebPackage[] = [
  { id: 'landing', name: 'Landing page', price: '$350', priceNum: 350, timeline: '3–5 days', bestFor: 'A single offer, event or artist page',
    includes: ['1 responsive page', 'Contact form that emails you', 'Domain + free hosting setup (GitHub Pages / Netlify)', 'Basic SEO and social preview'] },
  { id: 'business', name: 'Business website', price: '$900', priceNum: 900, timeline: '1–2 weeks', bestFor: 'Local businesses and service providers',
    includes: ['Up to 5 pages', 'Booking or quote request form', 'Google Business Profile + Maps', 'Analytics', '2 rounds of revisions'] },
  { id: 'app', name: 'Web app / booking system', price: 'from $2,000', priceNum: 2000, timeline: '3–6 weeks', bestFor: 'Rentals, scheduling, dashboards, AI features',
    includes: ['Custom React app', 'Database and logins', 'Payments (Stripe) if needed', 'Admin dashboard', '30 days of fixes after launch'] },
  { id: 'care', name: 'Care plan', price: '$40/mo', priceNum: 40, timeline: 'Ongoing', bestFor: 'Keeping an existing site updated and backed up',
    includes: ['Content updates (1 hr/mo)', 'Uptime monitoring', 'Backups and security updates'] },
];

export const CONTACT_EMAIL = 'jonnywiese68@gmail.com';
export const BUSINESS = 'SonicScape Media';
