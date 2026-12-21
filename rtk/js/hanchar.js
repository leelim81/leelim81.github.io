// Original Han-dynasty characters, modelled in code and skinned to the KayKit Rig_Medium skeleton,
// so every KayKit animation clip, the hand-slot weapon sockets and the VAT crowd baker keep working.
//
// - Proportions are less chibi than KayKit: longer legs, narrower hips, a small head. Bone offsets are
//   changed in the rest pose; `retargetClips` strips the clips' constant bone-offset tracks (so the new
//   offsets apply) and lifts the hips track to the new leg length.
// - One SkinnedMesh, one material, vertex colours. Each part is weighted rigidly to one bone or blended
//   between candidate bones by distance to the bone segments (cheap automatic weights).
// - `fmask` (per vertex) marks faction-coloured cloth with a brightness factor, so a crowd can be
//   recoloured per army without a texture: colour = faction colour × fmask (fmask < 0 keeps the vertex colour).
import * as THREE from 'three';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import { awakeLook, METALS } from './awakelook.js';

export const HAN = { leg: 1.62, hipX: 0.1, shoulderX: 0.19, neck: 0.25 };
let restHipsY = 0.406;
let hanHipsY = 0.406;

// ---------- clip retargeting ----------
export function retargetClips(clips) {
  const out = {};
  const dH = hanHipsY - restHipsY;
  for (const [name, c] of Object.entries(clips)) {
    const sit = /^Sit/.test(name);
    const tracks = [];
    for (const t of c.tracks) {
      if (!t.name.endsWith('.position')) { tracks.push(t); continue; }
      const bone = t.name.slice(0, -9);
      if (bone === 'root') { tracks.push(t); continue; }
      if (bone !== 'hips') continue; // constant rest offsets: use the Han skeleton's
      const v = t.values.slice();
      for (let i = 1; i < v.length; i += 3) {
        const y = v[i];
        const k = sit ? 0 : THREE.MathUtils.smoothstep(y, 0.1, restHipsY);
        v[i] = y + dH * k;
      }
      tracks.push(new THREE.VectorKeyframeTrack(t.name, t.times, v));
    }
    out[name] = new THREE.AnimationClip(c.name, c.duration, tracks);
  }
  return out;
}

// ---------- geometry helpers (model space) ----------
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _q = new THREE.Quaternion();
const UP = V3(0, 1, 0);

