// Officer equipment is separate from the animation family (look.weapon).
// Old campaigns and saves use "fan" for the one-handed spellcasting stance.
// Only Kongming carries the actual white feather fan.
import * as THREE from 'three';

const implementsById = {
  simayi:'thunder', xunyu:'tablet', yueying:'crossbow', fazheng:'jian', zhouyu:'command',
  xiaoqiao:'blossom', daqiao:'lotus', luxun:'pennant', diaochan:'moon', caifuren:'ruyi',
  liru:'torch', tianfeng:'tablet', jushou:'baton', chengong:'torch', zhangbao:'storm',
  heyi:'pennant', zhangliang:'baton', yanpu:'ruyi', kongrong:'brush', jiaxu:'night',
  chengyu:'baton', chendeng:'pennant', kuaiyue:'scroll', xunyou:'scroll', liuye:'crossbow',
  guotu:'baton', xuyou:'scroll', lusu:'tablet', jianggan:'scroll', caozhi:'brush',
  louzibo:'gourd', yangxiu:'brush', jiangji:'tablet', huatuo:'gourd', zhangzhao:'tablet',
  zhanghong:'brush', wanglang:'scroll', zhugejin:'ruyi', yufan:'brush', maliang:'brush',
  kanze:'scroll', zhaozi:'tablet', xingzhen:'baton', dengzhi:'ruyi', jianyong:'gourd',
  zuofeng:'baton', sunqian:'tablet', huangquan:'pennant', yiji:'scroll', liucong:'jian',
  zhugejun:'brush', masu:'pennant',
};

export function armDesign(gen) {
  const id = gen.id, k = gen.look?.weapon || 'sword';
  if (id === 'jiling' && k==='glaive') return 'fork';
  if (id === 'dianwei' && k==='axe') return 'shortji';
  if (id === 'lubu') return 'skypiercer';
  if (id === 'zhugeliang') return 'whitefan';
  if (k === 'fan') return implementsById[id] || 'baton';
  if (k === 'halberd') return id === 'lulingqi' ? 'redmoon' : id === 'chenying' ? 'fork' : 'ji';
  if (k === 'spear') return id === 'zhangfei' ? 'serpent' : id === 'zhaoyun' ? 'dragonlance' : 'lance';
  if (k === 'glaive') return id === 'guanyu' ? 'greendragon' : 'yanyue';
  if (k === 'sword' || k === 'twin') {
    if (id === 'sunce') return 'shortji';
    if (id === 'sunjian') return 'guding';
    if (id === 'caocao') return 'yitian';
    return k === 'twin' ? 'paired' : 'jian';
  }
  return k;
}

// The coloured faces of a weapon share a single geometry and material. The
// edge, ridge and recessed web have their own normals on BOTH blade faces.
const V = (x,y,z=0) => new THREE.Vector3(x,y,z);
const metal = new THREE.MeshStandardMaterial({vertexColors:true,metalness:.49,roughness:.39});
const natural = new THREE.MeshStandardMaterial({vertexColors:true,metalness:.11,roughness:.65});
const edge = '#eef9ff', silver = '#9fb8c9', blue = '#4c627a', iron = '#293041', ebony = '#271c23';
const gold = '#dfaf60', brass = '#9b6c36', ivory = '#ffe4a2', jade = '#3cad92', red = '#bf312d';

