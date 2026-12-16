// Dialogue uses transparent busts, independent of the roster cards and their level frames.
// Boundaries are measured in pixels on the painted sheets. An asterisk marks a leftward gaze.
import { Audio } from './audio.js';
import { game, CITY } from './game.js';
import { C } from './content.js';
import { speakerOf } from './storyui.js';
import { Engine, REDUCED_MOTION } from './engine.js';
import { el, esc } from './util.js';
import { rigBust, duskBust } from './portraits.js';

import { paintings, loadPainting as load } from './paintings.js';

const cast = new Map();
function sheet(no, xs, ys, ids) {
  const width = xs.length - 1;
  ids.trim().split(/\s+/).forEach((name, i) => {
    const x = i % width, y = Math.floor(i / width);
    cast.set(name.replace('*',''), {
      no, gazeLeft: name.endsWith('*'),
      rect: [xs[x]+2, ys[y]+2, xs[x+1]-xs[x]-4, ys[y+1]-ys[y]-4]
    });
  });
}
sheet(1,[0,416,831,1254],[0,404,812,1241],`
  huaxiong sunjian caocao*
  xiahoudun* yuanshao guanyu
  liubei zhangfei lubu*`);
sheet(2,[0,314,628,941,1254],[0,306,620,934,1247],`
  dianwei* xuchu dun_patch zhangliao
  guojia* jiaxu xunyou xunyu
  chengong chengyu caoang zhangxiu*
  xurong caoren dongzhuo xiahouyuan`);
sheet(3,[0,314,626,941,1254],[0,309,622,935,1248],`
  yuejin* diaochan lulingqi* zhaoyun
  zhugeliang* zhouyu sunquan huanggai*
  chengpu ganning* zhoutai lusu
  pangtong yanliang wenchou* jianggan*`);
sheet(4,[0,235,463,688,915,1140,1374],[0,225,442,659,878,1131],`
  handang liru zhangji* fanchou niufu lijue
  guosi* huzhen zhaocen duanwei yangding lidian
  caohong yujin* zangba houcheng weixu songxian*
  taoqian chendeng* mizhu heyi gongdu hucheer
  zhangxian leixu liubiao kuaiyue caimao wenpin*`);
sheet(5,[0,231,460,687,918,1146,1374],[0,225,445,668,892,1129],`
  dengji xuhuang caoxing haomeng chenglian wudun
  sunguan jiling manchong liuye jushou guotu*
  fengji xuyou* zhanghe gaolan gaogan yuanshang
  hanmeng jiangqi chunyuqiong yuantan shenpei* tianfeng*
  caochun* xiahouen lumeng zhangmiao messenger farmer`);
sheet(6,[0,625,1254],[0,618,1245],`
  gaoshun huaxiong_taunt
  caocao_wry* sunjian_loss`);

for (const [id, part] of paintings) cast.set(id, part);

export function warmDialogue() {
  load('scenes');
  load('cast-1');
}

function expression(id, line, opts) {
  // An Annals replay uses that event's point in the story, independent of the current save.
  if (id === 'xiahoudun' && (opts.replay ? opts.replay === 'night_one_eye' : speakerOf(id)?.look?.eyepatch)) return 'dun_patch';
  if (id === 'caocao' && line?.mood === 'wry') return 'caocao_wry';
  if (id === 'huaxiong' && line?.pose === 'taunt') return 'huaxiong_taunt';
  if (id === 'sunjian' && line?.pose === 'loss') return 'sunjian_loss';
  return id;
}

// Share the same cutouts and the officer's current appearance with the battlefield.
export function battleBust(gen, actor = null, left = false) {
  const key = gen.id === 'xiahoudun' && gen.look?.eyepatch ? 'dun_patch' : gen.id;
  if (actor) showBust(actor, key, left, gen);
  else if (typeof Image === 'undefined') return;
  else if (cast.has(key)) load('cast-' + cast.get(key).no);
  // (an officer with no painting: his model is drawn ahead of time, so his first special move does not wait for it)
  else if (gen.look) (window.requestIdleCallback || setTimeout)(() => { try { rigBust(gen); } catch (e) { /* no second renderer */ } }, { timeout: 1500 });
}