function seg(a, b, r0, r1, sides = 8, sx = 1, sz = 1) {
  const d = b.clone().sub(a);
  const len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, sides, 1, false);
  g.scale(sx, 1, sz);
  _q.setFromUnitVectors(UP, d.clone().normalize());
  g.applyQuaternion(_q);
  const m = a.clone().add(b).multiplyScalar(0.5);
  g.translate(m.x, m.y, m.z);
  return g;
}
function ell(c, rx, ry, rz, ws = 10, hs = 8, rot = null) {
  const g = new THREE.SphereGeometry(1, ws, hs);
  g.scale(rx, ry, rz);
  if (rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  g.translate(c.x, c.y, c.z);
  return g;
}
function boxg(c, w, h, d, rot = null) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  g.translate(c.x, c.y, c.z);
  return g;
}
function coneg(c, r, h, sides = 6, rot = null) {
  const g = new THREE.ConeGeometry(r, h, sides);
  if (rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  g.translate(c.x, c.y, c.z);
  return g;
}
// Loft through horizontal elliptical sections [{y, rx, rz, cz?, cx?}] (bottom to top). Optional caps.
// `arc` limits the sweep (radians) around `arcCenter`: 0 = front (+z), PI = back.
function loft(sec, sides = 14, { capTop = false, capBot = false, arc = null, arcCenter = Math.PI } = {}) {
  const pos = [], idx = [];
  const ring = arc ? sides + 1 : sides;
  for (const s of sec) {
    for (let i = 0; i < ring; i++) {
      const a = arc ? arcCenter - arc / 2 + (arc * i) / sides : (i / sides) * Math.PI * 2;
      pos.push((s.cx || 0) + Math.sin(a) * s.rx, s.y, (s.cz || 0) + Math.cos(a) * s.rz);
    }
  }
  for (let r = 0; r < sec.length - 1; r++) {
    for (let i = 0; i < (arc ? sides : ring); i++) {
      const a = r * ring + i, b = r * ring + ((i + 1) % ring), c = (r + 1) * ring + i, d = (r + 1) * ring + ((i + 1) % ring);
      idx.push(a, b, c, b, d, c);
    }
  }
  const cap = (r, up) => {
    const s = sec[r];
    const ci = pos.length / 3;
    pos.push(s.cx || 0, s.y, s.cz || 0);
    for (let i = 0; i < sides; i++) {
      const a = r * ring + i, b = r * ring + ((i + 1) % ring);
      if (up) idx.push(a, b, ci); else idx.push(b, a, ci);
    }
  };
  if (capTop && !arc) cap(sec.length - 1, true);
  if (capBot && !arc) cap(0, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  if (arc) { const g2 = g.toNonIndexed(); g2.computeVertexNormals(); return doubleSide(g2); }
  g.computeVertexNormals();
  return g;
}
// thin shells (capes, guards): add a back face so they render with a FrontSide material
function doubleSide(g) {
  const p = g.attributes.position.array;
  const q = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 9) { q.set(p.subarray(i, i + 3), i); q.set(p.subarray(i + 6, i + 9), i + 3); q.set(p.subarray(i + 3, i + 6), i + 6); }
  const all = new Float32Array(p.length * 2);
  all.set(p); all.set(q, p.length);
  const g2 = new THREE.BufferGeometry();
  g2.setAttribute('position', new THREE.BufferAttribute(all, 3));
  g2.computeVertexNormals();
  return g2;
}
// lamellar armour band: stacked rows that flare slightly at the bottom edge, each row a separate ring
// so the overlaps catch light; plate columns alternate in brightness.
function lamellar(y0, y1, rows, rAt, sides, c0, c1) {
  const parts = [];
  const h = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const yb = y0 + r * h, yt = yb + h * 1.08;
    const b = rAt(yb), t = rAt(yt);
    const g = loft([{ y: yb, rx: b.rx * 1.06, rz: b.rz * 1.07, cz: b.cz }, { y: yt, rx: t.rx, rz: t.rz, cz: t.cz }], sides);
    const n = g.attributes.position.count;
    const col = [];
    for (let i = 0; i < n; i++) {
      const colIdx = i % sides;
      const c = colIdx % 2 ? c0 : c1;
      const k = i < sides ? 0.7 : 1.0; // darker lower lip shows each row's overlap
      col.push(c.r * k, c.g * k, c.b * k);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    parts.push(g);
  }
  return parts;
}

const cuirass0 = (o) => o.armorStyle !== 'robe';

// One continuous tapered tube per lock, with no internal cylinder caps.
function sweep(points, radii, steps = 9, facets = 6) {
  const curve = new THREE.CatmullRomCurve3(points);
  const g = new THREE.TubeGeometry(curve, steps, 1, facets, false);
  const { position: p, normal: n } = g.attributes;
  for (let j = 0; j <= steps; j++) {
    const t = j * (radii.length - 1) / steps, k = Math.min(radii.length - 2, Math.floor(t));
    const d = THREE.MathUtils.lerp(radii[k], radii[k + 1], t - k) - 1;
    for (let i = j * (facets + 1); i < (j + 1) * (facets + 1); i++) {
      p.setXYZ(i, p.getX(i) + d*n.getX(i), p.getY(i) + d*n.getY(i), p.getZ(i) + d*n.getZ(i));
    }
  }
  return g;
}

// Sweep back from a curved hairline. Every hairpiece shares the head
// transform, including the ear drops and combs. Only trailing lengths sway.
function officerHair(add, o, hc, hr, hair, trim, neckY) {
  const style = o.style, stone = new THREE.Color(o.stone || o.sash || '#ad2532');
  const shine = hair.clone().multiplyScalar(1.56);
  const silk = new THREE.Color(o.sash || o.robe);
  const H = (x,y,z) => V3(hc.x+x,hc.y+y,hc.z+z);
  const lock = (pts, r, c = hair, w = 'head', n = 8) => add(sweep(pts, r, n), c, w);
  const bead = (p, x, y, z, c, angle = 0) => add(ell(p,x,y,z,6,4,[0,0,angle]),c,'head');
  const fall = p => {
    const f = THREE.MathUtils.smoothstep(neckY - p.y, o.tail ? -.19 : -.05, .34);
    return [['head',1-f],['hairTie',f]];
  };
  // A continuous scalloped cap from forehead to nape.
  const cap = new THREE.SphereGeometry(1,24,9), q = cap.attributes.position;
  for (let i=0; i<q.count; i++) {
    const a = (i%25)/24 * 2*Math.PI, f = Math.sin(a);
    const line = .86 + 1.53 * THREE.MathUtils.smoothstep(1-f,.03,1.25) + .082 * Math.cos(a*6);
    const b = Math.floor(i/25)/9 * line;
    const r = Math.sin(b) * (1.1 + .024*Math.cos(a*10));
    q.setXYZ(i, hc.x - Math.cos(a)*hr.x*r, hc.y + .005 + Math.cos(b)*hr.y*1.1,
      hc.z - .008 + f*hr.z*r);
  }
  cap.computeVertexNormals();
  add(cap,hair,'head');
  const court = !cuirass0(o), twin = style === 'twins';
  for (const d of [-1,1]) {
    const x = d*hr.x;
    lock([H(-.008,.09,.065),H(x*.56,.085,.068),H(x*.9,.056,.043),H(x*.98,.012,.023),H(x*.82,-.019,-.053)],
      [.014,.026,.023,.016,.007], d===1 ? shine : hair);
    // Loose wisps frame the cheeks without covering the eyes.
    lock([H(x*.78,.06,.056),H(x*.9,.022,.055),H(x*.85,-.035,.046),
      H(x*.94,-.078,.054),H(x*.87, court ? -.137 : -.11,.064)],
      [.011,.01,.005,.003,.0006],shine);
    const drop = court || style==='phoenix';
    if (drop || o.awake) {
      const end = drop ? -.081 : -.046;
      add(seg(H(d*.105,-.016,.006),H(d*.108,end,.006),.003,.002,5),trim,'head');
      bead(H(d*.105,-.019,.006),.008,.008,.008,trim);
      bead(H(d*.108,end,.006),.008,.015,.008,stone);
    }
  }
  if (['scarf','onyx','scarlet','peony'].includes(style)) {
    const d = style === 'onyx' || style === 'peony' ? 1 : -1;
    lock([H(-d*.022,.105,.058),H(.012*d,.083,.087),H(.057*d,.062,.079),H(.077*d,.03,.071),
      H(.066*d,-.016,.085)],[.017,.012,.008,.004,.0006],shine);
  }
  if (o.tail) {
    // High tied tails are built as overlapping masses with separate tips.
    const l = o.tail;
    lock([H(0,.077,-.051),H(0,.139,-.103),H(0,.113,-.184),H(.018,.018,-.224),
      H(-.035,.1-l*.73,-.26),H(.029,.1-l,-.325)], [.033,.047,.06,.05,.027,.002],hair,fall,14);
    lock([H(.006,.132,-.096),H(.045,.119,-.146),H(.052,-.013,-.195),H(.015,.1-l*.64,-.244),
      H(.07,.12-l,-.287)], [.018,.026,.024,.019,.001],shine,fall,11);
    add(seg(H(0,.09,-.06),H(0,.124,-.087),.047,.043,10),trim,'head');
    bead(H(0,.129,-.043),.022,.023,.022,stone);
    for (const d of [-1,1]) {
      const ribbon = style === 'scarlet' || style === 'scarf';
      lock([H(0,.116,-.09),H(d*.068,.097,-.12),H(d*.096,-.025,-.191),H(d*.068,-.151,-.249),
        H(d*.122,-.258,-.292)],[.01,.014,.012,.009,.001],ribbon ? silk : shine,fall,11);
    }
  } else if (style === 'braid') {
    // Yueying wears a plait and a carved wood comb.
    for (let i=0; i<10; i++) {
      const r = .046-i*.0022;
      add(ell(H(-.025+(i%2 ? .014 : -.014),-.047-i*.043,-.098-.013*i),r,.052,r,7,5,[.2,0,i%2 ? .65:-.65]),
        i%2 ? hair : shine,fall);
    }
    add(seg(H(-.025,-.435,-.219),H(-.025,-.456,-.224),.034,.029,7),trim,fall);
    for (let i=-2; i<=2; i++) add(seg(H(-.056+i*.012,.066,-.055),H(-.086+i*.016,.147-i*i*.005,-.05),.005,.008,5),trim,'head');
  } else {
    if (!twin) {
      lock([H(0,.01,-.069),H(0,-.065,-.107),H(.013,-.219,-.164),H(-.024,-.394,-.21),H(-.005,-.528,-.261)],
        [.083,.082,.069,.043,.004],hair,fall,12);
      for (const d of [-1,1]) lock([H(.061*d,.029,-.05),H(.066*d,-.089,-.08),H(.077*d,-.24,-.144),
        H(.05*d,-.342,-.194),H(.068*d,-.46,-.212)],[.025,.033,.026,.02,.001],shine,fall,10);
    }
    const high = ['comb','sun','coronet'].includes(style);
    const h = high ? .125 : .077;
    for (const d of twin ? [-1,1] : [0]) {
      const x = d*.094;
      add(ell(H(x,h,-.061),twin ? .059 : .084, high ? .076 : .06,.074,12,8,[.2,0,-d*.5]),hair,'head');
      add(ell(H(x,h+.012,-.052),twin ? .05 : .087,.044,.072,10,6,[.25,0,.27]),shine,'head');
    }
  }
  const blossom = (x,y,z,r,color) => {
    for (let i=0;i<6;i++) {
      const a = i * Math.PI / 3;
      bead(H(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,z),r*.56,r*.38,r*.33,color,a);
    }
    bead(H(x,y,z+r*.26),r*.39,r*.39,r*.29,trim);
  };
  if (twin || style === 'peony' || style === 'orchid') {
    for (const d of twin ? [-1,1] : [-1]) {
      blossom(.094*d,.079,.04,twin ? .04 : .035,stone);
      blossom(.062*d,.111,.032,.018,style==='orchid' ? trim : stone);
      for (const k of [0,1]) {
        const x = d*(.122+k*.009), y = -.045+k*.034;
        add(seg(H(d*.108,.076,.021),H(x,y,.018),.0025,.0016,4),trim,'head');
        bead(H(x,y,.018),.005,.012,.005,trim);
      }
    }
  }
  if (['diadem','coronet','comb','sun','phoenix','orchid'].includes(style)) {
    const band = style === 'diadem', h = band ? .062 : .095;
    lock([H(-.102,.039,-.024),H(-.08,h-.009,.066),H(0,h,band ? .108:.092),
      H(.08,h-.009,.066),H(.102,.039,-.024)],band ? [.009,.014,.016,.014,.009] : [.004,.007,.009,.007,.004],trim,'head',14);
    if (!band) for (let i=-3;i<=3;i++) {
      const a = i*.32, size = style === 'sun' || style === 'coronet' ? .031 : .018;
      bead(H(.093*Math.sin(a),h+.016-.021*Math.abs(a),.081*Math.cos(a)),.011,size,.009,trim,-a);
    }
    bead(H(0,h,band ? .116:.095),.018,.022,.01,trim);
    bead(H(0,h,band ? .123:.104),.011,.014,.007,stone);
  }
  if (style === 'phoenix') {
    for (let i=0;i<3;i++) lock([H(-.05,.093,0),H(-.087,.13,.002),H(-.113-i*.021,.218-i*.037,-.048)],
      [.006,.016,.001],i===1 ? trim : silk,'head',6);
  }
  if (o.awake) {
    // A small pair of jewelled pins, set into the swept hair above the ears.
    for (const d of [-1,1]) {
      add(seg(H(.06*d,.073,-.055),H(.132*d,.119,-.058),.005,.003,6),trim,'head');
      bead(H(.132*d,.119,-.058),.011,.014,.011,new THREE.Color(o.awakeLook.metal[3]));
    }
  }
}

// ---------- the builder ----------
// opts: { skin, hair, robe, robe2, armor, armor2, trim, trousers, wraps, boots, helm, plume, beard, body,
//         cape, capeColor, faction (true: robe/trousers are faction-masked), detail: 'crowd'|'hero', quiver, eyes }
export function buildHan(template, o = {}) {
  const hero = o.detail === 'hero';
  const S = hero ? 1 : 0.75; // tessellation factor
  const sides = (n) => Math.max(5, Math.round(n * S));
  const sc = SU.clone(template);
  const kill = [];
  sc.traverse((x) => { if (x.isMesh) kill.push(x); });
  for (const m of kill) m.parent.remove(m);
  const B = {};
  sc.traverse((x) => { if (x.isBone) B[x.name] = x; });
  // --- proportions ---
  if (B.hips && Math.abs(B.hips.position.y - restHipsY) > 0.05) restHipsY = B.hips.position.y;
  const body = o.body || 'male';
  const fem = body === 'female';
  const femaleHero = hero && fem;
  // Fit the skeleton, clothing and face together in bind space. Neither the
  // weapon socket nor the animation's root (and hence reach) is scaled.
  const fit = !hero ? FIT.male
    : femaleHero ? (cuirass0(o) ? FIT.armoredWoman : FIT.female)
    : FIT[o.build] || FIT[body] || FIT.male;
  const { hip, shoulder, frame, arm, leg, cheek, mass } = fit;
  const legK = HAN.leg * (body === 'female' ? 0.98 : 1);
  for (const s of ['l', 'r']) {
    const sg = s === 'l' ? 1 : -1;
    B['lowerleg' + s].position.multiplyScalar(legK);
    B['foot' + s].position.multiplyScalar(legK);
    B['upperleg' + s].position.x = sg * HAN.hipX * hip;
    B['upperleg' + s].position.y = 0.06;
    B['upperarm' + s].position.x = sg * HAN.shoulderX * shoulder;
    B['upperarm' + s].position.y = 0.16;
  }
  B.head.position.y = HAN.neck;
  B.chest.position.y = 0.36;
  sc.updateMatrixWorld(true);
  const foot0 = B.footl.getWorldPosition(V3()).y;
  B.hips.position.y += 0.145 - foot0;
  hanHipsY = B.hips.position.y;
  sc.updateMatrixWorld(true);
  const J = {};
  for (const [k, b] of Object.entries(B)) J[k] = b.getWorldPosition(V3());

  // --- colours ---
  const C = (c) => new THREE.Color(c);
  const skin = C(o.skin || '#e0b088');
  const hair = C(o.hair || '#17110d');
  const robe = C(o.robe || '#7a2420');
  const robe2 = C(o.robe2 || '#e8dcc4');
  const armor = C(o.armor || '#2e2a2a');
  const armor2 = armor.clone().lerp(C('#ffffff'), hero ? .032 : .07);
  const trim = C(o.trim || '#c9a14a');
  const trousers = C(o.trousers || '#3a3430');
  const wraps = C(o.wraps || '#d8ccb0');
  const boots = C(o.boots || '#1c1714');
  const leather = C('#5a3a22');
  const fac = !!o.faction;

  // --- bones & segments for automatic weights ---
  if (femaleHero && o.style !== 'twins') {
    const tie = B.hairTie = new THREE.Bone();
    tie.name = 'hairTie';
    tie.position.set(0, o.tail ? .25 : .13, -.09);
    B.head.add(tie);
  }
  const bones = [];
  sc.traverse((x) => { if (x.isBone) bones.push(x); });
  const BI = Object.fromEntries(bones.map((b, i) => [b.name, i]));
  const segEnd = {
    hips: J.spine, spine: J.chest, chest: J.head, head: J.head.clone().add(V3(0, 0.3, 0)),
    upperarml: J.lowerarml, lowerarml: J.wristl, wristl: J.handl, handl: J.handslotl,
    upperarmr: J.lowerarmr, lowerarmr: J.wristr, wristr: J.handr, handr: J.handslotr,
    upperlegl: J.lowerlegl, lowerlegl: J.footl, footl: J.toesl, toesl: J.toesl.clone().add(V3(0, 0, 0.08)),
    upperlegr: J.lowerlegr, lowerlegr: J.footr, footr: J.toesr, toesr: J.toesr.clone().add(V3(0, 0, 0.08)),
  };
  const line = new THREE.Line3(), cp = V3();
  const distTo = (bn, p) => { line.set(J[bn], segEnd[bn] || J[bn]); line.closestPointToPoint(p, true, cp); return cp.distanceTo(p); };

  const P = [], N = [], COL = [], FM = [], SI = [], SW = [], IDX = [], PB = [];
  // what each part is made of (awakened only: o.finish maps a colour to FINISH): metal, roughness, glow
  const FIN = o.finish || null;
  let vcount = 0;
  const tmp = V3();
  let xf = null; // { p, k }: scale what is being added about point p (used for a hero's larger head)
  // weight: 'bone' | [bones] (auto) | fn(p) -> [[bone, w], ...]
  function add(g, color, weight, fmask = -1) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position, nor = g.attributes.normal, gc = g.attributes.color;
    const fin = FIN ? color.fin || FIN[color.getHexString()] || FINISH.cloth : null;
    for (let i = 0; i < pos.count; i++) {
      if (fin) PB.push(fin[0], fin[1], fin[2]);
      tmp.fromBufferAttribute(pos, i);
      if (xf) tmp.sub(xf.p).multiplyScalar(xf.k).add(xf.p);
      P.push(tmp.x, tmp.y, tmp.z);
      N.push(nor.getX(i), nor.getY(i), nor.getZ(i));
      if (gc) COL.push(gc.getX(i), gc.getY(i), gc.getZ(i)); else COL.push(color.r, color.g, color.b);
      FM.push(fmask);
      let ws;
      if (typeof weight === 'string') ws = [[weight, 1]];
      else if (typeof weight === 'function') ws = weight(tmp);
      else {
        ws = weight.map((bn) => [bn, 1 / Math.pow(distTo(bn, tmp) + 0.02, 4)]);
        ws.sort((a, b) => b[1] - a[1]);
        ws = ws.slice(0, 3);
      }
      const sum = ws.reduce((s, w) => s + w[1], 0) || 1;
      for (let k = 0; k < 4; k++) {
        const w = ws[k];
        SI.push(w ? BI[w[0]] : 0);
        SW.push(w ? w[1] / sum : 0);
      }
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) IDX.push(g.index.getX(i) + vcount);
    else for (let i = 0; i < pos.count; i++) IDX.push(i + vcount);
    vcount += pos.count;
  }
  const fm = (k) => (fac ? k : -1);

  // ===== legs =====
  for (const s of ['l', 'r']) {
    const thigh = J['upperleg' + s], knee = J['lowerleg' + s], ank = J['foot' + s], toe = J['toes' + s];
    const legBones = ['hips', 'upperleg' + s, 'lowerleg' + s];
    add(seg(thigh.clone().add(V3(0, 0.06, 0)), knee, 0.085 * leg, 0.062 * leg, sides(9)), trousers, legBones, fm(0.42));
    add(ell(knee, 0.062 * leg, 0.07, 0.066 * leg, sides(8), 6), trousers, ['upperleg' + s, 'lowerleg' + s], fm(0.42));
    // puttee wraps: banded shin
    const n = 4;
    for (let i = 0; i < n; i++) {
      const a = knee.clone().lerp(ank, 0.08 + (i / n) * 0.9), b = knee.clone().lerp(ank, 0.08 + ((i + 1) / n) * 0.9);
      add(seg(a, b, (0.058 - i * 0.004) * leg, (0.052 - i * 0.004) * leg, sides(8)), i % 2 ? wraps : wraps.clone().multiplyScalar(0.86), ['lowerleg' + s, 'foot' + s]);
    }
    // boot
    const mid = ank.clone().lerp(toe, 0.45).add(V3(0, -0.04, 0.0));
    add(ell(mid, 0.055, 0.06, 0.13, sides(9), 6), boots, ['foot' + s, 'toes' + s]);
    add(seg(ank.clone().add(V3(0, -0.06, 0)), ank.clone().add(V3(0, 0.07, 0)), 0.058, 0.056, sides(8)), boots, 'foot' + s);
  }

  // ===== torso =====
  const hy = J.hips.y, sy = J.spine.y, cy = J.chest.y, ny = J.head.y;
  const W = (x) => x * frame;
  // Profile of the torso (rx, rz, cz) by height.
  const profile = femaleHero ? [
    [hy-.02, .144, .113, 0], [hy+.066, .151, .118, .006],
    [sy+.05, .104, .086, .009], [cy-.156, .119, .096, .012],
    [cy-.034, .151, .126, .026], [cy+.065, .157, .13, .028],
    [cy+.152, .171, .104, .012], [cy+.205, .156, .09, .003],
    [ny-.005, .065, .061, 0],
  ] : [
    [hy - 0.02, W(0.145) + mass * .043, .112 * frame, .018 * mass],
    [hy + .06, W(.14) + mass * .065, .113 * frame + .038 * mass, .036 * mass],
    [sy, W(0.132) + mass * .104, .108 * frame + .072 * mass, .01 + .067 * mass],
    [sy + .135, W(.149) + mass * .09, .119 * frame + .066 * mass, .014 + .058 * mass],
    [cy - 0.02, W(0.172) + mass * .041, .126 * frame + .024 * mass, .018 + .024 * mass],
    [cy + 0.12, W(0.205), .136 * frame, 0.012],
    [cy + 0.2, W(0.185), .112 * frame, 0.0],
    [ny - 0.01, 0.07, 0.065, 0.0],
  ];
  const torsoAt = (y) => {
    for (let i = 0; i < profile.length - 1; i++) {
      if (y <= profile[i + 1][0] || i === profile.length - 2) {
        const t = THREE.MathUtils.clamp((y - profile[i][0]) / (profile[i + 1][0] - profile[i][0]), 0, 1);
        const L = (k) => profile[i][k] + (profile[i + 1][k] - profile[i][k]) * t;
        return { rx: L(1), rz: L(2), cz: L(3) };
      }
    }
  };
  const torsoSec = profile.map(([y, rx, rz, cz]) => ({ y, rx, rz, cz }));
  add(loft(torsoSec, sides(14), { capTop: true }), robe, ['hips', 'spine', 'chest'], fm(1));
  // neck
  add(seg(V3(0, ny - 0.04, 0), V3(0, ny + 0.07, 0.005), 0.052 * frame, 0.047 * frame, sides(8)), skin, ['chest', 'head']);
  // crossed collar (jiaoling): white inner layer + robe-coloured outer band, crossing left over right
  if (!femaleHero) for (const [k, c, f] of [[1.0, robe2, -1], [0.94, robe, 1]]) {
    const g = boxg(V3(0.0, cy + 0.15, 0.118 * k * frame + 0.01), 0.045, 0.2, 0.02, [0.25, 0, 0.55]);
    add(g, c, 'chest', f > 0 ? fm(0.8) : -1);
  }
  // lamellar cuirass from waist to upper chest
  const cuirass = cuirass0(o);
  if (cuirass && !femaleHero) {
    const rAt = (y) => { const t = torsoAt(y); return { rx: t.rx + 0.018, rz: t.rz + 0.022, cz: t.cz }; };
    for (const g of lamellar(hy + 0.03, cy + 0.13, hero ? 7 : 5, rAt, sides(16), armor, armor2)) add(g, armor, ['hips', 'spine', 'chest']);
    // chest disc mirror (hu xin jing) for heroes / officers, edge trim for all
    if (!o.awake && (hero || o.mirror)) add(ell(V3(0, cy + 0.04, torsoAt(cy + 0.04).rz + 0.03 + torsoAt(cy).cz), 0.05, 0.05, 0.012, sides(10), 4), trim, 'chest');
    add(loft([{ y: cy + 0.125, ...rAt(cy + 0.125) }, { y: cy + 0.15, rx: rAt(cy + 0.15).rx * 0.96, rz: rAt(cy + 0.15).rz * 0.96 }], sides(16)), trim, 'chest');
  }
  // belt + buckle
  const by = femaleHero ? sy + .05 : hy + .06;
  const bt = torsoAt(by);
  if (!femaleHero) add(loft([{ y: by - 0.035, rx: bt.rx + 0.03, rz: bt.rz + 0.034, cz: bt.cz }, { y: by + 0.035, rx: bt.rx + .031 + .014 * mass, rz: bt.rz + .034 + .019 * mass, cz: bt.cz + .013 * mass }], sides(14)), leather, ['hips', 'spine']);
  const beltFront = bt.rz + bt.cz + .023 * mass;
  if (!femaleHero) add(boxg(V3(0, by, beltFront + 0.04), 0.07, 0.06, 0.02), trim, 'hips');

  if (hero && !femaleHero) {
    // beast-face belt plate and two silk sash ribbons hanging in front
    add(ell(V3(0, by, beltFront + 0.05), 0.06, 0.055, 0.025, 10, 6), trim, 'hips');
    for (const sx of [-1, 1]) add(boxg(V3(sx * 0.07, by - 0.17, beltFront + 0.086), 0.045, 0.3, 0.012, [0.12, 0, sx * 0.08]), C(o.sash || '#e8d8a8'), (p) => [['hips', 0.6], [sx > 0 ? 'upperlegl' : 'upperlegr', 0.4]]);
  }
  if (!hero && o.longRobe) {
    // A priest's crossed stole and embroidered hem, readable in a distant line.
    for (const side of [-1,1]) {
      const point=torsoAt(cy);
      add(boxg(V3(side*.067,cy+.024,point.rz+.02),.052,.283,.018,[0,0,side*-.51]), C('#522c29'),'chest');
    }
    add(boxg(V3(0,cy-.084,torsoAt(cy-.084).rz+.026),.058,.058,.017,[0,0,.785]),trim,'chest');
  }
  // skirt: robe hem flaring to above the knee, then an armoured apron on top (front/back flaps)
  const kneeY = J.lowerlegl.y;
  const skirtW = (p) => {
    if (femaleHero && p.y > hy + .04) {
      const s = THREE.MathUtils.smoothstep(p.y,hy+.04,by-.055);
      return [['hips',1-s],['spine',s]];
    }
    const pivot = femaleHero ? hy+.04 : by;
    const t = THREE.MathUtils.clamp((pivot - p.y) / (pivot - kneeY), 0, 1);
    const sl = THREE.MathUtils.smoothstep(p.x, -0.06, 0.06);
    const weight = t * 0.8;
    return [['hips', 1 - weight], ['upperlegl', weight * sl], ['upperlegr', weight * (1 - sl)]].filter((w) => w[1] > 0.001);
  };
  if (femaleHero) {
    const sash = C(o.sash || '#663046'), gem = C(o.awakeLook?.metal[3] || o.stone || o.sash);
    const thread = o.awake ? trim : trim.clone().lerp(robe2,.28);
    const wrap = ['hips','spine','chest'];
    // Wrap the collar around the actual torso. The two edges overlap at
    // the breastbone and the outer fold continues down to the waist.
    const collar = (sign, end, breadth, lift, color) => {
      const pos = [], ix = [];
      for (let i=0; i<=14; i++) {
        const t = i/14, y = ny-.006 - t*end, r = torsoAt(y);
        const drop = ny-y;
        const mid = sign * (.052 - .203*Math.sin(2.95*drop));
        const edge = lift * (cuirass ? 1-THREE.MathUtils.smoothstep(drop,.103,.131) : 1);
        for (const side of [-1,1]) {
          const x = mid+side*breadth*Math.min(1,.46+drop*5);
          pos.push(x,y,r.cz + (r.rz+edge)*Math.sqrt(Math.max(.03, 1-(x/(r.rx+edge))**2)));
        }
        const b = i*2;
        if(i) ix.push(b-2,b,b-1,b,b+1,b-1);
      }
      const band = new THREE.BufferGeometry();
      band.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      band.setIndex(ix);
      add(band,color,wrap);
    };
    for (const d of [-1,1]) {
      const end = d<0 ? .082 : cuirass ? .135 : ny-by-.026;
      const lift = d<0 ? .009 : .018;
      collar(d,end,.03,lift,thread);
      collar(d,end,.023,lift+.005,cuirass ? sash : robe2);
    }
    if (cuirass) {
      // A fitted breastplate and overlapping lames follow the waist.
      const plate = y => {
        const r = torsoAt(y);
        return { y, rx:r.rx+.013, rz:r.rz+.018, cz:r.cz };
      };
      for (const g of lamellar(by,cy+.09,6,plate,16,armor,armor2)) add(g,armor,wrap);
      add(loft([plate(cy+.09),plate(cy+.115)],16),armor2,wrap);
      add(loft([plate(cy+.115),plate(cy+.128)],16),trim,wrap);
      for (const d of [-1,1]) {
        const edge = [.12,.043,-.046,-.123,-.207,-.262].map(dy=>{
          const r = plate(cy+dy);
          return V3(d*r.rx*.67,r.y,r.cz + r.rz*.75+.009);
        });
        add(sweep(edge,[.007,.005,.004],9,5),thread,wrap);
      }
      const z = plate(cy+.045).rz + torsoAt(cy+.045).cz;
      add(boxg(V3(0,cy+.045,z+.007),.057,.057,.014,[0,0,.785]),trim,'chest');
      add(ell(V3(0,cy+.045,z+.017),.019,.022,.009,7,4),gem,'chest');
      if (o.style === 'scarf') {
        for (const [y,r] of [[ny-.075,.115],[ny-.036,.1],[ny-.004,.083]]) {
          add(ell(V3(0,y,-.014),r*1.28,.051,r,12,6,[.08,0,-.18]),sash,'chest');
        }
      }
    }
    // The high silk belt sits on the spine, with an overlapping outer
    // skirt weighted progressively to the thighs as the rider sits.
    const waist = (dy,r) => ({y:by+dy, rx:bt.rx+r, rz:bt.rz+r+.008, cz:bt.cz});
    add(loft([waist(-.056,.033),waist(.053,.033)],16),sash,'spine');
    for(const dy of [-.055,.042]) add(loft([waist(dy,.036),waist(dy+.012,.036)],16),thread,'spine');
    add(ell(V3(0,by,beltFront+.042),.044,.045,.018,10,5),trim,'spine');
    add(ell(V3(0,by,beltFront+.056),.024,.027,.012,8,5),gem,'spine');
    const hem = kneeY + (cuirass ? .057 : -.175);
    const section = (t,lift=0) => ({
      y: by-.032 - t*(by-.032-hem),
      rx: bt.rx+.023 + .083*Math.sin(1.45*t) + lift + (cuirass ? 0 : .056*t),
      rz: bt.rz+.029 + .083*Math.sin(1.45*t) + lift, cz: bt.cz*(1-t)
    });
    const rows = [1,.94,.89,.77,.57,.31,.14,0];
    add(loft(rows.map(t=>section(t)),20),robe,skirtW);
    const facing = (w, l, c) => add(loft(rows.slice(2).map(t=>section(t,l)),4,{arcCenter:0,arc:w}),c,skirtW);
    facing(.7,.007,thread);
    facing(.58,.012,cuirass ? armor : sash);
    if (o.awake) facing(.099,.017,trim);
    for (const [t,c] of [[1,sash],[.94,thread]]) add(loft([section(t,.005),section(t-.055,.005)],20),c,skirtW);
  }
  const hemY = kneeY + (o.longRobe ? -0.1 : 0.07);
  if (!femaleHero) add(loft([
    { y: hemY, rx: W(0.215), rz: 0.19, cz: 0.0 },
    { y: (hemY + by) / 2, rx: W(0.2), rz: 0.16, cz: 0.0 },
    { y: by - 0.02, rx: bt.rx + 0.02, rz: bt.rz + 0.022, cz: bt.cz },
  ], sides(16)), robe, skirtW, fm(0.92));
  if (!hero && o.longRobe) add(loft([{y:hemY,rx:W(.221),rz:.196}, {y:hemY+.051,rx:W(.219),rz:.194}],sides(16)), C('#6e3022'),skirtW);
  if (cuirass && !femaleHero) {
    // armoured tassets: two lamellar rows over the hips, split front and sides
    for (const [a0, aw] of [[0, 1.2], [Math.PI / 2, 0.9], [-Math.PI / 2, 0.9]]) {
      for (let r = 0; r < 2; r++) {
        const y1 = by - 0.04 - r * 0.075, y0 = y1 - 0.085;
        const g = loft([{ y: y0, rx: W(0.215) - r * 0.005 + 0.01, rz: 0.185 + 0.01 }, { y: y1, rx: bt.rx + 0.04, rz: bt.rz + 0.044, cz: bt.cz }], 6, { arc: aw, arcCenter: a0 });
        add(g, r % 2 ? armor2 : armor, skirtW);
      }
    }
  }

  // ===== arms =====
  for (const s of ['l', 'r']) {
    const sh = J['upperarm' + s], el = J['lowerarm' + s], wr = J['wrist' + s], hd = J['hand' + s];
    const out = sh.clone().sub(V3(0, sh.y, 0)).normalize(); // sideways
    const shIn = sh.clone().addScaledVector(out, -0.05);
    add(seg(shIn, el, 0.068 * arm, 0.055 * arm, sides(9)), robe, ['chest', 'upperarm' + s, 'lowerarm' + s], fm(0.95));
    add(ell(el, 0.055 * arm, 0.055 * arm, 0.055 * arm, sides(8), 6), robe, ['upperarm' + s, 'lowerarm' + s], fm(0.95));
    add(seg(el, wr, 0.054 * arm, 0.046 * arm, sides(8)), robe, ['upperarm' + s, 'lowerarm' + s, 'wrist' + s], fm(0.95));
    const sleeve = femaleHero && !cuirass;
    if (femaleHero) {
      add(ell(sh,.078,.075,.078,9,6),robe,['chest','upperarm'+s]);
      if (sleeve) {
        const weights = ['lowerarm'+s,'wrist'+s];
        const point = t => el.clone().lerp(wr,t);
        add(seg(sh,el,.077,.067,10),robe,['upperarm'+s,'lowerarm'+s]);
        add(seg(el,point(.76),.069,.112,10),robe,weights);
        add(seg(point(.76),point(.81),.113,.116,10),trim,weights);
        add(seg(point(.81),point(.94),.116,.119,10),C(o.sash),weights);
        add(seg(point(.94),point(.97),.119,.12,10),robe2,weights);
      }
    }
    // leather bracer
    if (!sleeve) add(seg(el.clone().lerp(wr, 0.35), wr.clone().addScaledVector(out, 0.01), 0.056 * arm, 0.05 * arm, sides(8)), leather, ['lowerarm' + s, 'wrist' + s]);
    if (hero) {
      // Bridge wrist to palm, including the gap exposed by a bent sword hand.
      add(seg(wr, hd, .046 * arm, .04 * arm, 8), sleeve ? skin : leather, ['wrist' + s, 'hand' + s]);
      if (!sleeve) for (const t of [.37, .89]) add(seg(el.clone().lerp(wr, t), el.clone().lerp(wr, t + .065),
        .058 * arm, .056 * arm, 9), trim, ['lowerarm' + s, 'wrist' + s]);
    }
    // fist
    const fist = hero ? J['handslot' + s] : hd.clone().addScaledVector(out, .035);
    if (hero) add(seg(hd, fist, .041 * leg, .042 * leg, 7), sleeve ? skin : leather, 'hand'+s);
    add(ell(fist, .052 * leg, .05 * leg, .046 * leg, sides(8), 6), skin, 'hand' + s);
    // shoulder guard (pi bo): lamellar half shells over the upper arm
    if (cuirass && femaleHero) {
      // Three overlapping shells with a rolled metal edge. Fit both
      // surfaces to the arm before skinning so they turn as one piece.
      for (let i=0; i<3; i++) {
        const start = sh.clone().addScaledVector(out,.045*i-.017);
        const end = start.clone().addScaledVector(out,.081);
        const r = .087 + i*.007;
        const weights = ['chest','upperarm'+s];
        add(seg(start,end,r-.008,r,10),i===1 ? armor2 : armor,weights);
        add(seg(end.clone().addScaledVector(out,-.01),end,r+.002,r+.002,10),
          i===2 || o.awake ? trim : armor2,weights);
      }
      add(ell(sh,.094,.091,.09,9,6),armor2,['chest','upperarm'+s]);
    } else if (cuirass && !o.awake) {
      const big = hero ? 1.2 * Math.sqrt(arm) : 1;
      for (let r = 0; r < (hero ? 3 : 2); r++) {
        const a = sh.clone().addScaledVector(out, 0.0 + r * 0.06), b = sh.clone().addScaledVector(out, 0.085 + r * 0.06);
        const g = seg(a, b, (0.088 + r * 0.012) * big, (0.094 + r * 0.014) * big, sides(10));
        // keep only the upper half
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) if (p.getY(i) < sh.y - 0.01) p.setY(i, sh.y - 0.01 + (p.getY(i) - sh.y) * 0.15);
        g.computeVertexNormals();
        add(g, r % 2 ? armor2 : armor, ['chest', 'upperarm' + s]);
        // a gilt edge on the lowest plate, and a narrow one where the guard meets the collar
        if (hero && r === 2) add(seg(b.clone().addScaledVector(out, -0.012), b, (0.122 * big), (0.126 * big), sides(10)), trim, ['chest', 'upperarm' + s]);
        if (hero && r === 0) { const e = seg(a.clone().addScaledVector(out, -0.008), a.clone().addScaledVector(out, 0.006), 0.09 * big, 0.091 * big, sides(10)); const q = e.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) < sh.y - 0.01) q.setY(i, sh.y - 0.01 + (q.getY(i) - sh.y) * 0.15); e.computeVertexNormals(); add(e, trim, ['chest', 'upperarm' + s]); }
      }
    }
  }

  // ===== head =====
  // Heroes carry a slightly larger head than the rank and file: the face has to read in a portrait and from
  // the battle camera. Everything from here to the end of the headgear is scaled about the base of the neck.
  const hc = J.head.clone().add(V3(0, 0.135, 0.012));
  const hr = { x: 0.098, y: 0.118, z: 0.108 };
  const hs = hero ? 1.14 + mass * .088 : 1;
  xf = hs !== 1 ? { p: J.head.clone(), k: hs } : null;
  // small differences from one officer to the next, fixed by his id
  let sd = (o.seed >>> 0) || 1;
  const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const vary = (a, b) => a + (b - a) * rnd();
  const faceW = hero ? vary(0.95, 1.05) : 1, jawW = hero ? vary(0.9, 1.1) : 1, eyeTilt = hero ? vary(0.06, 0.22) : 0.12;
  const browK = hero ? vary(0.85, 1.25) : 1, noseK = hero ? vary(0.9, 1.15) : 1, lipW = hero ? vary(0.9, 1.15) : 1;
  const tache = Math.floor(rnd() * 3), scar = hero && o.fierce && rnd() < 0.3, old = body === 'old';
  hr.x *= faceW * cheek;
  if (femaleHero) {
    hr.y *= o.style === 'twins' ? .925 : o.style === 'coronet' ? 1.035 : .99;
    hr.x *= ['twins','phoenix','sun'].includes(o.style) ? 1.07 : 1;
  }
  // where the front of the skull is at (x, y) from its centre
  const fz = (x, y) => hr.z * Math.sqrt(Math.max(0.05, 1 - (x / hr.x) ** 2 - (y / hr.y) ** 2));
  const F = (x, y, out = 0) => hc.clone().add(V3(x, y, fz(x, y) + out));
  const jw = 0.07 * jawW * (fem || body === 'slim' ? 0.88 : body === 'large' ? 1.08 : 1);
  if (hero) {
    // one surface for skull, jaw and chin: below the eyes the sphere narrows toward the chin and the lower
    // face comes forward (square for a soldier, narrow for a scholar or a woman)
    const g = new THREE.SphereGeometry(1, 20, 16);
    const q = g.attributes.position, narrow = (fem || body === 'slim' ? 0.4 : 0.3) / jawW, pw = fem || body === 'slim' ? 2 : 3;
    for (let i = 0; i < q.count; i++) {
      let x = q.getX(i) * hr.x, y = q.getY(i) * hr.y, z = q.getZ(i) * hr.z;
      const t = Math.max(0, -q.getY(i));
      if (t > 0) { x *= 1 - narrow * Math.pow(t, pw) + mass * .26 * t; z += 0.04 * t * t * t; y -= 0.008 * t * t * t; }
      q.setXYZ(i, x + hc.x, y + hc.y, z + hc.z);
    }
    g.computeVertexNormals();
    add(g, skin, 'head');
  } else {
    add(ell(hc, hr.x, hr.y, hr.z, sides(14), sides(10)), skin, 'head');
    add(ell(hc.clone().add(V3(0, -0.07, 0.03)), 0.07, 0.05, 0.07, sides(10), 6), skin, 'head');
  }
  // ears
  for (const sx of [-1, 1]) {
    if (o.bigEars) add(ell(hc.clone().add(V3(sx * hr.x * 0.99, -0.02, -0.008)), 0.016, 0.046, 0.02, 6, 5), skin, 'head'); // Liu Bei's long earlobes
    else add(ell(hc.clone().add(V3(sx * hr.x * 0.98, 0, -0.005)), 0.018, 0.03, 0.02, 6, 4), skin, 'head');
  }
  const shadeC = skin.clone().multiplyScalar(0.86), eyeC = C('#140e0c'), whiteC = C('#eee8da');
  const browC = old ? hair.clone().lerp(C('#bdb6ac'), 0.5) : hair.clone();
  if (femaleHero) {
    // Follow the curvature of the face all the way to the outer eye.
    // This keeps the iris inside the lids even when viewed in profile.
    const stern = cuirass0(o) && o.style !== 'sun';
    const tilt = (stern ? .11 : .01) + eyeTilt*.74;
    const ey = .009, ex = hr.x*.402;
    const lash = C('#26141c'), iris = hair.clone().lerp(C('#613627'),.47);
    const line = (pts, r, col) => add(sweep(pts,r,6,5),col,'head');
    for (const d of [-1,1]) {
      const at = (u,v,z) => F(d*(ex+u),ey+v+u*tilt,z);
      const eye = (x,y,w,h,z,c) => {
        const g = ell(V3(),w,h,.002,10,5), p = g.attributes.position;
        for (let i=0; i<p.count; i++) {
          const f = at(x + p.getX(i), y + p.getY(i), z + p.getZ(i));
          p.setXYZ(i,f.x,f.y,f.z);
        }
        g.computeVertexNormals();
        add(g,c,'head');
      };
      const lift = (stern ? .0095 : .0115) * (o.style === 'twins' ? 1.16 : o.style === 'scarf' ? .87 : 1);
      eye(0,0,.023,lift,.002,whiteC);
      eye(-.001,.0005,.0105,lift,.0044,iris);
      eye(-.001,.001,.0075,lift*.83,.0065,eyeC);
      add(ell(at(.003*d,.004,.009),.0027,.0026,.0019,5,4),whiteC,'head');
      line([at(-.024,-.001,.004),at(-.01,lift*.76,.006),at(.006,lift*.91,.006),at(.02,.005,.005),at(.03,.008,.002)],
        [.001,.0024,.0034,.003,.0003],lash);
      line([at(.01,-.007,.003),at(.019,-.004,.004),at(.023,.003,.005)],[.0003,.0016,.0025],lash);
      line([F(d*.012,stern ? .031:.039,.003),F(d*.032,.043,.004),F(d*.051,.048,.004),F(d*.069,.042,.002)],
        [.002,.0041*browK,.003,.0004],browC);
    }
    add(seg(F(0,.003,-.005),F(0,-.031,.01*noseK),.004,.009,7),skin,'head');
    add(ell(F(0,-.034,.008),.011*noseK,.007,.008,8,5),skin,'head');
    add(ell(F(0,-.04,.008),.008,.0017,.006,6,4),shadeC,'head');
    const smile = ['twins','sun','braid'].includes(o.style);
    const lip = (smile ? .024 : .02)*lipW, corner = smile ? -.057 : stern ? -.067 : -.062;
    const mouth = (x,y) => {
      const h = -y/hr.y;
      return F(x,y,.002+.04*h*h*h);
    };
    line([mouth(-lip,corner),mouth(-.007,-.064),mouth(0,-.065),mouth(.007,-.064),mouth(lip,corner)],
      [.0007,.0031,.0026,.0031,.0007],C('#9b3442'));
    add(ell(mouth(0,-.069),lip*.72,.004,.003,8,4),C('#cb5054'),'head');
  } else if (hero) {
    // nose: a bridge that widens to the tip, with a shadow under it
    add(seg(F(0, 0.012, -0.008), F(0, -0.03, 0.016 * noseK), 0.006, 0.012 * noseK, 6, 1, 0.7), skin, 'head');
    add(ell(F(0, -0.033, 0.011 * noseK), 0.016 * noseK, 0.011, 0.012, 8, 6), skin.clone().multiplyScalar(0.97), 'head');
    add(boxg(F(0, -0.046, 0.004), 0.026 * noseK, 0.004, 0.006), shadeC.clone().multiplyScalar(0.8), 'head');
    // eyes: white, dark iris, and a lid line that lifts at the outer corner
    for (const sx of [-1, 1]) {
      const ex = sx * 0.037, ey = 0.014, big = !!o.bigEyes;
      const ew = big ? 0.021 : 0.02, eh = big ? 0.014 : fem ? 0.0105 : 0.0085;
      add(ell(F(ex, ey, 0.0005), ew, eh, 0.005, 8, 5, [0, 0, sx * eyeTilt * 0.6]), whiteC, 'head');
      add(ell(F(ex - sx * 0.002, ey - (big ? 0 : 0.0005), 0.003), big ? 0.0085 : 0.0095, Math.min(eh * 0.98, 0.0095), 0.004, 7, 5), eyeC, 'head');
      add(boxg(F(ex, ey + eh * 0.92, 0.003), ew * 2.15, 0.0042, 0.007, [0, 0, sx * eyeTilt]), eyeC, 'head');
      if (!big) add(boxg(F(ex, ey - eh * 0.95, 0.001), ew * 1.5, 0.002, 0.004, [0, 0, sx * eyeTilt * 0.4]), shadeC, 'head');
      // brows: low and drawn together on a fighter, level on a calm man, fine and arched on a woman
      const bi = o.fierce ? 0.034 : 0.044, bo = o.fierce ? 0.062 : fem ? 0.052 : 0.047, bt = (fem ? 0.0045 : 0.0078) * browK;
      const b0 = F(sx * 0.011, bi, 0.004), b1 = F(sx * 0.04, (bi + bo) / 2 + (o.fierce ? 0.004 : 0.006), 0.004), b2 = F(sx * 0.066, bo, 0.002);
      add(seg(b0, b1, bt, bt * 0.9, 5, 1, 0.6), browC, 'head');
      add(seg(b1, b2, bt * 0.9, bt * 0.35, 5, 1, 0.6), browC, 'head');
    }
    // mouth: a firm line and the lower lip
    add(boxg(hc.clone().add(V3(0, -0.07, 0.096)), 0.04 * lipW, 0.0045, 0.008), fem ? C('#a02a30') : skin.clone().multiplyScalar(0.5).lerp(C('#5a1a16'), 0.35), 'head');
    add(ell(hc.clone().add(V3(0, -0.079, 0.093)), 0.016 * lipW, 0.005, 0.006, 6, 4), fem ? C('#c23a40') : skin.clone().lerp(C('#a8483c'), 0.4), 'head');
    if (o.browScar) add(seg(F(-.061, .068, .005), F(-.042, -.016, .006), .003, .0015, 4), C('#8e493b'), 'head');
    else if (scar) add(boxg(F(-0.052, -0.012, 0.002), 0.006, 0.07, 0.006, [0, 0, 0.35]), skin.clone().lerp(C('#7a2a22'), 0.55), 'head');
    if (old) for (const sx of [-1, 1]) add(boxg(F(sx * 0.03, -0.052, 0.001), 0.003, 0.03, 0.004, [0, 0, -sx * 0.5]), shadeC, 'head');
  } else {
    add(coneg(hc.clone().add(V3(0, -0.005, hr.z + 0.008)), 0.017, 0.05, 4, [0.35, 0, 0]), skin.clone().multiplyScalar(0.92), 'head');
    for (const sx of [-1, 1]) {
      add(ell(hc.clone().add(V3(sx * 0.037, 0.02, hr.z * 0.9)), 0.016, 0.01, 0.008, 6, 4), eyeC, 'head');
      add(boxg(hc.clone().add(V3(sx * 0.038, 0.045, hr.z * 0.92)), 0.04, 0.009, 0.01, [0, 0, sx * 0.12]), browC, 'head');
    }
  }
  // hair: a cap down to the hairline, a wrap round the back to the nape, and sideburns that frame the face
  if (femaleHero) officerHair(add, o, hc, hr, hair, trim, ny);
  else {
    const shell = (phiS, phiL, thL, n) => {
      const g = new THREE.SphereGeometry(1, sides(n), 7, phiS, phiL, 0, thL);
      g.scale(hr.x * 1.06, hr.y * 1.04, hr.z * 1.06);
      g.translate(hc.x, hc.y + 0.004, hc.z - 0.004);
      add(g, hair, 'head');
    };
    if (!o.shaved) {
      shell(0, Math.PI * 2, Math.PI * 0.3, 14);
      shell(Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, Math.PI * 0.66, 12);
    }
    if (hero && !fem && !o.shaved) for (const sx of [-1, 1]) add(seg(hc.clone().add(V3(sx * hr.x * 0.95, 0.06, 0.03)), hc.clone().add(V3(sx * hr.x * 0.94, -0.012, 0.036)), 0.011, 0.004, 5, 0.5, 1), hair, 'head');
  }
  const top = hc.y + hr.y;
  const beard = o.beard || 'none';
  const chin = hc.clone().add(V3(0, -0.1, 0.07));
  // the moustache every bearded officer wears, in one of three cuts
  const moustache = (r = 0.0085) => {
    for (const sx of [-1, 1]) {
      const a = hc.clone().add(V3(sx * 0.004, -0.055, 0.108)), b = hc.clone().add(V3(sx * 0.03, -0.061, 0.099));
      const c = tache === 0 ? hc.clone().add(V3(sx * 0.046, -0.086, 0.086)) : tache === 1 ? hc.clone().add(V3(sx * 0.056, -0.05, 0.082)) : hc.clone().add(V3(sx * 0.052, -0.066, 0.084));
      add(seg(a, b, r, r * 0.85, 5, 1, 0.7), hair, 'head');
      add(seg(b, c, r * 0.85, r * 0.25, 5, 1, 0.7), hair, 'head');
    }
  };
  if (!fem) {
    if (beard === 'god') {
      // Guan Yu's "beautiful beard": a full, heavy beard falling from the cheeks to the belt, following the
      // chest; the upper part rides the head, the lower part the chest.
      const yTop = hc.y - 0.095, yEnd = hy + 0.08;
      const bw = (p) => { const t = THREE.MathUtils.clamp((yTop - p.y) / (yTop - (cy + 0.1)), 0, 1); return [['head', 1 - t], ['chest', t]].filter((w) => w[1] > 0.001); };
      const front = (y) => torsoAt(y).rz + torsoAt(y).cz + 0.045;
      const sec = [
        { y: yEnd, rx: 0.012, rz: 0.01, cz: front(yEnd) + 0.005 },
        { y: cy - 0.22, rx: 0.036, rz: 0.026, cz: front(cy - 0.22) + 0.015 },
        { y: cy - 0.06, rx: 0.06, rz: 0.036, cz: front(cy - 0.06) + 0.022 },
        { y: cy + 0.1, rx: 0.076, rz: 0.046, cz: front(cy + 0.1) + 0.025 },
        { y: cy + 0.2, rx: 0.082, rz: 0.052, cz: hc.z + 0.085 },
        { y: hc.y - 0.12, rx: 0.08, rz: 0.054, cz: hc.z + 0.05 },
        { y: yTop, rx: 0.078, rz: 0.048, cz: hc.z + 0.02 },
      ];
      xf = null; // the long beard lies on the chest: built at body scale, below the larger head
      const dy = (hs - 1) * 0.04;
      for (const s of sec) if (s.y > cy + 0.15) { s.y -= dy; s.cz += (hs - 1) * 0.1; }
      add(loft(sec, sides(12), { capTop: true }), hair, bw);
      // strands on the surface for volume and a combed look
      const hl = hair.clone().lerp(C('#8a7a70'), 0.13);
      for (let i = -2; i <= 2; i++) {
        const x0 = i * 0.03;
        const pts = [V3(x0 * 0.8, hc.y - 0.12 - dy, hc.z + 0.09 + (hs - 1) * 0.1), V3(x0 * 1.05, cy + 0.12, front(cy + 0.12) + 0.058), V3(x0 * 0.8, cy - 0.06, front(cy - 0.06) + 0.05), V3(x0 * 0.3, cy - 0.25 - Math.abs(i) * 0.02, front(cy - 0.25) + 0.032)];
        for (let k = 0; k < pts.length - 1; k++) add(seg(pts[k], pts[k + 1], 0.015 - k * 0.003, 0.012 - k * 0.003, 5), i % 2 ? hair : hl, bw);
      }
      xf = hs !== 1 ? { p: J.head.clone(), k: hs } : null;
      // the beard on the jaw itself, sideburns joining it to the hair, and a long drooping moustache
      add(ell(hc.clone().add(V3(0, -0.105, 0.035)), 0.08, 0.05, 0.066, sides(10), 6), hair, 'head');
      for (const sx of [-1, 1]) {
        add(seg(hc.clone().add(V3(sx * hr.x * 0.95, 0.02, -0.01)), hc.clone().add(V3(sx * 0.07, -0.09, 0.06)), 0.024, 0.03, 6), hair, 'head');
        add(seg(hc.clone().add(V3(sx * 0.006, -0.055, 0.108)), hc.clone().add(V3(sx * 0.045, -0.07, 0.092)), 0.01, 0.008, 5), hair, 'head');
        add(seg(hc.clone().add(V3(sx * 0.045, -0.07, 0.092)), hc.clone().add(V3(sx * 0.06, -0.17, 0.09)), 0.008, 0.003, 5), hair, 'head');
      }
    } else if (beard === 'wild') {
      // Zhang Fei's bristling "tiger whiskers": spikes fanning out round the jaw
      add(ell(hc.clone().add(V3(0, -0.105, 0.035)), 0.088, 0.055, 0.068, sides(10), 6), hair, 'head');
      for (let i = 0; i < 15; i++) {
        const a = -1.35 + (i / 14) * 2.7; // around the jaw, ear to ear
        const base = hc.clone().add(V3(Math.sin(a) * 0.085, -0.08 - Math.cos(a) * 0.035, Math.cos(a) * 0.075));
        const dir = V3(Math.sin(a) * 0.9, -0.55 - Math.cos(a) * 0.4, Math.cos(a) * 0.5).normalize();
        const len = 0.09 + Math.cos(a) * 0.06 + (i % 3) * 0.015;
        add(seg(base, base.clone().addScaledVector(dir, len), 0.022, 0.003, 5), i % 2 ? hair : hair.clone().lerp(C('#4a3a30'), 0.3), 'head');
      }
      for (const sx of [-1, 1]) {
        add(seg(hc.clone().add(V3(sx * 0.006, -0.055, 0.108)), hc.clone().add(V3(sx * 0.05, -0.06, 0.09)), 0.012, 0.01, 5), hair, 'head');
        add(seg(hc.clone().add(V3(sx * 0.05, -0.06, 0.09)), hc.clone().add(V3(sx * 0.105, -0.035, 0.07)), 0.01, 0.003, 5), hair, 'head');
      }
    } else if (beard === 'long') {
      const grey = old ? hair.clone().lerp(C('#c8c2b8'), 0.55) : hair;
      add(ell(hc.clone().add(V3(0, -0.107, 0.034)), 0.07, 0.045, 0.062, sides(10), 6), grey, 'head');
      add(coneg(chin.clone().add(V3(0, -0.17, 0.02)), 0.055, 0.36, sides(8), [Math.PI + 0.12, 0, 0]), grey, ['head', 'chest']);
      moustache(0.008);
    } else if (beard === 'full') {
      // a trimmed beard round the jaw that leaves the mouth clear
      add(ell(hc.clone().add(V3(0, -0.107, 0.034)), 0.078 * jawW * cheek, 0.05, 0.066, sides(10), 6), hair, 'head');
      add(coneg(chin.clone().add(V3(0, -0.062, -0.004)), 0.042 * cheek, .1 + mass * .04, sides(7), [Math.PI + 0.22, 0, 0]), hair, 'head');
      for (const sx of [-1, 1]) add(seg(hc.clone().add(V3(sx * hr.x * 0.92, -0.01, 0.03)), hc.clone().add(V3(sx * 0.066 * cheek, -0.095, 0.05)), 0.014, 0.022, 5, 0.6, 1), hair, 'head');
      moustache(0.01);
    } else if (beard === 'goatee') {
      add(coneg(chin.clone().add(V3(0, -0.045, 0.0)), 0.02, 0.09, 5, [Math.PI + 0.25, 0, 0]), hair, 'head');
      moustache(0.0075);
    } else if (beard === 'moustache') {
      moustache(.009);
    } else if (beard === 'short') {
      add(ell(chin.clone().add(V3(0, -0.012, -0.004)), 0.024, 0.016, 0.014, 6, 4), hair, 'head');
      moustache(0.008);
    }
  }
  if (o.eyepatch) {
    add(ell(F(0.037, 0.014, 0.004), 0.027, 0.021, 0.008, 8, 5), C('#0e0c0c'), 'head');
    add(ell(hc.clone().add(V3(0, 0.04, 0)), hr.x * 0.99, 0.005, hr.z * 0.99, 14, 4, [0, 0, -0.3]), C('#0e0c0c'), 'head'); // the strap
  }
  if (fem && !femaleHero) {
    add(ell(hc.clone().add(V3(0, -0.06, -0.07)), 0.08, 0.16, 0.05, 8, 6), hair, ['head', 'chest']);
  }

  // headgear
  const helm = o.helm || 'cap';
  const plume = C(o.plume || '#c8261d');
  const iron = C(o.helmColor || '#4a4a50');
  const BR = hero ? 0.066 : 0.0; // where a helmet's rim sits above the centre of the head: a hero's leaves the brow clear
  const domeAt = (rx, ry, rz, yOff = 0.0, c = iron, w = 'head', n = 12, th = 0.55) => {
    const g = new THREE.SphereGeometry(1, sides(n), 6, 0, Math.PI * 2, 0, Math.PI * th);
    g.scale(rx, ry, rz);
    g.translate(hc.x, hc.y + yOff, hc.z - 0.01);
    add(g, c, w);
  };
  const neckGuard = (c, len = 0.12, y1 = hc.y + 0.01) => {
    const y0 = y1 - len;
    add(loft([{ y: y0, rx: hr.x * 1.35, rz: hr.z * 1.35, cz: -0.02 }, { y: y1, rx: hr.x * 1.12, rz: hr.z * 1.12, cz: -0.01 }], sides(10), { arc: Math.PI * 1.25, arcCenter: Math.PI }), c, ['head']);
  };
  const tassel = (y, c = plume, h = 0.12) => add(coneg(V3(hc.x, y, hc.z - 0.01), 0.045, h, 7, [Math.PI, 0, 0]), c, 'head');
  // a smooth run of tapered pieces through the given points (feathers, horns, horsehair)
  const strand = (pts, r0, r1, n, col, flat = 1, sidesN = 5) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const ps = curve.getPoints(n);
    for (let i = 0; i < n; i++) {
      const c = typeof col === 'function' ? col(i, n) : col;
      add(seg(ps[i], ps[i + 1], r0 + (r1 - r0) * (i / n), r0 + (r1 - r0) * ((i + 1) / n), sidesN, 1, flat), c, 'head');
    }
  };
  switch (femaleHero ? 'styled' : helm) {
    case 'styled': case 'shaved': break;
    case 'helm': case 'plume': case 'horned': case 'tiger': { // Han iron helmet (dou mou)
      if (!hero) {
        domeAt(hr.x * 1.2, hr.y * 1.18, hr.z * 1.18, 0.0, iron);
        add(loft([{ y: hc.y + 0.0, rx: hr.x * 1.22, rz: hr.z * 1.22, cz: -0.01 }, { y: hc.y + 0.025, rx: hr.x * 1.22, rz: hr.z * 1.22, cz: -0.01 }], sides(12)), trim, 'head');
        neckGuard(iron.clone().multiplyScalar(0.85));
        add(seg(V3(0, top + 0.02, hc.z - 0.01), V3(0, top + 0.08, hc.z - 0.01), 0.012, 0.008, 5), trim, 'head');
        if (helm === 'plume') add(coneg(V3(0, top + 0.16, hc.z - 0.05), 0.05, 0.22, 7, [-0.35, 0, 0]), plume, 'head');
        else if (helm === 'horned') for (const sx of [-1, 1]) add(seg(V3(sx * 0.08, top - 0.02, hc.z), V3(sx * 0.17, top + 0.12, hc.z - 0.02), 0.022, 0.006, 6), C('#e6dcc4'), 'head');
        else if (helm === 'tiger') for (const sx of [-1, 1]) add(coneg(V3(sx * 0.07, top + 0.04, hc.z), 0.035, 0.07, 4), C('#d98a2b'), 'head');
        else tassel(top + 0.1, plume, 0.09);
        break;
      }
      // An officer's helmet: a bowl that sits above the brow, a banded rim with a peak, cheek plates beside
      // the face, a lamellar curtain over the neck, and a crest on top.
      const by0 = hc.y + BR, dark = iron.clone().multiplyScalar(0.78), ridge = Math.floor(rnd() * 3);
      domeAt(hr.x * 1.17, hr.y * 0.8, hr.z * 1.17, BR, iron, 'head', 14, 0.5);
      add(loft([{ y: by0 - 0.012, rx: hr.x * 1.2, rz: hr.z * 1.2, cz: -0.01 }, { y: by0 + 0.016, rx: hr.x * 1.19, rz: hr.z * 1.19, cz: -0.01 }], sides(14)), trim, 'head');
      add(boxg(V3(0, by0 - 0.004, hc.z + hr.z * 1.2 + 0.012), 0.12, 0.01, 0.05, [0.3, 0, 0]), dark, 'head'); // the peak
      // brow plate: a leaf, a disc or a plain stud, by the man
      if (ridge === 0) add(coneg(V3(0, by0 + 0.045, hc.z + hr.z * 1.13), 0.022, 0.07, 4, [-0.25, 0, 0]), trim, 'head');
      else if (ridge === 1) add(ell(V3(0, by0 + 0.036, hc.z + hr.z * 1.12), 0.02, 0.02, 0.008, 8, 4, [-0.3, 0, 0]), trim, 'head');
      else add(seg(V3(0, by0 + 0.01, hc.z + hr.z * 1.17), V3(0, top + 0.03, hc.z + hr.z * 0.5), 0.008, 0.006, 4), trim, 'head');
      for (const sx of [-1, 1]) {
        add(boxg(V3(sx * hr.x * 1.12, by0 - 0.075, hc.z + 0.012), 0.012, 0.14, 0.085, [0, 0, -sx * 0.09]), dark, 'head');
        add(boxg(V3(sx * hr.x * 1.13, by0 - 0.142, hc.z + 0.012), 0.014, 0.012, 0.088, [0, 0, -sx * 0.09]), trim, 'head');
      }
      for (let r = 0; r < 2; r++) {
        const y1 = by0 - 0.005 - r * 0.075, y0 = y1 - 0.085;
        add(loft([{ y: y0, rx: hr.x * (1.3 + r * 0.1), rz: hr.z * (1.3 + r * 0.1), cz: -0.02 }, { y: y1, rx: hr.x * (1.16 + r * 0.1), rz: hr.z * (1.16 + r * 0.1), cz: -0.01 }], sides(10), { arc: Math.PI * 1.15, arcCenter: Math.PI }), r ? dark : iron.clone().multiplyScalar(0.9), ['head']);
      }
      const T = by0 + hr.y * 0.8; // top of the bowl
      add(seg(V3(0, T - 0.004, hc.z - 0.01), V3(0, T + 0.035, hc.z - 0.01), 0.016, 0.01, 6), trim, 'head');
      add(ell(V3(0, T + 0.04, hc.z - 0.01), 0.014, 0.014, 0.014, 6, 5), trim, 'head');
      const hairTuft = (n, len, c) => {
        // horsehair falling back from the finial
        for (let i = 0; i < n; i++) {
          const dx = ((i + 0.5) / n - 0.5) * 0.11, k = 1 - Math.abs(dx) * 3;
          strand([V3(dx * 0.2, T + 0.045, hc.z - 0.012), V3(dx * 0.6, T + 0.075 * len * k, hc.z - 0.05), V3(dx, T + 0.05 * len * k, hc.z - 0.11 * len), V3(dx * 1.25, T - 0.04 * len, hc.z - 0.16 * len)], 0.013, 0.004, 4, i % 2 ? c : c.clone().multiplyScalar(0.8), 1, 4);
        }
      };
      if (helm === 'plume') hairTuft(7, 1.25, plume);
      else if (helm === 'horned') {
        for (const sx of [-1, 1]) strand([V3(sx * hr.x * 1.08, by0 + 0.035, hc.z - 0.005), V3(sx * 0.165, by0 + 0.06, hc.z - 0.005), V3(sx * 0.19, by0 + 0.13, hc.z - 0.012), V3(sx * 0.168, by0 + 0.2, hc.z - 0.02)], 0.024, 0.004, 6, C('#e6dcc4'), 1, 6);
        hairTuft(5, 0.8, plume);
      } else if (helm === 'tiger') { for (const sx of [-1, 1]) add(coneg(V3(sx * 0.07, T - 0.005, hc.z), 0.035, 0.07, 4), C('#d98a2b'), 'head'); hairTuft(5, 0.8, plume); }
      else hairTuft(5, 0.8, plume);
      break;
    }
    case 'pheasant': { // Lu Bu: a purple-gold crown binding the topknot, with two long pheasant tail feathers
      const gold = C('#e2b23c'), purple = C('#5c2a86'), cz = hc.z - 0.02;
      add(ell(V3(0, top + 0.035, cz), 0.04, 0.06, 0.04, 8, 6), hair, 'head');
      // the crown: gold rims, a purple band between, three leaves in front and a red stone
      add(loft([{ y: top - 0.012, rx: 0.06, rz: 0.06, cz }, { y: top + 0.006, rx: 0.058, rz: 0.058, cz }], sides(12)), gold, 'head');
      add(loft([{ y: top + 0.006, rx: 0.055, rz: 0.055, cz }, { y: top + 0.034, rx: 0.052, rz: 0.052, cz }], sides(12)), purple, 'head');
      add(loft([{ y: top + 0.034, rx: 0.055, rz: 0.055, cz }, { y: top + 0.048, rx: 0.053, rz: 0.053, cz }], sides(12)), gold, 'head');
      for (const i of [-1, 0, 1]) add(coneg(V3(i * 0.03, top + 0.075 - Math.abs(i) * 0.014, cz + 0.05 - Math.abs(i) * 0.012), 0.015, 0.075 - Math.abs(i) * 0.02, 4, [0.12, 0, -i * 0.3]), gold, 'head');
      add(ell(V3(0, top + 0.02, cz + 0.058), 0.012, 0.014, 0.008, 6, 5), C('#d0182c'), 'head');
      // a gold circlet across the brow with a red stone, and its side pieces down to the ears
      add(loft([{ y: hc.y + 0.072, rx: hr.x * 1.07, rz: hr.z * 1.07 }, { y: hc.y + 0.084, rx: hr.x * 1.06, rz: hr.z * 1.06 }], sides(14)), gold, 'head');
      add(ell(F(0, 0.079, 0.012), 0.011, 0.011, 0.007, 6, 4), C('#d0182c'), 'head');
      // feathers: slim, barred, rising from the crown and sweeping back and outward in a long curve
      const bars = [C('#a65a2a'), C('#e6cf9a'), C('#2a1a12'), C('#c9803a')];
      for (const sx of [-1, 1]) {
        strand([V3(sx * 0.04, top + 0.02, cz - 0.01), V3(sx * 0.105, top + 0.15, cz - 0.03), V3(sx * 0.2, top + 0.29, cz - 0.09), V3(sx * 0.31, top + 0.41, cz - 0.2), V3(sx * 0.42, top + 0.49, cz - 0.36), V3(sx * 0.52, top + 0.52, cz - 0.54), V3(sx * 0.6, top + 0.49, cz - 0.72)],
          0.011, 0.0035, 30, (i, n) => (i > n - 4 ? bars[2] : i % 5 === 2 ? bars[2] : i % 5 === 4 ? bars[1] : i % 2 ? bars[0] : bars[3]), 0.3, 5);
      }
      break;
    }
    case 'crown': { // a lord's cap of office: black lacquer and gold over the topknot, pinned through with a long gold pin
      const cz = hc.z - 0.02, lac = C('#16110f');
      add(ell(V3(0, top + 0.005, cz), 0.05, 0.04, 0.05, 8, 6), hair, 'head');
      add(loft([{ y: top - 0.012, rx: 0.062, rz: 0.066, cz }, { y: top + 0.012, rx: 0.06, rz: 0.064, cz }], sides(12)), trim, 'head');
      add(loft([{ y: top + 0.012, rx: 0.056, rz: 0.062, cz }, { y: top + 0.07, rx: 0.046, rz: 0.058, cz: cz - 0.006 }, { y: top + 0.092, rx: 0.03, rz: 0.05, cz: cz - 0.012 }], sides(12), { capTop: true }), lac, 'head');
      add(boxg(V3(0, top + 0.058, cz + 0.05), 0.05, 0.075, 0.012, [-0.2, 0, 0]), trim, 'head'); // the front plate
      add(ell(V3(0, top + 0.06, cz + 0.058), 0.011, 0.013, 0.006, 6, 4), C('#2f8a5a'), 'head');
      add(seg(V3(-0.12, top + 0.04, cz), V3(0.12, top + 0.04, cz), 0.006, 0.006, 5), trim, 'head');
      for (const sx of [-1, 1]) {
        add(ell(V3(sx * 0.122, top + 0.04, cz), 0.011, 0.011, 0.011, 6, 4), trim, 'head');
        add(boxg(hc.clone().add(V3(sx * hr.x * 1.04, -0.01, 0.012)), 0.006, 0.2, 0.014, [0.1, 0, -sx * 0.05]), C('#8a1a1a'), 'head'); // the cords
      }
      break;
    }
    case 'scholar': { // a scholar's tall silk cap, higher at the back, with two ribbons behind
      const cc = C(o.capColor || '#2c3038'), cz = hc.z - 0.012;
      add(loft([{ y: hc.y + 0.068, rx: hr.x * 1.08, rz: hr.z * 1.09, cz }, { y: top + 0.01, rx: hr.x * 0.98, rz: hr.z * 1.0, cz }, { y: top + 0.07, rx: hr.x * 0.72, rz: hr.z * 0.86, cz: cz - 0.022 }, { y: top + 0.1, rx: hr.x * 0.5, rz: hr.z * 0.6, cz: cz - 0.04 }], sides(12), { capTop: true }), cc, 'head');
      add(loft([{ y: hc.y + 0.066, rx: hr.x * 1.1, rz: hr.z * 1.11, cz }, { y: hc.y + 0.084, rx: hr.x * 1.09, rz: hr.z * 1.1, cz }], sides(12)), cc.clone().multiplyScalar(0.7), 'head');
      add(boxg(F(0, 0.092, 0.012), 0.024, 0.03, 0.008), C('#9fc8a8'), 'head'); // a jade plaque
      for (const sx of [-1, 1]) add(boxg(V3(sx * 0.035, hc.y - 0.03, hc.z - hr.z * 1.08), 0.03, 0.2, 0.008, [0.12, 0, sx * 0.1]), cc, ['head', 'chest']);
      break;
    }
    case 'hood': domeAt(hr.x * 1.2, hr.y * 1.2, hr.z * 1.2, -0.01, robe, 'head'); neckGuard(robe, 0.16); break;
    case 'bandana': case 'turban': case 'topknot': case 'tribal': case 'cap': case 'tiara': case 'none':
    default: {
      // ze/jin head-wrap over a topknot; turban = yellow wrap; none/tiara = bare topknot
      const bare = helm === 'none' || helm === 'tiara' || helm === 'topknot';
      add(ell(V3(0, top + 0.012, hc.z - 0.02), 0.045, 0.048, 0.045, 8, 6), hair, 'head');
      const wc = helm === 'turban' ? C('#d8b030') : helm === 'tribal' ? C('#8a3a1c') : C(o.wrap || o.robe || '#7a2420');
      const wm = !['turban', 'tribal'].includes(helm) && fac && !o.wrap ? fm(0.85) : -1;
      if (!bare) {
        // the wrap sits on the hair above the brow (lower on the rank and file), knotted at the back
        const yo = hero ? 0.058 : 0.01, ry = hero ? hr.y * 0.6 : hr.y * 1.06;
        { const g = new THREE.SphereGeometry(1, sides(12), 6, 0, Math.PI * 2, 0, Math.PI * 0.5); g.scale(hr.x * 1.1, ry, hr.z * 1.1); g.translate(hc.x, hc.y + yo, hc.z - 0.01); add(g, wc, 'head', wm); }
        add(ell(V3(0, top + 0.02, hc.z - 0.02), 0.055, 0.052, 0.055, 8, 6), wc, 'head', wm);
        if (hero) {
          add(loft([{ y: hc.y + yo - 0.008, rx: hr.x * 1.12, rz: hr.z * 1.12, cz: -0.01 }, { y: hc.y + yo + 0.014, rx: hr.x * 1.115, rz: hr.z * 1.115, cz: -0.01 }], sides(12)), wc.clone().multiplyScalar(0.72), 'head', wm);
          for (const sx of [-1, 1]) add(boxg(V3(sx * 0.03, hc.y - 0.02, hc.z - hr.z * 1.12), 0.028, 0.17, 0.008, [0.18, 0, sx * 0.14]), wc.clone().multiplyScalar(0.85), ['head', 'chest'], wm);
        }
        if (helm === 'tribal') for (let i = -2; i <= 2; i++) add(boxg(V3(i * 0.04, top + 0.07, hc.z - 0.05), 0.02, 0.14, 0.008, [-0.2, 0, -i * 0.25]), i % 2 ? plume : C('#f0e6cf'), 'head');
      } else if (hero) {
        // a bare topknot tied with a cloth band and pinned
        add(loft([{ y: top - 0.012, rx: 0.05, rz: 0.05, cz: hc.z - 0.02 }, { y: top + 0.008, rx: 0.048, rz: 0.048, cz: hc.z - 0.02 }], sides(10)), wc, 'head', wm);
        add(seg(V3(-0.075, top + 0.02, hc.z - 0.02), V3(0.075, top + 0.02, hc.z - 0.02), 0.005, 0.005, 4), trim, 'head');
      }
      if (helm === 'tiara') add(loft([{ y: hc.y + 0.06, rx: hr.x * 1.08, rz: hr.z * 1.08 }, { y: hc.y + 0.085, rx: hr.x * 1.06, rz: hr.z * 1.06 }], 12), trim, 'head');
    }
  }
  xf = null;
  const topS = J.head.y + (top - J.head.y) * hs; // the crown of the (scaled) head

  // ===== back: cape, banner, quiver =====
  if (o.cape) {
    const cc = C(o.capeColor || o.robe || '#7a2420');
    const capeW = (p) => {
      const t = THREE.MathUtils.clamp((cy + 0.2 - p.y) / (cy + 0.2 - kneeY), 0, 1);
      return [['chest', 1 - t], ['spine', t * 0.6], ['hips', t * 0.4]].filter((w) => w[1] > 0.001);
    };
    // Pleated field cloak. Hem, woven borders and the inlaid back emblem all
    // sample the same curved surface and share its skin weights.
    const clothAt = (angle, t, lift = 0) => {
      const x = Math.sin(angle), z = Math.cos(angle);
      const folds = Math.cos(angle * 10) * t * .021;
      const drop = (o.awake ? .16 : .05) + (o.awake ? .09 * z : 0);
      return V3(x * (W(.194 + .107 * t + (o.awake ? .075 * t : 0)) + folds + lift),
        cy + .198 - (cy + .198 - kneeY + drop) * t,
        -z * ((.145 + .105 * t) * frame + folds + lift + .04 * mass) - .12 * t * t);
    };
    const panel = (left, right, start, end, lift, color, n = 32) => {
      const v = [], idx = [];
      for (let j = 0; j <= 4; j++) {
        for (let k = 0; k <= n; k++) {
          v.push(...clothAt(left + (right - left) * k / n, start + (end - start) * j / 4, lift).toArray());
          if (j * k) {
            const b = j * (n + 1) + k, a = b - n - 2;
            idx.push(a, a + 1, b, a, b, b - 1);
          }
        }
      }
      // Duplicate only the grid vertices for the lining. The reverse
      // winding gives it its own normals without splitting every triangle.
      const count = v.length / 3;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v.concat(v), 3));
      g.setIndex(idx.concat(idx.slice().reverse().map(i => count + i)));
      add(g, color, capeW);
    };
    const sweep = 1.65;
    panel(-sweep, sweep, 0, 1, 0, cc);
    if (o.awake) {
      const metal = C(o.awakeLook.metal[0]), inlay = C(o.awakeLook.metal[4]);
      for (const k of [-1, 1]) {
        panel(1.41*k, 1.65*k, 0, 1, .009, inlay, 3);
        panel(1.41*k, 1.46*k, 0, 1, .016, metal, 1);
        panel(1.59*k, 1.65*k, 0, 1, .016, metal, 1);
      }
      panel(-sweep, sweep, .943, 1, .012, inlay);
      for (const t of [.925,.976]) panel(-sweep, sweep, t, t+.018, .022, metal);
      const stitch = (path, radius) => {
        const points = path.map(([a,t]) => clothAt(a,t,.031));
        for(let i=1;i<points.length;i++) add(seg(points[i-1],points[i],radius,radius,5),metal,capeW);
      };
      for (const k of [-1,1]) {
        stitch([[0,.19],[.38*k,.30],[.52*k,.36],[.27*k,.43],[0,.55]], .012);
        stitch([[0,.43],[.21*k,.36],[0,.29]], .01);
        stitch([[.27*k,.43],[.84*k,.35],[.64*k,.47],[.31*k,.53],[0,.64]], .009);
      }
      add(ell(clothAt(0,.36,.037), .033,.045,.016,8,5), C(o.awakeLook.metal[3]), capeW);
    }
  }
  if (o.banner) { // bei qi back banner on a pole
    const pole = [V3(0.06, hy, -0.17), V3(0.06, topS + 0.5, -0.2)];
    add(seg(pole[0], pole[1], 0.012, 0.012, 5), C('#3b2616'), ['chest', 'spine']);
    add(boxg(V3(0.06, topS + 0.28, -0.32), 0.01, 0.38, 0.22), C(o.bannerColor || o.robe || '#7a2420'), 'chest', fm(1.05));
  }
  if (o.quiver) {
    add(seg(V3(-0.1, cy - 0.12, -0.17), V3(0.08, cy + 0.2, -0.17), 0.04, 0.045, 7), leather, 'chest');
    for (let i = 0; i < 3; i++) add(seg(V3(0.06 + i * 0.012, cy + 0.18, -0.165), V3(0.09 + i * 0.012, cy + 0.27, -0.165), 0.006, 0.006, 4), C('#e8e0d0'), 'chest');
  }

  // ===== awakened 覺醒: what an officer wears once his name is a legend =====
  // o.awakeLook (js/awakelook.js): the metal of his gilt, the mark that rises from his head or back, the dress of
  // his shoulders and the piece on his breast. Every officer has his own; gold is one metal among nine.
  // The women's regalia are integrated into their hairstyles, armour and
  // embroidered hems. Keep their faces and hair clear of back standards.
  if (o.awake && !femaleHero) {
    const A = o.awakeLook || { metal: METALS.gold, mark: o.awake, dress: cuirass0(o) ? 'beast' : 'mantle', chest: 'sun' };
    // gold: his metal; gold2: the darker metal; jewel: his glowing stones; lac: his lacquer (FINISH, by colour)
    const gold = C(A.metal[0]), gold2 = C(A.metal[1]), jewel = C(A.metal[3] || A.metal[2]), lac = C(A.metal[4] || '#1a1414'), acc = C(o.awakeColor || o.capeColor || '#c8261d');
    const accD = acc.clone().multiplyScalar(0.55), accL = acc.clone().lerp(C('#ffffff'), 0.3);
    const fin = (c, f) => { c.fin = f; return c; };
    const ink = fin(C('#120e0b'), [0, 0.55, 0]); // black lacquer (a lord's crown), soft enough to stay black
    const tri = (a, b, c) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z], 3));
      return doubleSide(g);
    };
    const headXf = () => { xf = hs !== 1 ? { p: J.head.clone(), k: hs } : null; };
    const furC = C(A.metal === METALS.ivory ? '#ecd3a4' : '#95602f');
    const ct = torsoAt(cy + 0.17);
    // Lamellar lacing and the lacquered Y-shaped placket follow the fitted
    // cuirass, even across the deep curve of a heavy officer's abdomen.
    const front = ['hips', 'spine', 'chest'];
    const atChest = (angle, y, lift) => {
      const t = torsoAt(y);
      return V3(Math.sin(angle) * (t.rx + lift), y, t.cz + Math.cos(angle) * (t.rz + lift));
    };
    for (const k of [-1, 1]) {
      const braid = [[.86,cy+.155],[.52,cy+.068],[.29,cy+.006],[.45,sy+.168],[.56,sy+.086],[.57,sy],[.53,by+.039]];
      for (let i=1;i<braid.length;i++) {
        const [a,y] = braid[i-1], [b,z] = braid[i];
        const width = i < 3 ? .038 : .026;
        add(seg(atChest(a*k,y,.04),atChest(b*k,z,.04),width,width,7),lac,front);
        add(seg(atChest(a*k,y,.04+width),atChest(b*k,z,.04+width),.008,.008,5),gold,front);
      }
      for (const [a,y] of braid.slice(1)) add(ell(atChest(a*k,y,.078),.014,.014,.01,6,4), gold,front);
      // Overlapping shin guards and a pointed kneecap.
      const side = k > 0 ? 'l' : 'r', shin = 'lowerleg'+side, knee = J[shin], foot = J['foot'+side];
      const joint = t => knee.clone().lerp(foot,t);
      add(seg(joint(.03),joint(.84),.077*leg,.057*leg,9),lac,shin);
      for (const t of [.07,.25,.77]) add(seg(joint(t),joint(t+.048),(.082-.023*t)*leg,(.082-.023*t)*leg,9),gold,shin);
      add(ell(knee.clone().add(V3(0,0,.057*leg)),.053*leg,.073,.034,8,5),gold,shin);
    }
    // --- the shoulders ---
    for (const s of ['l', 'r']) {
      const sh = J['upperarm' + s], out = sh.clone().sub(V3(0, sh.y, 0)).normalize(), w = ['chest', 'upperarm' + s];
      const c0 = sh.clone().addScaledVector(out, .09).add(V3(0, .081, 0));
      const at = (o2, up, fz = 0) => c0.clone().addScaledVector(out, o2).add(V3(0, up, fz));
      // 披膊: plates of his lacquer hanging down the upper arm, each rimmed in his metal; the armoured dresses sit
      // on them, as the layered shoulders of the guardian kings do
      const guard = (n = 3) => {
        for (let k = 0; k < n; k++) {
          const cc = at(0.018 * k, -0.045 - 0.04 * k);
          add(ell(cc, 0.12 + 0.007 * k, 0.026, 0.126 + 0.007 * k, sides(12), 5), lac, w);
          add(ell(cc.clone().add(V3(0, -0.015, 0)), 0.124 + 0.007 * k, 0.009, 0.13 + 0.007 * k, sides(12), 3), gold, w);
        }
      };
      switch (A.dress) {
        case 'beast': // a beast's head of bright metal over the guard (吞肩): skull, dark brow, glowing eyes, snout,
          // swept horns, and a coloured fringe from its jaw, as the door gods wear it
          guard();
          add(ell(c0, 0.112, 0.074, 0.118, sides(12), 8), gold, w);
          add(ell(at(0.072, 0.036), 0.046, 0.022, 0.088, 8, 5), gold2, w);
          add(ell(at(0.098, -0.008), 0.05, 0.04, 0.058, 8, 6), gold, w);
          add(ell(at(0.138, -0.02), 0.018, 0.022, 0.028, 6, 4), gold2, w);
          for (const ez of [-0.034, 0.034]) {
            add(ell(at(0.104, 0.02, ez), 0.013, 0.013, 0.012, 6, 4), jewel, w);
            add(seg(at(0.02, 0.06, ez * 1.2), at(-0.05, 0.2, ez * 2.6), 0.022, 0.003, 5), gold, w);
          }
          for (let i = 0; i < 7; i++) {
            const fz = (i - 3) * 0.032, b0 = at(0.05 - Math.abs(i - 3) * 0.01, -0.055, fz);
            add(seg(b0, b0.clone().add(V3(out.x * 0.02, -0.085, 0)), 0.014, 0.006, 4), i % 2 ? acc : accL, w);
          }
          break;
        case 'scale': // plates laid one over the next down the arm, his metal and his lacquer by turns
          add(ell(at(0, 0.01), 0.118, 0.06, 0.124, sides(12), 6), gold, w);
          for (let k = 1; k <= 4; k++) add(ell(at(0.02 * k, -0.036 * k), 0.122 + 0.007 * k, 0.026, 0.128 + 0.007 * k, sides(12), 5), k % 2 ? lac : gold, w);
          break;
        case 'spikes': // a guard of his lacquer rimmed in metal, and a crown of metal spikes
          guard();
          add(ell(c0, 0.118, 0.072, 0.124, sides(12), 7), lac, w);
          add(ell(at(0, -0.02), 0.124, 0.018, 0.13, sides(12), 3), gold, w);
          for (let i = 0; i < 5; i++) {
            const an = -0.5 + i * 0.4, dir = out.clone().multiplyScalar(Math.cos(an)).add(V3(0, Math.sin(an) + 0.45, (i - 2) * 0.22)).normalize();
            const b0 = c0.clone().addScaledVector(dir, 0.07);
            add(seg(b0, b0.clone().addScaledVector(dir, 0.14), 0.026, 0.002, 5), gold, w);
          }
          break;
        case 'mirror': // a polished round mirror on the outside of each shoulder, on a guard of lacquer
          guard();
          add(ell(c0, 0.11, 0.06, 0.116, sides(12), 6), lac, w);
          add(ell(at(0.1, -0.025), 0.018, 0.084, 0.084, sides(14), 6), gold2, w);
          add(ell(at(0.108, -0.025), 0.016, 0.074, 0.074, sides(14), 6), gold, w);
          add(ell(at(0.122, -0.025), 0.01, 0.03, 0.03, 8, 5), jewel, w);
          break;
        case 'fur': // a guard of metal under a fur stole
          guard(2);
          add(ell(c0, 0.116, 0.06, 0.122, sides(12), 6), gold, w);
          add(ell(at(0,.045),.15,.087,.149,12,7),furC,w);
          for (let i = 0; i < 11; i++) {
            const an = (i / 10) * Math.PI - Math.PI / 2, dir = out.clone().multiplyScalar(0.55).add(V3(0, 0.25, Math.sin(an) * 0.8)).normalize();
            const b0 = at(.038, .057, Math.sin(an) * .099);
            add(seg(b0, b0.clone().addScaledVector(dir, .158 + i % 3 * .014), .046, 0.004, 5), i % 3 ? furC : C('#533920'), w);
          }
          break;
        case 'lotus': { // petals opening over the shoulder round a boss of metal, on a guard of lacquer
          guard(2);
          for (let i = 0; i < 5; i++) {
            const an = (i - 2) * 0.42, dir = V3(out.x * Math.cos(an), 0, Math.sin(an)).normalize();
            const cen = at(0, 0.0).addScaledVector(dir, 0.07);
            add(ell(cen, 0.1, 0.018, 0.055, sides(8), 5, [0, -Math.atan2(dir.z, dir.x), 0.35 * Math.sign(dir.x || 1)]), i % 2 ? acc : accL, w);
          }
          add(ell(at(0, 0.03), 0.07, 0.045, 0.075, sides(10), 6), gold, w);
          break;
        }
        case 'stole':
        case 'mantle':
        default: // a scholar's mantle: broad gilt shoulder pieces with hanging tabs
          add(ell(at(0, -0.02), 0.12, 0.045, 0.13, sides(12), 6), gold2, w);
          add(ell(c0, 0.095, 0.04, 0.105, sides(10), 6), gold, w);
          if (A.dress !== 'stole') {
            add(boxg(at(0.07, -0.11), 0.012, 0.16, 0.1, [0, 0, 0]), acc, w);
            add(boxg(at(0.075, -0.195), 0.014, 0.02, 0.105), gold, w);
          }
      }
    }
    if (A.dress === 'stole') {
      // a long stole over both shoulders, falling down the front to the knees, with metal ends
      for (const sx of [-1, 1]) {
        const fz = (y) => torsoAt(y).rz + torsoAt(y).cz + 0.03;
        const pts = new THREE.CatmullRomCurve3([V3(sx * 0.13, cy + 0.2, -0.07), V3(sx * 0.15, cy + 0.21, 0.04), V3(sx * 0.13, cy + 0.06, fz(cy + 0.06)), V3(sx * 0.12, hy + 0.02, fz(hy) + 0.02), V3(sx * 0.13, hemY + 0.06, 0.22)]).getPoints(10);
        for (let i = 0; i < 10; i++) add(seg(pts[i], pts[i + 1], 0.034, 0.034, 5, 1, 0.35), i % 3 === 2 ? accL : acc, ['chest', 'spine', 'hips']);
        add(boxg(pts[10].clone().add(V3(0, -0.02, 0)), 0.08, 0.04, 0.02), gold, ['hips']);
      }
    }
    if (A.dress === 'fur' || A.mark === 'mane') {
      // fur round the neck
      for (let i = 0; i < 16; i++) {
        const an = (i / 16) * Math.PI * 2;
        if (Math.cos(an) > 0.75) continue; // (not over the chin)
        const dir = V3(Math.sin(an), 0.45, Math.cos(an) * 0.9).normalize(), b0 = V3(Math.sin(an) * (ct.rx + 0.01), cy + 0.17, ct.cz + Math.cos(an) * (ct.rz + 0.01));
        add(seg(b0, b0.clone().addScaledVector(dir, A.mark === 'mane' ? 0.17 : 0.1), 0.04, 0.004, 5), i % 3 === 0 ? furC.clone().lerp(gold, 0.35) : furC, 'chest');
      }
    }
    // --- a collar of metal, and the piece on his breast ---
    add(loft([{ y: cy + 0.14, rx: ct.rx + 0.035, rz: ct.rz + 0.04, cz: ct.cz }, { y: cy + 0.2, rx: ct.rx * 0.8, rz: ct.rz * 0.85, cz: ct.cz }], sides(14)), gold, 'chest');
    const mz = torsoAt(cy + 0.04).rz + .064 + torsoAt(cy).cz;
    switch (A.chest) {
      case 'mirror': // the heart-guard mirror
        add(ell(V3(0, cy + 0.03, mz - 0.004), 0.1, 0.1, 0.014, sides(14), 4), gold2, 'chest');
        add(ell(V3(0, cy + 0.03, mz + 0.004), 0.084, 0.084, 0.014, sides(14), 4), gold, 'chest');
        add(ell(V3(0, cy + 0.03, mz + 0.014), 0.03, 0.03, 0.014, 8, 5), jewel, 'chest');
        break;
      case 'beast': { // a beast's face with a ring in its jaws
        add(ell(V3(0, cy + 0.03, mz), 0.085, 0.075, 0.02, sides(12), 5), gold, 'chest');
        for (const sx of [-1, 1]) {
          add(coneg(V3(sx * 0.06, cy + 0.1, mz - 0.004), 0.024, 0.05, 4, [0, 0, -sx * 0.4]), gold, 'chest');
          add(ell(V3(sx * 0.03, cy + 0.05, mz + 0.017), 0.014, 0.01, 0.008, 6, 4), jewel, 'chest');
        }
        const g = new THREE.TorusGeometry(0.03, 0.008, 4, sides(12));
        g.translate(0, cy - 0.025, mz + 0.022);
        add(g, gold2, 'chest');
        break;
      }
      case 'knot': // four rings of cord tied in a knot, and two tassels hanging from it
        for (const [dx, dy] of [[-0.025, 0], [0.025, 0], [0, 0.025], [0, -0.025]]) {
          const g = new THREE.TorusGeometry(0.028, 0.008, 4, sides(10));
          g.translate(dx, cy + 0.04 + dy, mz + 0.008);
          add(g, acc, 'chest');
        }
        add(ell(V3(0, cy + 0.04, mz + 0.016), 0.02, 0.02, 0.012, 8, 5), jewel, 'chest');
        for (const sx of [-1, 1]) add(seg(V3(sx * 0.02, cy - 0.0, mz + 0.01), V3(sx * 0.035, cy - 0.14, mz + 0.02), 0.012, 0.004, 4), acc, ['chest', 'spine']);
        break;
      case 'sun':
      default: // a jewel set in a sun
        add(ell(V3(0, cy + 0.04, mz), 0.068, 0.068, 0.012, sides(12), 4), gold, 'chest');
        add(ell(V3(0, cy + 0.04, mz + 0.012), 0.032, 0.032, 0.016, 8, 5), jewel, 'chest');
        for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; add(coneg(V3(Math.cos(an) * 0.085, cy + 0.04 + Math.sin(an) * 0.085, mz), 0.014, 0.045, 4, [0, 0, an - Math.PI / 2]), gold, 'chest'); }
    }
    if (cuirass0(o)) { // the beast's face on his belt (吞腰): brow horns, glowing eyes, a ring in its jaws
      const by = J.hips.y + 0.06, bz = beltFront + 0.075;
      add(ell(V3(0, by + 0.005, bz), 0.075, 0.062, 0.02, sides(12), 5), gold, 'hips');
      for (const sx of [-1, 1]) {
        add(coneg(V3(sx * 0.05, by + 0.06, bz - 0.004), 0.018, 0.045, 4, [0, 0, -sx * 0.5]), gold2, 'hips');
        add(ell(V3(sx * 0.026, by + 0.022, bz + 0.016), 0.012, 0.009, 0.008, 6, 4), jewel, 'hips');
      }
      const g = new THREE.TorusGeometry(0.026, 0.007, 4, sides(12));
      g.translate(0, by - 0.035, bz + 0.016);
      add(g, gold2, 'hips');
    }
    // a band of metal at the hem of the skirt
    add(loft([{ y: hemY - 0.004, rx: W(0.219), rz: 0.194, cz: 0 }, { y: hemY + 0.03, rx: W(0.217), rz: 0.192, cz: 0 }], sides(16)), gold, skirtW);

    // --- the mark ---
    switch (A.mark) {
      case 'flags': {
        // four flags on poles from a harness between the shoulder blades, fanned behind the head
        const root = V3(0, cy + 0.08, -0.15);
        add(boxg(V3(0, cy + 0.1, -0.135), 0.2, 0.12, 0.04), gold2, 'chest');
        for (const [an, len] of [[-0.95, 0.66], [-0.36, 0.8], [0.36, 0.8], [0.95, 0.66]]) {
          const dir = V3(Math.sin(an), Math.cos(an), -0.22).normalize(), side = V3(Math.cos(an), -Math.sin(an), 0).multiplyScalar(an < 0 ? -1 : 1);
          const base = root.clone().add(V3(Math.sin(an) * 0.07, 0, 0)), tip = base.clone().addScaledVector(dir, len);
          add(seg(base, tip, 0.011, 0.009, 5), C('#3b2616'), 'chest');
          add(coneg(tip.clone().addScaledVector(dir, 0.03), 0.02, 0.07, 5, [0, 0, -an]), gold, 'chest');
          const h0 = base.clone().addScaledVector(dir, len * 0.4), h1 = base.clone().addScaledVector(dir, len * 0.97);
          const fly = base.clone().addScaledVector(dir, len * 0.6).addScaledVector(side, 0.3).add(V3(0, 0, -0.04));
          add(tri(h0, h1, fly), lac, 'chest');
          const e0 = h0.clone().lerp(fly, 0.86), e1 = h1.clone().lerp(fly, 0.86);
          add(tri(e0.clone().add(V3(0, 0, 0.004)), fly.clone().add(V3(0, 0, 0.004)), e1.clone().add(V3(0, 0, 0.004))), gold, 'chest');
          add(tri(e0.clone().add(V3(0, 0, -0.004)), e1.clone().add(V3(0, 0, -0.004)), fly.clone().add(V3(0, 0, -0.004))), gold, 'chest');
          add(ell(h0.clone().add(h1).add(fly).multiplyScalar(1 / 3), 0.035, 0.035, 0.008, 8, 4), gold, 'chest');
        }
        break;
      }
      case 'plumes': // a pair of pheasant tail feathers, each longer than the man's arm, swept up and back from the helm
        headXf();
        for (const sx of [-1, 1]) {
          add(ell(V3(sx * 0.06, top + 0.0, hc.z - 0.02), 0.026, 0.026, 0.026, 6, 5), gold, 'head');
          strand([V3(sx * 0.06, top, hc.z - 0.02), V3(sx * 0.17, top + 0.3, hc.z - 0.1), V3(sx * 0.3, top + 0.5, hc.z - 0.28), V3(sx * 0.38, top + 0.47, hc.z - 0.55), V3(sx * 0.42, top + 0.3, hc.z - 0.74)],
            0.036, 0.012, 16, (i) => (i % 4 === 3 ? accD : i % 4 === 1 ? gold : acc), 0.55, 5);
        }
        xf = null;
        break;
      case 'crest': { // a fan crest rising from the brow of the helm, blades of metal and lacquer spread like a sun
        headXf();
        const b0 = V3(0, top - 0.025, hc.z + 0.075);
        [[-1.05, 0.15], [-0.62, 0.21], [-0.21, 0.26], [0.21, 0.26], [0.62, 0.21], [1.05, 0.15]].forEach(([an, len], i) => {
          add(seg(b0, b0.clone().add(V3(Math.sin(an) * len, Math.cos(an) * len, -0.02)), 0.05, 0.006, 4, 1, 0.22), i % 2 ? gold : acc, 'head');
        });
        add(seg(b0, b0.clone().add(V3(0, 0.33, -0.03)), 0.04, 0.004, 4, 1, 0.22), gold, 'head');
        add(ell(b0.clone().add(V3(0, 0.0, 0.012)), 0.046, 0.046, 0.014, 10, 5), gold2, 'head');
        add(ell(b0.clone().add(V3(0, 0.0, 0.024)), 0.022, 0.022, 0.012, 6, 4), jewel, 'head');
        xf = null;
        break;
      }
      case 'horns': { // great horns sweeping up and back from the helm, tipped in metal
        headXf();
        const hornC = C('#efe4cc').lerp(gold, 0.25);
        for (const sx of [-1, 1]) {
          add(ell(V3(sx * 0.08, top - 0.03, hc.z + 0.01), 0.032, 0.032, 0.032, 6, 5), gold, 'head');
          strand([V3(sx * 0.075, top - 0.035, hc.z + 0.015), V3(sx * 0.165, top + 0.02, hc.z), V3(sx * 0.235, top + 0.14, hc.z - 0.05), V3(sx * 0.24, top + 0.3, hc.z - 0.13), V3(sx * 0.2, top + 0.41, hc.z - 0.2)],
            0.036, 0.004, 12, (i, n) => (i < n * 0.2 ? gold2 : i < n * 0.78 ? hornC : gold), 1, 6);
        }
        xf = null;
        break;
      }
      case 'crown': { // a lord's crown (冕): a cap of black lacquer on a band of metal set with stones, a board on
        // top (black above, his lacquer beneath, edged in metal), a fringe of beads before and behind, a pin across
        headXf();
        const cr = hr.x * 1.05, cz0 = hc.z - 0.01;
        add(loft([{ y: top - 0.035, rx: cr, rz: cr * 1.05, cz: cz0 }, { y: top + 0.085, rx: cr * 0.88, rz: cr * 0.95, cz: cz0 - 0.01 }], sides(12), { capTop: true }), ink, 'head');
        add(loft([{ y: top - 0.042, rx: cr * 1.035, rz: cr * 1.085, cz: cz0 }, { y: top + 0.012, rx: cr * 1.0, rz: cr * 1.05, cz: cz0 }], sides(12)), gold, 'head');
        for (let i = 0; i < 3; i++) { const an = -0.7 + i * 0.7; add(ell(V3(Math.sin(an) * cr * 1.04, top - 0.014, cz0 + Math.cos(an) * cr * 1.09), 0.01, 0.01, 0.008, 6, 4), jewel, 'head'); }
        add(ell(V3(0, top + 0.05, cz0 + cr * 0.99), 0.03, 0.03, 0.012, 8, 5, [-0.2, 0, 0]), gold, 'head'); // the ornament on its brow
        add(ell(V3(0, top + 0.05, cz0 + cr * 1.01), 0.013, 0.013, 0.01, 6, 4, [-0.2, 0, 0]), jewel, 'head');
        add(boxg(V3(0, top + 0.103, cz0), 0.182, 0.02, 0.334, [0.12, 0, 0]), gold, 'head');
        add(boxg(V3(0, top + 0.112, cz0), 0.168, 0.012, 0.322, [0.12, 0, 0]), ink, 'head');
        add(boxg(V3(0, top + 0.094, cz0), 0.168, 0.008, 0.322, [0.12, 0, 0]), lac, 'head');
        for (const end of [1, -1]) for (let i = -3; i <= 3; i++) {
          const x = i * 0.023, z = cz0 + end * 0.158, y0 = top + 0.105 - end * 0.019;
          const nb = end > 0 ? 3 : 4;
          for (let k = 1; k <= nb; k++) add(ell(V3(x, y0 - k * 0.026, z), k === nb ? 0.007 : 0.0065, k === nb ? 0.007 : 0.0065, k === nb ? 0.007 : 0.0065, 5, 4), k === nb ? jewel : gold, 'head');
        }
        add(seg(V3(-cr * 1.25, top + 0.04, cz0 - 0.01), V3(cr * 1.25, top + 0.04, cz0 - 0.01), 0.008, 0.008, 5), gold, 'head');
        xf = null;
        break;
      }
      case 'mane': { // a lion's mane: the fur round his neck (above), and more of it rising behind the head
        headXf();
        for (let i = 0; i < 9; i++) {
          const an = (i - 4) * 0.32, b0 = V3(Math.sin(an) * 0.09, top - 0.04 - Math.abs(i - 4) * 0.012, hc.z - 0.07);
          add(seg(b0, b0.clone().add(V3(Math.sin(an) * 0.16, 0.1 - Math.abs(an) * 0.05, -0.16)), 0.045, 0.004, 5), i % 3 === 1 ? furC.clone().lerp(gold, 0.35) : furC, 'head');
        }
        add(ell(V3(0, top - 0.005, hc.z + 0.085), 0.04, 0.03, 0.012, 8, 5), gold, 'head');
        xf = null;
        break;
      }
      case 'wings': { // two wings of long feathers spread from his back
        const root = V3(0, cy + 0.12, -0.16);
        add(boxg(V3(0, cy + 0.12, -0.15), 0.16, 0.1, 0.04), gold2, 'chest');
        for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) {
          const an = 0.28 + i * 0.25, len = 0.62 - i * 0.055;
          const dir = V3(sx * Math.sin(an), Math.cos(an), -0.25).normalize(), base = root.clone().add(V3(sx * 0.05, 0, -0.01));
          const tip = base.clone().addScaledVector(dir, len);
          add(seg(base, tip, 0.052, 0.01, 5, 1, 0.25), i % 2 ? acc : accL, 'chest');
          add(ell(tip, 0.022, 0.022, 0.01, 6, 4), gold, 'chest');
        }
        break;
      }
      case 'banner': { // one tall banner on a pole at his back, edged in metal
        const z0 = -0.17;
        add(seg(V3(0, cy - 0.12, z0), V3(0, cy + 1.0, z0 - 0.04), 0.012, 0.011, 5), C('#3b2616'), 'chest');
        add(seg(V3(-0.21, cy + 0.93, z0 - 0.04), V3(0.21, cy + 0.93, z0 - 0.04), 0.009, 0.009, 4), gold2, 'chest');
        add(coneg(V3(0, cy + 1.06, z0 - 0.045), 0.026, 0.11, 5), gold, 'chest');
        add(boxg(V3(0, cy + 0.66, z0 - 0.06), 0.4, 0.54, 0.008), gold, 'chest');
        add(boxg(V3(0, cy + 0.66, z0 - 0.052), 0.355, 0.495, 0.01), acc, 'chest');
        add(ell(V3(0, cy + 0.72, z0 - 0.044), 0.075, 0.075, 0.006, sides(12), 4), gold, 'chest');
        add(ell(V3(0, cy + 0.72, z0 - 0.04), 0.03, 0.03, 0.006, 8, 4), jewel, 'chest');
        for (const sx of [-1, 1]) add(seg(V3(sx * 0.21, cy + 0.93, z0 - 0.04), V3(sx * 0.23, cy + 0.5, z0 - 0.05), 0.014, 0.004, 4, 1, 0.4), accL, 'chest');
        break;
      }
      case 'tassel': { // a great horsehair tassel falling from a spike on the helm, down over the shoulders
        headXf();
        add(seg(V3(0, top + 0.02, hc.z - 0.01), V3(0, top + 0.19, hc.z - 0.02), 0.015, 0.003, 5), gold, 'head');
        add(ell(V3(0, top + 0.075, hc.z - 0.015), 0.032, 0.024, 0.032, 8, 5), gold2, 'head');
        for (let i = 0; i < 9; i++) {
          const sx = (i - 4) * 0.018;
          strand([V3(sx * 0.5, top + 0.085, hc.z - 0.02), V3(sx, top + 0.12, hc.z - 0.12), V3(sx * 1.7, top + 0.02, hc.z - 0.26), V3(sx * 2.3, top - 0.18, hc.z - 0.32), V3(sx * 2.7, hc.y - 0.3, hc.z - 0.3)],
            0.017, 0.006, 8, i % 3 === 1 ? accL : acc, 1, 4);
        }
        xf = null;
        break;
      }
      case 'bagua': { // the eight trigrams round a disc of dark and light, behind his shoulders
        const hcY = cy + 0.42, hz = -0.2, R = 0.3;
        const ring = new THREE.TorusGeometry(R, 0.018, 4, 8);
        ring.rotateZ(Math.PI / 8); ring.translate(0, hcY, hz);
        add(ring, gold, 'chest');
        add(ell(V3(0, hcY, hz - 0.004), R * 0.42, R * 0.42, 0.006, sides(16), 4), accD, 'chest');
        add(ell(V3(0, hcY + R * 0.18, hz + 0.002), R * 0.2, R * 0.2, 0.006, sides(12), 4), jewel, 'chest');
        add(ell(V3(0, hcY - R * 0.18, hz + 0.002), R * 0.07, R * 0.07, 0.006, 8, 4), jewel, 'chest');
        for (let i = 0; i < 8; i++) {
          const an = i * Math.PI / 4, t = V3(-Math.sin(an), Math.cos(an), 0);
          for (let k = 0; k < 3; k++) {
            const r = R * 0.56 + k * 0.045, c = V3(Math.cos(an) * r, hcY + Math.sin(an) * r, hz);
            if ((i >> k) & 1) for (const sgn of [-1, 1]) add(boxg(c.clone().addScaledVector(t, sgn * 0.03), 0.042, 0.016, 0.01, [0, 0, an + Math.PI / 2]), gold, 'chest');
            else add(boxg(c, 0.1, 0.016, 0.01, [0, 0, an + Math.PI / 2]), gold, 'chest');
          }
        }
        add(seg(V3(0, cy + 0.1, -0.13), V3(0, hcY - R, hz), 0.012, 0.01, 5), gold2, 'chest');
        break;
      }
      case 'stars': { // the seven stars of the Dipper hung behind him, joined by threads of metal
        const S7 = [[-0.36, 0.2], [-0.22, 0.25], [-0.08, 0.2], [0.05, 0.16], [0.1, 0.02], [0.28, 0.03], [0.33, 0.18]].map(([x, dy]) => V3(x, cy + 0.42 + dy, -0.21));
        for (let i = 0; i < 7; i++) {
          add(ell(S7[i], 0.038, 0.038, 0.038, 8, 6), jewel, 'chest');
          const g = new THREE.TorusGeometry(0.058, 0.006, 4, sides(12));
          g.translate(S7[i].x, S7[i].y, S7[i].z);
          add(g, gold, 'chest');
          if (i < 6) add(seg(S7[i], S7[i + 1], 0.005, 0.005, 4), gold2, 'chest');
        }
        break;
      }
      case 'halo':
      default: {
        // a wheel of light behind the shoulders: a ring of metal, eight flames on its rim, a smaller ring inside
        const hcY = cy + 0.4, hz = -0.19, R0 = 0.36;
        for (const [R, th] of [[R0, 0.02], [R0 * 0.62, 0.011]]) {
          const g = new THREE.TorusGeometry(R, th, 5, sides(28));
          g.translate(0, hcY, hz);
          add(g, gold, 'chest');
        }
        for (let i = 0; i < 8; i++) {
          const an = i * Math.PI / 4 + Math.PI / 8;
          add(coneg(V3(Math.cos(an) * (R0 + 0.05), hcY + Math.sin(an) * (R0 + 0.05), hz), 0.028, 0.11, 4, [0, 0, an - Math.PI / 2]), i % 2 ? gold : jewel, 'chest');
          add(seg(V3(Math.cos(an) * R0 * 0.62, hcY + Math.sin(an) * R0 * 0.62, hz), V3(Math.cos(an) * R0, hcY + Math.sin(an) * R0, hz), 0.005, 0.005, 4), gold, 'chest');
        }
        add(seg(V3(0, cy + 0.1, -0.13), V3(0, hcY - R0 * 0.62, hz), 0.012, 0.01, 5), gold2, 'chest');
        // two long ribbons from the cap
        headXf();
        for (const sx of [-1, 1]) strand([V3(sx * 0.05, top - 0.03, hc.z - 0.1), V3(sx * 0.1, hc.y - 0.1, hc.z - 0.2), V3(sx * 0.13, hc.y - 0.34, hc.z - 0.2)], 0.022, 0.016, 6, acc, 0.25, 4);
        add(coneg(V3(0, top + 0.07, hc.z + 0.0), 0.035, 0.12, 5), gold, 'head');
        xf = null;
      }
    }
  }

  // ===== assemble =====
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(COL, 3));
  geo.setAttribute('fmask', new THREE.Float32BufferAttribute(FM, 1));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
  geo.setIndex(IDX);
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0.08 });
  if (FIN) {
    geo.setAttribute('pbr', new THREE.Float32BufferAttribute(PB, 3));
    material.onBeforeCompile = finishPatch;
    material.customProgramCacheKey = () => 'hanfin';
    material.userData.finish = true;
  }
  const mesh = new THREE.SkinnedMesh(geo, material);
  mesh.name = 'Han_Body';
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  sc.add(mesh);
  sc.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones), mesh.matrixWorld);
  return { scene: sc, mesh, bones: B, headCenter: (hc.y - J.head.y) * hs, height: topS + 0.05, tris: IDX.length / 3 };
}

