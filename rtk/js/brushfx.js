// World-space brushwork. A whole fan of streamers is one mesh and one draw call.
// The centre lines are fixed in space, with the frayed edge flowing on the battle clock.
import * as THREE from 'three';

const tau = Math.PI * 2;
const vert = `
  attribute vec3 tangent3;
  attribute float width;
  attribute float phase;
  varying vec2 stroke;
  varying float seed;
  varying float clear;
  uniform float time;
  void main(){
    vec4 p = modelViewMatrix * vec4(position, 1.);
    vec3 dir = mat3(modelViewMatrix) * tangent3;
    vec2 across = vec2(-dir.y,dir.x);
    across /= max(.0001,length(across));
    float flow = sin(uv.x*15.+phase-time*10.) + .4*sin(uv.x*32.-time*13.);
    p.xy += across * width * (uv.y+.09*flow);
    gl_Position = projectionMatrix * p;
    clear = smoothstep(4., 17., -p.z); // (a streak that passes the lens must not white out the picture)
    stroke = uv;
    seed = phase;
  }`;
const frag = `
  varying vec2 stroke;
  varying float seed;
  varying float clear;
  uniform float time, fade;
  uniform vec3 pigment;
  void main(){
    float u = stroke.x;
    float v = stroke.y;
    float t = u * 26. - time * 14. + seed;
    float b = abs(v + .07*sin(t) + .03*sin(2.4*t+v));
    float fibre = .5+.5*sin(35.*v+1.2*sin(t)+.5*sin(2.3*t+v));
    float body = pow(max(0.,1.-b),1.9)*(.46+.5*fibre);
    float edge = 1.-smoothstep(.015,.13,b);
    float fine = .45*(1.-smoothstep(.01,.055,abs(b-.48-.12*sin(t*.43))));
    float a = (body+edge*.72+fine)*smoothstep(0.,.2,u)*(1.-smoothstep(.83,1.,u))*fade*clear;
    gl_FragColor = vec4(mix(pigment*1.35,vec3(1.,.97,.83),edge*.68),min(a,1.));
  }`;

// Each sample returns x, y, z and half-width. Varying the radius along the spine
// gives the streaks swept tips even when the camera looks straight down.
function streamers(color, count, segments, sample) {
  const pos = [], tan = [], st = [], widths = [], phases = [], index = [];
  for (let j = 0; j < count; j++) {
    const row = [];
    for (let i = 0; i <= segments; i++) row.push(sample(i / segments, j));
    for (let i = 0; i <= segments; i++) {
      const [x,y,z,w] = row[i], a = row[Math.max(0,i-1)], b = row[Math.min(segments,i+1)];
      const n = pos.length / 3;
      for (const side of [-1,1]) {
        pos.push(x,y,z); tan.push(b[0]-a[0], b[1]-a[1], b[2]-a[2]);
        widths.push(w); phases.push(j * 2.4); st.push(i/segments,side);
      }
      if (i) index.push(n-2,n-1,n,n-1,n+1,n);
    }
  }
  const mesh = new THREE.BufferGeometry();
  for (const [name, values, n] of [['position',pos,3],['tangent3',tan,3],['uv',st,2],['width',widths,1],['phase',phases,1]]) {
    mesh.setAttribute(name,new THREE.Float32BufferAttribute(values,n));
  }
  mesh.setIndex(index);
  const m = new THREE.ShaderMaterial({
    vertexShader:vert, fragmentShader:frag,
    uniforms:{ pigment:{value:new THREE.Color(color)}, time:{value:0}, fade:{value:0} },
    transparent:true, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, depthWrite:false
  });
  m.forceSinglePass = true;
  const obj = new THREE.Mesh(mesh,m);
  obj.renderOrder = 12;
  obj.frustumCulled = false;
  return obj;
}

export function flow(obj, seconds, opacity) {
  const u = obj.material.uniforms;
  u.time.value = seconds;
  u.fade.value = opacity;
}

