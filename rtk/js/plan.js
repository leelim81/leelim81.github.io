// Order plans: before an order is given, show on the field which troops it moves, where they will go,
// and what it is likely to cost. orderPlan() works the routes out from the same rules the battle uses,
// orderOutlook() turns the order cycle into plain words and numbers, and PlanView draws it all.
import * as THREE from 'three';
import { FIELD_X as FX_X, FIELD_Z as FX_Z } from './supers.js';
import { clamp, el, esc } from './util.js';

const GOLD = '#ffd866', BLUE = '#8fd4ff', RED = '#ff6a55';
const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const pathLen = (pts) => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1], p) : 0), 0);
const centroid = (list) => {
  let x = 0, z = 0;
  for (const u of list) { x += u.x; z += u.z; }
  return list.length ? [x / list.length, z / list.length] : null;
};
const secs = (t) => (t < 1.5 ? 'at once' : `~${Math.round(t)} s`);

// What army `a` (one of a side's armies) would do under order `o`: routes, the troops involved and markers, in
// field coordinates. `R` carries the battle's own numbers (retreatT) so the picture cannot drift from the rules.
export function orderPlan(a, o, R = {}, opt = {}) {
  const A = a.army, E = A.enemy, e = a.foe || E.hq, d = a.dir;
  const main = opt.enemy ? RED : GOLD, calm = opt.enemy ? RED : BLUE;
  const P = { arrows: [], rings: [], bars: [], units: [], tags: [], eta: 0, o };
  const men = a.units.filter((u) => !u.dead);
  const speed = a.T.speed * a.F.speed * Math.max(0.5, a.morale || 1);
  const body = [a.cx, a.cz];
  const foe = e.alive > 0 ? [e.cx, e.cz] : [E.G.x, E.G.z];
  const pre = !opt.enemy && opt.label ? `<b class="pt-c">${opt.label}</b> ` : ''; // which army, when several move at once
  const tag = (x, z, html, cls = '') => { if (!opt.enemy) P.tags.push({ x, z, html: pre + html, cls }); };
  const stub = (from, to, min) => { // never draw an arrow too short to read: push its tail back instead
    const L = dist(from, to);
    if (L >= min) return [from, to];
    const ux = L > 0.01 ? (to[0] - from[0]) / L : d, uz = L > 0.01 ? (to[1] - from[1]) / L : 0;
    return [[to[0] - ux * min, to[1] - uz * min], to];
  };
  if (a.rout > 0 || !men.length) {
    P.units.push({ list: men, color: calm });
    return P;
  }
  // with another army holding the front the whole of this one goes round; alone, only its wings do
  const whole = o === 'flank' && (opt.enemy ? a.fullFlank : A.corps.some((x) => x !== a && x.alive >= 8 && !(x.rout > 0) && x.order !== 'retreat' && x.order !== 'flank'));
  if (o === 'flank' && !whole && !men.some((u) => u.wing)) o = 'advance'; // too few to split: it is just an advance
  if (o === 'advance') {
    if (a.T.ranged && e.alive > 0) {
      // bowmen walk to bowshot and loose from there
      const stand = a.T.range * 0.7;
      const to = [e.cx - d * (e.hd + stand), e.cz];
      const gap = d * (to[0] - (body[0] + d * a.hd));
      if (gap > 3) P.arrows.push({ pts: [[body[0] + d * a.hd * 0.4, body[1]], to], w: clamp(a.hw * 0.9, 3, 8), color: main });
      P.bars.push({ x: gap > 3 ? to[0] : body[0] + d * (a.hd + 1), z: gap > 3 ? to[1] : body[1], len: clamp(a.hw * 2, 6, 20), color: main });
      P.units.push({ list: men, color: main });
      P.eta = Math.max(0, gap) / speed;
      tag(gap > 3 ? to[0] : body[0] + d * (a.hd + 1), gap > 3 ? to[1] : body[1], `Shoot from ${Math.round(stand)} m · ${secs(P.eta)}`);
    } else {
      const to = e.alive > 0 ? [e.cx - d * e.hd * 0.6, e.cz] : foe;
      const pts = stub([body[0] + d * a.hd * 0.4, body[1]], to, 7);
      P.arrows.push({ pts, w: clamp(a.hw * 1.1, 4, 11), color: main });
      P.units.push({ list: men, color: main });
      P.eta = Math.max(0, dist(body, to) - a.hd - 2) / speed;
      tag(to[0], to[1], `Meet their ${e.alive > 0 && E.corps.length > 1 ? e.T.name.toLowerCase() : 'line'} · ${secs(P.eta)}`);
    }
  } else if (o === 'charge') {
    const to = E.G.dead ? foe : [E.G.x, E.G.z];
    P.arrows.push({ pts: stub(body, to, 7), w: 3.4, color: main, fast: true });
    P.rings.push({ x: to[0], z: to[1], r: 3.2, color: main });
    P.units.push({ list: men, color: main });
    P.eta = Math.max(0, dist(body, to) - 2) / (speed * 1.15);
    tag(to[0], to[1], E.G.dead ? 'Run them down' : `Target: ${esc(E.gen.name)} · ${secs(P.eta)}`);
  } else if (o === 'flank') {
    // the route goes round everything the enemy has standing in order (E), not just the army in front
    const centre = whole ? [] : men.filter((u) => !u.wing);
    const fsAll = Math.abs(a.cz - E.cz) > 4 ? Math.sign(a.cz - E.cz) : a.i % 2 ? -1 : 1;
    const groups = whole ? [[opt.enemy && men[0]?.fs ? men[0].fs : fsAll, men]] : [-1, 1].map((s) => [s, men.filter((u) => u.wing === s)]);
    let wingN = 0;
    const strike = [E.cx + d * Math.max(1.5, E.hd * 0.45), E.cz];
    for (const [s, list] of groups) {
      if (!list.length) continue;
      wingN += list.length;
      const c = centroid(list);
      const side = clamp(E.cz + s * (E.hw + 10), -FX_Z + 3, FX_Z - 3);
      const pts = [c];
      const w1 = [E.cx - d * (E.hd + 5), side], w2 = [E.cx + d * (E.hd + 9), side];
      if (d * (w1[0] - c[0]) > 3) pts.push(w1);
      if (Math.abs(w2[0]) <= FX_X + 6 && d * (w2[0] - c[0]) > 3) pts.push(w2);
      pts.push([strike[0], E.cz + s * E.hw * 0.25]);
      P.arrows.push({ pts, w: whole ? clamp(a.hw * 0.6, 3, 5) : 3, color: main, fast: true });
      P.units.push({ list, color: main });
      P.eta = Math.max(P.eta, pathLen(pts) / (speed * 1.25));
    }
    P.rings.push({ x: strike[0], z: strike[1], r: 3.6, color: main });
    if (whole) tag(E.cx + d * (E.hd + 4), E.cz, `All ${wingN} go round to their rear · ${secs(P.eta)}`);
    else {
      // the centre closes to a stand-off and holds the enemy's attention
      const front = [e.cx - d * (e.hd + 9), e.cz];
      const cc = centroid(centre) || body;
      if (centre.length) {
        if (d * (front[0] - cc[0]) > 6) P.arrows.push({ pts: [[cc[0] + d * 2, cc[1]], [front[0] - d * 2, front[1]]], w: clamp(a.hw * 0.8, 3, 8), color: calm });
        P.bars.push({ x: front[0], z: front[1], len: clamp(a.hw * 1.6, 6, 18), color: calm });
        P.units.push({ list: centre, color: calm });
      }
      tag(E.cx + d * (E.hd + 4), E.cz, `Wings (${wingN}) strike the rear · ${secs(P.eta)}`);
      if (centre.length) tag(front[0] - d * 3, front[1], `Centre (${centre.length}) pins them`, 'calm');
    }
  } else if (o === 'hold') {
    // the ranks close up and brace where they stand
    const ax = clamp(a.cx - d * a.slotMid, -FX_X + 4, FX_X - 4), az = a.cz;
    P.bars.push({ x: ax + d * (a.depth + 2), z: az, len: clamp(a.width + 3, 8, 26), color: calm });
    P.units.push({ list: men, color: calm });
    tag(ax + d * (a.depth + 2), az, a.T.ranged ? 'Stand and shoot from here' : 'Brace here: shields up', 'calm');
  } else if (o === 'retreat') {
    const to = [clamp(a.cx - d * 26, -FX_X + 6, FX_X - 6), a.cz];
    P.arrows.push({ pts: stub(body, to, 7), w: 5, color: calm });
    P.units.push({ list: men, color: calm });
    tag(to[0], to[1], `Regroup for ${R.retreatT || 8} s, then brace`, 'calm');
  }
  if (opt.enemy) {
    const end = P.arrows[0]?.pts.at(-1) || (P.bars[0] ? [P.bars[0].x, P.bars[0].z] : body);
    P.tags.push({ x: end[0], z: end[1], html: opt.label || '', cls: 'foe' });
  }
  return P;
}

