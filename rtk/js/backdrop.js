// What stands behind a field battle: the country the armies are fighting over. A battle on the road to a pass is
// fought under its cliffs, one by a ford beside the river, one near farmland among the fields, and so on.
// Everything is built from a few plain solids merged into one mesh (one draw call) and sits beyond the far edge
// of the field, so it never touches the fighting.
import * as THREE from 'three';

const rand = (a, b) => a + Math.random() * (b - a);

// many coloured solids gathered into one geometry
export class Mass {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.idx = []; this.n = 0; this.m4 = new THREE.Matrix4(); this.n3 = new THREE.Matrix3(); this.v = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.s = new THREE.Vector3(); }
  // geo is consumed; placed at (x, y, z), turned by ry (and rx, rz), scaled by (sx, sy, sz); col is [r, g, b]
  add(geo, x, y, z, col, { ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
    this.m4.compose(this.v.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz)), this.s.set(sx, sy, sz));
    this.n3.getNormalMatrix(this.m4);
    const g = geo.index ? geo.toNonIndexed() : geo; // flat faces: every triangle keeps its own corners
    g.computeVertexNormals();
    const p = g.attributes.position, nn = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      this.v.fromBufferAttribute(p, i).applyMatrix4(this.m4); this.pos.push(this.v.x, this.v.y, this.v.z);
      this.v.fromBufferAttribute(nn, i).applyMatrix3(this.n3).normalize(); this.nor.push(this.v.x, this.v.y, this.v.z);
      this.col.push(col[0], col[1], col[2]);
    }
    this.n += p.count;
    if (g !== geo) g.dispose();
    geo.dispose();
    return this;
  }
  box(w, h, d, x, y, z, col, o) { return this.add(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, col, o); }
  cone(r, h, sides, x, y, z, col, o) { return this.add(new THREE.ConeGeometry(r, h, sides), x, y + h / 2, z, col, o); }
  drum(r, h, sides, x, y, z, col, o) { return this.add(new THREE.CylinderGeometry(r, r, h, sides), x, y + h / 2, z, col, o); }
  rock(x, y, z, col, o) { return this.add(new THREE.DodecahedronGeometry(1, 0), x, y, z, col, o); }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.nor), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.col), 3));
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
}
export const tint = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

const STONE = [0.47, 0.44, 0.4], EARTH = [0.5, 0.41, 0.3], THATCH = [0.56, 0.46, 0.25], TILE = [0.2, 0.2, 0.22], CLOTH = [0.8, 0.75, 0.62], WOOD = [0.38, 0.27, 0.17];