// Colour a crowd's per-vertex colours for a faction: fmask ≥ 0 → faction colour × fmask.
export function factionColors(geo, hex) {
  const base = geo.attributes.color, mask = geo.attributes.fmask;
  const f = new THREE.Color(hex);
  const out = new Float32Array(base.count * 3);
  for (let i = 0; i < base.count; i++) {
    const k = mask ? mask.getX(i) : -1;
    if (k >= 0) { out[i * 3] = f.r * k; out[i * 3 + 1] = f.g * k; out[i * 3 + 2] = f.b * k; }
    else { out[i * 3] = base.getX(i); out[i * 3 + 1] = base.getY(i); out[i * 3 + 2] = base.getZ(i); }
  }
  return new THREE.BufferAttribute(out, 3);
}

// Proportions from the cast paintings. Class equipment (shield, horse, bow)
// can change between a duel and a field battle. Physique follows identity.
const FIT = {
  male:    { hip: 1,    shoulder: 1,    frame: 1,    arm: 1,    leg: 1,    cheek: 1,    mass: 0 },
  female:  { hip: .95,  shoulder: .82,  frame: .86,  arm: .82,  leg: .89,  cheek: .97,  mass: 0 },
  armoredWoman: { hip: .94,  shoulder: .86,  frame: .88,  arm: .88,  leg: .91,  cheek: .96,  mass: 0 },
  slim:    { hip: .9,   shoulder: .91,  frame: .91,  arm: .9,   leg: .93,  cheek: .95,  mass: 0 },
  large:   { hip: 1.21, shoulder: 1.33, frame: 1.28, arm: 1.38, leg: 1.22, cheek: 1.09, mass: .12 },
  broad:   { hip: 1.11, shoulder: 1.17, frame: 1.15, arm: 1.18, leg: 1.1,  cheek: 1.05, mass: .07 },
  stout:   { hip: 1.22, shoulder: 1.27, frame: 1.21, arm: 1.28, leg: 1.22, cheek: 1.14, mass: .67 },
  heavy:   { hip: 1.38, shoulder: 1.51, frame: 1.41, arm: 1.53, leg: 1.35, cheek: 1.23, mass: 1 },
};
const SITTERS = {};
function fitCast(names, traits) {
  for (const id of names.split(' ')) SITTERS[id] = { ...SITTERS[id], ...traits };
}
fitCast('xuchu dongzhuo weixu mengyou zhangliang chunyuqiong hanxuan yuanshu', { build: 'heavy' });
fitCast('gongdu dingfei mifang mizhu leibo caohong huangzu kongrong menghuo xingdaorong niujin zhangfei', { build: 'stout' });
fitCast('zhoutai huanggai gaoshun wenpin duanwei xuhuang caoren xiahouyuan weiyan xurong fanchou lijue guosi zangba gaolan mateng pangde jiling taishici chengyi dengji hanmeng haomeng', { build: 'broad' });
fitCast('dianwei zhoucang wenchou guanhai wutugu hucheer wuanguo', { build: 'large' });
fitCast('lidian xushu fazheng madai guojia caoang peiyuanshao chendeng liuye caozhi yangfu jianggan xiahouen', { build: 'slim' });
fitCast('dianwei leibo guanhai', { helm: 'shaved', shaved: true });
fitCast('xuchu', { beard: 'full', skin: '#bd794e', cape: true, capeColor: '#183577' });
fitCast('xuhuang', { helm: 'cap', wrap: '#f6eee1', beard: 'moustache', browScar: true, cape: true, capeColor: '#173479' });
fitCast('xiahoudun', { helm: 'topknot', beard: 'short', capeColor: '#1a2d54' });
fitCast('caocao', { cape: true, capeColor: '#771f26' });
fitCast('yuejin lidian chenghe', { helm: 'bandana', wrap: '#214692' });
fitCast('caoren yuejin lumeng zhangji zhanghe songxian yuanshang yanxing caochun xiahouen chengong', { beard: 'none' });
fitCast('weixu yangling zhangxun caoren yujin lvchang', { helm: 'helm' });
fitCast('weixu', { armor: '#433454', robe: '#592960', capeColor: '#52205c' });
fitCast('xiahouyuan caohong', { helm: 'horned', beard: 'moustache' });
fitCast('zhangfei zhoutai wenchou zhouyu zhanghe xiahouen', { helm: 'topknot' });
fitCast('xunyu guojia handang ganning zhangliao zangba caimao chendeng lusu', { beard: 'goatee' });
fitCast('zhangfei wenchou chunyuqiong haomeng', { beard: 'wild' });
fitCast('zhangxian', { helm: 'cap', wrap: '#ede8d9' });
fitCast('sunjian sunce lumeng ganning chengpu handang', { helm: 'bandana', wrap: '#982328' });
fitCast('sunjian', { cape: true, capeColor: '#932120' });
fitCast('sunquan yuanshang yuantan caoang', { helm: 'crown' });
fitCast('huaxiong caochun jiangqi zhangliao yanliang hucheer', { helm: 'plume' });
fitCast('dongzhuo', { helm: 'scholar', skin: '#c58155', capColor: '#241730', cape: true, capeColor: '#4b2154', hair: '#392931' });
fitCast('zhangxiu weiyan xingdaorong', { beard: 'full' });
fitCast('gaoshun', { helm: 'plume', beard: 'long' });
fitCast('jiaxu luxun jianggan', { helm: 'scholar' });
fitCast('chunyuqiong', { helm: 'topknot', cape: true, capeColor: '#8b261c' });
fitCast('gongdu huanggai chengpu yujin zhaocen kuaiyue liudu liubiao jushou xunyou xuyou', { hair: '#b6afa4' });
fitCast('huatuo louzibo zuoci huangzhong tianfeng', { hair: '#ede8d9' });
fitCast('chengyu', { hair: '#2e2b2a' });
fitCast('peiyuanshao zhangmancheng zhangbao zhangliang gongdu heyi bocai', { wrap: '#d6a731' });
fitCast('heyi', { beard: 'long' });
fitCast('gongdu', { beard: 'full' });
fitCast('zhoucang liaohua', { wrap: '#195039' });

