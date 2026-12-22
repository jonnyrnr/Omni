// Generated product art for the sample inventory (no external image hosts needed).
const PALETTE: Record<string, [string, string]> = {
  Instrument: ['#0f3d33', '#d4a017'],
  Amplifier: ['#2b1d0e', '#ff7a3d'],
  PA: ['#0d1b2a', '#3fa7ff'],
  Accessory: ['#1f1f2e', '#a78bfa'],
};

const ICON: Record<string, string> = {
  Stratocaster: '🎸', 'Les Paul': '🎸', 'P-Bass': '🎸', Keyboard: '🎹', Drum: '🥁',
  Reverb: '🔊', JCM800: '🔊', SVT: '🔊', '4x12': '🔈', Speaker: '🔈', Mixer: '🎛️', Microphone: '🎤', Stand: '🎙️',
};

export function gearArt(name: string, type: string): string {
  const [bg, accent] = PALETTE[type] ?? ['#1a1a1a', '#888'];
  const icon = Object.entries(ICON).find(([k]) => name.includes(k))?.[1] ?? '🎚️';
  const label = type.toUpperCase();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'>
<defs><radialGradient id='r' cx='.7' cy='.3' r='.9'><stop offset='0' stop-color='${accent}' stop-opacity='.55'/><stop offset='1' stop-color='${bg}' stop-opacity='0'/></radialGradient>
<pattern id='p' width='20' height='20' patternUnits='userSpaceOnUse'><path d='M20 0H0V20' fill='none' stroke='white' stroke-opacity='.06'/></pattern></defs>
<rect width='400' height='300' fill='${bg}'/><rect width='400' height='300' fill='url(#p)'/><rect width='400' height='300' fill='url(#r)'/>
<text x='200' y='175' font-size='110' text-anchor='middle'>${icon}</text>
<text x='20' y='280' font-family='monospace' font-size='14' letter-spacing='3' fill='${accent}'>${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