// The ground a plan covers (for the camera).
export function planBox(plans) {
  const B = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
  const add = (x, z) => { if (x < B.x0) B.x0 = x; if (x > B.x1) B.x1 = x; if (z < B.z0) B.z0 = z; if (z > B.z1) B.z1 = z; };
  for (const P of plans) {
    for (const A of P.arrows) for (const p of A.pts) add(p[0], p[1]);
    for (const r of P.rings) { add(r.x - r.r, r.z - r.r); add(r.x + r.r, r.z + r.r); }
    for (const b of P.bars) { add(b.x, b.z - b.len / 2); add(b.x, b.z + b.len / 2); }
    for (const g of P.units) for (const u of g.list) add(u.x, u.z);
  }
  return B.x1 >= B.x0 ? B : null;
}

const WHY = {
  // [your order][their order]: what happens
  good: {
    charge: { advance: 'Your charge overruns a line that is still advancing.', retreat: 'Your charge runs them down as they fall back.', flank: 'Their centre is thin while the wings are away: a charge smashes it.' },
    hold: { charge: 'Braced spears break their charge.' },
    flank: { hold: 'They are standing still: your wings reach their rear untouched.' },
  },
  bad: {
    advance: { charge: 'Their charge overruns a line that is still advancing.' },
    retreat: { charge: 'Their charge will run your men down as they turn away.' },
    flank: { charge: 'Their charge will smash your thinned centre before the wings arrive.' },
    charge: { hold: 'Their line is braced: your charge will break on it.' },
    hold: { flank: 'Their wings are coming round: a line that stands still is struck from behind.' },
  },
  even: {
    advance: { advance: 'Line against line: an even fight.', hold: 'They are braced, but a line that moves can wrap round one that stands.', flank: 'Even at the front. Watch for their wings.', retreat: 'They are pulling back and hit weakly.' },
    charge: { charge: 'Both sides charge: a fierce, even clash around the officers.' },
    hold: { advance: 'Nothing here for a braced line to break. You take less, and wait.', hold: 'Both lines stand. Nobody gains.', retreat: 'They are pulling back. Standing still lets them recover.' },
    flank: { advance: 'Their line keeps moving, so your wings must catch it first.', flank: 'Both sides send their wings wide: the centres will be thin.', retreat: 'They are pulling back: your wings have further to run.' },
    retreat: { advance: 'You break off. Morale recovers, but your men barely hit back.', hold: 'They are standing still: a safe moment to regroup.', flank: 'You pull away from their wings, and morale recovers.', retreat: 'Both sides draw apart.' },
  },
};