// A rising helix, or a set of hooked streams curling inwards to close a ward.
export function fountain(fx, x, z, height, radius, color, life, close = 0, count = 7) {
  const g = streamers(color, count, 24, (u, j) => {
    const phase = j * tau/count;
    const a = phase + u*(close ? 1.45 : 2.9+.43*j)+.25*Math.cos(10*u+j);
    const r = radius * (close ? 1-.7*u*u*u : .13+j%3*.37+.2*Math.sin(8*u+phase));
    const w = (close ? .62 : Math.min(2,.16+radius*.44)) * Math.sin(u*Math.PI)**.55;
    return [r*Math.cos(a),height*u*(.84+.16*Math.sin(j*2.4)),r*Math.sin(a),w];
  });
  g.position.set(x,0,z);
  return fx.spawn(g,life,(k,o,dt,t) => {
    const r = close ? Math.min(1,(1-k)/(1-close)) : .65 + k;
    o.scale.set(r,Math.min(1,k*6),r);
    o.rotation.y = -k*(close ? 1.65 : 3.1);
    flow(o,t,close ? Math.min(.5,(1-k)*7) : .69*(1-k*k));
  });
}

export function piercingWind(fx, x,z,tx,tz,height,color,width,life) {
  const L = Math.hypot(tx-x,tz-z) || .1;
  const obj = streamers(color,7,28,(u,j) => {
    const a = j*tau/6 + u*9, r = j ? width*Math.sin(Math.PI*u)*(.45+.15*(j%3)) : 0;
    return [L*u,r*Math.cos(a),r*Math.sin(a),width*(j ? 0.21:.56)*Math.sin(Math.PI*u)**.44];
  });
  obj.position.set(x,height,z);
  obj.rotation.y = -Math.atan2(tz-z,tx-x);
  return fx.spawn(obj,life,(k,o,dt,t)=>{
    o.scale.x = Math.min(1,k*6+.15);
    o.rotation.x = k*3.8;
    flow(o,t,1-k*k);
  });
}

// A bowed front with curls peeling off the lip and trailing behind the impact point.
export function breaker(color,w,h) {
  return streamers(color,15,32,(u,j)=>{
    const f = 2*u-1, arch = Math.max(.001,1-f*f)**.65;
    const a = j*.65+Math.sin(14*u+j)*.42;
    return [w*f*.5, h*arch*(.56+.37*Math.sin(a)+.13*Math.cos(23*u+j*.4)),
      h*(.52*Math.cos(a)-f*f*1.15-j*.09), h*arch*(j%3 ? 0.11:.24)];
  });
}

export function wake(color, radius, length = 4) {
  return streamers(color,5,20,(u,j)=>{
    const a = j*tau/5+u*(3.1+.49*j), r = radius*(.53+.25*u+.23*Math.sin(j+8*u));
    return [r*Math.cos(a),r*Math.sin(a), (u-1)*radius*length, radius*(.18+.055*(j%3))*Math.sin(u*Math.PI)];
  });
}

// One shared atlas. Only the spirits' faces use pigment, the bodies follow the
// actual 3D spline. Project the tangent onto the camera plane to avoid mirroring
// the face as the camera changes sides.
const atlas = typeof document === 'undefined' ? null : new THREE.TextureLoader().load(new URL('../assets/art/spirits.webp',import.meta.url).href);
if (atlas) atlas.colorSpace = THREE.SRGBColorSpace;
const quadrants = {dragon:0, beast:1, bird:2, horse:3};
const masks = new Map();
function mask(index, reverse) {
  const id = index*2 + Number(reverse);
  if (!masks.has(id)) {
    const tex = atlas.clone();
    tex.repeat.set(reverse ? -.488 : .488, .488);
    tex.offset.set((index%2)*.5 + (reverse ? 0.494:.006), (index < 2 ? .5 : 0)+.006);
    masks.set(id,tex);
  }
  return masks.get(id);
}

