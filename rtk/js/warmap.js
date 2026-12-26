// The map of a game of Warlords 群雄 (js/lords.js, and online js/onlineui.js): how much of the realm of 49 towns is played
// on, which towns those are, its picture on the setup screens, and the panel where its size is chosen.
import * as FULL from './data.js';
import { COAST, ISLANDS, RIVERS, LAKES, toX, toZ } from './geo.js';
import { esc } from './util.js';
import { Audio } from './audio.js';

/** How many towns the map holds for two, three, and four lords, when the game sizes it (more when lords far apart need
 *  the road between). */
export const LORD_TOWNS = { 2: 14, 3: 21, 4: 28 };
/** The sizes to choose from: `auto` is LORD_TOWNS, the others are the same however many lords there are. */
export const MAP_SIZES = ['auto', 'small', 'medium', 'large', 'realm'];
const TOWNS = { small: LORD_TOWNS[2], medium: LORD_TOWNS[3], large: LORD_TOWNS[4], realm: FULL.CITIES.length };
/** The towns a map of this size asks for, with `n` lords at the table. */
export const sizeTowns = (size, n) => TOWNS[size] || LORD_TOWNS[n] || LORD_TOWNS[4];

/**
 * The part of the realm a game of Warlords is played on, for the lords at the table (`facs`, players' and the
 * computer's) and a size (MAP_SIZES): every town of theirs, the towns on the shortest roads that join them, then the
 * nearest towns to any of them until there are as many as the size asks for. Returns { cities, region, lords }, region
 * being the box round the towns (js/content.js useWarlordsMap). The same lords and size always give the same map, and a
 * larger size holds every town of a smaller one. `n`: how many lords there will be, when not all are known yet.
 */
export function lordsMap(facs, size = 'auto', n = facs.length) {
  const CT = Object.fromEntries(FULL.CITIES.map((c) => [c.id, c])), adj = {};
  for (const c of FULL.CITIES) adj[c.id] = [];
  for (const [a, b] of FULL.ROADS) { adj[a].push(b); adj[b].push(a); }
  const far = (a, b) => Math.hypot(CT[a].lon - CT[b].lon, CT[a].lat - CT[b].lat);
  const theirs = FULL.CITIES.filter((c) => facs.includes(c.owner)).map((c) => c.id);
  const S = new Set(theirs);
  const joined = () => { const seen = new Set(), go = [theirs[0]]; while (go.length) { const c = go.pop(); if (seen.has(c)) continue; seen.add(c); for (const x of adj[c]) if (S.has(x)) go.push(x); } return seen; };
  // join the lords: the shortest road from the towns already joined to the nearest town not yet joined, until all are
  for (let guard = 0; guard < 20; guard++) {
    const done = joined(), rest = theirs.filter((c) => !done.has(c));
    if (!rest.length) break;
    const d = {}, prev = {}, open = new Set(Object.keys(CT));
    for (const c of open) d[c] = done.has(c) ? 0 : Infinity;
    let hit = null;
    while (open.size && !hit) {
      let u = null;
      for (const c of open) if (u === null || d[c] < d[u]) u = c;
      open.delete(u);
      if (d[u] === Infinity) break;
      if (rest.includes(u)) { hit = u; break; }
      for (const x of adj[u]) if (open.has(x) && d[u] + far(u, x) < d[x]) { d[x] = d[u] + far(u, x); prev[x] = u; }
    }
    if (!hit) break;
    for (let c = hit; !done.has(c); c = prev[c]) S.add(c);
  }
  // then the nearest towns to any lord's, by the road, until the map is its size
  const want = sizeTowns(size, n);
  while (S.size < want) {
    let best = null, bd = Infinity;
    for (const c of S) for (const x of adj[c]) {
      if (S.has(x)) continue;
      const dd = Math.min(...theirs.map((t) => far(t, x)));
      if (dd < bd) { bd = dd; best = x; }
    }
    if (!best) break;
    S.add(best);
  }
  const cities = FULL.CITIES.filter((c) => S.has(c.id)).map((c) => c.id), M = 0.9;
  const lon = cities.map((c) => CT[c].lon), lat = cities.map((c) => CT[c].lat);
  const r1 = (x) => Math.round(x * 10) / 10;
  return { cities, region: { lon: [r1(Math.min(...lon) - M), r1(Math.max(...lon) + M)], lat: [r1(Math.min(...lat) - M), r1(Math.max(...lat) + M)] }, lords: [...facs] };
}

// ---- its picture ----
const f1 = (x) => x.toFixed(1), line = (pts) => pts.map(([lon, lat], i) => `${i ? 'L' : 'M'}${f1(toX(lon))} ${f1(toZ(lat))}`).join('');
const TOWN = Object.fromEntries(FULL.CITIES.map((c) => [c.id, { ...c, x: toX(c.lon), y: toZ(c.lat) }]));
// (the land, the water, and the frame of the whole realm never change: drawn once)
const LAND = `<path class="rm-land" d="${line(COAST)}Z${ISLANDS.map((p) => line(p) + 'Z').join('')}"/>`
  + `<path class="rm-river" d="${RIVERS.map((r) => line(r.pts)).join('')}"/>`
  + LAKES.map((l) => `<ellipse class="rm-lake" cx="${f1(toX(l.lon))}" cy="${f1(toZ(l.lat))}" rx="${f1(l.r * 10)}" ry="${f1(l.rz * 11.5)}"/>`).join('');
const box = (ids, m) => { const T = ids.map((id) => TOWN[id]), xs = T.map((c) => c.x), ys = T.map((c) => c.y), x = Math.min(...xs) - m, y = Math.min(...ys) - m; return [x, y, Math.max(...xs) + m - x, Math.max(...ys) + m - y]; };
const ALL = box(Object.keys(TOWN), 14);
/**
 * The realm with the towns of `map` lit (a lordsMap(); none lit when it is null) and the rest dim: each town in its
 * ruler's colour, with the seal of a lord at the table (`lords`) on his capital. `close`: only the part played on.
 */
