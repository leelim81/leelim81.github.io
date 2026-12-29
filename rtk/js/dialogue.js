// Dialogue and battle cut-ins share the same painted clothing and pose.
import { tr, isChinese } from './lang.js';
import { Audio } from './audio.js';
import { game, CITY } from './game.js';
import { C } from './content.js';
import { speakerOf } from './storyui.js';
import { partOf } from './persona.js';
import { Engine, REDUCED_MOTION } from './engine.js';
import { el, esc } from './util.js';
import { WITHIN } from './onepress.js';
import { rigBust, duskBust } from './portraits.js';

import { cast, loadPainting as load } from './paintings.js';
import { finishAttire } from './regalia.js';
import { genAwake } from './models.js';
import { vistaOf, vistaSheet, vistaClass, vistaHTML, airHTML } from './vistas.js';

export function warmDialogue() {
  load('scenes');
  load('cast-1');
}

function expression(id, line, opts) {
  // An Annals replay uses that event's point in the story, independent of the current save.
  if (id === 'xiahoudun' && (opts.replay ? opts.replay === 'night_one_eye' : speakerOf(id)?.look?.eyepatch)) return 'dun_patch';
  if (id === 'caocao' && line?.mood === 'wry') return 'caocao_wry';
  if (id === 'sunce' && ['grief', 'angry', 'grave'].includes(line?.mood)) return 'sunce_grave'; // (his own painting laughs)
  if (id === 'huaxiong' && line?.pose === 'taunt') return 'huaxiong_taunt';
  if (id === 'sunjian' && line?.pose === 'loss') return 'sunjian_loss';
  return id;
}

// Share the same cutouts and the officer's current appearance with the battlefield.
export function battleBust(gen, actor = null, left = false, awake = genAwake(gen)) {
  const key = gen.id === 'xiahoudun' && gen.look?.eyepatch ? 'dun_patch' : gen.id;
  if (actor) showBust(actor, key, left, gen, false, awake);
  else if (typeof Image === 'undefined') return;
  else if (cast.has(key)) load('cast-' + cast.get(key).no);
  // (an officer with no painting: his model is drawn ahead of time, so his first special move does not wait for it)
  else if (gen.look) (window.requestIdleCallback || setTimeout)(() => { try { rigBust(gen); } catch (e) { /* no second renderer */ } }, { timeout: 1500 });
}