// Portrait details stay with the officer across class, mount and weapon changes.
fitCast('zhenji xiaoqiao daqiao diaochan caiwenji', {
  body: 'female', armorStyle: 'robe', longRobe: true, skin: '#edbb9c', hair: '#22171d',
});
fitCast('yueying xingcai sunshangxiang lulingqi zhurong lianshi wangyi', {
  body: 'female', armorStyle: 'lamellar', longRobe: false, hair: '#21171b',
});
fitCast('zhenji', { style: 'coronet', robe: '#483477', sash: '#29204f', trim: '#efbf63', stone: '#4679de' });
fitCast('xiaoqiao', { style: 'twins', robe: '#ea8899', sash: '#b83957', trim: '#ffc572', stone: '#ff6479', hair: '#341a19' });
fitCast('daqiao', { style: 'peony', robe: '#b3385b', sash: '#771f41', trim: '#efc583', stone: '#fff0cb', hair: '#301e20' });
fitCast('diaochan', { style: 'orchid', robe: '#713977', sash: '#4b1d4a', trim: '#ebb663', stone: '#da74da' });
fitCast('caiwenji', { style: 'comb', robe: '#95597b', sash: '#502f51', trim: '#e7e1d9', stone: '#edd0fd' });
fitCast('yueying', { style: 'braid', hair: '#3c2319', robe: '#33604a', armor: '#6f4834', trim: '#d69c54', stone: '#70c697' });
fitCast('xingcai', { style: 'diadem', tail: .56, robe: '#326452', armor: '#365849', trim: '#dbe7e4', stone: '#94e6bd' });
fitCast('sunshangxiang', { style: 'scarlet', tail: .55, robe: '#af2524', armor: '#962d29', hair: '#54251b', trim: '#efae53', sash: '#e62b26' });
fitCast('lulingqi', { style: 'scarf', tail: .45, robe: '#812128', armor: '#453839', trim: '#cba572', sash: '#a02127', hair: '#28181a' });
fitCast('zhurong', { style: 'phoenix', tail: .41, robe: '#b53f23', armor: '#83482a', trim: '#f5bc54', stone: '#fa5029', hair: '#321e16' });
fitCast('lianshi', { style: 'sun', robe: '#c28932', armor: '#976328', trim: '#f6cd73', stone: '#f2992f', sash: '#891f20' });
fitCast('wangyi', { style: 'onyx', tail: .61, robe: '#433c4d', armor: '#383341', trim: '#bcbcc9', stone: '#aea1dc' });

