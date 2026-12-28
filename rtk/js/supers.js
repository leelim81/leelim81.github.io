import { descend, flow, wake, spiritFace } from './brushfx.js';
// Signature super moves for famous officers. Each one is a short choreographed sequence of large VFX
// (crescent blade waves, shock domes, dragon spirits, a falling giant sword, sonic roars) and
// "launch" hits that send whole ranks flying and tumbling. Officers without an entry keep the
// kind-based specials in battle.js (which also launch harder now).
//
// run(ctx): ctx = { b (Battle), a (army), G, e (enemy army), aim (see aimSpecial; cx, cz = aim.x, aim.z), tD, gD,
//   ev(t, fn) (a delayed step, dropped if the move has been cut short), ok() (is the move still on?) }
import * as THREE from 'three';
import { Engine } from './engine.js';
import { Audio } from './audio.js';

const rand = (a, b) => a + Math.random() * (b - a);
// Half-size of the battlefield in metres (x runs between the two armies, z across the lines).
export const FIELD_X = 100, FIELD_Z = 54;
export const clampX = (x) => Math.max(-FIELD_X, Math.min(FIELD_X, x));
export const clampZ = (z) => Math.max(-FIELD_Z, Math.min(FIELD_Z, z));

// ---------- aiming ----------
// How far from the caster each move may land (0 = it strikes around him), the radius of the knot of enemies
// it is judged on, and how many men their officer counts for in that knot (default 20). Signature moves are keyed
// by officer id, the others by special kind. Used by executeSpecial and by the AI's decision to fire.
export const SPECIAL_AIM = {
  sweep: [0, 9], quake: [0, 10], rally: [0, 7], pierce: [30, 6, 30], dragon: [32, 6], tornado: [30, 7], stampede: [34, 8],
  fire: [46, 9], lightning: [46, 10], arrows: [50, 10],
  guanyu: [34, 7], lubu: [30, 8], zhangfei: [22, 8], zhaoyun: [28, 8], caocao: [46, 8],
};
export const specialAim = (gen) => SUPERS[gen.id]?.aim || SPECIAL_AIM[SUPERS[gen.id] && SPECIAL_AIM[gen.id] ? gen.id : gen.special?.kind] || [0, 9];
// A move that lifts the caster's own men is worth firing with no enemy near.
export const selfMove = (gen) => (SUPERS[gen.id] ? !!SUPERS[gen.id].self : gen.special?.kind === 'rally');

// Where a special should land: the thickest knot of enemies within `reach` of the caster (never the centre of
// everything they have, which can be empty ground between two groups). Nearer knots are preferred to farther
// ones, and their officer counts for genW men: when he is close the move goes for the knot that holds him,
// unless another is far thicker, and the point is pulled toward him when he stands by it. With nobody in
// reach it points `reach` metres toward the nearest of them and found is false.
// Returns { x, z, ux, uz (caster -> target), d, n (soldiers within r of it), gen (officer within r), found }.
export function aimSpecial(b, a, reach = 30, r = 8, genW = 20) {
  const G = a.G, e = a.enemy, eg = e.G.dead ? null : e.G;
  const out = { x: G.x, z: G.z, ux: a.dir || 1, uz: 0, d: 0, n: 0, gen: false, found: false };
  const foes = e.units.filter((u) => !u.dead);
  if (eg) foes.push(eg);
  let near = null, nd = 1e9, best = null, bs = 0, bd = 0;
  for (const c of foes) {
    const d = Math.hypot(c.x - G.x, c.z - G.z);
    if (d < nd) { nd = d; near = c; }
    if (reach <= 0 || d > reach) continue;
    let s = 0;
    for (const o of foes) if (Math.hypot(o.x - c.x, o.z - c.z) <= r) s += o.isGen ? genW : 1;
    s /= 1 + d / 18;
    if (s > bs) { bs = s; best = c; bd = d; }
  }
  if (near && nd > 0.01) { out.ux = (near.x - G.x) / nd; out.uz = (near.z - G.z) / nd; }
  if (reach > 0 && best) {
    let sx = 0, sz = 0, w = 0;
    for (const o of foes) if (Math.hypot(o.x - best.x, o.z - best.z) <= r) { const k = o.isGen ? genW : 1; sx += o.x * k; sz += o.z * k; w += k; }
    out.x = sx / w; out.z = sz / w;
    if (eg && Math.hypot(eg.x - out.x, eg.z - out.z) < r * 1.5 && Math.hypot(eg.x - G.x, eg.z - G.z) <= reach) { out.x = (out.x * 2 + eg.x) / 3; out.z = (out.z * 2 + eg.z) / 3; }
    out.found = true;
  } else if (reach > 0 && near) {
    out.x = G.x + out.ux * reach; out.z = G.z + out.uz * reach;
  }
  out.x = clampX(out.x); out.z = clampZ(out.z);
  const dx = out.x - G.x, dz = out.z - G.z;
  out.d = Math.hypot(dx, dz);
  if (out.d > 0.5) { out.ux = dx / out.d; out.uz = dz / out.d; }
  for (const o of foes) if (Math.hypot(o.x - out.x, o.z - out.z) <= r) { if (o.isGen) out.gen = true; else out.n++; }
  if (reach <= 0) out.found = out.n > 0 || out.gen;
  return out;
}

