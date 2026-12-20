// 南蠻 · shared war elephant. +Z is forward. The herd and an officer's mount
// sample the same motion and seat track. Nothing here runs per animal per tick.
import * as THREE from 'three';

const { sin, cos, PI } = Math, tau = 2 * PI;
const sat = x => Math.min(1, Math.max(0,x));
const smooth = x => sat(x)**2 * (3-2*sat(x));
export const STRIDE = 2.85;
let herd;

export function bakeElephant() {
  if (herd) return herd;
  const P = [], C = [], mask = [], near = [], far = [], groups = [];
  const hide = '#777984', brow = '#595962', gold = '#f1bf62', brass = '#ae6731', belt = '#482628';
  // Each continuous strip has its own crease, skin weights and distant
  // tessellation. Keep the outermost rings at both levels of detail.
  function strip(joint, rows, n, point, color, lod = 2, wrap = true, reverse = false) {
    const start = mask.length, width = wrap ? n : n+1;
    const c = new THREE.Color(typeof color === 'string' ? color : '#ffffff');
    for (let r=0; r<rows; r++) for (let i=0; i<width; i++) {
      const u = i/n, p = point(r, u * tau, u);
      P.push(p[0],p[1],p[2]);
      const light = p[3] ?? 1;
      C.push(c.r*light, c.g*light, c.b*light);
      mask.push(typeof color === 'number' ? color*light : -1);
    }
    groups.push({ joint, start, end: mask.length, width });
    function index(out, step) {
      const skip = out===far && rows>=5 ? 2 : 1;
      for (let r=0; r<rows-1; r+=skip) for (let i=0; i<n; i+=step) {
        const a = start+r*width+i, b = start+r*width+Math.min(n,i+step)%width;
        const advance = width*Math.min(rows-1-r,skip);
        if (reverse) out.push(a,a+advance,b,b,a+advance,b+advance);
        else out.push(a,b,a+advance,b,b+advance,a+advance);
      }
    }
    index(near,1);
    if (lod) index(far,lod);
  }
  const loft = (joint, rings, n, col, lod, x=0) => strip(joint,rings.length,n,(i,t)=>{
    const [z,y,w,h] = rings[i];
    return [x+w*cos(t), y+h*sin(t), z, .86+.19*sin(t)];
  },col,lod);
  function bead(joint,x,y,z,w,h,d,col,lod=0,n=6) {
    loft(joint,[-1,-.65,.05,.73,1].map(k=>{
      const q = Math.sqrt(1-k*k);
      return [z+d*k,y,w*q,h*q];
    }), n,col,lod,x);
  }
  loft('body',[[-1.86,2.14,.04,.04],[-1.72,2.1,.59,.64],[-1.4,2.08,.88,.94],
    [-.97,2.04,1,1.06],[-.26,2.01,1.09,1.08],[.42,2.06,1.04,1.05],
    [.89,2.12,.96,1.04],[1.24,2.14,.77,.83],[1.53,2.27,.43,.47]],14,hide);
  loft('head',[[.86,2.46,.36,.39],[1.17,2.42,.7,.73],[1.54,2.44,.79,.87],
    [1.8,2.42,.69,.86],[2.03,2.48,.5,.67],[2.2,2.5,.31,.43],[2.27,2.5,.05,.22]],12,'#868590');
  for (const side of [-1,1]) {
    for (const front of [false,true]) {
      const leg={side,front}, x=side*.56, z=front?.9:-1.05;
      const rings=[[0,.284,0],[.11,.338,0],[.24,.31,0],[.47,.264,-.028],
        [.77,.313,front?-.07:-.1],[1.13,.343,front?.01:.09],[1.62,.447,.02],[2.17,.415,0]];
      strip(leg,rings.length,10,(r,t)=>{
        const [y,w,d]=rings[r];
        return [x+w*cos(t),y,z+d-w*1.07*sin(t), .7+.34*y/2 + (r===2?.12:0)];
      },hide);
      // Broad foot pads with a pale scalloped toe line.
      for (const k of [-1,0,1]) bead(leg,x+.164*k,.094,z+.315-.05*k*k,.078,.078,.047,'#c7afa0');
      for (const j of [0,1]) strip(leg,2,10,(r,t)=>[x+.294*cos(t),.296+j*.085+r*.07,z-.012-.317*sin(t)],j?gold:belt,0);
    }
    // A curved fan with a folded rim. Closed back so the flap reads from behind.
    const ear={side,ear:true};
    const outline=[[.58,3.02],[.78,3.18],[1.09,3.14],[1.34,2.91],[1.4,2.64],[1.29,2.39],
      [1.23,2.19],[1,1.93],[.84,1.89],[.75,2.13],[.62,2.32],[.52,2.73]];
    strip(ear,5,12,(r,t,u)=>{
      const [a,b]=outline[Math.round(u*12)], k=[0,.75,1,.82,0][r];
      const x=.89+k*(a-.89);
      return [side*x,2.6+k*(b-2.6),1.61-(x-.65)*.59+[.04,.12,.18,.01,-.11][r]+.048*k*sin(3*t),
        [1.1,.92,1.35,.71,.63][r]];
    },'#77646a',2,true,side<0);
    bead('head',side*.547,2.55,1.984,.109,.081,.075,'#252029',2,8);
    bead('head',side*.573,2.568,2.04,.036,.033,.035,'#ffde94');
    bead('head',side*.54,2.669,1.964,.14,.071,.11,brow);
    // Swept ivory, with ferrules following the root of each tusk.
    const tusk=[[1.81,2.05,.335,.164],[2.08,1.949,.38,.145],[2.27,1.91,.415,.126],
      [2.55,1.908,.486,.094],[2.835,1.992,.537,.061],[3.04,2.14,.556,.03],[3.19,2.322,.543,.002]];
    strip('head',tusk.length,8,(r,t)=>{
      const [z,y,x,w]=tusk[r], a=.25-r*.186;
      return [side*x+w*cos(t),y+w*sin(t)*cos(a),z+w*sin(t)*sin(a)];
    },'#fff1c9');
    loft('head',[[1.922,2.014,.19,.185],[2.09,1.957,.16,.168]],8,brass,0,.373*side);
    loft('head',[[2.053,1.97,.173,.18],[2.113,1.953,.17,.17]],8,gold,2,.373*side);
  }
  // Vertices are in the local frame of each link. Integrate the centre line
  // first in pose() so curling the tip doesn't stretch the end of the trunk.
  strip('trunk',17,10,(r,t)=>{
    if (r === 16) return [0,15,0,.25];
    const w=(.316-.208*(r/15)**.61)*(r===15?1.23:1);
    return [w*cos(t),r,w*sin(t), .88+.09*(r%2)];
  },hide);
  strip('tail',7,6,(r,t)=>{
    const w=[.068,.059,.048,.046,.074,.093,.001][r];
    return [w*cos(t),2.58-r*.277,-1.71-.085*r+w*sin(t),r>3?.35:.77];
  },brow);
  // Draped caparison, not a flat panel. The ends follow the slope of the rump.
  function rug(rows, cloth, offset) {
    strip('body',rows.length,16,(r,t,u)=>{
      const a=(u-.5)*3.87, z=rows[r], h=Math.abs(z), edge=sin(a)**8;
      return [(1.164-h*h*.099+offset)*sin(a),2.085+(1.199+offset)*cos(a)-.138*edge*cos(z*6.28),z];
    },cloth,2,false,true);
  }
  rug([-1.27,-1.06,-.8,-.52,-.26,0,.26,.52,.8],1.04,0);
  for (const z of [-1.23,.69]) {
    rug([z,z+.085],belt,.008);
    rug([z+.022,z+.067],gold,.016);
  }
  for (const side of [-1,1]) {
    for (const [a,b,c] of [[.80,1,brass],[.848,.941,gold]]) {
      strip('body',2,9,(r,t,u)=>{
        const z=-1.27+u*2.07;
        return [side*(1.167-z*z*.099-(r?b:a)*.066+(c===gold?.012:0)),2.14-(r?b:a)*.557-.122*cos(z*6.28),z];
      },c,c===gold?0:2,false,side<0);
    }
    for (const [x,h,w,c] of [[1.17,.303,.25,gold],[1.19,.219,.173,belt],[1.21,.12,.098,gold]]) {
      strip('body',2,4,(r,t)=>[side*(x+.027*r),2.094+(1-r)*h*cos(t),-.193+(1-r)*w*sin(t)],c,c===belt?0:1,true,side<0);
    }
  }
  loft('body',[[-.73,3.218,.03,.03],[-.56,3.219,.5,.18],[-.31,3.16,.52,.148],
    [.25,3.153,.51,.135],[.55,3.207,.435,.158],[.62,3.21,.08,.04]],10,belt);
  // The broad back needs a raised, narrow seat and stirrup ledges.
  // The saddle tree and the rider move with the same point on the spine.
  loft('body',[[-.57,3.45,.18,.26],[-.49,3.48,.32,.29],[-.29,3.41,.298,.25],
    [.19,3.415,.284,.234],[.38,3.46,.28,.265],[.44,3.48,.1,.2]],10,'#64312a');
  for(const side of [-1,1]) {
    for (let i=0; i<2; i++) {
      strip('body',2,7,(r,t,u)=>{
        const z=1.32*u-.74;
        return [side*(.618+i*.012),3.226+.295*z*z+(i?.14+.049*r:.195*r),z];
      },i?gold:belt,i?0:2,false,side>0);
    }
    for(const z of [-.698,.552]) {
      bead('body',.603*side,3.45,z,.069,.11,.069,gold);
    }
  }
  // Close the crosspieces under the two brass finials, even at the far LOD.
  for(const z of [-.698,.552]) {
    for(const r of [0,1]) strip('body',2,10,(j,t)=>[
      j? .61 : -.61, 3.305+r*.128+.105*cos(t), z+.066*sin(t)
    ],r?brass:belt,r?2:0);
  }
  // Embroidered brow cloth, brass piping and central lozenge.
  function crest(rows,col,offset) {
    strip('head',rows.length,10,(r,t,u)=>{
      const [z,y,w]=rows[r], k=2*u-1;
      return [k*w,y-.19*k*k*w+offset,z-.58*k*k*w+offset];
    },col,2,false,true);
  }
  const crown=[[1.18,3.184,.49],[1.53,3.36,.546],[1.82,3.344,.59],[2.09,3.154,.595],[2.243,2.936,.55],[2.316,2.604,.03]];
  crest(crown,1.14,0);
  crest([[2.221,2.992,.583],crown[4]],gold,.012);
  bead('head',0,2.96,2.251,.114,.159,.068,gold,2,8);
  bead('head',0,2.96,2.308,.062,.094,.04,'#ae2823');
  return herd = animate(P,C,mask,near,far,groups);
}