function forge() {
  const pos=[], tint=[], idx=[], colors=new Map();
  const col = c => {
    if (!colors.has(c)) colors.set(c,new THREE.Color(c));
    return colors.get(c);
  };
  const face = (a,b,c,d,paint) => {
    const n=pos.length/3;
    for (const v of [a,b,c,d]) { pos.push(v.x,v.y,v.z); tint.push(...col(paint).toArray()); }
    idx.push(n,n+1,n+2,n,n+2,n+3);
  };
  // Rings around a local axis. Closed ends also support freestanding rivets.
  const rod = (a,b,r,s,paint,n=7) => {
    const dir=b.clone().sub(a).normalize();
    const u=V(0,0,1);
    if (Math.abs(dir.z)>.94) u.set(1,0,0);
    u.cross(dir).normalize();
    const v=dir.clone().cross(u), start=pos.length/3;
    for (let i=0;i<n;i++) {
      const t=i*2*Math.PI/n;
      const radial=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t));
      pos.push(...a.clone().addScaledVector(radial,r).toArray(),...b.clone().addScaledVector(radial,s).toArray());
      const color=col(paint);
      tint.push(...color.toArray(),...color.toArray());
      const j=start+2*i, k=start+2*((i+1)%n);
      idx.push(j,k,j+1,k,k+1,j+1);
      if(i>0 && i<n-1) idx.push(start,j+2,j,start+1,j+1,j+3);
    }
  };
  const shaft = (a,b,r,c,s=r,n=8) => rod(V(0,a),V(0,b),r,s,c,n);
  // Cross-sections from heel to tip [y, left, right, half thickness].
  // Counter-clockwise bevels close along both cutting edges.
  function blade(rows, facets, flip=1, depth=0) {
    for (const side of [-1,1]) {
      let prev;
      for (const [y,x0,x1,h] of rows) {
        const strip=facets.map(([t,k])=>V(flip*(x0+(x1-x0)*t),y,depth+side*h*k));
        if (prev) for (let i=1;i<strip.length;i++) {
          const paint=facets[i][2];
          if (side*flip>0) face(prev[i-1],prev[i],strip[i],strip[i-1],paint);
          else face(prev[i],prev[i-1],strip[i-1],strip[i],paint);
        }
        prev=strip;
      }
    }
  }
  function finish(name,soft) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const w=new THREE.Group();
    w.name=name;
    w.add(new THREE.Mesh(g,soft?natural:metal));
    return w;
  }
  return {rod,shaft,blade,face,finish};
}

const spine = [[0,0],[.16,.55,edge],[.5,1,blue],[.84,.55,silver],[1,0,edge]];
const etched = [[0,0],[.17,.78,blue],[.46,1,iron],[.49,1,gold],[.72,.75,blue],[1,0,edge]];
const leaf = [[0,0],[.47,1,blue],[1,0,edge]];

// 方天畫戟. Two open windows crossed by iron ties. The polished cutting edges
// are concave, with both horns sweeping OUT, away from the centre spear.
function skyPiercer(f,awake) {
  const {rod,shaft,blade}=f;
  const inlay=awake ? '#ffb46a' : '#be965d';
  shaft(-.94,1.61,.036,ebony,.042,10);
  shaft(-1.095,-.89,.001,silver,.051);
  for (const y of [-.91,-.34,.34,.95,1.29,1.43]) {
    shaft(y,y+.054,.047,iron);
    shaft(y+.012,y+.03,.049,inlay);
  }
  shaft(1.46,2.38,.055,iron,.048,10);
  shaft(1.44,1.57,.074,blue,.059);
  for (const y of [1.47,1.56,1.69,1.86,2.03,2.17,2.26]) {
    shaft(y,y+.039,.067,blue,.065);
    shaft(y+.011,y+.022,.071,inlay);
  }
  for (const d of [-1,1]) {
    for (const y of [1.724,1.993]) {
      rod(V(0,y),V(d*.292,y),.027,.022,silver,6);
      for(const x of [.084,.186,.226]) rod(V(d*x,y),V(d*(x+.023),y),.034,.034,inlay,6);
    }
    // The inner spine turns back into the two bridges. A deep web and a
    // narrow silver bevel catch different lights when the pole rolls.
    const rows=[];
    for(let i=-8;i<=8;i++){
      const t=i/8, k=Math.abs(t), y=1.86+.415*t;
      const outer=.319+.213*k*k;
      const inner=.179+.044*k*k+.308*Math.pow(k,4);
      rows.push([y,inner,outer,.043*(1-.94*Math.pow(k,4))]);
    }
    blade(rows,[[0,0],[.17,.85,blue],[.29,1,iron],[.34,1,inlay],[.63,.76,iron],[1,0,edge]],d);
  }
  blade([[2.29,-.043,.043,.035],[2.36,-.086,.086,.044],[2.54,-.064,.064,.036],[2.79,0,0,0]],spine);
  for (const d of [-1,1]) {
    rod(V(0,1.86,d*.04),V(0,1.86,d*.071),.073,.059,inlay,8);
    rod(V(0,1.86,d*.071),V(0,1.86,d*.096),.041,.012,awake?'#ff6532':'#941e1a',6);
  }
}