// How many of the enemy stand in a lane `len` metres long and `half` metres to either side, from (x, z) along
// (ux, uz), clear of his own elbow (what he sends begins a step in front of him). Their officer counts for four.
export function inLane(a, x, z, ux, uz, len, half, genW = 4) {
  let n = 0;
  const one = (o, w) => {
    const dx = o.x - x, dz = o.z - z, f = dx * ux + dz * uz;
    if (f > 1.5 && f < len && Math.abs(dx * uz - dz * ux) < half + 0.6) n += w;
  };
  for (const u of a.enemy.units) if (!u.dead) one(u, 1);
  if (genW && !a.enemy.G.dead) one(a.enemy.G, genW);
  return n;
}
// The way to send something from (x, z): the heading he already has, while enough of the enemy stand in its lane.
// A move often carries him through them, and what he sends next must not run on into empty ground: then it is the
// heading with the most of them in it.
export function heading(a, x, z, ux, uz, len, half, keep = 0.55) {
  let best = [ux, uz], n = 0;
  // (men in the middle of the lane count twice over, so what he sends goes through the heart of them and not past their edge)
  const worth = (dx, dz) => inLane(a, x, z, dx, dz, len, half) + inLane(a, x, z, dx, dz, len, half * 0.35, 0);
  const now = worth(ux, uz);
  for (let i = 0; i < 32; i++) {
    const w = (i / 32) * Math.PI * 2, dx = Math.cos(w), dz = Math.sin(w), k = worth(dx, dz);
    if (k > n) { n = k; best = [dx, dz]; }
  }
  return !n || (now >= 4 && now >= n * keep) ? [ux, uz] : best;
}

// The next point to strike within R of (x, z): on an enemy soldier who is on his feet, at least `gap` from the
// points already used (prev). Scatter effects (bolts, pillars of fire) use it so they fall among the enemy and
// not on the caster's own ranks. With no enemy there it scatters close around the target.
export function strikeSpot(b, a, x, z, R, prev = [], gap = 3) {
  let best = null, bs = -1, any = null, as = -1, up = null;
  for (const u of a.enemy.units) {
    if (u.dead || Math.hypot(u.x - x, u.z - z) > R) continue;
    if (u.air) { up = up || u; continue; } // (thrown, and coming down there: better than bare ground)
    const s = Math.random();
    if (s > as) { as = s; any = u; }
    if (s > bs && !prev.some((p) => Math.hypot(u.x - p[0], u.z - p[1]) < gap)) { bs = s; best = u; }
  }
  const t = best || any || up;
  const p = t ? [t.x, t.z] : [clampX(x + rand(-R, R) * 0.45), clampZ(z + rand(-R, R) * 0.45)];
  prev.push(p);
  return p;
}

// Unit vectors from (x, z) toward where enemies stand between r0 and r1, thickest sector first.
function enemyDirs(a, x, z, sectors, r0, r1) {
  const cnt = new Array(sectors).fill(0);
  const add = (o) => {
    const d = Math.hypot(o.x - x, o.z - z);
    if (d >= r0 && d <= r1) cnt[((Math.round(Math.atan2(o.z - z, o.x - x) / (Math.PI * 2) * sectors) % sectors) + sectors) % sectors]++;
  };
  for (const u of a.enemy.units) if (!u.dead) add(u);
  if (!a.enemy.G.dead) add(a.enemy.G);
  return cnt.map((n, i) => [Math.cos((i / sectors) * Math.PI * 2), Math.sin((i / sectors) * Math.PI * 2), n]).sort((p, q) => q[2] - p[2]);
}

// ---------- gameplay helpers ----------
// The caster's own men inside a blast are untouched, and have to look it: they throw their weapons up and a
// flare of their army's colour lights the ground under them (u.wardT is the battle time the cue lasts until).
function ward(b, a, u) {
  if (u.dead || u.air || u.wardT > b.time) return;
  u.wardT = b.time + 1.3;
  u.cheer = true;
  u.cheerT = 0;
  const c = a._wardCol || (a._wardCol = new THREE.Color(a.fac?.color || '#ffffff').lerp(new THREE.Color(1, 1, 1), 0.2));
  const glint = (v) => {
    // (faint: eighty of them side by side must not white out the move itself)
    b.fx.add.emit({ x: v.x, y: 0.3, z: v.z, life: 0.5, size: 2.2, size1: 1.6, r: c.r * 0.5, g: c.g * 0.5, b: c.b * 0.5 });
    if (Math.random() < 0.4) b.fx.add.emit({ x: v.x, y: 1.2, z: v.z, vy: 4.5, life: 0.45, size: 0.7, size1: 0.1, r: c.r * 2 + 0.2, g: c.g * 2 + 0.2, b: c.b * 2 + 0.2 });
  };
  glint(u);
  const list = a._warded || (a._warded = []);
  list.push(u);
  if (list.length > 1) return;
  const sweep = () => {
    let w = 0;
    for (const v of list) { if (v.wardT > b.time && !v.dead) { list[w++] = v; glint(v); } else if (!b.result) v.cheer = false; }
    list.length = w;
    if (w) b.events.push({ t: 0.25, fn: sweep });
  };
  b.events.push({ t: 0.25, fn: sweep });
}