export function realmPicture({ lords = [], map = null, close = false }) {
  const keep = new Set(map?.cities || []), v = close && map ? box(map.cities, 16) : ALL, u = Math.max(v[2], v[3]) / 100; // (u: a hundredth of the picture, so that marks keep their size on screen)
  const on = FULL.CITIES.filter((c) => keep.has(c.id)).map((c) => TOWN[c.id]);
  const roads = (lit) => FULL.ROADS.filter(([a, b]) => (keep.has(a) && keep.has(b)) === lit).map(([a, b]) => `M${f1(TOWN[a].x)} ${f1(TOWN[a].y)}L${f1(TOWN[b].x)} ${f1(TOWN[b].y)}`).join('');
  const seal = (c) => { const F = FULL.FACTIONS[c.owner], w = 8.4 * u, z = [...F.zh].length; return `<g class="rm-seal"><rect x="${f1(c.x - w / 2)}" y="${f1(c.y - w / 2)}" width="${f1(w)}" height="${f1(w)}" rx="${f1(u)}" fill="${F.color}"/><text class="zh" x="${f1(c.x)}" y="${f1(c.y + (z > 1 ? 1.4 : 2.3) * u)}" font-size="${f1((z > 1 ? 3.9 : 6.6) * u)}">${esc(F.zh)}</text></g>`; };
  const at = (c) => lords.includes(c.owner) && FULL.FACTIONS[c.owner].capital === c.id;
  return `<svg class="realm" viewBox="${v.map(f1).join(' ')}" preserveAspectRatio="xMidYMid ${close ? 'slice' : 'meet'}" style="--u:${u.toFixed(3)}" aria-hidden="true" focusable="false">${LAND}
    <g class="rm-lit">${on.map((c) => `<circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="15"/>`).join('')}</g>
    <path class="rm-road off" d="${roads(false)}"/><path class="rm-road" d="${roads(true)}"/>
    ${FULL.CITIES.filter((c) => !keep.has(c.id)).map((c) => `<circle class="rm-town off" cx="${f1(TOWN[c.id].x)}" cy="${f1(TOWN[c.id].y)}" r="${f1(1.1 * u)}"/>`).join('')}
    ${on.filter((c) => !at(c)).map((c) => `<circle class="rm-town" cx="${f1(c.x)}" cy="${f1(c.y)}" r="${f1((lords.includes(c.owner) ? 2.3 : 1.8) * u)}" fill="${FULL.FACTIONS[c.owner]?.color || '#e8d6a6'}"/>`).join('')}
    ${on.filter(at).map(seal).join('')}</svg>`;
}

// ---- the panel where its size is chosen ----
const NAMES = { auto: 'Automatic', small: 'Small', medium: 'Medium', large: 'Large', realm: 'The whole realm' };
const ABOUT = {
  auto: 'The map grows with the number of lords: 14 towns for two, 21 for three, and 28 for four.',
  small: 'Little land between the lords: they meet in battle early.',
  medium: 'Some towns to take before the lords meet.',
  large: 'More towns to take, and more rulers to fight or befriend.',
  realm: 'Every town and every ruler. Long games suit it best.',
};
/** What a size comes to: `{ map, towns }` for the lords chosen so far, `n` of whom there will be. (The map is null, and
 *  the towns are what the size asks for, until every lord is known.) */
export function sized({ lords, n, size }) {
  const map = lords.length === n ? lordsMap(lords, size) : null;
  return { map, towns: map ? map.cities.length : sizeTowns(size, n) };
}
/** Choose the map's size. `lords`: those chosen so far, of `n`; `size`: the one chosen now; `pick(size)` hears of
 *  each choice as it is made. `lot`: the lords still missing will be drawn by lot (a game online). */
export function chooseMap(app, { lords, n, size, pick, lot = false }) {
  const m = app.modal(`<h2><span class="zh">疆</span>The map</h2>
    <div class="mapsz-pic"></div>
    <div class="mapsz-list" role="group" aria-label="Map size">${MAP_SIZES.map((k) => `<button data-size="${k}"><b>${NAMES[k]}</b><small>${sized({ lords, n, size: k }).towns} towns</small></button>`).join('')}</div>
    <p class="mapsz-about" role="status"></p>
    <div class="row"><button class="btn primary">Done</button></div>`, 'mapszm', { dismiss: true });
  const draw = () => {
    const { map, towns } = sized({ lords, n, size });
    // (with a lord still to be chosen, the towns of those already chosen show where they live)
    const own = { cities: FULL.CITIES.filter((c) => lords.includes(c.owner)).map((c) => c.id) };
    m.querySelector('.mapsz-pic').innerHTML = realmPicture({ lords, map: map || (size === 'realm' ? lordsMap(lords.length ? lords : ['wei'], size) : own.cities.length ? own : null) });
    m.querySelectorAll('[data-size]').forEach((b) => { const on = b.dataset.size === size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    m.querySelector('.mapsz-about').textContent = map && towns > sizeTowns(size, n) ? `${ABOUT[size]} These lords need ${towns} towns to be joined by road.`
      : map || size === 'realm' ? ABOUT[size] : `${ABOUT[size]} ${lot ? 'The map is drawn round the lords when the game begins.' : 'The map is drawn round the lords once all are chosen.'}`;
  };
  m.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => { size = b.dataset.size; Audio.sfx('click'); draw(); pick(size); }));
  m.querySelector('.row .btn').addEventListener('click', () => { Audio.sfx('confirm'); m.close(); });
  draw();
  return m;
}