// An officer with no painted bust (one a later chapter brings in, a custom scenario's) stands as his 3D model, cut out
// on a clear ground: the stage is never empty beside a name. The model looks to the viewer's right.
function showRig(actor, gen, left, dusk) {
  let bust = null;
  try { bust = gen?.look ? (dusk ? duskBust : rigBust)(gen) : null; } catch (e) { /* no WebGL for a second renderer: the stage stays bare */ }
  if (!bust) return;
  const canvas = document.createElement('canvas');
  canvas.width = bust.width;
  canvas.height = bust.height;
  canvas.className = 'rig';
  const ctx = canvas.getContext('2d');
  if (!left) { ctx.translate(bust.width, 0); ctx.scale(-1, 1); }
  ctx.drawImage(bust, 0, 0);
  actor.appendChild(canvas);
}

function showBust(actor, key, left, gen = null, dusk = false) {
  if (actor.dataset.key === key) return;
  actor.dataset.key = key;
  actor.replaceChildren();
  const part = cast.get(key);
  actor.classList.toggle('standin', !part && dusk); // (css/dialogue.css: he is already in shadow, so listening dims him less)
  if (!part) { showRig(actor, gen, left, dusk); return; }
  function draw(cell) {
    load('cast-' + cell.no).then(img => {
      if (!actor.isConnected || actor.dataset.key !== key) return;
      if (!img) {
        const base = cast.get(key.split('_')[0]);
        if (base && base !== cell) draw(base);
        else showRig(actor, gen, left, dusk);
        return;
      }
      const canvas = document.createElement('canvas');
      const [x,y,w,h] = cell.rect;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      // Face the conversation partner. Preserve the side of Xiahou Dun's injured eye.
      if (key !== 'dun_patch' && cell.gazeLeft === left) {
        ctx.translate(w, 0);
        ctx.scale(-1,1);
      }
      ctx.drawImage(img,x,y,w,h,0,0,w,h);
      // Soften the crop where tall crests and wide shoulders meet the stage.
      ctx.globalCompositeOperation = 'destination-in';
      for (const [dx,dy,edge] of [[w,0,.055],[0,h,.029]]) {
        const fade = ctx.createLinearGradient(0,0,dx,dy);
        fade.addColorStop(0,'transparent'); fade.addColorStop(edge,'black');
        fade.addColorStop(.93,'black'); fade.addColorStop(1,'transparent');
        ctx.fillStyle = fade;
        ctx.fillRect(0,0,w,h);
      }
      actor.appendChild(canvas);
    });
  }
  draw(part);
}