// Nine individual vanes. Each vane curves around a recessed ivory quill,
// from a jade ferrule to a separate, softly pointed tip.
function craneFeathers({rod,shaft,face}) {
  shaft(-.185,.13,.022,ebony,.029);
  shaft(-.19,-.14,.029,gold);
  shaft(.066,.164,.036,jade,.057);
  shaft(.125,.148,.056,gold);
  for(let i=-4;i<=4;i++) {
    const a=i*.176,len=.57-.006*i*i, z=.015-.003*i*i;
    const at=t=>V(Math.sin(a)*t,.114+Math.cos(a)*t,z*t);
    const c=at(.18), p=at(len);
    const rows=[[.055,.008],[.28,.035],[.62,.059],[.83,.046],[.96,.019],[1,0]];
    // Build in the feather's own frame before rotating it about the handle.
    const pt=(t,x,h)=>at(len*t).add(V(Math.cos(a)*x,-Math.sin(a)*x,h));
    for(const side of [-1,1])for(const d of [-1,1]){
      for(let k=1;k<rows.length;k++){
        const [t0,w0]=rows[k-1], [t1,w1]=rows[k];
        const a0=pt(t0,0,side*.012),a1=pt(t1,0,k===rows.length-1?0:side*.012);
        const b0=pt(t0,d*w0,0), b1=pt(t1,d*w1,0);
        const color=d>0 ? '#fff9e9' : '#cedfe5';
        if(d*side>0)face(a0,b0,b1,a1,color);else face(b0,a0,a1,b1,color);
      }
    }
    rod(V(0,.098),c,.007,.004,ivory,4);
    rod(c,p,.004,.0005,'#ead3a8',4);
  }
}

function polearm(f,kind,id,accent,seed) {
  const {rod,shaft,blade}=f;
  const green=kind==='greendragon', short=kind==='shortji', y=short ? .52:2.02;
  const colour=green?'#17533d':kind==='dragonlance'?'#5d90b8':kind==='serpent'?'#3d2923':ebony;
  const low=short?-.21:-.91;
  shaft(low,y+.12,.034,colour,.029);
  shaft(low-.1,low,.002,blue,.046,6);
  for(const t of [low,y-.23,y-.078,y+.022])shaft(t,t+.04,.046,accent);
  if(!short){
    for(const d of [-1,1]) {
      const x=.065+.014*(seed%4);
      rod(V(0,y-.05),V(x*d,y-.234,.065),.033,.025,green?gold:id==='zhaoyun'?edge:red,5);
      rod(V(x*d,y-.234,.065),V(x*d*.74,y-.36,.114),.025,.001,green?gold:id==='zhaoyun'?edge:red,5);
    }
  }
  if(kind==='yanyue'||green) {
    const size=green?1:.84;
    const rows=[[0,-.04,.06,.023],[.22,-.061,.151,.037],[.26,-.108,.21,.038],[.38,-.05,.272,.036],
      [.54,.024,.309,.029],[.69,.18,.339,.021],[.83,.319,.353,.012],[.945,.377,.377,0]];
    blade(rows.map(([t,l,r,h])=>[y+t*size,l*size,r*size,h]),etched);
    shaft(y-.04,y+.136,.068,green?gold:accent,.055);
    if(green)for(let i=0;i<5;i++)shaft(y-.127+i*.05,y-.1+i*.05,.084,i%2?jade:gold,.064,7);
    return;
  }
  if (kind==='ji'||kind==='redmoon'||short) {
    const k=short ? .67:1;
    rod(V(0,y),V(.165*k,y+.12*k),.027,.02,accent);
    blade([[-.13,.254,.254,0],[-.065,.137,.213,.015],[0,.018,.178,.031],[.185,.115,.19,.028],
      [.311,.18,.253,.017],[.42,.33,.33,0]].map(([t,l,r,h])=>[y+t*k,l*k,r*k,h]),kind==='redmoon'?etched:spine);
  }
  if(kind==='fork')for(const d of [-1,1])blade([[y,.01,.05,.022],[y+.1,.125,.184,.019],[y+.44,.17,.17,0]],leaf,d);
  const serpent=kind==='serpent',len=short ? .52:serpent ? .91:kind==='dragonlance' ? .9:.66+.028*(seed%5);
  const rows=[];
  for(let i=0,n=serpent?16:5;i<=n;i++){
    const t=i/n, x=serpent ? .063*Math.sin(t*4.5*Math.PI)*Math.sin(t*Math.PI):0;
    const w=(serpent ? .083:.064+.004*(seed%4))*(t<.2 ? .46+t*2.7:(1-t)/.8);
    rows.push([y+.012+len*t,x-w,x+w,w*.46]);
  }
  blade(rows,spine);
  if(kind==='dragonlance')for(const d of [-1,1])blade([[y,0,.038,.02],[y+.108,.059,.128,.019],[y+.246,.169,.169,0]],leaf,d);
}