// Each builder fills the mass (and may add meshes of its own to the group) and returns the ground it takes up:
// trees inside those boxes are taken away (keep = the share that stay).
const BUILD = {
  // a mountain pass: rock walls closing in from both sides, the road running out through the gap
  pass(M, hz) {
    const ROCK = [0.5, 0.45, 0.38];
    for (const side of [-1, 1]) {
      // two ridges: a near one stepping up away from the road, and a higher one behind it
      for (let row = 0; row < 2; row++) for (let i = 0; i < 24; i++) {
        const x = side * (30 + row * 10 + i * 12.5 + rand(-4, 4));
        const h = Math.min(30, 7 + i * 1.5) * (row ? 1.7 : 1) * rand(0.8, 1.2);
        M.rock(x, h * 0.22, -hz - 52 - row * 40 - rand(0, 12), tint(ROCK, rand(0.74, 1.05) * (row ? 0.9 : 1)), { sx: rand(8, 13), sy: h, sz: rand(8, 13), ry: rand(0, 6), rx: rand(-0.15, 0.15), rz: rand(-0.2, 0.2) });
      }
      // scree at the foot of the walls
      for (let i = 0; i < 26; i++) M.rock(side * rand(22, 220), rand(0.2, 0.9), -hz - rand(30, 46), tint(ROCK, rand(0.7, 1)), { sx: rand(1, 3.4), sy: rand(0.8, 2.4), sz: rand(1, 3), ry: rand(0, 6), rx: rand(0, 3) });
    }
    return [{ x0: -360, x1: 360, z0: -hz - 125, z1: -hz - 28, keep: 0.05 }];
  },
  // a river crossing: water along the far side, sand banks, a jetty and ferry boats
  river(M, hz, G, own) {
    const zc = -hz - 46, w = 44;
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1100, w), new THREE.MeshStandardMaterial({ color: 0x4b7386, roughness: 0.12, metalness: 0.35, envMapIntensity: 2.2 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, 0.06, zc); water.receiveShadow = true;
    G.add(water); own.push(water.geometry, water.material);
    const SAND = [0.66, 0.6, 0.45];
    for (const s of [-1, 1]) for (let i = 0; i < 26; i++) M.box(rand(36, 60), 0.12, rand(5, 9), -520 + i * 42 + rand(-8, 8), -0.02, zc + s * (w / 2 + rand(0, 2.5)), tint(SAND, rand(0.9, 1.06)), { ry: rand(-0.05, 0.05) });
    // the landing: a jetty, mooring posts, flat ferries
    M.box(3.4, 0.5, 15, 8, 0.25, zc + w / 2 - 5, WOOD);
    for (const pz of [0, 5, 10]) for (const px of [-1.9, 1.9]) M.box(0.4, 2.2, 0.4, 8 + px, 0, zc + w / 2 - 10 + pz, tint(WOOD, 0.8));
    for (const [bx, bz, ry] of [[15, zc + 12, 0.2], [-12, zc + 6, -0.5], [44, zc - 8, 1.2], [-70, zc - 2, 0.1]]) {
      M.box(7.5, 0.7, 2.6, bx, 0.05, bz, tint(WOOD, 1.1), { ry });
      M.box(0.18, 4.4, 0.18, bx, 0.5, bz, tint(WOOD, 0.7));
    }
    // reeds along the near bank
    for (let i = 0; i < 90; i++) M.cone(0.16, rand(1.2, 2.4), 3, rand(-260, 260), 0, zc + w / 2 + rand(-1.5, 2.5), [rand(0.32, 0.45), rand(0.46, 0.56), 0.2]);
    return [{ x0: -600, x1: 600, z0: zc - w / 2 - 9, z1: zc + w / 2 + 10, keep: 0 }];
  },
  // an army's camp: rows of tents behind a stake wall, a command tent, cooking fires
  camp(M, hz, G, own) {
    const z0 = -hz - 12;
    for (let x = -84; x <= 84; x += 1.25) if (Math.abs(x) > 6) M.cone(0.26, rand(2.3, 2.9), 4, x, 0, z0 + rand(-0.15, 0.15), tint(WOOD, rand(0.8, 1.15)));
    for (const s of [-1, 1]) { M.box(1, 6.5, 1, s * 6.6, 0, z0, WOOD); M.box(2.6, 0.5, 2.6, s * 6.6, 6.5, z0, tint(WOOD, 0.8)); }
    for (let r = 0; r < 3; r++) for (let x = -72; x <= 72; x += 12) {
      if (r === 1 && Math.abs(x) < 10) continue;
      const tx = x + rand(-2, 2), tz = z0 - 9 - r * 11 + rand(-1.5, 1.5), k = rand(0.85, 1.1);
      M.cone(3.3, 3.5, 6, tx, 0, tz, tint(CLOTH, k), { ry: rand(0, 1) });
      M.box(0.14, 1.0, 0.14, tx, 3.3, tz, WOOD);
    }
    // the commander's tent
    M.drum(5.6, 2.6, 10, 0, 0, z0 - 20, tint(CLOTH, 1.05));
    M.cone(6.6, 3.6, 10, 0, 2.6, z0 - 20, [0.62, 0.16, 0.13]);
    M.box(0.2, 3.2, 0.2, 0, 6.0, z0 - 20, WOOD);
    // weapon racks, crates and carts
    for (let i = 0; i < 16; i++) M.box(rand(1.2, 2.6), rand(0.8, 1.5), rand(1.2, 2), rand(-78, 78), 0, z0 - rand(3, 34), tint(WOOD, rand(0.8, 1.2)), { ry: rand(0, 3) });
    // fires: bright enough to bloom, so they read at dusk and in rain
    const fg = new THREE.IcosahedronGeometry(0.55, 0), fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.3, 0.3), toneMapped: false });
    const fires = new THREE.InstancedMesh(fg, fm, 7);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 7; i++) {
      const fx = -66 + i * 22 + rand(-3, 3), fz = z0 - 14.5 + rand(-1, 1);
      fires.setMatrixAt(i, m4.makeTranslation(fx, 0.5, fz));
      for (let k = 0; k < 5; k++) M.rock(fx + Math.cos(k * 1.26) * 0.9, 0.12, fz + Math.sin(k * 1.26) * 0.9, tint(STONE, 0.7), { sx: 0.3, sy: 0.25, sz: 0.3 });
    }
    G.add(fires); own.push(fg, fm);
    return [{ x0: -92, x1: 92, z0: z0 - 40, z1: z0 + 4, keep: 0 }];
  },
  // farmland: a patchwork of crops, a hamlet and its haystacks (granary: the great grain stores instead)
  fields(M, hz, G, own, granary) {
    const CROPS = [[0.8, 0.67, 0.28], [0.42, 0.56, 0.24], [0.56, 0.63, 0.28], [0.47, 0.37, 0.25], [0.74, 0.6, 0.24]];
    for (let r = 0; r < 4; r++) {
      let x = -230 + rand(0, 14);
      const z = -hz - 18 - r * 24, d = rand(17, 21);
      while (x < 230) {
        const w = rand(22, 44);
        const c = CROPS[Math.floor(rand(0, CROPS.length))];
        if (Math.random() < 0.86) M.box(w - 2.4, c[0] > 0.7 ? 0.55 : c[1] > 0.5 ? 0.3 : 0.06, d, x + w / 2, 0, z + rand(-1, 1), tint(c, rand(0.9, 1.08)));
        x += w;
      }
    }
    const hut = (x, z, k = 1) => {
      const ry = rand(-0.4, 0.4);
      M.box(5.2 * k, 2.8 * k, 4 * k, x, 0, z, tint(EARTH, rand(0.95, 1.15)), { ry });
      M.cone(4.6 * k, 2.5 * k, 4, x, 2.8 * k, z, tint(THATCH, rand(0.85, 1.05)), { ry: ry + Math.PI / 4, sx: 1.05, sz: 0.85 });
    };
    if (granary) {
      // the grain stores: tall round bins under thatch, behind a low wall
      for (let i = 0; i < 9; i++) {
        const x = -64 + i * 16 + rand(-1.5, 1.5), z = -hz - 26 - (i % 2) * 13, r = rand(4.2, 5.2), h = rand(6.5, 8.5);
        M.drum(r, h, 10, x, 0, z, tint(EARTH, rand(1.05, 1.25)));
        M.cone(r * 1.25, r * 0.85, 10, x, h, z, tint(THATCH, rand(0.85, 1.05)));
        M.drum(r * 1.04, 0.5, 10, x, 0, z, tint(STONE, 0.9));
      }
      for (let x = -80; x <= 80; x += 8) if (Math.abs(x) > 8) M.box(7.6, 2.2, 1.1, x, 0, -hz - 13, tint(EARTH, rand(0.9, 1.05)));
      for (let i = 0; i < 12; i++) M.box(rand(1.4, 2.4), rand(0.9, 1.4), rand(1.2, 2), rand(-70, 70), 0, -hz - rand(15, 20), tint(THATCH, rand(0.8, 1.1)), { ry: rand(0, 3) });
    } else {
      for (let i = 0; i < 9; i++) hut(-34 + (i % 5) * 15 + rand(-3, 3) + (i > 4 ? 70 : 0) * (i % 2 ? 1 : -1), -hz - 24 - rand(0, 26), rand(0.9, 1.15));
    }
    for (let i = 0; i < 26; i++) { const k = rand(0.8, 1.3); M.cone(1.5 * k, 2.2 * k, 7, rand(-200, 200), 0, -hz - rand(12, 96), tint(THATCH, rand(1, 1.25))); }
    return [{ x0: -240, x1: 240, z0: -hz - 104, z1: -hz - 7, keep: 0.1 }];
  },
  granary(M, hz, G, own) { return BUILD.fields(M, hz, G, own, true); },
  // the walls of a town a little way off: battlements, towers, the gatehouse, roofs showing above
  walls(M, hz, G, own, big) {
    const z = -hz - 92, H = big ? 15 : 12, L = big ? 190 : 150, WALL = [0.6, 0.55, 0.47];
    M.box(L * 2, H, 6, 0, 0, z, WALL);
    M.box(L * 2 + 4, 2.4, 9, 0, 0, z, tint(WALL, 0.82)); // the footing
    for (let x = -L + 1.5; x < L; x += 3.6) M.box(1.9, 1.5, 1.2, x, H, z + 2.4, tint(WALL, 0.95));
    const roof = (x, y, zz, r, h, c = TILE) => M.cone(r, h, 4, x, y, zz, c, { ry: Math.PI / 4 });
    for (let x = -L; x <= L + 1; x += L / 3.5) {
      if (Math.abs(x) < 20) continue;
      M.box(10, H + 6, 10, x, 0, z + 1, tint(WALL, 0.93));
      M.box(11.4, 0.7, 11.4, x, H + 6, z + 1, tint(WOOD, 0.9));
      roof(x, H + 6.7, z + 1, 9.6, 4.2);
    }
    // gatehouse: a dark arch under a two-storey tower
    M.box(26, H + 5, 12, 0, 0, z + 2, tint(WALL, 0.9));
    M.box(8, 9.5, 1, 0, 0, z + 8.1, [0.12, 0.1, 0.09]);
    M.box(21, 5.4, 9.5, 0, H + 5, z + 2, [0.5, 0.2, 0.15]);
    M.box(28, 0.8, 15, 0, H + 10.4, z + 2, tint(WOOD, 0.8));
    roof(0, H + 11.2, z + 2, 15.5, 4.6);
    M.box(13, 3.8, 6.6, 0, H + 13.4, z + 2, [0.5, 0.2, 0.15]);
    roof(0, H + 17.2, z + 2, 10.5, 4.2);
    // the town behind: halls and a pagoda, only their roofs clear the wall
    for (let i = 0; i < (big ? 16 : 9); i++) {
      const x = rand(-L + 16, L - 16), zz = z - rand(16, 60), h = H + rand(-1, big ? 9 : 5), w = rand(9, 17);
      M.box(w, h, w * 0.7, x, 0, zz, [0.55, 0.3, 0.22]);
      roof(x, h, zz, w * 0.85, rand(3.4, 5));
    }
    if (big) { let y = 0; for (let k = 0; k < 4; k++) { const w = 13 - k * 2.2, h = k ? 4.4 : H + 6; M.box(w, h, w, 62, y, z - 34, [0.52, 0.22, 0.16]); y += h; roof(62, y, z - 34, w * 0.98, 2.4); y += 0.9; } }
    return [{ x0: -L - 14, x1: L + 14, z0: z - 70, z1: z + 16, keep: 0 }];
  },
  metro(M, hz, G, own) { return BUILD.walls(M, hz, G, own, true); },
  // the northern fleet at its moorings (Wulin, 208): great warships side by side on the Yangzi, bow to stern, the
  // chains between them. `burning`: the night of the east wind, every deck alight and the sails gone to cinders.
  fleet(M, hz, G, own, burning = false) {
    const zc = -hz - 50, w = 70;
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1100, w), new THREE.MeshStandardMaterial({ color: burning ? 0x3a3a44 : 0x46697a, roughness: 0.1, metalness: 0.4, envMapIntensity: 2.2 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, 0.06, zc); water.receiveShadow = true;
    G.add(water); own.push(water.geometry, water.material);
    const SAND = [0.62, 0.57, 0.44], HULL = burning ? [0.2, 0.15, 0.12] : [0.36, 0.24, 0.15], SAIL = burning ? [0.16, 0.13, 0.11] : [0.84, 0.78, 0.62];
    for (let i = 0; i < 26; i++) M.box(rand(36, 60), 0.12, rand(5, 9), -520 + i * 42 + rand(-8, 8), -0.02, zc + w / 2 + rand(0, 2.5), tint(SAND, rand(0.9, 1.06)));
    const flames = [];
    // two rows of ships, the near row closer and larger; the chains run between neighbours in a row
    for (const [row, zr, k] of [[0, zc + 14, 1], [1, zc - 12, 0.85]]) {
      let prev = null;
      for (let i = 0; i < 13; i++) {
        const x = -192 + i * 32 + row * 16 + rand(-2, 2), L = 22 * k, B = 6.4 * k, ry = rand(-0.04, 0.04);
        // hull, raised stern castle and bow, deck house with its roof, a rail of shields
        M.box(L, 2.6 * k, B, x, 0, zr, tint(HULL, rand(0.9, 1.1)), { ry });
        M.box(L * 0.24, 3.2 * k, B * 0.95, x - L * 0.38, 2.6 * k, zr, tint(HULL, 1.15), { ry });
        M.box(L * 0.14, 1.6 * k, B * 0.8, x + L * 0.43, 2.6 * k, zr, tint(HULL, 1.05), { ry });
        M.box(L * 0.3, 2.8 * k, B * 0.6, x - L * 0.02, 2.6 * k, zr, tint(WOOD, burning ? 0.5 : 1.15), { ry });
        M.cone(L * 0.24, 1.6 * k, 4, x - L * 0.02, 5.4 * k, zr, burning ? [0.12, 0.1, 0.09] : TILE, { ry: Math.PI / 4 + ry, sz: 0.6 });
        for (let j = 0; j < 7; j++) M.box(1.4 * k, 1 * k, 0.3, x - L * 0.3 + j * L * 0.09, 2.6 * k, zr + B / 2, burning ? [0.18, 0.12, 0.1] : [0.55, 0.16, 0.12]);
        // two masts with square sails (burnt: a few ragged strips)
        for (const mx of [-0.16, 0.2]) {
          const h = (mx < 0 ? 17 : 14) * k;
          M.box(0.45, h, 0.45, x + L * mx, 2.6 * k, zr, tint(WOOD, 0.8), { ry });
          if (!burning) M.box(0.25, h * 0.55, B * 1.25, x + L * mx + 0.4, 2.6 * k + h * 0.38, zr, tint(SAIL, rand(0.92, 1.05)), { ry });
          else if (Math.random() < 0.6) M.box(0.25, h * rand(0.15, 0.3), B * rand(0.4, 0.8), x + L * mx + 0.4, 2.6 * k + h * 0.6, zr + rand(-1, 1), SAIL, { ry });
          flames.push([x + L * mx, 2.6 * k + h * rand(0.3, 0.8), zr, rand(1, 1.8) * k]);
        }
        flames.push([x - L * 0.38, 6 * k, zr, rand(1.6, 2.6) * k], [x + rand(-L / 3, L / 3), 3 * k, zr + rand(-1, 1), rand(1.2, 2.2) * k]);
        // the chains: three heavy links bridge the gap to the ship before (the boards Pang Tong said to lay over them)
        if (prev !== null) {
          const gx0 = prev + L / 2, gx1 = x - L / 2, n = Math.max(2, Math.round((gx1 - gx0) / 1.4));
          for (const dz of [-B * 0.3, B * 0.3]) for (let c = 0; c < n; c++) M.box(1.1, 0.35, 0.5, gx0 + (c + 0.5) * (gx1 - gx0) / n, 1.9 * k, zr + dz, [0.18, 0.18, 0.2], { ry: c % 2 ? 0.6 : -0.6 });
          M.box(gx1 - gx0, 0.3, B * 0.5, (gx0 + gx1) / 2, 2.3 * k, zr, tint(WOOD, burning ? 0.5 : 0.95));
        }
        prev = x;
      }
    }
    if (burning) {
      // the fire: bright enough to bloom against the night, on every ship and drifting on the water between
      for (let i = 0; i < 16; i++) flames.push([rand(-220, 220), 0.6, zc + rand(-28, 28), rand(0.8, 1.6)]);
      const fg = new THREE.IcosahedronGeometry(1, 0), fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 1.2, 0.25), toneMapped: false });
      const fires = new THREE.InstancedMesh(fg, fm, flames.length);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3();
      flames.forEach(([x, y, z, r], i) => fires.setMatrixAt(i, m4.compose(v.set(x, y, z), q, sc.set(r, r * 1.8, r))));
      G.add(fires); own.push(fg, fm);
    }
    return [{ x0: -600, x1: 600, z0: zc - w / 2 - 9, z1: zc + w / 2 + 10, keep: 0 }];
  },
  fleetfire(M, hz, G, own) { return BUILD.fleet(M, hz, G, own, true); },
  // Battles on the water (js/naval.js) are fought on the river itself: what shows is the far bank. Under the red
  // cliffs, the south bank of the Yangzi: sandstone walls dropping into the water, trees along the top, and a
  // fleet moored at either end. The fields' trees are all taken away (the river covers them).
  redcliffs(M, hz, G, own, burning = false) {
    const W = -1.1, zc = -hz - 46, RED = [0.58, 0.27, 0.17], RED2 = [0.46, 0.2, 0.13], PINE = [0.16, 0.25, 0.15];
    for (let i = 0; i < 46; i++) {
      const x = -300 + i * 13 + rand(-4, 4), h = rand(14, 30) * (Math.abs(x) < 120 ? 1 : 0.8);
      M.rock(x, W + h * 0.42, zc - rand(0, 10), tint(i % 3 ? RED : RED2, rand(0.82, 1.1)), { sx: rand(7, 11), sy: h, sz: rand(6, 10), ry: rand(0, 6), rx: rand(-0.08, 0.08) });
      if (Math.random() < 0.8) M.cone(rand(2, 3.6), rand(5, 9), 6, x + rand(-3, 3), W + h * 0.85, zc - rand(2, 10), tint(PINE, rand(0.8, 1.2)));
      if (Math.random() < 0.45) M.rock(x + rand(-6, 6), W + 0.3, zc + rand(3, 9), tint(RED2, rand(0.55, 0.8)), { sx: rand(2, 7), sy: rand(1, 3.5), sz: rand(2, 5), ry: rand(0, 6) }); // fallen sandstone at the foot
    }
    // a second, higher ridge behind, fading into the haze
    for (let i = 0; i < 22; i++) M.rock(-320 + i * 30 + rand(-8, 8), W + 14, zc - 60 - rand(0, 30), tint([0.4, 0.33, 0.3], rand(0.85, 1.05)), { sx: rand(22, 34), sy: rand(30, 52), sz: rand(18, 26), ry: rand(0, 6) });
    const HULL = burning ? [0.18, 0.13, 0.1] : [0.34, 0.23, 0.15], SAIL = [0.82, 0.76, 0.6];
    const flames = [];
    for (const end of [-1, 1]) for (let i = 0; i < 9; i++) {
      const x = end * (150 + i * 24 + rand(-4, 4)), z = zc + 18 + rand(-4, 6), L = rand(16, 22), B = L * 0.3;
      M.box(L, 2.4, B, x, W - 1, z, tint(HULL, rand(0.9, 1.1)));
      M.box(L * 0.26, 3, B * 0.9, x - L * 0.36, W + 1.4, z, tint(HULL, 1.15));
      M.box(0.4, 13, 0.4, x, W + 1.4, z, tint(HULL, 0.8));
      if (!burning) M.box(0.2, 7, L * 0.32, x + 0.4, W + 5, z, tint(SAIL, rand(0.9, 1.05)), { ry: Math.PI / 2 });
      else flames.push([x, W + rand(2, 7), z, rand(1.4, 2.4)], [x - L * 0.36, W + 4.5, z, rand(1.6, 2.6)]);
    }
    if (burning) {
      for (let i = 0; i < 18; i++) flames.push([rand(-260, 260), W + 0.6, zc + 22 + rand(-6, 10), rand(0.8, 1.6)]);
      const fg = new THREE.IcosahedronGeometry(1, 0), fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 1.2, 0.25), toneMapped: false });
      const fires = new THREE.InstancedMesh(fg, fm, flames.length);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3();
      flames.forEach(([x, y, z, r], i) => fires.setMatrixAt(i, m4.compose(v.set(x, y, z), q, sc.set(r, r * 1.8, r))));
      G.add(fires); own.push(fg, fm);
    }
    return [{ x0: -1e4, x1: 1e4, z0: -1e4, z1: 1e4, keep: 0 }];
  },
  redcliffsfire(M, hz, G, own) { return BUILD.redcliffs(M, hz, G, own, true); },
  // The plain at Fan under the Han river in flood: hilltops standing out of it like islands, the crowns of drowned
  // trees, the roofs of a drowned village, and far off the walls of Fan with the water at their foot.
  floodplain(M, hz) {
    const W = -1.1, zc = -hz - 40, HILL = [0.36, 0.4, 0.26], MUD = [0.45, 0.4, 0.3], TREE = [0.2, 0.3, 0.16];
    for (let i = 0; i < 14; i++) {
      const x = -280 + i * 42 + rand(-12, 12), r = rand(14, 26);
      M.rock(x, W - 2, zc - rand(10, 60), tint(HILL, rand(0.85, 1.1)), { sx: r, sy: rand(6, 14), sz: r * 0.8, ry: rand(0, 6) });
      M.rock(x + rand(-8, 8), W - 0.2, zc - rand(0, 50) + 12, tint(MUD, rand(0.85, 1.05)), { sx: rand(4, 8), sy: 1, sz: rand(3, 6), ry: rand(0, 6) });
    }
    for (let i = 0; i < 40; i++) M.cone(rand(1.6, 3), rand(3, 6), 6, rand(-260, 260), W - 0.4, zc + rand(-10, 30), tint(TREE, rand(0.8, 1.2)));
    for (let i = 0; i < 10; i++) {
      const x = rand(-180, 180), z = zc + rand(8, 26);
      M.box(6, 0.8, 4.5, x, W - 0.3, z, tint(STONE, 0.8));
      M.cone(4.6, 1.8, 4, x, W + 0.4, z, tint(TILE, rand(0.9, 1.2)), { ry: Math.PI / 4, sz: 0.75 });
    }
    // the walls of Fan, far off, the river at their foot
    const zw = zc - 70;
    M.box(240, 12, 7, 0, W - 1, zw, tint(STONE, 0.95));
    for (let i = 0; i < 14; i++) M.box(4, 2.2, 7.4, -117 + i * 18, W + 11, zw, tint(STONE, 1.05));
    M.box(20, 9, 12, 0, W + 11, zw + 1, tint([0.45, 0.16, 0.1], 1));
    M.cone(15, 5, 4, 0, W + 20, zw + 1, TILE, { ry: Math.PI / 4, sz: 0.55 });
    return [{ x0: -1e4, x1: 1e4, z0: -1e4, z1: 1e4, keep: 0 }];
  },
};