// Signature looks for famous officers, layered over their `look`. `aura` is the battle aura colour.
export const SIGNATURE = {
  guanyu: { beard: 'god', helm: 'cap', wrap: '#2c6a3a', robe: '#2f7a3e', capeColor: '#1f5a2e', sash: '#d8b84a', aura: '#4dff8a', fierce: true, skin: '#b9573f' },
  zhangfei: { beard: 'wild', bigEyes: true, fierce: true, helm: 'cap', wrap: '#1d1d1d', aura: '#ff7a24' },
  liubei: { bigEars: true, aura: '#ffd76a', sash: '#f0e0a0' },
  lubu: { capeColor: '#8a1410', robe: '#a8221a', armor: '#2a1612', trim: '#d8a838', aura: '#ff2238', fierce: true },
  caocao: { capeColor: '#2a2350', aura: '#8a6aff', sash: '#c9a14a' },
  sunjian: { helm: 'cap', wrap: '#c0201a', aura: '#ff4a2a' },
  sunce: { aura: '#ff6a3a' },
  zhaoyun: { armor: '#c9ced6', helmColor: '#d8dde3', aura: '#bfe8ff' },
  dianwei: { aura: '#ffa040', fierce: true, bigEyes: true },
  xuchu: { aura: '#ffb050' },
  dongzhuo: { aura: '#b45aff' },
  huaxiong: { aura: '#d04aff', fierce: true },
  zhugeliang: { aura: '#9ae0ff', robe: '#f0f0ea', capeColor: '#e8e8e0', sash: '#3a4a6a' },
  xiahoudun: { aura: '#5a8aff', fierce: true },
  yuanshao: { armor: '#8a6a2a', trim: '#f0c850', aura: '#ffe070' },
  diaochan: { aura: '#ff8ad0' },
  zhangliao: { aura: '#6ab0ff', fierce: true },
  machao: { armor: '#d8dde3', aura: '#e0f0ff' },
  huangzhong: { aura: '#ffcc55' },
  ganning: { aura: '#ff9a3a' },
  zhouyu: { aura: '#ff6a6a' },
  sunshangxiang: { aura: '#ff8a8a' },
  zhangxiu: { aura: '#ffc070', fierce: true, capeColor: '#6a3a1a' },
  jiaxu: { aura: '#b8a0e0' },
  caoang: { aura: '#9ac8ff' },
};