// A thrown body must come down inside the field.
function keepInField(o) {
  const T = (o.vy + Math.sqrt(o.vy * o.vy + 52 * Math.max(0, o.y))) / 26 || 0.1;
  const ex = o.x + o.vx * T, ez = o.z + o.vz * T, mx = FIELD_X - 0.5, mz = FIELD_Z - 0.5;
  if (Math.abs(ex) > mx) o.vx = (Math.sign(ex) * mx - o.x) / T;
  if (Math.abs(ez) > mz) o.vz = (Math.sign(ez) * mz - o.z) / T;
}

// Damage everything of the enemy within r of (x, z) and send troops flying. The one place a special hurts
// anybody: the caster's side is never touched (his men inside the blast get the ward cue instead), nothing
// lands once the battle is decided or a duel has begun, and whoever is thrown lands inside the field.
// dir: optional unit vector for a directional blast (waves, roars); otherwise outward from (fx, fz), leaning
//   away from the caster's own army so the enemy is seen to be blown back toward their side.
// once/max: a Map shared by the steps of one strike; nobody in it is struck more than `max` times.
// fade: a strike is spent as it cuts through the press, nearest men first: after `fade` blows its force on the
//   next man is halved (the count carries over in the once map), so how many it brings down depends on its
//   strength, not on how tightly they happen to stand.
// core/graze: beyond `core` metres the damage (and the throw) is scaled by `graze`: knocked down, not killed.
// power 0 damages without throwing; juggle false leaves men who are already in the air alone.
export function launch(b, a, x, z, r, tD, gD, { power = 1, up = 1, dir = null, fx = x, fz = z, once = null, max = 1, fade = 0, core = r, graze = 1, juggle = true } = {}) {
  if (b.result || b.mode === 'duel') return 0;
  if (b._move?.a === a) b._move.busyT = b.time; // (the last blow of the move waits until nothing more lands: js/musoufin.js)
  let n = 0;
  let bx = x - (a.cx ?? a.G.x), bz = z - (a.cz ?? a.G.z);
  const bl = Math.hypot(bx, bz);
  if (bl > 3) { bx /= bl; bz /= bl; } else { bx = a.dir || 0; bz = 0; }
  const struck = [];
  b.grid.query(x, z, r + 2, (o) => {
    if (o.dead) return;
    const d = Math.hypot(o.x - x, o.z - z);
    if (d > r + (o.rad || 0.5)) return;
    if (o.side === a.side) { if (!o.isGen) ward(b, a, o); return; }
    if (once) { const c = once.get(o) || 0; if (c >= max) return; once.set(o, c + 1); }
    struck.push([d, o]);
  });
  if (fade) struck.sort((p, q) => p[0] - q[0]);
  const tally = once || {};
  for (const [d, o] of struck) {
    n++;
    let k = d > core + (o.rad || 0.5) ? graze : 1;
    if (o.isGen) { b.dealDamage(a.G, a, o, gD * k, { special: true }); continue; }
    if (fade) { k /= 1 + Math.pow((tally.men || 0) / fade, 2); tally.men = (tally.men || 0) + 1; }
    b.dealDamage(a.G, a, o, tD * k, { special: true });
    o.flashAt = Engine.time; // struck: the body flashes white-hot for a moment (chars.js)
    if (power <= 0 || (o.air && !juggle)) continue;
    const pw = power * (k < 0.6 ? 0.55 : 1);
    const kx = o.x - fx, kz = o.z - fz, kd = Math.hypot(kx, kz) || 1;
    let hx = (kx / kd) * 0.6 + bx * 0.7, hz = (kz / kd) * 0.6 + bz * 0.7;
    if (dir) { hx = dir[0] * 0.8 + (kx / kd) * 0.35; hz = dir[1] * 0.8 + (kz / kd) * 0.35; }
    const hs = rand(7, 14) * pw;
    o.air = true;
    o.vy = rand(11, 21) * pw * up;
    o.vx = hx * hs;
    o.vz = hz * hs;
    o.y = Math.max(o.y || 0, 0.1);
    o.spinA = 0;
    o.spinV = rand(7, 15) * (Math.random() < 0.5 ? -1 : 1);
    o.spinB = rand(-0.8, 0.8);
    keepInField(o);
  }
  return n;
}
// A brief freeze on impact sells the weight of the hit. It only ever interrupts ordinary fighting (never the
// cut-in or the end-of-battle slow motion), and the newest stop owns the clock so an earlier one cannot end it early.
export function hitStop(b, dur = 0.12, scale = 0.06) {
  if (b.result || b.mode !== 'fight') return;
  const own = (b._hitStop = {});
  Engine.timeScale = scale;
  b.realEvents.push({ t: dur, fn: () => { if (b._hitStop === own && Engine.timeScale === scale) Engine.timeScale = 1; } });
}
export function flash(color, k = 0.45) {
  Engine.flashNow(color, k);
}

// ---------- VFX primitives ----------
export const additive = (extra) => ({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...extra });