export const PLACES = Object.keys(BUILD);
// which backdrop a place of this role gives a battle fought near it
export const PLACE_OF = { gate: 'pass', ford: 'river', camp: 'camp', granary: 'granary', farm: 'fields', village: 'fields', metro: 'metro', city: 'walls', market: 'walls', barracks: 'walls', port: 'fleet' };
// of the two ends of a road, the one whose country is the more distinctive names the ground
const RANK = ['fleet', 'pass', 'river', 'camp', 'granary', 'fields', 'metro', 'walls']; // (redcliffs and floodplain are for battles on the water alone)
export function placeFor(...roles) {
  const got = roles.map((r) => PLACE_OF[r]).filter(Boolean);
  got.sort((a, b) => RANK.indexOf(a) - RANK.indexOf(b));
  return got[0] || null;
}

// hz: half the depth of the field. Returns null for an unknown place.
export function buildBackdrop(place, hz) {
  const fn = BUILD[place];
  if (!fn) return null;
  const G = new THREE.Group(), M = new Mass(), own = [];
  const clear = fn(M, hz, G, own);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  const mesh = M.mesh(mat);
  G.add(mesh);
  own.push(mesh.geometry, mat);
  return { group: G, clear, place, tris: M.n / 3, dispose() { for (const d of own) d.dispose(); } };
}