// Officer look (js/data.js `look`) → builder options.
export function heroOptions(gen, fac, awake = false) {
  const L = gen.look || {};
  const sig = SIGNATURE[gen.id];
  const armorC = L.armor || fac?.color || '#5a4a3a';
  const scholar = L.helm === 'scholar' || L.weapon === 'fan';
  const base = {
    detail: 'hero',
    skin: L.skin, hair: L.hair, beard: L.beard, body: L.body, helm: L.helm, plume: L.plume,
    robe: L.cloth || armorC, robe2: '#efe6d2',
    armor: mixHex(armorC, '#2c2a28', 0.65), trim: L.trim, trousers: shadeHex(L.cloth || armorC, -0.45),
    helmColor: mixHex(shadeHex(armorC, -0.15), '#34343a', 0.45),
    armorStyle: scholar ? 'robe' : 'lamellar', longRobe: scholar || L.body === 'old',
    cape: !!L.cape, capeColor: fac?.color || L.cloth,
    fierce: (gen.war || 0) >= 85, eyepatch: !!L.eyepatch, mirror: true,
    seed: [...gen.id].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381),
    ...sig,
    ...SITTERS[gen.id],
    // a chapter may dress him in another cape for a while (`look.capeColor`: Cao Cao's red robe before Tong Pass)
    ...(L.capeColor ? { capeColor: L.capeColor } : {}),
  };
  if (base.body === 'female') {
    base.beard = 'none';
    base.sash ??= shadeHex(base.robe, -.33);
    base.wraps = '#443439';
    base.trousers = shadeHex(base.robe, -.57);
  }
  if (!awake) return base;
  // Awakened 覺醒: deepen the palette and apply the officer’s own metals,
  // cloak and signature ornaments.
  const aura = auraColor(gen, fac), A = awakeLook(gen), M = METALS[A.metal] || METALS.gold;
  const dress = A.dress; // identical to the officer's painted shoulders, even when his battle class changes
  // (mixed as the eye sees it, so his house colour stays his: green stays green, blue stays blue)
  const armor = mixSrgb(base.armor, M[4], .46), helmColor = mixSrgb(base.helmColor, M[1], 0.3);
  const hx = (h) => h.slice(1).toLowerCase();
  // what each colour is made of (FINISH): his metal shines as metal, his lacquer is glossy, his stones glow; his
  // plates and helm are blued steel in his house colour
  const finish = { [hx(armor)]: FINISH.plate, [hx(helmColor)]: FINISH.helm, [hx(M[4])]: FINISH.lacquer, [hx(M[3])]: FINISH.gem, [hx(M[1])]: FINISH.dark, [hx(M[0])]: FINISH.metal };
  return {
    ...base,
    awake: A.mark, awakeLook: { metal: M, mark: A.mark, dress, chest: A.chest },
    awakeColor: mixHex(aura, base.capeColor || base.robe || '#c8261d', 0.45),
    trim: M[0], armor, helmColor, finish,
    robe: mixSrgb(base.robe, aura, 0.1),
    cape: true, capeColor: mixSrgb(base.capeColor || fac?.color || L.cloth || '#7a2420', M[4], .45),
    sash: base.sash || mixHex(M[0], '#ffffff', 0.4),
  };
}

