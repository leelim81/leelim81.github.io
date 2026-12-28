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
  const { hip, shoulder, frame, arm, leg, cheek, mass, girth = 0, power = 0 } = fit;
  const bootsK = girth ? 1+.42*(leg-1) : 1;
  const legK = HAN.leg * (body === 'female' ? 0.98 : 1);
  for (const s of ['l', 'r']) {
    const sg = s === 'l' ? 1 : -1;
    B['lowerleg' + s].position.multiplyScalar(legK);
    B['foot' + s].position.multiplyScalar(legK);
    B['upperleg' + s].position.x = sg * HAN.hipX * hip;
    B['upperleg' + s].position.y = 0.06;
    B['upperarm' + s].position.x = sg * HAN.shoulderX * shoulder;
    B['upperarm' + s].position.y = 0.16;
    if (girth) B['upperarm' + s].position.z += .028+.056*girth;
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
    add(ell(mid, .055*bootsK, .06, .13*bootsK, sides(9), hero ? 5 : 6), boots, ['foot' + s, 'toes' + s]);
    add(seg(ank.clone().add(V3(0, -0.06, 0)), ank.clone().add(V3(0, 0.07, 0)), .058*bootsK, .056*bootsK, sides(8)), boots, 'foot' + s);
  }

  // ===== torso =====
  const hy = J.hips.y, sy = J.spine.y, cy = J.chest.y, ny = J.head.y;
  const W = (x) => x * frame;
  // Profile of the torso (rx, rz, cz) by height.
  // Cross sections are specified by the left/right radius and the two
  // distances from the spine. The front of a large abdomen projects much
  // further than the back. Its widest part hangs just above the belt.
  const section = (y, width, front, back) => [y,width,(front+back)/2,(front-back)/2];
  const waist = .268+.222*girth;
  const belly = .303+.31*girth;
  const back = .144+.096*girth;
  const chest = .23+.091*girth+.072*power;
  const profile = girth ? [
    section(hy-.02, waist*.79, belly*.56, back*.91),
    section(hy+.06, waist*.855, belly*.69, back),
    section(hy+.109, waist*.915, belly*.824, back*1.03),
    section(sy-.012, waist*.984, belly*.963, back*1.05),
    section(sy+.064, waist, belly, back*1.055),
    section(sy+.154, waist*.98, belly*.979, back*1.05),
    section(sy+.245, waist*.87+chest*.096, belly*.926+.014*power, back*1.02),
    section(cy-.032, waist*.69+chest*.245, belly*.804+.035*power, back),
    section(cy+.068, waist*.26+chest*.75, belly*.602+.047*power, back*.915),
    section(cy+.126, chest, belly*.47+.034*power, back*.84),
    section(cy+.198, chest*.89, belly*.28+.028*power, back*.74),
    section(ny-.01, .085+.031*girth, .106+.031*girth, .092+.022*girth),
  ] : femaleHero ? [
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
  // Use the same skin weights around a complete armour ring. Otherwise
  // the belly can fold into the sash during a twist or a mounted attack.
  const trunk = girth ? (p) => {
    const hips = 1-THREE.MathUtils.smoothstep(p.y,hy+.08,sy+.11);
    const chest = THREE.MathUtils.smoothstep(p.y,sy+.11,cy+.065);
    return [['hips',hips],['spine',1-hips-chest],['chest',chest]];
  } : ['hips','spine','chest'];
  const frontAt = y => { const t=torsoAt(y); return t.cz+t.rz; };
  // Fit the breast mirror and belt ornaments to the same arc as the
  // underlying plates. A vertical disc would disappear at the bottom.
  function onPlate(g, color, bone) {
    if (!girth) return add(g,color,bone);
    const atBelt = bone==='hips', center = atBelt ? by : cy+.04;
    const a = g.attributes.position;
    for (let i=0; i<a.count; i++) {
      const dy = a.getY(i)-center;
      const rise = frontAt(center+dy)-frontAt(center);
      a.setZ(i,a.getZ(i)+rise+(atBelt ? 0 : .018)-1.18*a.getX(i)**2);
    }
    g.computeVertexNormals();
    add(g,color,atBelt ? 'hips' : trunk);
  }
  const torsoSec = profile.map(([y, rx, rz, cz]) => ({ y, rx, rz, cz }));
  add(loft(torsoSec, sides(girth ? 16 : 14), { capTop: true }), robe, trunk, fm(1));
  // neck
  add(seg(V3(0, ny - 0.04, 0), V3(0, ny + 0.07, 0.005), .052*frame+.034*girth, .047*frame+.038*girth, sides(8)), skin, ['chest', 'head']);
  // crossed collar (jiaoling): white inner layer + robe-coloured outer band, crossing left over right
  // Cross the lapels along the surface, then bind the mantle and insignia
  // to that same surface. Keep motifs large enough for a field camera.
  const by = femaleHero ? sy + .05 : hy + .06;
  const design = o.seed >>> 0;
  const facing = C(o.lining || o.sash || o.robe2 || '#dec99e');
  if (hero && !fem) {
    const armored = cuirass0(o);
    const top = ny-.01, bottom = armored ? cy+.112 : by+.007;
    const lapel = (side,width,lift,c) => {
      const pos=[],idx=[];
      for(let j=0; j<=12; j++) {
        const t=j/12, y=top-(top-bottom)*t*(side>0 ? 1 : armored ? .79 : .26);
        const r=torsoAt(y), amount=top-y;
        const angle=side*(.88 - 1.54*Math.sin(Math.min(1.57,amount*(armored?9.8:5.15))));
        for(const direction of [-1,1]) {
          const a=angle+direction*width;
          pos.push(Math.sin(a)*(r.rx+lift),y,r.cz+Math.cos(a)*(r.rz+lift));
        }
        const b=2*j;
        if (j) idx.push(b-2,b,b-1,b,b+1,b-1);
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setIndex(idx);
      add(g,c,trunk);
    };
    for(const sign of [-1,1]) {
      const offset=sign===1 ? .021:.009;
      lapel(sign,.222,offset,armored?trim:robe2);
      lapel(sign,.165,offset+.004,armored?robe:facing);
    }
    if(!armored) {
      const y=cy-.023,r=torsoAt(y);
      const x=-r.rx*.49;
      add(ell(V3(x,y,r.cz+r.rz*.89+.021),.024,.03,.014,7,4),trim,'chest');
    }
  }
  if (!hero) for (const [k, c, f] of [[1.0, robe2, -1], [0.94, robe, 1]]) {
    const g = boxg(V3(0.0, cy + 0.15, 0.118 * k * frame + 0.01), 0.045, 0.2, 0.02, [0.25, 0, 0.55]);
    add(g, c, 'chest', f > 0 ? fm(0.8) : -1);
  }
  // lamellar cuirass from waist to upper chest
  const cuirass = cuirass0(o);
  if (cuirass && !femaleHero) {
    const rAt = (y) => { const t = torsoAt(y); return { rx: t.rx + 0.018, rz: t.rz + 0.022, cz: t.cz }; };
    for (const g of lamellar(hy + .03, cy + .13, girth ? 9 : hero ? 7 : 5, rAt, sides(16), armor, armor2)) add(g, armor, trunk);
    if (hero && !fem && !o.awake) {
      // Laced breastplate, with an inset stone over the heart.
      const r=torsoAt(cy+.04), z=r.rz+(girth ? .054 : .047)+r.cz;
      const type = design % 4;
      const crest = type===0 ? boxg(V3(0,cy+.04,z),.052,.052,.009,[0,0,.785]) :
        ell(V3(0,cy+.04,z),.029,.034,.009,type===1?5:8,4);
      onPlate(crest,girth ? armor : facing,'chest');
      for (const d of [-1,1]) {
        const pts=[];
        for(let k=0;k<=7;k++){
          const t=k/7, y=cy+.125-t*(cy+.125-by-.028), a=.64+(.12+.065*type)*Math.cos(t*3.6);
          const r=rAt(y);
          pts.push(V3(d*(r.rx+(girth ? .021 : .013))*Math.sin(a),y,r.cz+(r.rz+(girth ? .025 : .011))*Math.cos(a)));
        }
        add(sweep(pts,[.012,.008,.008],8,5),type===1?trim:facing,trunk);
      }
    }
    // chest disc mirror (hu xin jing) for heroes / officers, edge trim for all
    if (!o.awake && (hero || o.mirror)) onPlate(ell(V3(0, cy + 0.04, torsoAt(cy + 0.04).rz + 0.03 + torsoAt(cy).cz), girth ? .064 : .05, girth ? .064 : .05, .012, sides(10), 4), trim, 'chest');
    add(loft([{ y: cy + 0.125, ...rAt(cy + 0.125) }, { y: cy + 0.15, rx: rAt(cy + 0.15).rx * 0.96, rz: rAt(cy + 0.15).rz * 0.96 }], sides(16)), trim, 'chest');
  }
  // belt + buckle
  const bt = torsoAt(by);
  if (girth && cuirass) {
    const belt = y => {
      const t=torsoAt(y);
      return { y, rx:t.rx+.059, rz:t.rz+.062, cz:t.cz };
    };
    add(loft([belt(by-.034),belt(by),belt(by+.035)],16),leather,'hips');
  } else if (!femaleHero && (!hero || cuirass)) add(loft([{ y: by - 0.035, rx: bt.rx + 0.03, rz: bt.rz + 0.034, cz: bt.cz }, { y: by + 0.035, rx: bt.rx + .031 + .014 * mass, rz: bt.rz + .034 + .019 * mass, cz: bt.cz + .013 * mass }], sides(14)), leather, ['hips', 'spine']);
  const beltFront = bt.rz + bt.cz + (girth ? .04 : .023 * mass);
  if (!femaleHero && (!hero || cuirass)) onPlate(boxg(V3(0, by, beltFront + 0.04), 0.07, 0.06, 0.02), trim, 'hips');

  // Below the belt the apron drapes back towards the knees.
  const kneeY = J.lowerlegl.y;
  const hemY = kneeY + (o.longRobe ? -.1 : .07);
  const skirtSection=(y, lift=0) => {
    const t=THREE.MathUtils.clamp((by-y)/(by-hemY),0,1);
    const u=1-(1-t)**2;
    return {y, rx:THREE.MathUtils.lerp(bt.rx+.024,W(.222)+girth*.043,u)+lift,
      rz:THREE.MathUtils.lerp(bt.rz+.027,.18+.084*girth,u)+lift, cz:bt.cz*(1-u)};
  };
  if (hero && !femaleHero && cuirass) {
    // beast-face belt plate and two silk sash ribbons hanging in front
    onPlate(ell(V3(0, by, beltFront + 0.05), 0.06, 0.055, 0.025, 10, 6), trim, 'hips');
    if (!girth) for (const sx of [-1, 1]) add(boxg(V3(sx * 0.07, by - 0.17, beltFront + 0.086), 0.045, 0.3, 0.012, [0.12, 0, sx * 0.08]), C(o.sash || '#e8d8a8'), (p) => [['hips', 0.6], [sx > 0 ? 'upperlegl' : 'upperlegr', 0.4]]);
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
  if (girth) {
    add(loft([hemY,(hemY+by)/2,by-.075,by-.013].map(y=>skirtSection(y)),16),robe,skirtW);
  } else if (!femaleHero) add(loft([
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
        const g = girth ? loft([skirtSection(y0,.042),skirtSection(y1,.023)],6,{arc:aw,arcCenter:a0}) :
          loft([{ y: y0, rx: W(0.215) - r * 0.005 + 0.01, rz: 0.185 + 0.01 }, { y: y1, rx: bt.rx + 0.04, rz: bt.rz + 0.044, cz: bt.cz }], 6, { arc: aw, arcCenter: a0 });
        add(g, r % 2 ? armor2 : armor, skirtW);
      }
    }
  }

  if (hero && !fem) {
    const h = hemY;
    if (girth && cuirass) {
      for (const side of [-1,1]) {
        const ribbon = [.29,.235,.127,.07,.019].map(d=>skirtSection(by-d,d>.2 ? .034 : .065));
        add(loft(ribbon,2,{arc:.129,arcCenter:side*.205}),C(o.sash || '#e8d8a8'),skirtW);
      }
    }
    const robeSec = t => girth ? skirtSection(h+t,.008) : ({y:h+t,rx:W(.222)-.044*t,rz:.196-.07*t});
    add(loft([robeSec(.001),robeSec(.018)],16),trim,skirtW);
    if (!cuirass) {
      add(loft([robeSec(.018),robeSec(.072)],16),facing,skirtW);
      const top=torsoAt(sy+.086);
      const belt=(k,dr)=>{
        const y=sy+.086+k, t=girth ? torsoAt(y) : top;
        return {y,rx:t.rx+.022+dr,rz:t.rz+.026+dr,cz:t.cz};
      };
      add(loft([belt(-.052,0),belt(.052,0)],16),facing,girth ? trunk : 'spine');
      for (const k of [-.055,.042])add(loft([belt(k,.003),belt(k+.011,.003)],16),trim,girth ? trunk : 'spine');
      add(ell(V3(0,sy+.086,top.rz+top.cz+.03),.049,.039,.017,8,4),trim,'spine');
    }
  }

  // ===== arms =====
  for (const s of ['l', 'r']) {
    const sh = J['upperarm' + s], el = J['lowerarm' + s], wr = J['wrist' + s], hd = J['hand' + s];
    const out = sh.clone().sub(V3(0, sh.y, 0)).normalize(); // sideways
    const shIn = sh.clone().addScaledVector(out, -0.05);
    const sleeve = hero && !cuirass;
    if (!sleeve) add(seg(shIn, el, 0.068 * arm, 0.055 * arm, sides(9)), robe, ['chest', 'upperarm' + s, 'lowerarm' + s], fm(0.95));
    add(ell(el, 0.055 * arm, 0.055 * arm, 0.055 * arm, sides(8), 6), robe, ['upperarm' + s, 'lowerarm' + s], fm(0.95));
    if (!sleeve) add(seg(el, wr, 0.054 * arm, 0.046 * arm, sides(8)), robe, ['upperarm' + s, 'lowerarm' + s, 'wrist' + s], fm(0.95));
    if (sleeve && !fem) {
      const weights=['lowerarm'+s,'wrist'+s], at=t=>el.clone().lerp(wr,t);
      const radius=.103+.011*(design%4);
      add(seg(shIn,el,.086*arm,.076*arm,9),robe,['chest','upperarm'+s,'lowerarm'+s]);
      add(seg(el,at(.69),.083*arm,radius,10),robe,weights);
      add(seg(at(.69),at(.732),radius,radius+.003,10),trim,weights);
      add(seg(at(.732),at(.88),radius+.003,radius+.01,10),facing,weights);
      add(seg(at(.88),at(.926),radius+.01,radius+.012,10),robe2,weights);
    }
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
    add(ell(fist, .052 * leg, .05 * leg, .046 * leg, sides(8), hero ? 5 : 6), skin, 'hand' + s);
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
  const hs = hero ? 1.14 + mass * .088 + girth * .038 : 1;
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
    const g = new THREE.SphereGeometry(1, 18, 14);
    const q = g.attributes.position, narrow = (fem || body === 'slim' ? 0.4 : 0.3) / jawW, pw = fem || body === 'slim' ? 2 : 3;
    for (let i = 0; i < q.count; i++) {
      let x = q.getX(i) * hr.x, y = q.getY(i) * hr.y, z = q.getZ(i) * hr.z;
      const t = Math.max(0, -q.getY(i));
      if (t > 0) { x *= 1 - narrow * Math.pow(t, pw) + mass * .26 * t + girth*.16*t; z += 0.04 * t * t * t; y -= 0.008 * t * t * t; }
      q.setXYZ(i, x + hc.x, y + hc.y, z + hc.z);
    }
    g.computeVertexNormals();
    add(g, skin, 'head');
    if (girth) add(ell(hc.clone().add(V3(0,-.1,.012)), .073*cheek,.04+.019*girth,.074+.011*girth,12,5),skin,'head');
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
      add(ell(hc.clone().add(V3(0, -0.107, 0.034)), (.078+.012*girth) * jawW * cheek, .05+.014*girth, .066+.009*girth, sides(10), 6), hair, 'head');
      add(coneg(chin.clone().add(V3(0, -0.062, -0.004)), (.042+.022*girth) * cheek, .1 + mass * .04, sides(7), [Math.PI + 0.22, 0, 0]), hair, 'head');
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
    if (hero && flat === 1 && typeof col !== 'function') {
      add(sweep(pts,[r0,r1],n,sidesN),col,'head');
      return;
    }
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
      if (helm === 'plume') hairTuft(5, 1.12 + .21 * ((design >>> 4) % 4), plume);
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
      // Barred pheasant feathers. A continuous swept surface keeps the
      // taper and arc visible at a distance without dozens of capped tubes.
      const bars = [C('#a43e28'), C('#eac18c'), C('#401721'), C('#c05e3d')];
      for (const sx of [-1,1]) {
        const feather=sweep([
          V3(sx*.037,top+.024,cz),V3(sx*.109,top+.18,cz-.053),
          V3(sx*.247,top+.36,cz-.184),V3(sx*.406,top+.46,cz-.42),
          V3(sx*.542,top+.415,cz-.684),V3(sx*.569,top+.256,cz-.924)
        ],[.012,.021,.025,.023,.014,.001],34,5);
        const rgb=[];
        for(let j=0;j<=34;j++){
          const color=bars[j>31 ? 2 : [0,3,2,1,2,0][j%6]];
          for(let i=0;i<=5;i++)rgb.push(color.r,color.g,color.b);
        }
        feather.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        add(feather,bars[0],'head');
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
      // The court wears several cuts of guan. High fluted panels for
      // senior ministers, swept silk for field advisers, silver for elders.
      const style = o.capStyle ?? ((design >>> 5) % 4);
      const topY=top+[.12,.094,.077,.139][style], sweepBack=[.016,.05,.022,.008][style];
      const cc=C(o.capColor || '#2c3038'),cz=hc.z-.012;
      const baseY=hc.y+.067;
      const crown=(t,raise=0)=>({
        y:baseY+(topY-baseY)*t, cz:cz-sweepBack*t,
        rx:hr.x*(1.08+[-.12,-.48,.07,.05][style]*t)+raise,
        rz:hr.z*(1.09+[-.1,-.31,-.14,-.04][style]*t)+raise,
      });
      add(loft([crown(0),crown(.5),crown(1)],14,{capTop:true}),cc,'head');
      add(loft([crown(.01,.004),crown(.137,.004)],14),cc.clone().multiplyScalar(.53),'head');
      add(loft([crown(.13,.005),crown(.171,.005)],14),trim,'head');
      for(let i=-2;i<=2;i++){
        const a=i*.484, p=t=>{
          const r=crown(t,.001);
          return V3(r.rx*Math.sin(a),r.y,r.cz+r.rz*Math.cos(a));
        };
        add(seg(p(.18),p(.985),.0027,.002,4),i===0?trim:cc.clone().lerp(trim,.32),'head');
      }
      const z=crown(.157).rz+crown(.157).cz;
      add(boxg(V3(0,baseY+.026,z+.005),.032,.032,.014,[0,0,.785]),trim,'head');
      add(ell(V3(0,baseY+.026,z+.013),.011,.012,.006,6,4),facing,'head');
      for(const sx of [-1,1])add(boxg(V3(sx*.041,hc.y-.03,hc.z-hr.z*1.08),.033,.241,.009,[.14,0,sx*.14]),cc,['head','chest']);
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
      // Wear the awakened mark on the silk. Each half follows the folds,
      // leaving the portrait silhouette and the weapon clear in a duel.
      const mark=o.awakeLook.mark, stone=C(o.awakeLook.metal[3]);
      if (mark==='stars') {
        const dipper=[[-.69,.27],[-.45,.25],[-.21,.32],[.02,.34],[.48,.32],[.61,.45],[.18,.49],[.02,.34]];
        stitch(dipper,.007);
        for (const [a,t] of dipper.slice(0,-1)) add(ell(clothAt(a,t,.042),.019,.018,.014,6,4),stone,capeW);
      } else {
        for (const k of [-1,1]) {
          const path = (pts,r=.009) => stitch(pts.map(([a,t])=>[k*a,t]),r);
          path([[0,.27],[.26,.36],[0,.46]],.011);
          switch (mark) {
            case 'bagua': case 'halo':
              path([[0,.19],[.25,.19],[.58,.29],[.58,.43],[.25,.54],[0,.54]]);
              if (mark==='bagua') path([[.37,.32],[.37,.40]]);
              else path([[.11,.59],[0,.66]]);
              break;
            case 'plumes': case 'wings':
              path([[.18,.31],[.52,.27],[.84,.19],[.67,.34],[.27,.43],[0,.55]],.011);
              path([[.66,.36],[.55,.46],[.24,.51],[0,.63]]);
              if(mark==='plumes') path([[.41,.49],[.22,.61],[0,.72]]);
              break;
            case 'flags': case 'banner': case 'tassel':
              path([[0,.18],[.48,.28],[.48,.47],[.18,.55],[0,.50]],.012);
              path([[.29,.52],[.29,mark==='flags' ? .61 : .69]]);
              if(mark==='tassel') path([[.17,.56],[.17,.72]]);
              break;
            case 'crown': case 'crest': case 'horns':
              path([[0,.17],[.28,.29],[.68,.21],[.44,.44],[0,.52]],.011);
              if(mark==='crown') path([[.41,.50],[0,.57]]);
              if(mark==='horns') path([[.68,.21],[.72,.15]]);
              break;
            default:
              path([[0,.19],[.38,.30],[.52,.36],[.27,.43],[0,.55]],.012);
              path([[.27,.43],[.84,.35],[.64,.47],[.31,.53],[0,.64]]);
          }
        }
        add(ell(clothAt(0,.36,.037), .033,.045,.016,8,5), stone, capeW);
      }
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
  // Keep the original headdress. The mark is embroidered on the cape.
  // The women's regalia are integrated into their hairstyles, armour and
  // embroidered hems. Keep their faces and hair clear of back standards.
  if (o.awake && !femaleHero) {
    const A = o.awakeLook || { metal: METALS.gold, mark: o.awake, dress: cuirass0(o) ? 'beast' : 'mantle', chest: 'sun' };
    // gold: his metal; gold2: the darker metal; jewel: his glowing stones; lac: his lacquer (FINISH, by colour)
    const gold = C(A.metal[0]), gold2 = C(A.metal[1]), jewel = C(A.metal[3] || A.metal[2]), lac = C(A.metal[4] || '#1a1414'), acc = C(o.awakeColor || o.capeColor || '#c8261d');
    const accL = acc.clone().lerp(C('#ffffff'), 0.3);
    const furC = C(A.metal === METALS.ivory ? '#ecd3a4' : '#95602f');
    const ct = torsoAt(cy + 0.17);
    // Lamellar lacing and the lacquered Y-shaped placket follow the fitted
    // cuirass, even across the deep curve of a heavy officer's abdomen.
    const front = trunk;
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
    const mz = torsoAt(cy + 0.04).rz + .064 + torsoAt(girth ? cy+.04 : cy).cz;
    switch (A.chest) {
      case 'mirror': // the heart-guard mirror
        onPlate(ell(V3(0, cy + 0.03, mz - 0.004), 0.1, 0.1, 0.014, sides(14), 4), gold2, 'chest');
        onPlate(ell(V3(0, cy + 0.03, mz + 0.004), 0.084, 0.084, 0.014, sides(14), 4), gold, 'chest');
        onPlate(ell(V3(0, cy + 0.03, mz + 0.014), 0.03, 0.03, 0.014, 8, 5), jewel, 'chest');
        break;
      case 'beast': { // a beast's face with a ring in its jaws
        onPlate(ell(V3(0, cy + 0.03, mz), 0.085, 0.075, 0.02, sides(12), 5), gold, 'chest');
        for (const sx of [-1, 1]) {
          onPlate(coneg(V3(sx * 0.06, cy + 0.1, mz - 0.004), 0.024, 0.05, 4, [0, 0, -sx * 0.4]), gold, 'chest');
          onPlate(ell(V3(sx * 0.03, cy + 0.05, mz + 0.017), 0.014, 0.01, 0.008, 6, 4), jewel, 'chest');
        }
        const g = new THREE.TorusGeometry(0.03, 0.008, 4, sides(12));
        g.translate(0, cy - 0.025, mz + 0.022);
        onPlate(g, gold2, 'chest');
        break;
      }
      case 'knot': // four rings of cord tied in a knot, and two tassels hanging from it
        for (const [dx, dy] of [[-0.025, 0], [0.025, 0], [0, 0.025], [0, -0.025]]) {
          const g = new THREE.TorusGeometry(0.028, 0.008, 4, sides(10));
          g.translate(dx, cy + 0.04 + dy, mz + 0.008);
          onPlate(g, acc, 'chest');
        }
        onPlate(ell(V3(0, cy + 0.04, mz + 0.016), 0.02, 0.02, 0.012, 8, 5), jewel, 'chest');
        for (const sx of [-1, 1]) onPlate(seg(V3(sx * 0.02, cy - 0.0, mz + 0.01), V3(sx * 0.035, cy - 0.14, mz + 0.02), 0.012, 0.004, 4), acc, ['chest', 'spine']);
        break;
      case 'sun':
      default: // a jewel set in a sun
        onPlate(ell(V3(0, cy + 0.04, mz), 0.068, 0.068, 0.012, sides(12), 4), gold, 'chest');
        onPlate(ell(V3(0, cy + 0.04, mz + 0.012), 0.032, 0.032, 0.016, 8, 5), jewel, 'chest');
        for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; onPlate(coneg(V3(Math.cos(an) * 0.085, cy + 0.04 + Math.sin(an) * 0.085, mz), 0.014, 0.045, 4, [0, 0, an - Math.PI / 2]), gold, 'chest'); }
    }
    if (cuirass0(o)) { // the beast's face on his belt (吞腰): brow horns, glowing eyes, a ring in its jaws
      const by = J.hips.y + 0.06, bz = beltFront + 0.075;
      onPlate(ell(V3(0, by + 0.005, bz), 0.075, 0.062, 0.02, sides(12), 5), gold, 'hips');
      for (const sx of [-1, 1]) {
        onPlate(coneg(V3(sx * 0.05, by + 0.06, bz - 0.004), 0.018, 0.045, 4, [0, 0, -sx * 0.5]), gold2, 'hips');
        onPlate(ell(V3(sx * 0.026, by + 0.022, bz + 0.016), 0.012, 0.009, 0.008, 6, 4), jewel, 'hips');
      }
      const g = new THREE.TorusGeometry(0.026, 0.007, 4, sides(12));
      g.translate(0, by - 0.035, bz + 0.016);
      onPlate(g, gold2, 'hips');
    }
    // a band of metal at the hem of the skirt
    if (girth) add(loft([skirtSection(hemY-.004,.012),skirtSection(hemY+.03,.012)],16),gold,skirtW);
    else add(loft([{ y: hemY - 0.004, rx: W(0.219), rz: 0.194, cz: 0 }, { y: hemY + 0.03, rx: W(0.217), rz: 0.192, cz: 0 }], sides(16)), gold, skirtW);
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
// Girth determines the abdomen and lower face. Power adds mass high
// on the chest and arms. The table is resolved once, never during a frame.
function stoutBuild(girth, power) {
  return {
    girth, power, mass:.58+.7*girth,
    hip:1.27+.57*girth, shoulder:1.43+.54*girth+.16*power,
    frame:1.22+.32*girth+.21*power, arm:1.35+.45*girth+.37*power,
    leg:1.21+.39*girth+.15*power, cheek:1.13+.28*girth+.05*power,
  };
}
const FIT = {
  male:    { hip: 1,    shoulder: 1,    frame: 1,    arm: 1,    leg: 1,    cheek: 1,    mass: 0 },
  female:  { hip: .95,  shoulder: .82,  frame: .86,  arm: .82,  leg: .89,  cheek: .97,  mass: 0 },
  armoredWoman: { hip: .94,  shoulder: .86,  frame: .88,  arm: .88,  leg: .91,  cheek: .96,  mass: 0 },
  slim:    { hip: .9,   shoulder: .91,  frame: .91,  arm: .9,   leg: .93,  cheek: .95,  mass: 0 },
  large:   { hip: 1.21, shoulder: 1.33, frame: 1.28, arm: 1.38, leg: 1.22, cheek: 1.09, mass: .12 },
  broad:   { hip: 1.11, shoulder: 1.17, frame: 1.15, arm: 1.18, leg: 1.1,  cheek: 1.05, mass: .07 },
  stout:    stoutBuild(.22,.08),
  stocky:   stoutBuild(.36,.55),
  portly:   stoutBuild(.46,.12),
  heavy:    stoutBuild(.62,.3),
  round:    stoutBuild(.73,.09),
  massive:  stoutBuild(.79,.55),
  xuChu:    stoutBuild(.94,1),
  dongZhuo: stoutBuild(1,.2),
};
const SITTERS = {};
function fitCast(names, traits) {
  for (const id of names.split(' ')) SITTERS[id] = { ...SITTERS[id], ...traits };
}
// Cast by portrait, so changes of class, chapter, mount and equipment
// cannot quietly return a heavy officer to an athletic body.
fitCast('gongdu huangzu caohong mizhu kongrong penghu', {build:'stout'});
fitCast('zhangfei niujin zhanghu dongxi zhanyan futong qinqi lvkuang', {build:'stocky'});
fitCast('dingfei mifang jiaochu xingzhen zhangshiping liyi', {build:'portly'});
fitCast('xingdaorong fanneng yanyu zulang menke3 denglong zhaolei caobao', {build:'heavy'});
fitCast('weixu yuanshu hanxuan zerong duyou liuzhang zhaofan liudai', {build:'round'});
fitCast('zhangliang chunyuqiong mengyou menghuo leibo caozhen xuzhao', {build:'massive'});
fitCast('dongzhuo', {build:'dongZhuo'});
fitCast('xuchu', {build:'xuChu'});
export function heavyFit(gen) {
  const fit=FIT[SITTERS[gen.id]?.build || gen.look?.body];
  return fit?.girth ? fit : null;
}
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

// Chronicle additions. Bind these to identity so a disguise, appointment or
// a different troop class cannot change an officer's age or physique.
fitCast('chenwu dingfeng wujing zhuguang liuyao guohuai zhangying zhoushan zhangren dengxian wangping haozhao', {build:'broad'});
fitCast('zumao yangren panzhang taishici guanxing zhangbao2 leitong hande wangshuang shamoke yanbaihu', {build:'large'});
fitCast('liufeng simashi zhugejun liuqi feiyi zhuzhi zhaozi yiji yangyi jiangwan liucong sunquan_boy tongzi', {build:'slim'});
fitCast('zhangzhao zhugejin kanze zhaozi dengzhi wanglang xingzhen yangxiu maliang zhanghong zhangshiping wangyun jiangwan liuyan feishi guilan', {helm:'scholar'});
fitCast('jiangqin chensheng', {wrap:'#353038',beard:'moustache'});
fitCast('zumao wujing sunben lugong zhangying xueli panzhang zhuran dingfeng wuban zoujing', {helm:'plume',plume:'#a42c24'});
fitCast('zumao', {cape:true,capeColor:'#97221b',helmColor:'#715034',beard:'short'});
fitCast('xusheng chenwu mazhong', {helm:'bandana',wrap:'#972027'});
fitCast('chenwu leitong menke3 qinqi futong lvkuang wangshuang', {beard:'wild',fierce:true});
fitCast('lingtong', {helm:'topknot',hair:'#643220',beard:'none',wrap:'#663326'});
fitCast('dongxi', {helm:'bandana',wrap:'#693337',beard:'full',bigEyes:true});
fitCast('dingfeng', {helm:'helm',helmColor:'#625044',beard:'full'});
fitCast('caozhen', {helm:'horned',helmColor:'#6c5234',beard:'goatee'});
fitCast('guanxing', {helm:'plume',helmColor:'#567962',plume:'#238157',beard:'none',cape:true,capeColor:'#19623f'});
fitCast('zhangbao2 fengxi', {helm:'bandana',wrap:'#1b6a42',fierce:true});
fitCast('zhangnan wuban liufeng zhangyi2 zhaolei', {helm:'plume',plume:'#217352',cape:true,capeColor:'#205338'});
fitCast('zhaolei', {beard:'full',helmColor:'#4d6f4c'});
fitCast('zhangren dengxian', {helm:'horned',helmColor:'#614e3e',wrap:'#564231',fierce:true});
fitCast('lengbao caiyang', {helm:'plume',plume:'#dad8cd',helmColor:'#a3a4a5',beard:'none'});
fitCast('caiyang', {hair:'#ac9983',beard:'goatee',fierce:true});
fitCast('wangshuang', {helm:'horned',armor:'#3d3938',cape:true,capeColor:'#58452e'});
fitCast('wangping', {helm:'helm',helmColor:'#58514b',beard:'full',cape:true,capeColor:'#214537'});
fitCast('zhangni sufei chenying', {helm:'bandana',wrap:'#ede4cd',beard:'moustache'});
fitCast('chenying', {beard:'goatee'});
fitCast('xiejing zhuling xiahoushang hanying mengtan xiahoucun zhuguang guohuai', {helm:'plume',plume:'#324784',helmColor:'#586680'});
fitCast('zhanghong zhugejin kuailiang wanglang luzhi simahui', {hair:'#bdb0a1',beard:'long'});
fitCast('maliang', {helm:'crown',hair:'#d3cec0',beard:'none',robe:'#684266',sash:'#ece2c9'});
fitCast('zhangzhao', {hair:'#b5a496',beard:'long',robe:'#402b42',capColor:'#35242a',sash:'#8a3843'});
fitCast('zhanghong', {capColor:'#917d65',robe:'#614030',sash:'#e4cdb2'});
fitCast('zhugejin', {capColor:'#271d24',robe:'#663c39',sash:'#c9ad8c'});
fitCast('zhuzhi yiji liuyan', {capColor:'#35433e',robe:'#305343'});
fitCast('yuji yanyan chengji guohuai caobao yanbaihu', {hair:'#b4a795'});
fitCast('yuji', {helm:'hood',robe:'#cabca9',beard:'long',armorStyle:'robe',longRobe:true});
fitCast('shamoke', {helm:'tribal',wrap:'#806135',plume:'#53a198',robe:'#553627',skin:'#a06338',beard:'full'});
fitCast('chengyuanzhi dengmao bianxi yanyu', {helm:'turban',wrap:'#ba8121'});
fitCast('xuzhao', {helm:'shaved',shaved:true,skin:'#9b633f',beard:'full'});
fitCast('panjun', {helm:'bandana',wrap:'#34593b',hair:'#a69b8a',beard:'long'});
fitCast('fanneng zerong duyou', {helm:'crown',robe:'#6c4a21',armor:'#80704f'});
fitCast('miheng zhangsong zhugejun', {helm:'topknot',armorStyle:'robe',longRobe:true});
fitCast('liuqi', {helm:'topknot',beard:'none',robe:'#c0cbd5',sash:'#606d83',armorStyle:'robe',longRobe:true});
fitCast('simashi simazhao', {armor:'#6e685f',cape:true,capeColor:'#c6bda9',trim:'#d6b870'});
fitCast('sunquan_boy tongzi', {beard:'none',helm:'topknot',bigEyes:true,armorStyle:'robe',longRobe:true});

// The seven court women and elders in the expanded story cast.
fitCast('wuguotai ladyxu mifuren ganfuren caifuren jiangmu', {body:'female',armorStyle:'robe',longRobe:true});
fitCast('wuguotai', {style:'coronet',hair:'#726360',robe:'#754052',trim:'#edbf64',stone:'#b96896'});
fitCast('ladyxu', {style:'comb',hair:'#24191d',robe:'#83526f',trim:'#e7dcd8',stone:'#cdc6ef'});
fitCast('mifuren', {style:'peony',hair:'#362227',robe:'#83556c',trim:'#d8d0cd',stone:'#e1dbf6'});
fitCast('ganfuren', {style:'orchid',hair:'#2a1b18',robe:'#59887b',trim:'#efba75',stone:'#ffc17d'});
fitCast('caifuren', {style:'coronet',hair:'#291a18',robe:'#245a5b',trim:'#e8b158',stone:'#6fd3bb'});
fitCast('xumu', {body:'female',style:'onyx',tail:.39,hair:'#acafb3',robe:'#494253',armor:'#4f4b53',trim:'#c8bfbb',stone:'#cdc9df'});
fitCast('jiangmu', {style:'sun',hair:'#9c9288',robe:'#755d69',trim:'#b88c56',stone:'#cd987d'});

// Familiar faces with individual regalia.
fitCast('lubu', {build:'large',cape:true,helm:'pheasant',helmColor:'#211923',sash:'#a12023',lining:'#952626'});
fitCast('zhugeliang', {capColor:'#293b49',beard:'long',trim:'#af9566',lining:'#3b5672',robe2:'#d6e7ed'});
fitCast('simayi', {capColor:'#171829',beard:'goatee',robe:'#292340',sash:'#9788ab',lining:'#67557b'});
fitCast('luxun', {helm:'topknot',beard:'none',wrap:'#ab3432',lining:'#c68247'});
fitCast('chengong', {capColor:'#31232b',lining:'#381e2e'});
fitCast('lusu', {capColor:'#48372e',lining:'#65362c',robe:'#976347'});
fitCast('xunyu', {capColor:'#2b3547',robe:'#354673',lining:'#172239'});
fitCast('zhouyu', {lining:'#401c22',robe:'#a22e29',cape:true,capeColor:'#632123'});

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
  // Some chapters call a powerful build "big". Resolve it here so all
  // scenes use the same bone proportions, even under a class override.
  if (L.body === 'big' && !base.build) base.build='broad';
  const key=base.seed;
  const silk=['#bf9962','#e0c695','#874937','#45515d','#74462e','#3a685f'];
  if (base.body !== 'female') {
    base.lining ||= mixSrgb(base.robe, silk[(key>>>7)%silk.length], .68);
    base.sash ||= base.lining;
    base.capColor ||= mixSrgb('#18161c',base.robe,.32);
    base.robe2 = mixSrgb('#fff2d6',base.lining,.2);
    if (base.armorStyle==='robe') base.longRobe=true;
    base.armor=mixSrgb(base.armor,silk[(key>>>12)%silk.length],.1);
    base.helmColor=mixSrgb(base.helmColor,base.trim || '#c9a14a',.12+((key>>>9)%5)*.065);
  }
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