// The likely result of giving army `a` order `o` now, against the enemy army it is facing. K = the battle's tables.
export function orderOutlook(a, o, K) {
  const A = a.army, E = A.enemy, e = a.foe || E.hq, eo = e.order, FX = K.ORDER_FX;
  const name = (id) => K.ORDERS.find((x) => x.id === id);
  const good = FX[o].beats.includes(eo), bad = FX[eo].beats.includes(o);
  // troop types count as much as orders: spears stop horses, horses ride down bowmen, shields shrug off arrows
  const tm = e.alive > 0 && K.mult ? K.mult(a.type, e.type) : 1, tr = e.alive > 0 && K.mult ? K.mult(e.type, a.type) : 1;
  // exchange rates at the front, against a plain Advance-versus-Advance fight (the centre of a flanking army braces)
  const def = (ord) => (ord === 'flank' ? 1.22 : FX[ord].def);
  const deal = FX[o].atk * K.orderMult(o, eo) / def(eo) * tm, take = FX[eo].atk * K.orderMult(eo, o) / def(o) * tr;
  const edge = deal / take;
  const verdict = a.rout > 0 ? 'bad' : good && !bad && edge > 0.9 ? 'good' : bad && edge < 1.15 ? 'bad' : edge > 1.3 && !bad ? 'good' : edge < 0.77 && !good ? 'bad' : 'even';
  const pct = (v) => { const p = Math.round((v - 1) * 100); return (p > 0 ? '+' : p < 0 ? '−' : '±') + Math.abs(p) + '%'; };
  const chips = [
    { t: `You deal ${pct(deal)}`, c: deal > 1.04 ? 'g' : deal < 0.96 ? 'b' : '' },
    { t: `You take ${pct(take)}`, c: take < 0.96 ? 'g' : take > 1.04 ? 'b' : '' },
  ];
  let match = '';
  if (e.alive > 0 && (tm !== 1 || tr !== 1)) {
    match = tm > tr ? `${a.T.name} beat ${e.T.name}` : tm < tr ? `${e.T.name} beat ${a.T.name}` : '';
    if (match) chips.push({ t: match, c: tm > tr ? 'g' : 'b' });
  }
  const men = a.units.filter((u) => !u.dead);
  const wings = men.filter((u) => u.wing).length;
  const whole = o === 'flank' && A.corps.some((x) => x !== a && x.alive >= 8 && !(x.rout > 0) && x.order !== 'retreat' && x.order !== 'flank');
  if (o === 'flank') {
    if (whole) chips.push({ t: 'From behind ×1.7, shields useless', c: 'g' }, { t: 'Your other armies must hold the front', c: '' });
    else if (wings) chips.push({ t: 'From behind ×1.7, shields useless', c: 'g' }, { t: `${wings} on the wings, ${men.length - wings} in the centre`, c: '' });
    else chips.push({ t: 'Too few men to split: acts as Advance', c: 'b' });
  }
  if (o === 'charge') chips.push({ t: a.T.mount ? 'Riders hit hardest at full gallop' : 'Speed +15%', c: a.T.mount ? 'g' : '' }, { t: 'Aims for the officer', c: '' });
  if (o === 'hold') chips.push({ t: a.T.ranged ? 'Keeps shooting' : 'Troops stop moving', c: '' });
  if (o === 'advance' && a.T.ranged) chips.push({ t: `Halts at ${Math.round(a.T.range * 0.7)} m and shoots`, c: '' });
  if (o === 'advance' && !a.T.ranged && a.row > 0) chips.push({ t: 'Stays behind the line ahead', c: '' });
  if (o === 'retreat') chips.push({ t: 'Morale recovers', c: 'g' }, { t: `Usable again after ${K.RETREAT_CD + K.RETREAT_T} s`, c: '' });
  const table = good && !bad ? 'good' : bad ? 'bad' : 'even';
  let why = WHY[table]?.[o]?.[eo] || WHY.even[o]?.[eo] || (o === 'retreat' ? 'You break off. Morale recovers, but your men barely hit back.' : 'No edge either way.');
  if (whole) why = eo === 'charge' ? 'They are charging: your riders may arrive to find the front already broken.' : 'While your other armies hold their front, this one rides round and strikes from behind.';
  if (match && table === 'even' && !whole) why += ` ${match}.`;
  if (a.rout > 0) why = 'Your men are running. No order reaches them until they rally.';
  // what stops it, and how likely this officer is to think of it
  const c = name(K.ORDER_COUNTER[o]);
  let risk = `Countered by <b>${c.zh} ${c.name}</b>`;
  if (eo === c.id) risk = `They are already on <b>${c.zh} ${c.name}</b>, which counters this`;
  else if (E.ai !== false && !E.G.dead) {
    const sk = K.aiSkill ?? 1, int = E.gs.int;
    const p = Math.min(0.9, (0.2 + int / 130) * sk * sk), wait = (1.2 + (100 - int) / 30) / Math.pow(sk, 1.5);
    risk += p > 0.62 ? ` · ${esc(E.gen.name)} (INT ${int}) will likely answer within ${Math.ceil(wait + 3)} s` : p > 0.38 ? ` · ${esc(E.gen.name)} (INT ${int}) may answer` : ` · ${esc(E.gen.name)} (INT ${int}) is slow to react`;
  }
  const their = name(eo);
  const facing = e.alive > 0
    ? `Facing their <b>${E.corps.length > 1 ? `${e.T.zh[0]} ${e.T.name}` : 'army'}</b> on <b>${their.zh} ${their.name}</b>`
    : `Only <b>${esc(E.gen.name)}</b> is left to face`;
  // one line for the many-armies card
  const short = `${verdict === 'good' ? 'Good' : verdict === 'bad' ? 'Risky' : 'Even'} vs ${e.alive > 0 ? `${e.T.name} on ${their.name}` : esc(E.gen.name)}${match ? ` · ${match}` : ''}`;
  return { verdict, why, chips, risk, their, mine: name(o), facing, short };
}