function sword({rod,shaft,blade},kind,accent,seed) {
  const paired=kind==='paired', curved=kind==='guding', royal=kind==='yitian'||kind==='command';
  const span=paired ? .84:royal?1.17:.952+.026*(seed%6), w=curved ? .097:paired ? .051:.055+(seed%3)*.005;
  shaft(-.18,.134,.027,ebony);
  shaft(-.19,-.148,.049,accent,.038);
  for(const d of [-1,1])rod(V(0,.123),V(d*(royal ? .208:.139),.1+.018*(seed%4)),.042,.015,accent,5);
  const rows=[[.11,-w,w,.022],[.19,-w,w,.027],[.11+span*.72,-.72*w,w*.84,.022],
    [.11+span*.9,curved ? .03:-.62*w,curved ? .173:w*.67,.016],[.11+span,curved ? .21:0,curved ? .21:0,0]];
  blade(rows,royal||curved?etched:spine);
  shaft(.079,.165,.061,accent,.048,6);
  if(royal)for(const d of [-1,1])rod(V(0,.121,.044*d),V(0,.121,.074*d),.028,.009,kind==='command'?red:jade,6);
}

function insignia({rod,shaft,blade,face:fFace},kind,accent,ink,seed) {
  const length=.49+.019*(seed%5);
  shaft(-.153,length,.025,ebony,.022);
  for(const y of [-.156,.098,length-.034])shaft(y,y+.032,.033,accent);
  if (kind==='crossbow') {
    // A forward curving bow, taut string and repeating bolt magazine.
    rod(V(0,-.13),V(0,.61),.044,.033,brass,5);
    for(const d of [-1,1]) {
      rod(V(0,.475),V(d*.203,.393),.031,.019,ebony,6);
      rod(V(d*.203,.393),V(d*.33,.264),.019,.007,accent,6);
      rod(V(d*.33,.264),V(0,.212,.029),.005,.005,ivory,3);
      rod(V(d*.049,.182,.054),V(d*.049,.454,.054),.048,.048,ink,4);
    }
    rod(V(0,.183,.029),V(0,.193,.176),.014,.014,accent,5);
    rod(V(0,.193,.176),V(0,.403,.101),.014,.014,accent,5);
    shaft(.573,.688,.033,silver,.001,5);
  } else if (kind==='pennant') {
    const silk=[[.17,0,0],[.18,.16,.04],[.14,.31,-.02],[.21,.445,.01]];
    for(let i=0;i<3;i++){
      const [y,x,z]=silk[i], [v,u,w]=silk[i+1];
      const p=(t,s)=>V(x+(u-x)*t,y+(v-y)*t+s*(.317-(x+(u-x)*t)*.45),z+(w-z)*t);
      for(const [a,b,c] of [[0,.12,accent],[.12,.89,ink],[.89,1,accent]]){
        const A=p(0,a),B=p(1,a),C=p(1,b),D=p(0,b);
        // Put the upper edge at the finial regardless of the officer's height.
        for(const pt of [A,B,C,D])pt.y+=length-.488;
        fFace(A,B,C,D,c); fFace(D,C,B,A,c);
      }
    }
    shaft(length,length+.133,.049,accent,.001,5);
  } else if (kind==='scroll'||kind==='tablet') {
    const scroll=kind==='scroll';
    if(scroll) {
      for(let i=-3;i<=3;i++)rod(V(i*.032,.118,.012*i*i),V(i*.032,length,.012*i*i),.019,.019,i%2?ivory:'#cf975c',5);
      for(const y of [.164,length-.05])for(let i=-3;i<3;i++)rod(V(i*.032,y,.012*i*i+.017),V((i+1)*.032,y,.012*(i+1)**2+.017),.008,.008,red,4);
    } else {
      blade([[.036,-.04,.04,.03],[.117,-.073,.073,.036],[length-.032,-.091,.091,.028],[length+.033,-.05,.05,.02]],
        [[0,0],[.12,1,accent],[.88,1,'#f7e7c6'],[1,0,accent]]);
      for(let i=0;i<4;i++)rod(V(-.04,.24+i*.047,.036),V(.04,.24+i*.047,.036),.006,.006,brass,4);
    }
  } else if(kind==='brush') {
    shaft(.16,length-.03,.037,ink);
    shaft(length-.034,length+.025,.044,gold);
    shaft(length+.025,length+.113,.04,'#ece7cd',.062);
    shaft(length+.113,length+.213,.062,'#98938a',.037);
    shaft(length+.213,length+.325,.037,iron,.001);
  } else if (kind==='gourd') {
    const y=length-.18;
    shaft(y-.169,y-.053,.046,'#c07932',.116);
    shaft(y-.053,y+.021,.116,'#e2a54d',.052);
    shaft(y+.021,y+.095,.052,'#b36c24',.076);
    shaft(y+.095,y+.193,.076,'#efbf62',.029);
    shaft(y,y+.05,.063,red);
  } else if (kind==='blossom'||kind==='lotus'||kind==='ruyi') {
    const petal=kind==='blossom'?'#ff97aa':kind==='lotus'?'#fff3d4':jade;
    const h=length-.022, bloom=kind==='blossom';
    for(let i=-2;i<=2;i++) {
      const a=i*(bloom?1.255:kind==='lotus' ? .4:.76),d=V(Math.sin(a),Math.cos(a),0);
      const p=V(0,h),mid=p.clone().addScaledVector(d,.092),tip=p.clone().addScaledVector(d,bloom ? .144:.19-Math.abs(i)*.023);
      rod(p,mid,.02,.055,petal,6);rod(mid,tip,.055,bloom ? .028:.001,petal,6);
    }
    rod(V(0,h,-.061),V(0,h,.061),.055,.055,accent,7);
  } else if (kind==='moon'||kind==='night'||kind==='storm'||kind==='thunder') {
    const h=length, radius=.172;
    const moon=kind==='moon',color=moon?'#fab2c8':kind==='thunder'?'#978bfa':kind==='storm'?'#fac44c':'#4cb9b5';
    const at=t=>V(Math.sin(t)*radius,h+radius*(1-Math.cos(t)));
    for(let i=-7;i<7;i++)if(!moon||i<2)rod(at(i*.42),at((i+1)*.42),.022,.019,i%3?accent:silver,5);
    shaft(h-.025,h+.168,.028,accent,.013);
    shaft(h+.091,h+.17,.002,color,.065,5);
    shaft(h+.17,h+.295,.065,color,.001,5);
  } else if(kind==='torch') {
    shaft(length-.125,length,.035,brass,.079);
    shaft(length,length+.108,.078,'#ff781b',.051);
    rod(V(0,length+.082),V(.07,length+.24),.064,.001,'#ffde70');
  } else {
    shaft(.132,length-.055,.036,ink,.051,8);
    shaft(length-.068,length+.01,.056,accent);
    shaft(length+.01,length+.119,.048,jade,.003,5);
  }
}

