// Painted behind portrait cards only. No DOM layers on the dialogue stage.
import { shade, rgba, mulberry32 } from './util.js';

// Silhouette, sky above / at the horizon, enamel and metal highlights.
const courts = {
  wei:    ['tower','#0b2051','#93d7ff','#2053ad','#d6f4ff'],
  shu:    ['bamboo','#062d29','#c2efac','#057450','#ffdd86'],
  wu:     ['sails','#761b27','#ffb25c','#be2e1c','#ffe2ae'],
  dong:   ['tower','#280e42','#e493fb','#712997','#fff4ff'],
  yuan:   ['peaks','#673119','#ffdc7c','#b3651c','#fff1a7'],
  lubu:   ['blades','#280c17','#ff6a50','#7a1426','#ffbc8b'],
  yellow: ['bamboo','#563211','#ffda56','#c6750d','#fff4b2'],
  nanman: ['leaves','#462116','#ff9c41','#ac4318','#ffde7e'],
  mateng: ['peaks','#112e42','#cdeefd','#39779b','#f0f8ff'],
  liubiao:['sails','#093536','#94e5d1','#177062','#f1fff8'],
  gongsun:['blades','#233749','#eff8ff','#7391b7','#ecfcff'],
};
const patterns = {
  tower: 'M8 68V20L20 8H68L56 16H28V28H16V56Z M25 37V46H20V33H33V20H46V25H37V37Z',
  bamboo:'M9 73Q8 32 24 24Q32 8 73 9Q38 15 31 31Q15 38 9 73 M21 59Q15 43 34 36Q32 50 21 59 M59 21Q43 15 36 34Q50 32 59 21',
  sails: 'M10 71Q5 40 23 22Q40 5 71 10Q35 14 32 31Q18 43 31 46Q41 46 36 38Q46 40 40 49Q32 57 21 48Q15 53 10 71 M40 28Q38 19 64 19Q48 23 49 30Q44 34 40 28',
  peaks: 'M9 74V12L12 9H74L47 18L36 14L30 27L42 24L24 42L27 30L14 36L18 47Z',
  blades:'M10 78L9 9L78 10L30 17L44 23L24 24L23 44L17 30Z M24 58L30 30L58 24L37 37Z',
  leaves:'M12 76Q2 28 27 27Q28 2 76 12Q37 14 33 33Q14 37 12 76 M21 60L21 45L35 35L45 21L60 21Q46 47 21 60',
};
const layers = new Map();
const paths = Object.keys(patterns);
const W=360, H=450;
function paint(fac) {
  const seed=[...fac.id].reduce((s,c)=>Math.imul(31,s)+c.charCodeAt(0)>>>0, 43);
  const rnd=mulberry32(seed);
  const color=fac.color || '#906b3e';
  const [motif,sky,mist,enamel,light]=courts[fac.id] ||
    [paths[seed%paths.length],shade(color,-.67),shade(color,.47),shade(color,-.15),'#ffe6a7'];
  const panel=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
  const back=panel(), frame=panel(), g=back.getContext('2d'), f=frame.getContext('2d');
  const gradient=(c,colors,x,y)=>{
    const blend=c.createLinearGradient(0,0,x,y);
    colors.forEach((v,i)=>blend.addColorStop(i/(colors.length-1),v));
    return blend;
  };
  g.fillStyle=gradient(g,[sky,shade(enamel,-.1),mist,sky],0,300);
  g.fillRect(0,0,W,H);
  const moon=fac.id==='wei'||fac.id==='dong'||fac.id==='gongsun';
  const x=fac.id==='wu'?56:W-59, y=moon?78:93;
  const halo=g.createRadialGradient(x,y,17,x,y,129);
  halo.addColorStop(0,rgba(mist,.82)); halo.addColorStop(1,rgba(mist,0));
  g.fillStyle=halo; g.fillRect(0,0,W,H);
  g.fillStyle=moon?'#fffbe9':'#fff1af';
  g.beginPath(); g.arc(x,y,moon?22:29,0,Math.PI*2); g.fill();
  // Bands of cloud with fine, broken edges.
  for(let i=0;i<63;i++) {
    const cx=rnd()*W, cy=42+rnd()*154;
    g.fillStyle=rgba(i%4?mist:sky,.05+rnd()*.14);
    g.beginPath(); g.ellipse(cx,cy,16+rnd()*86,.4+rnd()*3,-.044,0,Math.PI*2); g.fill();
  }
  for(let i=0;i<3;i++) {
    g.fillStyle=rgba(sky,.28+i*.235);
    g.beginPath();g.moveTo(0,H);
    const phase=rnd()*7;
    for(let j=0;j<=W;j+=3) {
      const crag=16*Math.cos(j*.052+phase)+4*Math.sin(j*.139+phase)+rnd()*6;
      g.lineTo(j,143+39*i+(motif==='sails'?.27:1)*crag-32*Math.cos(j*.017+phase*.23));
    }
    g.lineTo(W,H);g.fill();
  }
  const ink=shade(sky,-.37);
  g.strokeStyle=g.fillStyle=ink;
  if(motif==='tower') {
    g.save(); g.translate(42,121);
    for(let k=0;k<3;k++) {
      const span=25+k*8;
      g.fillRect(-span*.53,-6,span*1.06,23);
      g.beginPath(); g.moveTo(0,-24);
      g.quadraticCurveTo(span*.53,-7,span,-14);
      g.lineTo(span*.8,-5);g.lineTo(-span*.8,-5);g.lineTo(-span,-14);
      g.quadraticCurveTo(-span*.53,-7,0,-24);
      g.fill();g.fillStyle=light;
      for(let j=-2;j<=2;j++)g.fillRect(j*5,-2,2.1,5);
      g.fillStyle=ink;g.translate(0,23);
    }
    g.restore();
  } else if(motif==='sails') {
    for(const [cx,cy,k] of [[43,172,.61],[318,179,.9]]) {
      g.save();g.translate(cx,cy);g.scale(k,k);
      g.fillRect(-1,-84,2,80);
      g.fill(new Path2D('M-41 -14Q0 -5 39 -21L27 0H-29Z M-20 -67L13 -79Q23 -51 21 -25L-22 -18Q-28 -44 -20 -67'));
      g.strokeStyle=rgba(mist,.53);
      for(let j=0;j<6;j++){g.beginPath();g.moveTo(-28,-64+j*8);g.lineTo(25,-76+j*9);g.stroke();}
      g.restore();
    }
  } else if(motif==='bamboo'||motif==='leaves') {
    for(const side of [1,-1]) {
      g.save(); g.translate(side===1?0:W,0);g.scale(side,1);
      g.lineWidth=4;g.stroke(new Path2D('M-8 253Q29 112 11 -14 M9 140L74 77 M18 98L56 56'));
      for(let i=0;i<30;i++){
        g.save(); const a=rnd()*84;
        g.translate(a,137-a-(i%2)*35);g.rotate(rnd()*2.6-.55);
        g.scale(1,motif==='leaves'?2:1);
        g.fill(new Path2D('M0 0Q15 -9 40 3Q17 5 0 0'));g.restore();
      }
      g.restore();
    }
  } else {
    // Wind over the passes, standard pennants and distant birds.
    for(const [cx,cy] of [[39,97],[16,128],[324,131]]) {
      g.save();g.translate(cx,cy);g.rotate(.14);
      g.fillRect(0,-7,2,122);
      g.fill(new Path2D('M1 0Q22 -10 54 2L27 8L44 17Q20 10 1 23Z'));g.restore();
    }
  }
  for(let i=0;i<6900;i++) {
    g.fillStyle=i%2?'#fff7e719':'#1b0f1316';
    g.fillRect(rnd()*W,rnd()*260,rnd()*2.5,rnd()*1.5);
  }
  // Inlaid corners. Their shape remains legible on a small formation card.
  const gilt=gradient(f,[light,'#a56b34',light,'#83532a',light,'#d08f44',light],W,H*.73);
  for(const [d,w,c] of [[6,12,ink],[6,8,enamel],[2,4,gilt],[11,2,gilt],[15,1,rgba(light,.58)]]) {
    f.lineWidth=w;f.strokeStyle=c;f.strokeRect(d,d,W-2*d,H-2*d);
  }
  const corner=new Path2D(patterns[motif]);
  const inlay=new Path2D('M22 10L34 22L22 34L10 22Z');
  for(const sx of [1,-1]) for(const sy of [1,-1]) {
    f.save();f.translate(sx===1?0:W,sy===1?0:H);f.scale(sx,sy);
    f.fillStyle=rgba(ink,.84); f.fill(new Path2D('M6 6H69Q22 18 6 69Z'));
    f.strokeStyle=ink;f.lineWidth=2.5;f.stroke(corner);
    f.fillStyle=gradient(f,[light,'#bf8136',light],36,36);f.fill(corner);
    f.lineWidth=2;f.strokeStyle=light;f.fillStyle=enamel;f.fill(inlay);f.stroke(inlay);
    f.fillStyle=light;f.fill(new Path2D('M22 15L28 22L22 29L16 22Z'));
    f.restore();
  }
  const key=fac.id+'|'+fac.color;
  // Keep memory bounded even in large Conquest rosters.
  if(layers.size>=6) layers.delete(layers.keys().next().value);
  const art={back,frame}; layers.set(key,art);
  return art;
}
export function courtArt(fac) {
  return layers.get(fac.id+'|'+fac.color) || paint(fac);
}