// The mark an awakened officer carries (js/awakelook.js).
export function awakeKind(gen) { return awakeLook(gen).mark; }

// Aura colour for an officer: signature colour, else a bright version of the faction colour.
export function auraColor(gen, fac) {
  const sig = SIGNATURE[gen.id];
  if (sig?.aura) return sig.aura;
  return mixHex(fac?.color2 || fac?.color || '#ffd070', '#ffffff', 0.25);
}

// What the parts of an awakened officer are made of: [metalness, roughness, glow]. Metal is drawn as metal (fully
// metallic, polished, its colour only the metal's tint), so it takes its light from the world round it as gilt
// does; painted on a matte surface the same colour reads as plastic. Lacquer is glossy and not metal; a gem glows.
export const FINISH = {
  cloth: [0.08, 0.68, 0], metal: [1, 0.24, 0], dark: [1, 0.4, 0], gem: [0.1, 0.15, 0.9], lacquer: [0, 0.26, 0],
  helm: [0.9, 0.32, 0], plate: [0.55, 0.42, 0], horn: [0, 0.35, 0],
};
// MeshStandardMaterial reading the finish of each vertex (the 'pbr' attribute) instead of one for the whole mesh.
function finishPatch(sh) {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec3 pbr;\nvarying vec3 vPbr;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = pbr;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vPbr;')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vPbr.y;')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPbr.x;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vPbr.z;');
}