// An officer with no painted bust (one a later chapter brings in, a custom scenario's) stands as his 3D model, cut out
// on a clear ground: the stage is never empty beside a name. The model looks to the viewer's right.
function showRig(actor, gen, left, dusk, awake) {
  let bust = null;
  try { bust = gen?.look ? (dusk ? duskBust : rigBust)(gen, undefined, awake) : null; } catch (e) { /* no WebGL for a second renderer: the stage stays bare */ }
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

function showBust(actor, key, left, gen, dusk, awake) {
  const variant = key + (awake ? ':awake' : '') + (left ? ':left' : ':right');
  if (actor.dataset.key === variant) return;
  actor.dataset.key = variant;
  actor.replaceChildren();
  const part = cast.get(key);
  actor.classList.toggle('standin', !part && dusk); // (css/dialogue.css: he is already in shadow, so listening dims him less)
  if (!part) { showRig(actor, gen, left, dusk, awake); return; }
  function draw(cell) {
    load('cast-' + cell.no).then(img => {
      if (!actor.isConnected || actor.dataset.key !== variant) return;
      if (!img) {
        const base = cast.get(key.split('_')[0]);
        if (base && base !== cell) draw(base);
        else showRig(actor, gen, left, dusk, awake);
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
      if (awake) finishAttire(ctx, gen, cell === part ? key : gen.id);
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
  const setting = opts.scene || vistaOf(city, { night, season: game.s && !opts.replay ? game.date()?.season : '', burning: !!game.s?.burning?.[place] });
  const location = [night && 'Night Talk', opts.where?.en || city?.name].filter(Boolean).join(' · ');
  const zh = night ? '夜話' : opts.where?.zh || city?.zh; // (where: a place the story names and the map does not: Lü Boshe's house)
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
  const d = el('div', `dlg conversation ${setting} ${vistaClass(setting)}`, `
    ${vistaHTML(setting)}
    <div class="cast" aria-hidden="true"><div class="actor left"></div><div class="actor right"></div></div>
    ${airHTML(setting)}
    ${location ? `<div class="where"><span class="zh">${esc(zh || '')}</span>${esc(location)}</div>` : ''}
    <button class="dlg-skip" type="button" data-kc="Esc">Skip <span aria-hidden="true">››</span></button>
    <div class="speech" aria-live="polite" aria-atomic="true">
      <div class="who"></div>
      <div class="words"><span class="measure"></span><span class="spoken" aria-hidden="true"><span class="said"></span><span class="rest"></span></span></div>
      <span class="advance" aria-hidden="true"></span>
    </div>`);
  d.tabIndex = -1;
  d.setAttribute('role','dialog');
  d.setAttribute('aria-modal','true');
  d.setAttribute('aria-label',location || 'Dialogue');
  const leftActor = d.querySelector('.left'), rightActor = d.querySelector('.right');
  const who = d.querySelector('.who'), words = d.querySelector('.words');
  const said = d.querySelector('.said'), rest = d.querySelector('.rest'), measure = d.querySelector('.measure');
  // The part not yet said is laid out too, hidden, so no word moves while the sentence is being typed.
  const say = (text, n) => { said.textContent = text.slice(0, n); rest.textContent = text.slice(n); };
  const skip = d.querySelector('.dlg-skip');
  const lastFocus = document.activeElement;
  const wasCovered = Engine.covered;
  app.layer.appendChild(d);
  app.modalDepth++;
  Engine.covered = true; // the opaque scene covers the whole WebGL surface
  d.focus({preventScroll:true});
  load(vistaSheet(setting));
  for (const [id,,line] of lines) for (const x of [id, ...(line?.show || []).map(([at]) => at)]) {
    const part = cast.get(expression(x,line,opts));
    if (part) load('cast-' + part.no);
  }

  return new Promise(resolve => {
    let index = 0, anim = 0, full = '', done = false, since = -1e4; // (`since`: when this line began, or was tapped whole)
    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(anim);
      d.remove();
      app.modalDepth = Math.max(0, app.modalDepth - 1);
      Engine.covered = wasCovered;
      if (city && !app.sheet && app.mode === 'map') app.map.flyToCity(place,40,1);
      if (lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
      resolve();
    }
    function reveal() {
      cancelAnimationFrame(anim);
      anim = 0;
      say(full, full.length);
      d.classList.add('complete');
    }
    function next() {
      if (done) return;
      if (anim) { since = performance.now(); return reveal(); }
      if (performance.now() - since < WITHIN) return; // (the second half of a double tap: the line has not been seen yet)
      since = performance.now();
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
        showBust(actor,expression(id,line,opts),left,g,true,!opts.replay && genAwake(g));
        const part = partOf(game, C, g, !!opts.replay, opts.was);
        who.innerHTML = `<span class="zh">${esc(g.zh || '')}</span><b>${esc(g.name)}</b>${part ? `<small>${esc(part)}</small>` : ''}`;
      } else {
        who.replaceChildren();
        // (`show`: the two it is about stand there in half light while the storyteller says who they are)
        d.classList.toggle('shown', !!line.show);
        for (const [at, side] of line.show || []) {
          const sp = speakerOf(at), actor = side === 'left' ? leftActor : rightActor;
          if (!sp) continue;
          actor.dataset.id = at;
          showBust(actor, expression(at, null, opts), side === 'left', sp, true, !opts.replay && genAwake(sp));
        }
        if (line.show) { leftActor.classList.remove('speaking'); rightActor.classList.remove('speaking'); d.classList.toggle('duo', !!leftActor.dataset.id && !!rightActor.dataset.id); }
      }
      full = tr(text);
      measure.textContent = full;
      say(full, 0);
      words.scrollTop = 0;
      if (REDUCED_MOTION()) reveal();
      else {
        const start = performance.now(), ms = (line.mood === 'grief' ? 23 : 9) * (isChinese() ? 2.4 : 1); // (a Chinese line has fewer, fuller characters)
        function type(now) {
          const count = Math.ceil((now - start)/ms);
          if (count >= full.length) return reveal();
          say(full, count);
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