// Standing crescent blade wave that flies forward. Returns the mesh; the caller moves it.
function crescentGeo(w, h, thick = 0.38, seg = 40) {
  const pos = [], att = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, ang = Math.PI * (0.08 + 0.84 * t);
    for (let k = 0; k < 2; k++) {
      const r = k ? 1 : 1 - thick * Math.sin(Math.PI * t);
      const x = Math.cos(ang) * w * 0.5 * r, y = Math.sin(ang) * h * r;
      pos.push(x, y, -Math.pow(x / (w * 0.5), 2) * w * 0.22); // edges trail behind
      att.push(t, k);
    }
  }
  for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('ab', new THREE.Float32BufferAttribute(att, 2));
  g.setIndex(idx);
  return g;
}
function crescentMat(color) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uO: { value: 1 }, uT: {value:0} },
    vertexShader: 'attribute vec2 ab; varying vec2 vAb; void main(){ vAb = ab; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 uColor; uniform float uO, uT; varying vec2 vAb;
      void main(){
        float along = sin(3.14159 * vAb.x);
        float f = vAb.x*40. - uT*16.;
        float d = vAb.y - .82 + .045*sin(f) + .02*cos(f*2.);
        float core = exp(-d*d*120.);
        float fibres = .5+.5*sin(27.*d+1.6*cos(f*.6));
        float a = (core + (.14+.65*fibres)*smoothstep(.0,.78,vAb.y)) * along * uO;
        gl_FragColor = vec4(mix(uColor * 1.6, vec3(1.0), core * 0.75) * a, a);
      }`,
    ...additive(),
  });
}
export function crescentWave(b, x, z, ux, uz, color, { w = 10, h = 5, speed = 34, life = 1.0, y = 0.2, onStep = null } = {}) {
  const m = new THREE.Mesh(crescentGeo(w, h), crescentMat(color));
  m.position.set(x, y, z);
  m.rotation.y = Math.atan2(ux, uz);
  m.renderOrder = 12;
  m.frustumCulled = false;
  b.flight?.('crescent', [[x, y, z], [x + ux * speed * life, y, z + uz * speed * life]], w / 2);
  let dist = 0;
  return b.fx.spawn(m, life, (k, o, dt) => {
    dist += speed * dt;
    o.position.set(x + ux * dist, y, z + uz * dist);
    o.scale.setScalar(0.7 + k * 0.6);
    o.material.uniforms.uT.value = k*life;
    o.material.uniforms.uO.value = k < 0.75 ? 1 : (1 - k) / 0.25;
    if (Math.random() < 0.9) b.fx.add.emit({ x: o.position.x + rand(-w / 3, w / 3), y: rand(0.3, h * 0.8), z: o.position.z, vx: ux * speed * 0.3, vy: rand(1, 4), vz: uz * speed * 0.3, life: 0.5, size: 0.9, size1: 0.1, r: 2.5, g: 2.5, b: 2.5 });
    onStep?.(o.position.x, o.position.z, k, dist);
  });
}

// Expanding hemisphere shock dome with a bright rim.
export function shockDome(b, x, z, R, color, life = 0.7) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uO: { value: 1 } },
    vertexShader: `varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); vF = 1.0 - abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uO; varying float vF;
      void main(){ float f = max(vF, 0.0), a = (pow(f, 3.8) * .94 + .04) * uO; gl_FragColor = vec4(mix(uColor * 1.5, vec3(1.0), pow(f, 6.0) * 0.6) * a, a); }`,
    ...additive(),
  }));
  m.position.set(x, 0, z);
  m.renderOrder = 12;
  return b.fx.spawn(m, life, (k, o) => {
    const s = R * (1 - Math.pow(1 - k, 3));
    o.scale.set(s, s * 0.55, s);
    o.material.uniforms.uO.value = 1 - k * k;
  });
}

// Glowing serpent of light that flies along a path, with a horned head. It flies one way: with `on` it keeps its speed
// to the end of the path and thins out as it goes (a spirit that passes through them and away), otherwise it arrives
// at 0.7 of its life and pours itself into the point it struck.
// head: 'dragon' (horns and whiskers), 'bird' (a beak and beating wings), 'beast' (ears and a broad jaw), 'none'.
export function dragonSpirit(b, pts, color, { life = 1.2, radius = 1.1, tail = 0.45, head: headKind = 'dragon', on = false, how = 'spirit' } = {}) {
  b.flight?.(how, pts, radius * 2);
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, 120, radius, 10, false);
  const u = { uColor: { value: new THREE.Color(color) }, uHead: { value: 0 }, uTail: { value: tail }, uR: { value: radius }, uO: { value: 1 } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `uniform float uHead, uTail, uR; varying float vS; varying float vF;
      void main(){
        float s = uv.x; vS = s;
        float k = smoothstep(uHead - uTail, uHead, s) * step(s, uHead);
        float bulge = mix(0.15, 1.0, k) * (1.0 + 0.25 * sin(s * 60.0));
        vec3 p = position - normal * uR + normal * uR * bulge * step(0.001, k);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vF = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uHead, uTail, uO; varying float vS; varying float vF;
      void main(){
        float k = smoothstep(uHead - uTail, uHead, vS) * step(vS, uHead);
        if (k <= 0.001) discard;
        float scales = .72 + .28 * sin(210.*vS + 7.*vF - 21.*uHead);
        float a = k * (0.32 + vF * .87) * scales * uO;
        gl_FragColor = vec4(mix(uColor * 1.7, vec3(1.0), k * k * 0.5) * a, a);
      }`,
    ...additive(),
  }));
  m.frustumCulled = false;
  m.renderOrder = 12;
  const head = new THREE.Group();
  // (its head is a picture in profile: it must look the way it will cross the screen, or it seems to fly backwards)
  const side = b.crosses?.(pts, on ? life : life * 0.7) || 0;
  const face = spiritFace(headKind,color,radius*(headKind==='bird'?6.1:5.6),side);
  const mane = wake(color,radius*1.35,5.2);
  head.add(mane);
  if (face) head.add(face);
  m.add(head);
  b.spirit?.(side, head, how);
  const tmp = new THREE.Vector3(), tan = new THREE.Vector3();
  return b.fx.spawn(m, life, (k, o, dt, t) => {
    mane.rotation.z = t * 4;
    const h = on ? k : Math.min(1, k / 0.7), in1 = on ? 0 : Math.max(0, (k - 0.7) / 0.3);
    u.uHead.value = h * (1 + tail * 0.2);
    u.uTail.value = tail * (1 - 0.92 * in1); // (the body follows the head into the ground)
    u.uO.value = k < 0.8 ? 1 : (1 - k) / 0.2;
    const hh = Math.min(0.999, h);
    curve.getPointAt(hh, tmp);
    curve.getTangentAt(hh, tan);
    head.position.copy(tmp);
    head.lookAt(tmp.clone().add(tan));
    const opacity = Math.min(1, k * 12, on ? (1 - k) * 4 : 1 - in1 * 3);
    head.visible = opacity > 0;
    if (face) face.material.opacity = opacity;
    flow(mane,t,opacity*.75);
    for (let i = 0; i < 3 && opacity > 0; i++) b.fx.add.emit({ x: tmp.x + rand(-1, 1), y: tmp.y + rand(-1, 1), z: tmp.z + rand(-1, 1), vx: rand(-2, 2), vy: rand(0, 2), vz: rand(-2, 2), life: 0.5, size: 1.1, size1: 0.1, r: u.uColor.value.r * 3, g: u.uColor.value.g * 3, b: u.uColor.value.b * 3 });
  });
}

// Colossal sword of light that falls from the sky and drives into the ground.
export function skyBlade(b, x, z, color, { len = 16, fall = 0.4, stay = 1.2, onImpact = null } = {}) {
  b.flight?.('fall', [[x, 0, z]], len * 0.5);
  return descend(b.fx,x,z,color,'sword',len,fall,stay,onImpact);
}

export function roarRing(b, x, z, ux, uz, color, { speed = 26, life = 0.9, r0 = 1.5, r1 = 9, onStep = null } = {}) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 56), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.3), ...additive({ opacity: 0.85 }) }));
  m.rotation.y = Math.atan2(ux, uz);
  m.renderOrder = 12;
  b.flight?.('roar', [[x, 1, z], [x + ux * speed * life, 1, z + uz * speed * life]], r1 * 0.7);
  let dist = 1;
  return b.fx.spawn(m, life, (k, o, dt) => {
    dist += speed * dt;
    const r = r0 + (r1 - r0) * Math.sqrt(k);
    o.scale.set(r, r * 0.7, r);
    o.position.set(x + ux * dist, r * 0.45, z + uz * dist);
    o.material.opacity = 0.85 * (1 - k);
    onStep?.(o.position.x, o.position.z, r, k, dist);
  });
}

export function converge(b, x, z, color, n = 40, r = 6, y = 1.5) {
  const c = new THREE.Color(color);
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2), h = rand(0, 5);
    b.fx.add.emit({ x: x + Math.cos(ang) * r, y: y + h, z: z + Math.sin(ang) * r, vx: -Math.cos(ang) * r * 2.4, vy: -h * 2, vz: -Math.sin(ang) * r * 2.4, life: 0.4, size: 0.9, size1: 0.2, r: c.r * 3, g: c.g * 3, b: c.b * 3 });
  }
}
export function burst(b, x, z, color, n = 60, spd = 16) {
  const c = new THREE.Color(color);
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2), u = rand(0.3, 1);
    b.fx.add.emit({ x, y: 0.5, z, vx: Math.cos(ang) * spd * u, vy: rand(2, 12), vz: Math.sin(ang) * spd * u, life: rand(0.4, 0.9), size: 1.2, size1: 0.1, r: c.r * 3, g: c.g * 3, b: c.b * 3, grav: 10, drag: 1.5 });
  }
  b.fx.dust(x, z, 14, [0.55, 0.48, 0.38], 2.4);
}
export function slam(b, x, z, color, R, shake = 1.2) {
  Engine.addShake(shake);
  flash(color, 0.3);
  shockDome(b, x, z, R, color, 0.75);
  b.fx.ring(x, z, 1, R * 1.2, color, 0.7, 0.2, 3);
  b.fx.ring(x, z, 1, R * 0.7, 0xffffff, 0.45, 0.25, 2);
  burst(b, x, z, color);
  b.field?.churn(x, z, R * 0.85);
  b.field?.scorch(x, z, R * 0.4, 0.3);
  Audio.sfx('boom', { vol: Math.min(1.3, 0.6 + R / 20) });
  Audio.sfx('quake', { vol: 0.5 });
}
// straight up: whatever push the crowd last gave him must not carry him sideways through the air (and off the field)
export const leap = (G, vy = 12) => { G.air = true; G.vy = vy; G.vx = G.vz = 0; G.y = Math.max(G.y || 0, 0.1); };
// Carry the caster to (x, z) over T seconds: up to height h, then a plunge. The path is fixed, so where and
// when he lands does not depend on the frame rate. If the move is cut short he stops being carried and the
// move's end() lets him drop where he is.
export function leapTo({ b, G, ok }, x, z, T, h, onLand) {
  const x0 = G.x, z0 = G.z;
  let done = false;
  G.air = false;
  G.vx = G.vz = G.vy = 0;
  b.fx.spawn(new THREE.Object3D(), T + 1, (k, o, dt, t) => {
    if (done) return;
    if (!ok()) { done = true; return; }
    const p = Math.min(1, t / T);
    G.x = x0 + (x - x0) * p;
    G.z = z0 + (z - z0) * p;
    G.y = p >= 1 ? 0 : Math.max(0.05, p < 0.72 ? h * Math.sin((p / 0.72) * Math.PI * 0.5) : h * (1 - Math.pow((p - 0.72) / 0.28, 2)));
    if (p >= 1) { done = true; onLand?.(); }
  });
}

// ---------- the signature moves ----------
// run(ctx) may return how long the move lasts (seconds, default 2.2): the caster is locked until then.
export const SUPERS = {
  // The glaive comes down once, and the green dragon leaves it: straight through the thick of them, with the edge of the
  // stroke running under its jaws, a burst where they stand thickest, and then up and away. It does not come back.
  guanyu: {
    zh: '青龍偃月斬', name: 'Green Dragon Crescent',
    run({ b, a, G, aim, tD, gD, ev }) {
      const col = 0x3dff7a, V = 30;
      let ux = aim.ux, uz = aim.uz;
      G.yaw = Math.atan2(ux, uz);
      converge(b, G.x, G.z, col, 50);
      b.focusCam(() => [G.x + ux * 4, G.z + uz * 4], 0.7, 0.8);
      leap(G, 13);
      for (let i = 0; i < 3; i++) ev(0.08 + i * 0.12, () => { G.atk = 0; b.fx.slash(G.x, (G.y || 0) + 1.6, G.z, G.yaw + i * 2.1, 5, 0x55ff99, Math.PI * 1.7, 0.35, 0.5); Audio.sfx('whoosh', { rate: 0.9 + i * 0.12 }); });
      ev(0.45, () => { G.vy = -32; });
      const L = aim.found ? Math.min(42, Math.max(18, aim.d + 9)) : 18;
      const dive = aim.found ? Math.max(6, aim.d) : L - 4;
      ev(0.6, () => {
        const once = new Map();
        const x0 = G.x, z0 = G.z;
        [ux, uz] = heading(a, x0, z0, ux, uz, L, 3, 0.6);
        G.yaw = Math.atan2(ux, uz);
        G.atk = 0;
        hitStop(b, 0.14);
        slam(b, x0, z0, col, 7, 1.3);
        launch(b, a, x0, z0, 4.5, tD * 0.7, gD * 0.3, { power: 1.1, once, fade: 15 });
        // the dragon: off the blade, low over their heads, down on the thickest of them, and up into the sky beyond
        const far = dive + 20, pts = [];
        for (let i = 0; i <= 14; i++) {
          const f = (i / 14) * far, past = Math.max(0, f - dive - 2) / 18;
          pts.push([x0 + ux * f, f <= dive ? 2.8 + Math.sin((f / dive) * Math.PI) * 1.7 : 2.8 + past * past * 17, z0 + uz * f]);
        }
        dragonSpirit(b, pts, col, { life: far / V, radius: 1.35, tail: 0.5, on: true });
        Audio.sfx('dragon');
        let last = -9, wx = x0, wz = z0;
        b.focusCam(() => [wx, wz], 2.2, 1.05);
        crescentWave(b, x0 + ux * 1.5, z0 + uz * 1.5, ux, uz, col, {
          w: 11, h: 5, speed: V, life: L / V,
          onStep: (x, z, k, dist) => { wx = clampX(x); wz = clampZ(z); if (dist - last > 2.2) { last = dist; launch(b, a, x, z, 3.6, tD * 0.7, gD * 0.35, { power: 1.35, dir: [ux, uz], once, fade: 15 }); } },
        });
        Audio.sfx('wind');
        Audio.sfx('whoosh', { rate: 0.55, vol: 1.2 });
        ev(dive / V, () => { const ex = clampX(x0 + ux * dive), ez = clampZ(z0 + uz * dive); hitStop(b, 0.08); slam(b, ex, ez, col, 8, 1.1); launch(b, a, ex, ez, 5.5, tD * 0.6, gD * 0.3, { power: 1.2, fade: 9 }); });
      });
      return Math.max(2.2, 1.0 + L / V);
    },
  },

  lubu: {
    zh: '天下無雙', name: 'Peerless Under Heaven',
    run(ctx) {
      const { b, a, G, aim, tD, gD, ev } = ctx;
      const col = 0xff2236;
      // leap into the thickest knot of the enemy within reach; with nobody in reach, a shorter bound toward them
      const jump = aim.found ? aim.d : 14;
      const tx = clampX(G.x + aim.ux * jump), tz = clampZ(G.z + aim.uz * jump);
      G.yaw = Math.atan2(aim.ux, aim.uz);
      b.focusCam(() => [G.x, G.z], 2.6, 1.1);
      converge(b, G.x, G.z, col, 70, 8);
      b.fx.pillar(G.x, G.z, 26, 2.2, col, 0.6);
      // forks of lightning find the enemy where he is about to come down
      const bolts = [];
      for (let i = 0; i < 5; i++) ev(0.05 + i * 0.1, () => { const [lx, lz] = strikeSpot(b, a, tx, tz, 11, bolts, 4); b.fx.lightning(lx, lz, 26, 0xff3344); Audio.sfx('thunder', { vol: 0.5 }); });
      leapTo(ctx, tx, tz, 0.7, 9, () => {
        const once = new Map();
        hitStop(b, 0.18, 0.05);
        slam(b, G.x, G.z, col, 13, 1.8);
        b.fx.pillar(G.x, G.z, 40, 4, col, 0.9);
        // the heart of the blast kills; further out men are thrown down, shaken but alive
        launch(b, a, G.x, G.z, 11, tD * 0.8, gD * 0.5, { power: 1.5, core: 6.5, graze: 0.2, once, fade: 20 });
        // crescent waves tear outward, only toward where the enemy stands
        const dirs = enemyDirs(a, G.x, G.z, 8, 6, 24);
        const waves = dirs.filter((d, i) => !i || d[2] >= Math.max(2, dirs[0][2] * 0.25)).slice(0, 6);
        waves.forEach(([ux, uz], i) => {
          let last = -9;
          if (i % 2 === 0) Audio.sfx('whoosh', { rate: 0.7 + i * 0.05, vol: 0.8 });
          crescentWave(b, G.x, G.z, ux, uz, 0xff4455, { w: 6, h: 3.5, speed: 30, life: 0.7, onStep: (x, z, k, dist) => { if (dist - last > 2.4) { last = dist; launch(b, a, x, z, 3, tD * 0.3, gD * 0.1, { power: 1.0, dir: [ux, uz], once, fade: 20 }); } } });
        });
        const hit = [];
        for (let i = 0; i < 6; i++) { const [lx, lz] = strikeSpot(b, a, G.x, G.z, 13, hit, 4); b.fx.lightning(lx, lz, 30, 0xff2233); }
      });
      ev(1.35, () => { b.fx.ring(G.x, G.z, 1, 12, col, 0.6, 0.2, 3); Engine.addShake(0.8); launch(b, a, G.x, G.z, 8, tD * 0.05, gD * 0.15, { power: 0.8 }); });
    },
  },

  zhangfei: {
    zh: '長坂咆哮', name: 'Roar of Changban',
    run({ b, a, G, aim, tD, gD, ev }) {
      const col = 0xff8a2a;
      const [ux, uz] = heading(a, G.x, G.z, aim.ux, aim.uz, 18, 6);
      G.yaw = Math.atan2(ux, uz);
      G.cheer = true;
      converge(b, G.x, G.z, col, 40);
      let rx = G.x + ux * 8, rz = G.z + uz * 8;
      b.focusCam(() => [rx, rz], 2.4, 1.1);
      const spent = { men: 0 }; // the four roars wear out together
      for (let i = 0; i < 4; i++) ev(0.1 + i * 0.22, () => {
        Engine.addShake(0.9);
        flash(col, 0.25);
        if (i === 0) Audio.sfx('roar', { vol: 1.2 });
        Audio.sfx('boom', { vol: 0.55, rate: 1.3 - i * 0.1 });
        Audio.sfx('wind', { vol: 0.5, rate: 0.7 });
        // each roar strikes a man once; it takes two to bring a fresh soldier down
        const once = new Map();
        let last = -9;
        roarRing(b, G.x, G.z, ux, uz, i % 2 ? 0xffd080 : col, {
          speed: 24, life: 0.7, r0: 3, r1: 6 + i * 0.7,
          onStep: (x, z, r, k, dist) => {
            if (i === 0) { rx = x * 0.6 + G.x * 0.4; rz = z * 0.6 + G.z * 0.4; }
            if (dist - last < 2) return;
            last = dist;
            once.men = spent.men;
            launch(b, a, x, z, r * 0.9, tD * 0.28, gD * 0.2, { power: 1.4, up: 0.55, dir: [ux, uz], once, fade: 30 });
            spent.men = once.men;
          },
        });
        for (let k = 0; k < 24; k++) b.fx.smoke.emit({ x: G.x + ux * 2 + rand(-2, 2), y: 0.3, z: G.z + uz * 2 + rand(-2, 2), vx: ux * rand(12, 22) + rand(-4, 4), vy: rand(0.5, 2), vz: uz * rand(12, 22) + rand(-4, 4), life: 1, size: 1.5, size1: 4, r: 0.55, g: 0.47, b: 0.36, a: 0.5, drag: 1.5, lit: true });
      });
      ev(1.2, () => { G.cheer = false; });
    },
  },

  // In on one side, out on the other, and then straight down the middle: on the last ride the dragon runs with him, its
  // head before the spear, and what is left of them is where the two of them stop.
  zhaoyun: {
    zh: '龍膽一閃', name: "Dragon's Courage",
    run({ b, a, G, aim, tD, gD, ev }) {
      const col = 0x9fd8ff;
      const fx0 = G.x, fz0 = G.z;
      const d = aim.found ? aim.d : 12;
      const ux = aim.ux, uz = aim.uz, px = -uz, pz = ux;
      const cx = fx0 + ux * d, cz = fz0 + uz * d;
      // two slanting cuts past the knot of enemies, back to where a straight run takes him through the heart of it
      const way = [[fx0, fz0], [cx + px * 6 - ux * 2, cz + pz * 6 - uz * 2], [cx - px * 6 - ux * 8, cz - pz * 6 - uz * 8]].map(([x, z]) => [clampX(x), clampZ(z)]);
      const once = new Map();
      b.focusCam(() => [G.x, G.z], 2.6, 1.0);
      const ride = (t0, x0, z0, x1, z1, dur, n, q) => {
        const sx = x1 - x0, sz = z1 - z0, sl = Math.hypot(sx, sz) || 1;
        for (let i = 0; i <= n; i++) ev(t0 + (i * dur) / n, () => {
          const t = i / n;
          G.x = x0 + sx * t; G.z = z0 + sz * t; G.yaw = Math.atan2(sx, sz); G.moving = 1; G.walk += 1; G.atk = 0;
          launch(b, a, G.x, G.z, q.r, tD * 0.55, gD * 0.45, { power: q.power, dir: [sx / sl, sz / sl], once, fade: 16 });
          for (let k = 0; k < 6; k++) b.fx.add.emit({ x: G.x + rand(-0.6, 0.6), y: rand(0.5, 3), z: G.z + rand(-0.6, 0.6), vx: -sx / sl * 8, vy: rand(0, 2), vz: -sz / sl * 8, life: 0.45, size: 1.1, size1: 0.1, r: 2, g: 2.6, b: 3 });
          if (i === 0) { b.fx.slash(G.x, 1.4, G.z, G.yaw, 4, 0xbfe8ff, Math.PI * 1.2, 0.3, 0); Audio.sfx('whoosh', { rate: q.rate }); Audio.sfx('slash', { vol: 0.6 }); }
        });
      };
      for (let s = 0; s < 2; s++) ride(s * 0.32, ...way[s], ...way[s + 1], 0.24, 8, { r: 3, power: 1.25, rate: 1.1 + s * 0.15 });
      ev(0.62, () => converge(b, G.x, G.z, col, 40, 5));
      ev(0.86, () => {
        const x0 = G.x, z0 = G.z;
        let dx = cx - x0, dz = cz - z0;
        const l = Math.hypot(dx, dz) || 1;
        [dx, dz] = heading(a, x0, z0, dx / l, dz / l, 20, 4, 0.6);
        G.yaw = Math.atan2(dx, dz);
        const run = 18, x1 = clampX(x0 + dx * run), z1 = clampZ(z0 + dz * run), pts = [];
        for (let i = 0; i <= 10; i++) { const f = -3 + (i / 10) * (run + 4); pts.push([x0 + dx * f, 2.5 + Math.sin((i / 10) * Math.PI * 2) * 0.6, z0 + dz * f]); }
        dragonSpirit(b, pts, col, { life: 0.48 / 0.7, radius: 1.25, tail: 0.85 });
        Audio.sfx('dragon', { rate: 1.25 });
        flash(col, 0.25);
        ride(0, x0, z0, x1, z1, 0.48, 12, { r: 3.6, power: 1.4, rate: 0.8 });
      });
      // where they stop the ground breaks, so he does not finish buried in the press
      ev(1.36, () => { hitStop(b, 0.12); slam(b, G.x, G.z, col, 8.5, 1.3); launch(b, a, G.x, G.z, 6, tD * 0.6, gD * 0.4, { power: 1.4, fade: 9 }); });
      return 2.2;
    },
  },

  caocao: {
    zh: '霸王之劍', name: "Hegemon's Judgement",
    self: true,
    run({ b, a, G, aim, tD, gD, ev, ok }) {
      const col = 0x9a7aff;
      // keep his rally buff and add the blade from the heavens
      a.buff.atk = 1.5; a.buff.def = 1.4; a.buff.t = 15; a.morale = 1.1;
      G.cheer = true;
      b.fx.pillar(G.x, G.z, 22, 2.5, col, 1.0);
      b.fx.ring(G.x, G.z, 1, 20, 0xffcc55, 1.0, 0.2, 3);
      // the blade falls on the thickest knot of the enemy in reach (or as far toward them as it can)
      const tx = aim.x, tz = aim.z;
      b.fx.ring(tx, tz, 1, 10, col, 0.5, 0.2, 2);
      b.focusCam(() => [tx, tz], 2.6, 1.2);
      ev(0.25, () => {
        Audio.sfx('heaven');
        Audio.sfx('wind', { vol: 0.6 });
        skyBlade(b, tx, tz, col, {
          len: 18, fall: 0.45, stay: 0.9,
          onImpact: () => {
            if (!ok()) return;
            hitStop(b, 0.18, 0.05);
            slam(b, tx, tz, col, 11, 1.7);
            launch(b, a, tx, tz, 9, tD * 0.85, gD * 0.5, { power: 1.5, core: 6, graze: 0.22, fade: 13 });
            const hit = [];
            for (let i = 0; i < 6; i++) { const [lx, lz] = strikeSpot(b, a, tx, tz, 10, hit, 4); b.fx.lightning(lx, lz, 28, 0xc0a0ff); }
          },
        });
      });
      ev(1.5, () => { G.cheer = false; b.msg?.(`${a.gen.name}: troops emboldened: attack & defence up!`, a.side === 0 ? 'good' : 'bad'); });
    },
  },
};