function animate(P, colors, mask, near, far, groups) {
  const geo = new THREE.BufferGeometry(), V = mask.length, W = 2048;
  geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('fmask',new THREE.Float32BufferAttribute(mask,1));
  geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(2*V),2));
  geo.setIndex(near);
  const table = {};
  let count=0;
  for (const [slot,frames,loop] of [['idle',14,true],['walk',20,true],['attack',14,false],['death',14,false]]) {
    table[slot]={row:count,frames,loop};
    count+=frames;
  }
  const H=Math.ceil(count*V/W), seats=new Float32Array(count*3);
  const pos=new Uint16Array(W*H*4), nor=new Uint16Array(pos.length), half=THREE.DataUtils.toHalfFloat;
  const out=geo.attributes.position.array;
  for (const slot in table) {
    const {row,frames,loop}=table[slot];
    for (let f=0; f<frames; f++) {
      const frame=row+f, t=f/(frames-(loop?0:1)), a=t*tau;
      const walk=slot==='walk'?1:0, rest=slot==='idle'?1:0;
      const fall=slot==='death'?smooth((t-.06)*1.3):0;
      const hit=slot==='attack'?smooth((t-.21)*4.4)*(1-smooth((t-.5)*2)):0;
      const brace=slot==='attack'?sin(PI*t)**2:0;
      const roll=.047*sin(a)*walk+.013*sin(a)*rest+.105*fall;
      const heave=.028*cos(a)*rest-.058*cos(2*a)*walk-.11*brace+.135*hit-1.03*fall;
      const lunge=.22*hit-.085*brace;
      const nod=.039*sin(a)*rest+.066*sin(2*a-.6)*walk+.28*brace-.572*hit+.42*fall;
      const pitch=cos(nod), tilt=sin(nod);
      const seat=frame*3;
      seats[seat]=1.84*roll; seats[seat+1]=3.655+heave; seats[seat+2]=lunge-.075;
      const links=[];
      let y0=2.49,z0=2;
      for(let r=0;r<16;r++) {
        const s=r/15;
        const angle=.51-.68*sin(PI*s)+2.26*s**5+.28*walk*sin(a-3*s)+.22*rest*sin(a-4*s)
          +hit*(.68+2.65*s)+fall*1.37;
        const c=cos(angle), b=sin(angle);
        links.push([.163*s*sin(a-2*s)*(rest+walk),y0,z0,c,b]);
        y0-=.143*c; z0+=.143*b;
      }
      for(const {joint:j,start,end,width} of groups) {
        // Four staggered contacts. The support foot travels back at exactly
        // the ground speed. On recovery, the knee folds before the toes lift.
        let reach=0,lift=0,knee=0;
        if(j.front!==undefined) {
          const cycle=(t+(j.side<0?.5:0)+(j.front?.75:0))%1;
          const swing=sat((cycle-.59)/.41);
          reach=walk*STRIDE*(.295-cycle+smooth(swing));
          lift=.32*walk*sin(PI*swing)**2;
          knee=(j.front?-.25:.29)*walk*sin(PI*swing);
        }
        for(let i=start; i<end; i++) {
          const m=i*3;
          let x=P[m],y=P[m+1],z=P[m+2];
          if(j.front!==undefined) {
            const foot=1-smooth((y-.24)/1.68), bend=sin(PI*foot);
            z+=foot*reach+bend*knee+(j.front?-1:1)*fall*(.37*foot+.26*bend);
            y+=foot*lift;
            x+=j.side*lift*.174;
          } else if(j==='tail') {
            const d=(2.58-y)*.6;
            x+=d*.37*sin(a-2*d)*(walk+rest);
            z-=d*(.19*walk+.44*fall);
          } else if(j!=='body') {
            if(j==='trunk') {
              const [cx,cy,cz,c,b]=links[Math.min(15,Math.floor((i-start)/width))];
              x+=cx; y=cy+b*z; z=cz+c*z;
            } else if(j.ear) {
              const flap=sin(2*a+j.side*.24)*.19*walk+sin(a)*.14*rest+.53*hit;
              const d=Math.max(0,Math.abs(x)-.63);
              z+=d*flap; x+=j.side*d*(.42*flap-.33*flap*flap);
            }
            const dy=y-2.32, dz=z-1.14;
            y=2.32+dy*pitch-dz*tilt;
            z=1.14+dy*tilt+dz*pitch;
          }
          const follow=smooth(y/1.65);
          out[m]=x+(y-1.46)*roll*follow;
          out[m+1]=Math.max(0,y+(heave-x*roll)*follow);
          out[m+2]=z+lunge*follow;
        }
      }
      geo.computeVertexNormals();
      const normal=geo.attributes.normal.array;
      for(let i=0; i<V; i++) {
        const k=4*(frame*V+i);
        for(let d=0; d<3; d++) {
          pos[k+d]=half(out[i*3+d]); nor[k+d]=half(normal[i*3+d]);
        }
      }
    }
  }
  out.set(P);
  geo.computeVertexNormals();
  const texture=data=>{
    const t=new THREE.DataTexture(data,W,H,THREE.RGBAFormat,THREE.HalfFloatType);
    t.minFilter=t.magFilter=THREE.NearestFilter; t.needsUpdate=true;
    return t;
  };
  return {geo,V,W,posTex:texture(pos),norTex:texture(nor),seats,table,distant:far};
}