// ---------- drawing ----------
let chevTex = null;
function chevrons() {
  if (chevTex) return chevTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,.34)';
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#fff';
  g.beginPath();
  g.moveTo(6, 0); g.lineTo(30, 0); g.lineTo(58, 32); g.lineTo(30, 64); g.lineTo(6, 64); g.lineTo(34, 32);
  g.closePath();
  g.fill();
  // soft edges so the ribbon does not look cut out
  const e = g.createLinearGradient(0, 0, 0, 64);
  e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.14, 'rgba(0,0,0,0)'); e.addColorStop(0.86, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = e;
  g.fillRect(0, 0, 64, 64);
  chevTex = new THREE.CanvasTexture(c);
  chevTex.wrapS = THREE.RepeatWrapping;
  chevTex.colorSpace = THREE.SRGBColorSpace;
  return chevTex;
}

const Y = 0.22;
function ribbon(pts, w) {
  const curve = pts.length > 2
    ? new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal', 0.5)
    : new THREE.LineCurve3(new THREE.Vector3(pts[0][0], 0, pts[0][1]), new THREE.Vector3(pts[1][0], 0, pts[1][1]));
  const L = curve.getLength();
  const head = Math.min(w * 1.5, L * 0.45), Lb = L - head;
  const n = Math.max(1, Math.ceil(Lb / 1.4));
  const pos = [], uv = [], idx = [];
  const tile = Math.max(2.4, w * 1.1);
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * Lb;
    const p = curve.getPointAt(s / L), t = curve.getTangentAt(s / L);
    const tl = Math.hypot(t.x, t.z) || 1, nx = -t.z / tl, nz = t.x / tl;
    pos.push(p.x + nx * w / 2, Y, p.z + nz * w / 2, p.x - nx * w / 2, Y, p.z - nz * w / 2);
    uv.push(s / tile, 0, s / tile, 1);
  }
  for (let i = 0; i < n; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  body.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  body.setIndex(idx);
  // head: a solid triangle from where the ribbon stops to the tip
  const tip = curve.getPointAt(1), base = curve.getPointAt(Math.max(0, Lb / L));
  const tx = tip.x - base.x, tz = tip.z - base.z, tl = Math.hypot(tx, tz) || 1;
  const nx = -tz / tl, nz = tx / tl, hw = w * 1.05;
  const hg = new THREE.BufferGeometry();
  hg.setAttribute('position', new THREE.Float32BufferAttribute([base.x + nx * hw, Y, base.z + nz * hw, base.x - nx * hw, Y, base.z - nz * hw, tip.x, Y, tip.z], 3));
  hg.setIndex([0, 1, 2]);
  return { body, head: hg };
}