// Fresnel rim glow on a MeshStandardMaterial so heroes read against the crowd. Returns the uniforms.
export function addRim(material, color, strength = 0.9) {
  const u = { uRimColor: { value: new THREE.Color(color) }, uRimK: { value: strength } };
  const fin = !!material.userData.finish;
  material.onBeforeCompile = (sh) => {
    if (fin) finishPatch(sh);
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRimColor; uniform float uRimK;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float rimF = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);
        totalEmissiveRadiance += uRimColor * rimF * uRimK;`);
  };
  material.customProgramCacheKey = () => (fin ? 'hanrim+fin' : 'hanrim');
  return u;
}
function mixHex(a, b, k) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString(); }
// mixHex blends in linear light, which drags a dark colour far toward a bright one; this blends the hex values
function mixSrgb(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
function shadeHex(hex, k) {
  const c = new THREE.Color(hex);
  if (k < 0) c.multiplyScalar(1 + k); else c.lerp(new THREE.Color('#ffffff'), k);
  return '#' + c.getHexString();
}

// Rank-and-file kit per troop type.
export const TROOP_KIT = {
  beast: { helm:'tribal', skin:'#aa6949', armor:'#652f22', trim:'#efb552', plume:'#bd3029' },
  taoist: { helm:'turban', armorStyle:'robe', longRobe:true, trim:'#f8c65a', beard:'goatee' },
  spear: { helm: 'helm', armor: '#3a3530', helmColor: '#55524e', plume: '#b8221a' },
  sword: { helm: 'cap', armor: '#4a2e1e', armorStyle: 'lamellar' },
  archer: { helm: 'cap', armorStyle: 'robe', quiver: true },
  shield: { helm: 'helm', armor: '#2f2c2a', helmColor: '#4c4a48', mirror: true },
  cavalry: { helm: 'helm', armor: '#3b2a20', helmColor: '#5a524a', banner: false },
};