// side: which way it will cross the screen, -1 left or 1 right (battle.js crosses); 0 lets it judge by the camera as it is.
export function spiritFace(kind, color, size, side = 0) {
  const index = quadrants[kind];
  if (!atlas || index == null) return null;
  const mat = new THREE.SpriteMaterial({map:mask(index,false), color:new THREE.Color(color).lerp(new THREE.Color(0xfff6d7),.23).multiplyScalar(1.32),
    depthWrite:false, transparent:true, opacity:0, toneMapped:false});
  const face = new THREE.Sprite(mat);
  // Sprite quads share their geometry globally.
  face.userData.keepGeo = true;
  face.renderOrder = 13;
  face.scale.setScalar(size);
  const dir = new THREE.Vector3();
  let left = null;
  if (side) { left = side<0; mat.map = mask(index,left); }
  face.onBeforeRender = (renderer,scene,camera) => {
    dir.setFromMatrixColumn(face.parent.matrixWorld,2).transformDirection(camera.matrixWorldInverse);
    // it turns to face the other way only when it has plainly turned round (flying at or from the lens it keeps its side)
    if (left===null || !side && (dir.x<0)!==left && Math.abs(dir.x)>.42) { left = dir.x<0; mat.map = mask(index,left); }
    mat.rotation = Math.atan2(dir.y,Math.max(.28,Math.abs(dir.x))) * (mat.map.repeat.x<0?-1:1) * .69;
  };
  return face;
}

// The stampede advances at the same speed as the hit checks. Keep the three
// apparitions staggered in depth so the herd reads from the side of the field.
export function herd(fx,x,z,ux,uz,len,lanes,color,side = 0) {
  if (!atlas) return;
  const pack = new THREE.Group(), riders = [];
  for (const flank of [-1,1,0]) {
    const mount = new THREE.Group(), face = spiritFace('horse',color,flank ? 3.5 : 4.7,side);
    const mist = wake(color,flank ? 0.85:1.1,6);
    mount.add(mist,face);
    pack.add(mount); riders.push({mount,face,mist,flank});
  }
  pack.position.set(x,0,z);
  pack.rotation.y = Math.atan2(ux,uz);
  fx.spawn(pack,len*.065/1.7+.15,(k,o,dt,t)=>{
    const alpha = Math.min(1,k*9,(1-k)*6);
    for (const {mount,face,mist,flank} of riders) {
      const stride = t*20 + flank*2;
      mount.position.set(flank*lanes*1.32, 2.4+.32*Math.sin(stride), 3+t*1.7/.065-Math.abs(flank)*(3.9+flank*1.35));
      mount.rotation.x = .1*Math.cos(stride);
      face.material.opacity = alpha*(flank ? .55 : .91);
      flow(mist,t,.58*alpha);
    }
  });
}