export class PlanView {
  constructor(scene, hud) {
    this.scene = scene;
    this.hud = hud;
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);
    this.mats = [];
    this.tags = [];
    this.pulse = [];
    this.groups = [];
    this.t = 0;
    this.fadeT = 0;
    this.fadeDur = 0;
    this.active = false;
    const disc = new THREE.CircleGeometry(1, 20);
    disc.rotateX(-Math.PI / 2);
    this.discMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false });
    this.discs = new THREE.InstancedMesh(disc, this.discMat, 320);
    this.discs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.discs.frustumCulled = false;
    this.discs.renderOrder = 8;
    this.discs.count = 0;
    scene.add(this.discs);
    this.discs.visible = false;
    this._m = new THREE.Matrix4();
    this._c = new THREE.Color();
    this._v = new THREE.Vector3();
  }

  mat(color, opacity, map = null) {
    const m = new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    m.userData.o = opacity;
    this.mats.push(m);
    return m;
  }

  // plans: [{...orderPlan(), dim}]; the first is the one being considered
  show(plans) {
    this.clear();
    this.active = true;
    this.fadeT = 0;
    this.t = 0;
    for (const P of plans) {
      const k = P.dim ? 0.55 : 1;
      for (const A of P.arrows) {
        const g = ribbon(A.pts, A.w);
        const b = new THREE.Mesh(g.body, this.mat(A.color, 0.85 * k, chevrons()));
        const h = new THREE.Mesh(g.head, this.mat(A.color, 0.9 * k));
        b.renderOrder = h.renderOrder = 9;
        this.group.add(b, h);
      }
      for (const r of P.rings) {
        const geo = new THREE.RingGeometry(0.8, 1, 40);
        geo.rotateX(-Math.PI / 2);
        const m = new THREE.Mesh(geo, this.mat(r.color, 0.9 * k));
        m.position.set(r.x, Y + 0.02, r.z);
        m.userData.r = r.r;
        m.renderOrder = 9;
        this.pulse.push(m);
        this.group.add(m);
      }
      for (const br of P.bars) {
        const geo = new THREE.PlaneGeometry(1.1, br.len);
        geo.rotateX(-Math.PI / 2);
        const m = new THREE.Mesh(geo, this.mat(br.color, 0.85 * k));
        m.position.set(br.x, Y + 0.02, br.z);
        m.renderOrder = 9;
        this.group.add(m);
      }
      for (const g of P.units) this.groups.push({ list: g.list, color: new THREE.Color(g.color), k });
      for (const t of P.tags) {
        if (!t.html) continue;
        const d = el('div', 'plan-tag ' + (t.cls || ''), t.html);
        this.hud.appendChild(d);
        this.tags.push({ el: d, x: t.x, z: t.z, w: d.offsetWidth || 120, sx: 0, sy: 0 });
      }
    }
    this.group.visible = true;
    this.discs.visible = true;
  }

  // let the picture linger for `dur` seconds, fading, then remove it
  fade(dur = 2.2) {
    if (!this.active) return;
    this.fadeDur = dur;
    this.fadeT = dur;
  }

  clear() {
    for (const o of [...this.group.children]) { this.group.remove(o); o.geometry.dispose(); }
    for (const m of this.mats) m.dispose();
    for (const t of this.tags) t.el.remove();
    this.mats = []; this.tags = []; this.pulse = []; this.groups = [];
    this.group.visible = false;
    this.discs.visible = false;
    this.discs.count = 0;
    this.active = false;
    this.fadeT = 0;
  }

  update(rawDt, camera, w, h) {
    if (!this.active) return;
    this.t += rawDt;
    let k = 1;
    if (this.fadeDur > 0 && this.fadeT > 0) {
      this.fadeT -= rawDt;
      if (this.fadeT <= 0) { this.fadeDur = 0; this.clear(); return; }
      k = Math.min(1, this.fadeT / (this.fadeDur * 0.6));
    }
    const fadeIn = Math.min(1, this.t / 0.2);
    for (const m of this.mats) m.opacity = m.userData.o * k * fadeIn;
    chevrons().offset.x = -(this.t * 0.9) % 1;
    for (const m of this.pulse) { const s = m.userData.r * (1 + 0.1 * Math.sin(this.t * 5)); m.scale.set(s, 1, s); }
    // a disc under every soldier the order moves
    let n = 0;
    const pulse = 0.42 + 0.12 * Math.sin(this.t * 4);
    for (const g of this.groups) {
      for (const u of g.list) {
        if (u.dead || n >= 320) continue;
        const r = (u.rad || 0.5) + 0.55;
        this._m.makeScale(r, 1, r).setPosition(u.x, 0.12, u.z);
        this.discs.setMatrixAt(n, this._m);
        this.discs.setColorAt(n, this._c.copy(g.color).multiplyScalar(g.k));
        n++;
      }
    }
    this.discs.count = n;
    this.discs.instanceMatrix.needsUpdate = true;
    if (this.discs.instanceColor) this.discs.instanceColor.needsUpdate = true;
    this.discMat.opacity = pulse * k * fadeIn;
    // labels: over their spot on the field, nudged apart where two would sit on top of each other
    for (const t of this.tags) {
      this._v.set(t.x, 2.6, t.z).project(camera);
      t.on = this._v.z < 1;
      t.sx = clamp((this._v.x * 0.5 + 0.5) * w, t.w / 2 + 6, w - t.w / 2 - 6);
      t.sy = Math.max(96, (-this._v.y * 0.5 + 0.5) * h);
    }
    for (let i = 1; i < this.tags.length; i++) {
      const t = this.tags[i];
      for (let pass = 0; pass < 4; pass++) {
        const hit = this.tags.slice(0, i).find((q) => Math.abs(q.sx - t.sx) < (q.w + t.w) / 2 + 4 && Math.abs(q.sy - t.sy) < 25);
        if (!hit) break;
        t.sy = hit.sy + (t.sy >= hit.sy ? 26 : -26);
      }
    }
    for (const t of this.tags) {
      t.el.style.opacity = t.on ? k * fadeIn : 0;
      t.el.style.transform = `translate(${t.sx}px, ${t.sy}px) translate(-50%,-100%)`;
    }
  }

  dispose() {
    this.clear();
    this.scene.remove(this.group, this.discs);
    this.discs.geometry.dispose();
    this.discMat.dispose();
  }
}