// Slim silhouettes for compact views. The recurve, bowstring and wrapped
// handle share a draw and the same origin as the archer's left-hand socket.
function recurve({rod,shaft},id,ink,accent,seed) {
  const tall=id==='huangzhong', len=tall ? .843:.681+(seed%4)*.021;
  const stations=[[0,0],[.21,.003],[.42,-.058],[.65,-.153],[.85,-.248],[.93,-.262],[1,-.24]];
  for(const d of [-1,1]) {
    let p=V(0,0);
    for(let i=1;i<stations.length;i++){
      const [t,z]=stations[i], q=V(0,len*t*d,z);
      const c=i===2||i===5?accent:i===1?ebony:tall?brass:ink;
      rod(p,q,.039-i*.0037,.036-i*.0037,c,6);
      p=q;
    }
    rod(p,V(0,0,p.z),.004,.004,ivory,4);
  }
  shaft(-.089,.089,.034,ebony);
  for (const y of [-.094,.074])shaft(y,y+.022,.039,accent);
}

function staff({rod,shaft,blade},id,ink,accent,seed) {
  const y=1.62;
  shaft(-.681,y,.032,ebony);
  shaft(-.7,-.55,.038,accent,.034);
  shaft(y-.27,y-.024,.046,ink,.041);
  for (let i=0;i<3;i++)shaft(y-.225+i*.107,y-.199+i*.107,.05,accent);
  if (id==='zhangjiao') {
    for(let i=0;i<9;i++) shaft(.67+i*.088,.702+i*.088,.046,gold);
    blade([[y,-.029,.029,.02],[y+.158,-.144,.144,.036],[y+.315,0,0,0]],etched);
    return;
  }
  const radius=.123+(seed%5)*.012, n=id==='caiwenji'?7:10;
  const p=t=>V(radius*Math.sin(t),y+radius*(1-Math.cos(t)));
  for (let i=0;i<n;i++)rod(p(i*2*Math.PI/10),p((i+1)*2*Math.PI/10),.021,.021,accent,5);
  if (id==='caiwenji') {
    for (let i=0;i<4;i++)rod(p(i*.25+.1),p(Math.PI-i*.25-.1),.004,.004,ivory,4);
  } else {
    shaft(y,y+radius,.013,accent,.076,6);
    shaft(y+radius,y+2*radius,.076,id==='guojia'?jade:ivory,.006,6);
  }
}