// Sections of a spectral relic from point to pommel. A faceted, tinted ridge,
// dark fuller and bright cutting edges read even over sunlit ground. One mesh.
const sword = [[0,0],[.11,.7],[.64,.83],[.69,1.1],[.72,.8],[.73,2.45],[.76,1.65],[.78,.33],[.94,.29],[.965,.63],[1,0]];
const profiles = {
  sword,
  spear: [[0,0],[.23,1.05],[.29,.6],[.32,.28],[.34,.62],[.38,.26],[.92,.21],[.95,.38],[1,0]],
  glaive: [[0,0,-1.6],[.08,.65,-.85],[.2,1.22,.04],[.27,1.28,.34],[.31,.96,.25],[.35,.72,.18],[.38,.24],[.39,.56],[.42,.22],[.95,.21],[1,0]],
  axe: [[0,0],[.08,.4],[.13,2.75],[.22,2.98],[.31,2.7],[.27,1.45],[.28,.28],[.34,.58],[.36,.25],[.94,.23],[1,0]],
  hammer: [[0,0],[.07,.76],[.09,2.4],[.15,2.9],[.25,2.7],[.28,1.17],[.31,.54],[.36,.7],[.38,.3],[.94,.22],[1,0]],
  mace: [[0,0],[.05,.61],[.14,1.6],[.17,2.18],[.2,1.7],[.27,1.1],[.29,.55],[.33,.66],[.35,.23],[.92,.21],[1,0]],
  pillar: [[0,0],[.18,1.83],[.28,1.18],[.32,1.4],[.68,.64],[.74,1.36],[1,0]],
  halberd: [[0,0],[.21,.8],[.24,.27],[.26,.7],[.29,.3],[.31,.91],[.34,.24],[.97,.21],[1,0]]
};
export function relic(shape,len,color) {
  const points = [], colors = [], indices = [];
  const tint = new THREE.Color(color), gold = new THREE.Color(0xffd688);
  function blade(rows, side = 1) {
    const start = points.length/3;
    const section = [[-1,0,1],[-.78,.48,.55],[-.23,.84,.13],[0,1,.94],[.23,.84,.22],[.78,.48,.58],[1,0,1],[.78,-.48,.51],[.23,-.84,.16],[0,-1,.94],[-.23,-.84,.22],[-.78,-.48,.64]];
    const n = section.length;
    rows.forEach(([y,w,x=0],i)=>{
      const metal = shape==='sword' && y>=.73 ? gold : tint;
      section.forEach(([u,z,brightness],j)=>{
        const tone = metal.clone().multiplyScalar(brightness*1.3);
        if (brightness>.9) tone.lerp(gold,.6).multiplyScalar(1.48);
        const s = Math.min(1,len/9);
        points.push((u*w+x)*side*s,y*len,z*Math.min(.42,w*.6)*s);
        colors.push(...tone.toArray());
        if (i) {
          const a = start + (i-1)*n+j, b = start+(i-1)*n+(j+1)%n;
          indices.push(a,b,a+n,b,b+n,a+n);
        }
      });
    });
  }
  blade(profiles[shape] || sword);
  if (shape==='halberd') for (const side of [-1,1]) blade([[.06,0,1.72],[.17,.45,1.69],[.23,.52,1.37],[.27,.73,.76],[.29,.04,.18]],side);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  const material = new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false});
  material.forceSinglePass = true;
  const bladeMesh = new THREE.Mesh(geometry,material);
  bladeMesh.renderOrder = 11;
  return bladeMesh;
}

export function descend(fx,x,z,color,shape,len,fall,stay,onImpact,lean=0) {
  const blade = relic(shape,len*(shape==='sword'?1.32:1.1),color);
  const silk = streamers(color,5,32,(u,j)=>{
    const a = u*9+j*tau/5, r = Math.sin(u*Math.PI)*2+.23;
    return [r*Math.sin(a),u*len*1.2,r*Math.cos(a),.57*Math.sin(Math.PI*u)];
  });
  blade.add(silk);
  blade.position.set(x,45,z);
  blade.rotation.z = lean;
  let hit = false;
  const depth = shape==='sword'?3.5:1.5;
  return fx.spawn(blade,fall+stay,(k,o,dt,t)=>{
    const f = Math.max(0,(t-fall)/stay);
    o.rotation.y = .24 + .63*Math.cos(6*k);
    o.position.y = 45-(45+depth)*Math.min(1,t/fall)**2-f*f*len*.55;
    o.material.opacity = .99*(1-f)**1.32;
    silk.rotation.y = -t*5;
    flow(silk,t,.62*(1-f));
    if (!hit && t>=fall) {
      hit = true;
      onImpact?.();
      fx.sparks(x,.6,z,12,[1,.75,.39],11);
    }
  });
}