export function conversation(app, lines, place, opts = {}) {
  if (!lines.length) return Promise.resolve();
  const city = CITY[place], night = !!opts.night;
  const setting = night ? 'moon' : city && city.kind !== 'camp' ? 'gate' : 'camp';
  const location = [night && 'Night Talk', city?.name].filter(Boolean).join(' · ');
  const zh = night ? '夜話' : city?.zh;
  // Keep the two armies facing each other. At council, seat the ruler opposite his advisers.
  const p = game.s?.player;
  const allies = new Map();
  for (const [id] of lines) {
    const g = speakerOf(id);
    if (!g) continue;
    const fid = game.s?.gens?.[id]?.faction || g.faction;
    allies.set(id, fid === p || !fid || C.relations[p]?.[fid] === 'ally');
  }
  if (allies.size > 1 && new Set(allies.values()).size === 1) {
    const ruler = C.FACTIONS[p]?.ruler;
    const lead = allies.has(ruler) ? ruler : allies.keys().next().value;
    for (const id of allies.keys()) allies.set(id,id === lead);
  }
  const d = el('div', 'dlg conversation ' + setting, `
    <div class="vista" aria-hidden="true"></div>
    <div class="cast" aria-hidden="true"><div class="actor left"></div><div class="actor right"></div></div>
    <div class="motes" aria-hidden="true">${Array.from({length:14},(_,i)=>`<i style="--x:${i*29%97}%;--delay:-${i*2.3}s;--speed:${7 + i%5}s"></i>`).join('')}</div>
    ${location ? `<div class="where"><span class="zh">${esc(zh || '')}</span>${esc(location)}</div>` : ''}
    <button class="dlg-skip" type="button">Skip <span aria-hidden="true">››</span></button>
    <div class="speech" aria-live="polite" aria-atomic="true">
      <div class="who"></div>
      <div class="words"><span class="measure"></span><span class="spoken" aria-hidden="true"></span></div>
      <span class="advance" aria-hidden="true"></span>
    </div>`);
  d.tabIndex = -1;
  d.setAttribute('role','dialog');
  d.setAttribute('aria-modal','true');
  d.setAttribute('aria-label',location || 'Dialogue');
  const leftActor = d.querySelector('.left'), rightActor = d.querySelector('.right');
  const who = d.querySelector('.who'), words = d.querySelector('.words');
  const spoken = d.querySelector('.spoken'), measure = d.querySelector('.measure');
  const skip = d.querySelector('.dlg-skip');
  const lastFocus = document.activeElement;
  const wasCovered = Engine.covered;
  app.layer.appendChild(d);
  app.modalDepth++;
  Engine.covered = true; // the opaque scene covers the whole WebGL surface
  d.focus({preventScroll:true});
  load('scenes');
  for (const [id,,line] of lines) {
    const part = cast.get(expression(id,line,opts));
    if (part) load('cast-' + part.no);
  }

  return new Promise(resolve => {
    let index = 0, anim = 0, full = '', done = false;
    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(anim);
      d.remove();
      app.modalDepth--;
      Engine.covered = wasCovered;
      if (city && !app.sheet && app.mode === 'map') app.map.flyToCity(place,40,1);
      if (lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
      resolve();
    }
    function reveal() {
      cancelAnimationFrame(anim);
      anim = 0;
      spoken.textContent = full;
      d.classList.add('complete');
    }
    function next() {
      if (done) return;
      if (anim) return reveal();
      if (index >= lines.length) return finish();
      const [id, text, line = {}] = lines[index++];
      const g = speakerOf(id);
      d.classList.toggle('voiceover', !g);
      d.classList.remove('complete');
      d.dataset.mood = line.mood || 'calm';
      if (g) {
        const left = line.side ? line.side === 'left' : allies.get(id);
        const actor = left ? leftActor : rightActor, other = left ? rightActor : leftActor;
        // If the same person moves across the stage, do not leave a double behind.
        if (other.dataset.id === id) {
          other.replaceChildren();
          delete other.dataset.id;
          delete other.dataset.key;
        }
        actor.dataset.id = id;
        actor.classList.add('speaking');
        other.classList.remove('speaking');
        d.classList.toggle('duo',!!other.dataset.id);
        showBust(actor,expression(id,line,opts),left,g,true);
        who.innerHTML = `<span class="zh">${esc(g.zh || '')}</span><b>${esc(g.name)}</b>`;
      } else {
        who.replaceChildren();
      }
      full = text;
      measure.textContent = full;
      spoken.textContent = '';
      words.scrollTop = 0;
      if (REDUCED_MOTION()) reveal();
      else {
        const start = performance.now(), ms = line.mood === 'grief' ? 23 : 9;
        function type(now) {
          const count = Math.ceil((now - start)/ms);
          if (count >= full.length) return reveal();
          spoken.textContent = full.slice(0, count);
          anim = requestAnimationFrame(type);
        }
        anim = requestAnimationFrame(type);
      }
      if (index === 1 || lines[index - 2][0] !== id) Audio.sfx('page', { vol: index === 1 ? .92 : .63 });
    }
    d.addEventListener('click',e => skip.contains(e.target) ? finish() : next());
    d.addEventListener('keydown',e => {
      if (e.key === 'Tab') { e.preventDefault(); (e.target === skip ? d : skip).focus(); }
      if (e.key === 'Escape') { e.preventDefault(); finish(); }
      if (e.target === d && ['Enter',' ','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) next();
      }
    });
    next();
  });
}
