// 景 The painted places behind a conversation or a page of narration. Two sheets: three wide scenes in
// assets/art/dialogue/scenes.webp, and eight more in scenes-2.webp (tools/faces/scenes.py). A story action may name
// one (`scene: 'garden'`); otherwise the place itself decides: what kind of town it is, the season, and whether it burns.
export const VISTAS = {
  gate: { sheet: 1, row: 0, air: 'motes' },
  camp: { sheet: 1, row: 1, air: 'motes' },
  moon: { sheet: 1, row: 2, air: 'motes', light: 'night' },
  garden: { sheet: 2, row: 0, air: 'petals' },
  river: { sheet: 2, row: 1, air: 'none', light: 'cold' },
  fleetfire: { sheet: 2, row: 2, air: 'embers', light: 'fire' },
  storm: { sheet: 2, row: 3, air: 'rain', light: 'cold' },
  pass: { sheet: 2, row: 4, air: 'motes' },
  snow: { sheet: 2, row: 5, air: 'snow', light: 'cold' },
  burning: { sheet: 2, row: 6, air: 'embers', light: 'fire' },
  nightcamp: { sheet: 2, row: 7, air: 'embers', light: 'night' },
};
const ROWS = { 1: 3, 2: 8 };
const COUNT = { motes: 14, embers: 22, petals: 26, snow: 34, rain: 30, none: 0 };

// The scene a place asks for when the story names none. (A camp or a town in the south sees no snow worth painting.)
export function vistaOf(city, { night = false, season = '', burning = false } = {}) {
  if (night) return 'moon';
  if (!city) return 'camp';
  if (burning) return 'burning';
  if (season === 'Winter' && city.lat > 32.4) return 'snow';
  if (city.kind === 'camp') return 'camp';
  if (city.kind === 'gate' || city.role === 'gate') return 'pass';
  if (city.kind === 'port' || city.role === 'port') return 'river';
  return 'gate';
}
export const vistaSheet = (name) => (VISTAS[name]?.sheet === 2 ? 'scenes-2' : 'scenes');
export const vistaClass = (name) => { const v = VISTAS[name] || VISTAS.camp; return `vs${v.sheet} air-${v.air}${v.light ? ' light-' + v.light : ''}`; };
export function vistaHTML(name) {
  const v = VISTAS[name] || VISTAS.camp, n = ROWS[v.sheet], size = n * 1.01; // a hair closer than the row, so its neighbours never show
  const y = (v.row * 1.01 + 0.005) / (size - 1) * 100;
  return `<div class="vista" aria-hidden="true" style="--sky:${y.toFixed(3)}%;--tall:${(size * 100).toFixed(1)}%"></div>`;
}
export function airHTML(name) {
  const n = COUNT[(VISTAS[name] || VISTAS.camp).air] ?? 14;
  return `<div class="motes" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--x:${i * 29 % 97 + (i * 7 % 10) / 3}%;--delay:-${(i * 2.3).toFixed(1)}s;--speed:${7 + i % 5}s;--size:${(0.6 + (i * 37 % 10) / 10).toFixed(2)}"></i>`).join('')}</div>`;
}