// Static branches, two short pulses. Rebuilding a bolt from random segments
// every frame makes the silhouette jitter in slow motion.
export function forkedBolt(fx, points, color) {
  const end = points.length-1;
  const bolt = streamers(color,6,end,(u,j) => {
    if (!j) {
      const p = points[Math.round(u*end)];
      return [p.x,p.y,p.z,.34+.15*u];
    }
    const p = points[Math.floor(end*(.07+j*.14))];
    const a = j*2.4 + .36*Math.sin(u*37+j);
    const r = u*(2+j*.59);
    return [p.x+r*Math.cos(a),p.y*(1-u*.68)+.2*Math.sin(u*40),p.z+r*Math.sin(a),.18*(1-u)];
  });
  return fx.spawn(bolt,.32,(k,o,dt,t)=>flow(o,t,(1-k)*(.9+.45*Math.cos(k*13))));
}

// An officer's flourish follows the real model and the cut-in's clock. Its
// shape is selected by the movement: a low sweep, a gathered spiral, a fan.
export function flourish(fx,G,gen,color,style) {
  const turn = style==='flurry' || style==='crescent' || style==='heaven';
  const arch = style==='volley' || style==='feint';
  const phase = [...gen.id].reduce((n,c)=>n+c.charCodeAt(0),0)%19;
  const count = turn?3:arch?5:4;
  const s = G.gm.mounted?1.22:1;
  const obj = streamers(color,count,26,(u,j)=>{
    const lobe = Math.sin(Math.PI*u);
    const a = j*tau/count + u*(turn?3.7:arch?1.28:2.3)+phase*.33;
    const r = s*(turn ? 1.2+1.2*lobe : arch ? 2.7*(1-u)+.38 : 1.25+.72*Math.cos(u*3.8));
    const y = turn ? .9+.47*Math.cos(a+phase) : arch ? 1+Math.sin(u*2.7)*2 : .1+2.6*u;
    return [r*Math.cos(a),y*s,r*Math.sin(a),.22*lobe];
  });
  fx.spawn(obj,1.04,(k,o,dt,t)=>{
    o.position.set(G.x,G.y||0,G.z);
    o.rotation.y = (turn?1:-1)*k*(3.1+.03*phase);
    o.scale.setScalar(1.25-.62*k*k);
    flow(o,t,.74*Math.sin(Math.PI*k));
  },true);
}

// Folded petals rotate around their own axes in a rising vortex. One batch,
// regardless of how many petals are caught in the wind.
export function petals(fx,x,z,color,scale=1) {
  const base = new THREE.BufferGeometry();
  base.setAttribute('position',new THREE.Float32BufferAttribute([
    0,-.29,0, -.16,-.02,.06, -.11,.17,.1, 0,.12,.06, .12,.19,.11, .17,.01,.05, 0,0,0
  ],3));
  base.setIndex([6,0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0]);
  const mat = new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false});
  mat.forceSinglePass = true;
  const m = new THREE.InstancedMesh(base,mat,58);
  m.frustumCulled = false;
  m.position.set(x,.1,z);
  const t = new THREE.Object3D(), light = new THREE.Color(0xfff4de);
  for (let j=0;j<m.count;j++) m.setColorAt(j,new THREE.Color(color).lerp(light,(j%7)*.13));
  // Release instance attributes when the owning FX disposes the geometry.
  base.addEventListener('dispose',()=>m.dispose());
  fx.spawn(m,1.8,(k,o,dt,time)=>{
    mat.opacity = Math.min(1,k*7,(1-k)*4);
    for (let i=0;i<o.count;i++) {
      const a = i*2.4+time*(2.4+i%4*.41), r = scale*(.6+(i%11)*.37+2.8*k);
      t.position.set(Math.cos(a)*r,k*(8+i%8)-k*k*7+.55*Math.sin(i+time*4),Math.sin(a)*r);
      t.rotation.set(a*2.2,a-i*3,a*.61);
      t.scale.setScalar(scale*(.69+(i%5)*.25));
      t.updateMatrix();
      o.setMatrixAt(i,t.matrix);
    }
    o.instanceMatrix.needsUpdate = true;
  });
}