function hammer({shaft,rod,blade},kind,id,accent,seed) {
  const y=kind==='axe' ? .98:1.04;
  shaft(-.28,y+.12,.036,ebony);
  shaft(-.31,-.224,.051,accent);
  shaft(y-.19,y+.081,.062,brass);
  if (kind==='axe') {
    const width=id==='xingdaorong' ? .47:.313+.014*(seed%5);
    for(const d of (id==='hande'?[1,-1]:[1])){
      blade([[y-.38,width*.68,width*.68,0],[y-.204,width*.42,width*.89,.032],[y-.071,-.04,width,.045],
        [y+.074,-.04,width*.97,.043],[y+.163,width*.63,width*.8,.018],[y+.21,width*.695,width*.695,0]],etched,d);
    }
    shaft(y-.047,y+.052,.073,accent);
    shaft(y+.101,y+.26,.052,silver,.001);
  } else {
    const club=kind==='club';
    const lo=club ? .503:.808, hi=club?1.213:1.184;
    shaft(lo,hi,.09,club?brass:blue,.137);
    for(let j=0;j<3;j++){
      const base=lo+(hi-lo)*j/2;
      const r=.096+.024*j;
      shaft(base-.033,base+.025,r,accent);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3+j*.524,x=Math.cos(a),z=Math.sin(a);
        rod(V(x*(r-.022),base,z*(r-.022)),V(x*(r+.077),base+.03,z*(r+.077)),.025,.001,silver,4);
      }
    }
    shaft(hi+.02,hi+.18,.142,blue,.001);
  }
}

// For legacy or intentionally shared weapons the caller retains its normal
// builder. Never put officer geometry in a troop vertex-animation texture.
export function officerArm(gen, regalia) {
  const kind=armDesign(gen);
  const id=gen.id || '', L=gen.look||{};
  let seed=0;
  for(const c of id)seed=(seed*31+c.charCodeAt(0))>>>0;
  const f=forge(), accent=regalia?.[0] || L.trim || gold, ink=L.cloth || L.armor || red;
  switch (kind) {
    case 'skypiercer': skyPiercer(f,!!regalia); break;
    case 'whitefan': craneFeathers(f); break;
    case 'bow': recurve(f,id,ink,accent,seed); break;
    case 'staff': staff(f,id,ink,accent,seed); break;
    case 'axe': case 'club': case 'mace': hammer(f,kind,id,accent,seed); break;
    case 'jian': case 'paired': case 'guding': case 'yitian': case 'command':
      sword(f,kind,accent,seed); break;
    case 'redmoon': case 'ji': case 'fork': case 'shortji': case 'yanyue': case 'greendragon':
    case 'lance': case 'serpent': case 'dragonlance':
      polearm(f,kind,id,accent,seed); break;
    case 'none': return new THREE.Group();
    default:
      if (L.weapon!=='fan') return null;
      insignia(f,kind,accent,ink,seed);
  }
  const w=f.finish(kind,kind==='whitefan'||L.weapon==='fan');
  w.userData.officerArm=kind;
  return w;
}

// A curved lacquered pavise. Its rim, boss, ribs and fittings share one
// material. The space behind the plate leaves room for the gloved fist.
export function towerShield(gen, color) {
  const {rod,face,finish}=forge(), L=gen.look||{};
  const lacquer=new THREE.Color(L.armor||blue).lerp(new THREE.Color(iron),.45);
  const trim=L.trim||gold, peak=gen.id.length%3;
  const edgePoints=[[0,.57],[.21,.51],[.304,.4],[.304,-.33],[.21,-.47],[0,-.57],
    [-.21,-.47],[-.304,-.33],[-.304,.4],[-.21,.51]];
  const ring=(k,z)=>edgePoints.map(([x,y])=>V(k*x,k*y,z-.095*Math.abs(x)/.304));
  const back=ring(1,.146), lip=ring(1,.195), rim=ring(.92,.218), inner=ring(.872,.207);
  for(let i=0;i<lip.length;i++) {
    const j=(i+1)%lip.length;
    face(back[j],back[i],lip[i],lip[j],blue);
    face(lip[j],lip[i],rim[i],rim[j],color);
    face(rim[j],rim[i],inner[i],inner[j],trim);
    face(inner[j],inner[i],V(0,0,.226),V(0,0,.226),lacquer);
    face(back[i],back[j],V(0,0,.167),V(0,0,.167),ebony);
  }
  for(const dir of [-1,1]){
    rod(V(0,dir*.09,.128),V(0,dir*.09,0),.022,.02,brass,5);
    for(const sign of [-1,1]){
      const x=.243*dir;
      const y=(.16+.048*peak)*sign;
      rod(V(0,y,.225),V(x,y-.087*sign,.142),.015,.012,trim,5);
      rod(V(x,sign*.35,.12),V(x,sign*.35,.154),.026,.012,gold,5);
    }
  }
  rod(V(0,-.109),V(0,.109),.022,.022,ebony,6);
  rod(V(0,0,.19),V(0,0,.24),.155,.128,trim,8);
  rod(V(0,0,.24),V(0,0,.27),.122,.093,iron,8);
  rod(V(0,0,.27),V(0,0,.322),.088,.036,gold,8);
  return finish('pavise',false);
}
