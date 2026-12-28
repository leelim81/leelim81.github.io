// Scenario event engine. Events are data (see content/scenarios/*.js):
//   { id, trigger, once = true, when: {conditions}, actions: [{do, ...}] }
// trigger(type, ctx) evaluates matching events, applies state actions immediately,
// collects battle overrides, and returns { override, present } where present() plays
// dialogue/narration/camera/toasts/tutorial in order (await it, or queue it).
import { game, GEN, CITY, gearBonus } from './game.js';
import { C } from './content.js';
import { maxTroops, genStats } from './troops.js';
import { partWays, recallEnvoy } from './envoys.js';
import { LIMITS, BONDS, REP_SIDES, EFFECT_KEYS, MEMORY_FLAGS, TALK_GAP } from './storyrules.js';
import { remember, recalls, addDeed, addAnnal, markTalk, forgetChapter } from './profile.js';

const STAGE_HP = 0.6; // the least health, of a full bar, an officer named by a set-piece battle brings to it
const BOSS_HP = 0.75, BOSS_MEN = 45; // and an enemy with a second wind (`boss`), the first time it is told: it comes at half health

const PRESENT = new Set(['dialogue', 'narrate', 'camera', 'toast', 'tutorial']);
const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const nameOf = (id) => GEN[id]?.name || id;
const warn = (src, msg) => console.warn(`story effect (${src}): ${msg}`);

// Story effects (docs/STORY_ENGINE.md §2): a list of one-key objects, applied in order, clamped to LIMITS.
// Returns short notes for the player ("Xiahou Dun's loyalty +5"), shown as toasts by the caller.
// opts.start: the chapter is starting, so `troops` may apply.
export function applyEffects(list, src = '?', opts = {}) {
  const s = game.s;
  const notes = [];
  if (!s || !Array.isArray(list)) return notes;
  const path = C.scenario?.path || null;
  for (const fx of list) {
    const [key] = Object.keys(fx || {});
    const v = fx?.[key];
    if (!EFFECT_KEYS.has(key)) { warn(src, `unknown effect ${key}`); continue; }
    switch (key) {
      case 'loyalty': {
        const [id, n0] = v;
        const st = s.gens[id];
        const n = clampN(+n0 || 0, -LIMITS.loyalty, LIMITS.loyalty);
        if (n !== n0) warn(src, `loyalty ${n0} clamped to ${n}`);
        if (!st) break;
        const was = st.loyalty ?? 50;
        let now = clampN(was + n, 0, 100);
        if (n < 0) now = Math.max(now, Math.min(was, LIMITS.loyaltyFloor)); // never pushes an officer toward defecting
        st.loyalty = now;
        if (now !== was) notes.push(`${nameOf(id)}'s loyalty ${now > was ? '+' : ''}${now - was}`);
        break;
      }
      case 'rep': {
        s.rep ||= {};
        for (const [side, n0] of Object.entries(v || {})) {
          if (!REP_SIDES.has(side)) { warn(src, `rep side ${side}`); continue; }
          const n = clampN(+n0 || 0, -LIMITS.rep, LIMITS.rep);
          if (n !== n0) warn(src, `rep ${side} ${n0} clamped to ${n}`);
          const was = s.rep[side] || 0;
          game.addRep({ [side]: n });
          if (s.rep[side] !== was) notes.push(`${side === 'virtue' ? 'Virtue' : 'Dread'} ${s.rep[side] > was ? '+' : ''}${s.rep[side] - was}`);
        }
        break;
      }
      case 'bond': {
        const [a, b, kind] = v;
        if (!BONDS.has(kind)) { warn(src, `bond ${kind} is not allowed`); break; }
        s.bonds ||= {};
        (s.bonds[a] ||= {})[b] = kind;
        (s.bonds[b] ||= {})[a] = kind;
        notes.push(`${nameOf(a)} and ${nameOf(b)} are now friends`);
        break;
      }
      case 'odds': {
        const [id, n0] = v;
        const n = clampN(+n0 || 0, -LIMITS.odds, LIMITS.odds);
        if (n !== n0) warn(src, `odds ${n0} clamped to ${n}`);
        s.odds ||= {};
        s.odds[id] = clampN((s.odds[id] || 0) + n, -LIMITS.odds, LIMITS.odds);
        break;
      }
      case 'troops': {
        const [id, n0] = v;
        if (!opts.start) { warn(src, 'troops applies only at chapter start'); break; }
        const n = clampN(+n0 || 0, -LIMITS.troops, LIMITS.troops);
        if (n !== n0) warn(src, `troops ${n0} clamped to ${n}`);
        const st = s.gens[id];
        if (st) st.troops = Math.max(1, Math.round(st.troops * (1 + n)));
        break;
      }
      case 'flag':
        if (!s.flags[v]) (s.flagAt ||= {})[v] = s.week; // an answer's flag counts weeks like any other (`since`: Taishi Ci back at noon)
        s.flags[v] = true;
        game.emit('flag', v, true);
        break;
      case 'remember':
        if (!MEMORY_FLAGS[v]) warn(src, `memory flag ${v} is not in storyrules MEMORY_FLAGS`);
        remember(v, path, C.scenario?.id);
        (s.kept ||= {})[v] = s.week; // (in this run too: a chapter's feat may ask, js/career.js)
        game.emit('flag', v, true);
        break;
      case 'deed':
        if (addDeed(v[0], v[1], path)) notes.push(`Deed · ${nameOf(v[0])}: ${v[1]}`);
        break;
      case 'annal':
        addAnnal(path, v, s.year, C.scenario, s);
        break;
      default: break;
    }
  }
  return notes;
}

// Is a Night Talk ready this week? Both officers serve the player, are not marching, and stand in one city.
export function talkPlace(a) {
  const s = game.s, p = s.player;
  const [x, y] = a.pair || [];
  const sx = s.gens[x], sy = s.gens[y];
  const ok = (st) => st && st.status === 'active' && st.faction === p && !st.army && st.city;
  if (!ok(sx) || !ok(sy) || sx.city !== sy.city) return null;
  return sx.city;
}

export class EventSystem {
  constructor(app) {
    this.app = app;
  }

  get list() {
    return C.scenario?.events || [];
  }

  trigger(type, ctx = {}) {
    const s = game.s;
    const none = { matched: 0, override: null, present: async () => {} };
    if (!s || !C.scenario || s.over) return none;
    const pre = [];
    if (type === 'week') { this.expireLantern(pre); this.hintTalk(pre, ctx); }
    if (type === 'start') this.startMemory(pre);
    const matched = this.list.filter((ev) => ev.trigger === type && (ev.once === false || !s.fired[ev.id]) && this.check(ev.when || {}, ctx) && this.ready(ev));
    if (!matched.length && !pre.length) return none;
    const pres = [];
    const override = {};
    for (const ev of matched) {
      if (!this.ready(ev)) continue; // an earlier event this round lit a lantern or told a story
      if (ev.once !== false) s.fired[ev.id] = true;
      let held = false; // after a choice, the rest of the event waits for the player's answer
      for (const a of ev.actions) {
        if (a.do === 'choice') {
          if (this.autoChoose) { let i = this.autoChoose(a, ev); const P = this.priced(a); if (P[i]?.short) i = P.findIndex((p) => !p.short); this.choose(a, i, ev, pres); }
          else { pres.push({ do: 'choice', a, ev }); held = true; }
        } else if (held && !PRESENT.has(a.do)) pres.push({ do: 'apply', a, ctx, ev });
        else if (PRESENT.has(a.do)) { pres.push(a); if (a.do === 'dialogue' || a.do === 'narrate') s.storyWeek = s.week; }
        else this.apply(a, ctx, override, pres, ev);
      }
    }
    if (type === 'start' && pre.memLines?.length) {
      // a line remembered from an earlier chapter is spliced in after the opening's first narration card
      const k = pres.findIndex((a) => a.do === 'narrate');
      pres.splice(k + 1, 0, { do: 'dialogue', lines: pre.memLines });
    }
    pres.unshift(...pre);
    return { matched: matched.length || pre.length, override: Object.keys(override).length ? override : null, present: () => this.play(pres) };
  }

  // The ending of a path (scenario `finale`, read by storyui.js pathEnding): the first telling of each verse
  // whose `when` holds now (a verse with none is passed over), and the judgement the profile's memory earns:
  // `order` flags against `chaos` flags, one saying if it leads by `lead` or more, both sayings if neither does.
  finale(sc = C.scenario) {
    const F = sc?.finale;
    if (!F || !game.s) return null;
    const verses = (F.verses || []).map((v) => v.find((t) => this.check(t.when || {}, {}))?.text).filter(Boolean);
    const J = F.judgement;
    if (!J) return { verses, judgement: null };
    const count = (list) => (list || []).filter((f) => recalls(f)).length;
    const d = count(J.order) - count(J.chaos), lead = J.lead ?? 3;
    const key = d >= lead ? 'order' : d <= -lead ? 'chaos' : 'both';
    return { verses, judgement: { key, ...J.tellings[key] } };
  }

  // A Night Talk event is only taken (and marked fired) in a week when its talk can be offered.
  ready(ev) {
    const t = ev.actions.find((a) => a.do === 'nighttalk');
    if (!t) return true;
    const s = game.s;
    if (s.lantern || s.week - (s.talkWeek ?? -99) < TALK_GAP || s.storyWeek === s.week) return false;
    return !!talkPlace(t);
  }

  // Give a location hint once per talk without directing players to an unlit lantern.
  hintTalk(pre, ctx) {
    const s = game.s;
    if (s.lantern || s.week - (s.talkWeek ?? -99) < TALK_GAP) return;
    for (const ev of this.list) {
      if (ev.trigger !== 'week' || s.fired[ev.id] || s.talkHint?.[ev.id]) continue;
      const t = ev.actions.find(a => a.do === 'nighttalk');
      if (!t || !this.check(ev.when || {}, ctx) || talkPlace(t)) continue;
      if (!t.pair.every(id => s.gens[id]?.status === 'active' && s.gens[id].faction === s.player)) continue;
      (s.talkHint ||= {})[ev.id] = s.week;
      pre.push({ do: 'toast', text: `<b>夜話 Night Talk</b> · Rest ${t.pair.map(nameOf).join(' and ')} in the same city until a quiet week begins.` });
      return;
    }
  }

  // What an answer costs, and whether it can be paid. The price is what its own `supply` actions take, or what its gate
  // asks (`if: { resourceAtLeast: { gold, food } }`): { gold, food, short }. (Neither was looked at, and a treasury with
  // nothing in it bought a wall for 80 gold.) Two answers that cannot be paid are both open: the story has to go on,
  // and takes what there is.
  priced(a) {
    const s = game.s;
    const list = (a.options || []).map((o) => {
      const need = o.if?.resourceAtLeast || {}, of = (k) => Math.max(need[k] || 0, -(o.actions || []).reduce((n, x) => n + (x.do === 'supply' ? x[k] || 0 : 0), 0), 0);
      const gold = of('gold'), food = of('food');
      return { gold, food, short: gold > s.gold || food > s.food };
    });
    if (list.every((p) => p.short)) for (const p of list) p.short = false;
    return list;
  }

  // A choice was made: record it, apply the option's effects, and show what changed.
  choose(a, i, ev, pres) {
    const s = game.s;
    const id = a.id || ev?.id || 'choice';
    const opt = a.options?.[i];
    if (!opt) return;
    s.choices ||= {};
    s.choices[id] = i;
    const list = [...(opt.effects || [])];
    if (opt.set) list.push({ flag: opt.set }); // shorthand from STORY_BIBLE §6.4
    if (opt.annal) list.push({ annal: opt.annal });
    const notes = applyEffects(list, id);
    for (const n of notes) pres.push({ do: 'toast', text: n, story: true });
    // an option may carry story actions of its own (men given or withheld, grain spent): they act with the answer
    for (const act of opt.actions || []) { if (PRESENT.has(act.do)) pres.push(act); else this.apply(act, {}, {}, pres, ev); }
    game.checkObjectives(); // a choice may be the last thing an objective waits for (a `flag` objective)
  }

  // Chapter start: effects remembered from earlier chapters on the same path, and lines from any path.
  startMemory(pre) {
    const sc = C.scenario;
    if (sc?.id) forgetChapter(sc.id); // this run will write the chapter's flags again
    if (!sc?.onMemory || this.noMemory) return;
    const lines = [];
    for (const [flag, m] of Object.entries(sc.onMemory)) {
      const r = recalls(flag);
      if (!r) continue;
      if (m.effects && r.path === sc.path) {
        const notes = applyEffects(m.effects, `onMemory:${flag}`, { start: true });
        for (const n of notes) pre.push({ do: 'toast', text: n, story: true });
      }
      if (m.line) lines.push(m.line);
    }
    pre.memLines = lines;
  }

  // A lantern lasts one week; an unopened one is lost for this run.
  expireLantern(pre) {
    const s = game.s;
    const L = s.lantern;
    if (!L || s.week <= L.week) return;
    markTalk(L.id, 'missed', L.lines, L.pair, C.scenario?.path);
    s.lantern = null;
    game.emit('lantern', null);
    pre.push({ do: 'toast', text: 'The lantern has gone out. That night\'s talk is lost.' });
  }

  // The player opened the lantern: returns the talk to play, and applies its effects (once).
  takeLantern() {
    const s = game.s;
    const L = s.lantern;
    if (!L) return null;
    s.lantern = null;
    game.emit('lantern', null);
    markTalk(L.id, 'seen', L.lines, L.pair, C.scenario?.path);
    const notes = applyEffects(L.effects || [], L.id);
    return { ...L, notes };
  }

  check(w, ctx) {
    const s = game.s, p = s.player;
    const facIs = (v, f) => (v === 'player' ? f === p : v === f);
    if (w.week !== undefined && s.week !== w.week) return false;
    if (w.weekGte !== undefined && s.week < w.weekGte) return false;
    if (w.flag && !s.flags[w.flag]) return false;
    if (w.notFlag && s.flags[w.notFlag]) return false;
    // since: { flag: weeks } the flag was set at least that many weeks ago (Zhou Yu crosses some weeks after the fire)
    if (w.since) for (const [f, n] of Object.entries(w.since)) if (!s.flags[f] || s.week - (s.flagAt?.[f] ?? s.week) < n) return false;
    if (w.owner) for (const [c, f] of Object.entries(w.owner)) if (!facIs(f, s.cities[c]?.owner)) return false;
    if (w.status) for (const [o, st] of Object.entries(w.status)) if (s.gens[o]?.status !== st) return false;
    // serves: { officer: faction | 'player' } he is active and under that banner (a captive or a dead man serves no one)
    // (an officer away on an errand serves still: js/envoys.js)
    const serving = (o) => s.gens[o]?.status === 'active' || s.gens[o]?.status === 'envoy';
    if (w.serves) for (const [o, f] of Object.entries(w.serves)) if (!serving(o) || !facIs(f, s.gens[o].faction)) return false;
    if (w.notServes) for (const [o, f] of Object.entries(w.notServes)) if (serving(o) && facIs(f, s.gens[o].faction)) return false;
    if (w.with && ctx.with !== w.with) return false; // trigger `pact`: the side the alliance is with
    if (w.city && ctx.city !== w.city) return false;
    if (w.kind && ctx.kind !== w.kind) return false;
    if (w.att && ctx.att !== w.att) return false;
    if (w.def && ctx.def !== w.def) return false;
    if (w.officer && ctx.att !== w.officer && ctx.def !== w.officer) return false;
    if (w.notOfficer && (ctx.att === w.notOfficer || ctx.def === w.notOfficer)) return false;
    if (w.fights && !(ctx.in || [ctx.att, ctx.def]).includes(w.fights)) return false; // on the field, leading or beside the leader
    if (w.escaped !== undefined && !!ctx.escaped !== w.escaped) return false;
    if (w.player !== undefined && !!ctx.player !== w.player) return false;
    if (w.through && !(ctx.path || []).includes(w.through)) return false;
    if (w.leaves && !(w.leaves.includes(ctx.path?.[0]) && !w.leaves.includes(ctx.dest))) return false; // a march out of these cities
    if (w.loser && ctx.loser !== w.loser) return false;
    if (w.winner && ctx.winner !== w.winner) return false;
    if (w.winnerSide && (w.winnerSide === 'player') !== (ctx.winnerFac === p)) return false;
    if (w.fate && ctx.fate !== w.fate && !(w.fate === 'captured' && ctx.fate === 'surrendered') && !(w.fate === 'slain' && ctx.fate === 'defiant') && !(w.fate === 'fled' && ctx.fate === 'gone')) return false;
    if (w.to && !facIs(w.to, ctx.to)) return false;
    if (w.memory && !recalls(w.memory)) return false;
    if (w.notMemory && recalls(w.notMemory)) return false;
    if (w.choice) for (const [id, i] of Object.entries(w.choice)) if (s.choices?.[id] !== i) return false;
    // an officer's health as a share of his full health (after a battle: what he came out with)
    const hpOf = (id) => { const st = s.gens[id]; return st && GEN[id] && st.status === 'active' ? st.hp / genStats(GEN[id], st).maxhp : 0; };
    if (w.hpGte) for (const [id, f] of Object.entries(w.hpGte)) if (hpOf(id) < f) return false;
    if (w.hpLt) for (const [id, f] of Object.entries(w.hpLt)) if (hpOf(id) >= f) return false;
    if (w.hungryGte !== undefined && (s.hungry || 0) < w.hungryGte) return false; // weeks in a row the army has gone without grain
    // at: { officer: city } he is active and standing in that city, not on the march (Cao Cao aboard the fleet at Wulin)
    if (w.at) for (const [o, c] of Object.entries(w.at)) if (!game.standsIn(o, c)) return false;
    // notAt: { officer: city } he is not standing there: elsewhere, on the march, or out of the story (Pang De off the low ground)
    if (w.notAt) for (const [o, c] of Object.entries(w.notAt)) if (game.standsIn(o, c)) return false;
    if (w.any && !w.any.some((x) => this.check(x, ctx))) return false; // any: [conditions, ...] at least one holds
    return true;
  }

  apply(a, ctx, override, pres, ev) {
    const s = game.s;
    const facId = (f) => (f === 'player' ? s.player : f);
    switch (a.do) {
      case 'flag':
        if (!s.flags[a.set]) (s.flagAt ||= {})[a.set] = s.week; // the week it was first set (read by `since`)
        s.flags[a.set] = true;
        game.emit('flag', a.set, true);
        break;
      case 'unflag':
        delete s.flags[a.set];
        game.emit('flag', a.set, false);
        break;
      case 'join': {
        const st = s.gens[a.officer];
        if (!st) break;
        const f = facId(a.faction);
        if (f !== s.player) game.gearLeaves(a.officer);
        game.removeArmy(a.officer);
        st.status = 'active';
        st.faction = f;
        st.captor = null;
        st.city = s.cities[a.city]?.owner === f ? a.city : game.citiesOf(f)[0];
        st.bonus = gearBonus(st);
        st.troops = Math.round(maxTroops(GEN[a.officer], st) * (a.troops ?? 0.85));
        st.hp = genStats(GEN[a.officer], st).maxhp;
        game.emit('roster', a.officer);
        break;
      }
      case 'status': {
        const st = s.gens[a.officer];
        if (!st) break;
        if (a.status !== 'active') { game.gearLeaves(a.officer, a.status === 'dead'); game.removeArmy(a.officer); st.city = null; }
        if (a.status !== 'captive') delete st.captor; // a prisoner the story sets free (Liu Bei gone south from Runan)
        st.status = a.status;
        game.emit('roster', a.officer);
        break;
      }
      case 'item': {
        // whoever carries it puts it down (and is no stronger than he is without it: his health keeps to its new limit)
        const strip = (item) => { for (const [id, st] of Object.entries(s.gens)) if (st.items?.includes(item)) { st.items = st.items.filter((x) => x !== item); st.bonus = gearBonus(st); if (GEN[id]) st.hp = Math.min(st.hp, genStats(GEN[id], st).maxhp); } };
        if (a.remove) { // a treasure is lost for good (Shadow Runner is shot at the Yu river)
          (s.lost ||= {})[a.item] = true;
          s.treasury = s.treasury.filter((x) => x !== a.item);
          strip(a.item);
          game.emit('roster');
          break;
        }
        if (a.take) { // a treasure changes hands: it leaves whoever holds it (Red Hare is led out of Xiapi by night)
          s.treasury = s.treasury.filter((x) => x !== a.item);
          strip(a.item);
        }
        const owned = new Set([...s.treasury, ...Object.values(s.gens).flatMap((g) => g.items || [])]);
        if (owned.has(a.item)) break;
        if (a.to && s.gens[a.to]) { s.gens[a.to].items.push(a.item); s.gens[a.to].bonus = gearBonus(s.gens[a.to]); }
        else s.treasury.push(a.item);
        if (a.take) game.emit('roster');
        break;
      }
      case 'march': { // { officer, dest, must? }: the story sends an officer down the road
        const st = s.gens[a.officer], o = s.cities[a.dest]?.owner;
        // against an enemy town, an officer of the computer side with no army left (under 5 men, the least that
        // counts as one in a battle) is not sent: "every rider he has" is those who still have riders
        // (the dyke sortie of chapter 4 sent Gao Shun out with 0 men and Zhang Liao with 1)
        if (st && st.faction !== s.player && st.troops < 5 && o && game.hostile(o, st.faction)) break;
        const army = game.march(a.officer, a.dest);
        // must: his first meeting is the story's own and is fought whatever the numbers (an ambush); after it he
        // counts his men like anyone else (Game.aiBalks)
        if (army && a.must) army.must = true;
        break;
      }
      case 'move': { // officers are set down in a city without marching there (a column that got away in the night)
        for (const id of a.officers || [a.officer]) {
          const st = s.gens[id];
          if (!st || st.status !== 'active') continue;
          // never into a town his enemy holds (the player took it before the story came to it): he stays where he is
          // (he stood there beside the enemy's garrison, with no battle between them, until one of them marched)
          const o = s.cities[a.city]?.owner;
          if (o && o !== st.faction && game.hostile(o, st.faction)) continue;
          game.removeArmy(id);
          st.city = a.city;
        }
        game.emit('roster');
        break;
      }
      case 'owner': // a city changes hands without a battle; anyone of another side still inside is put out
        if (s.cities[a.city] && s.cities[a.city].owner !== facId(a.faction)) game.capture(a.city, facId(a.faction));
        break;
      case 'losses': { // a story costs men and blood: { officers, troops: share kept, hp: share kept }
        // or everyone standing in one city: { in: city, faction?: whose men (default: the city's owner) }
        const who = a.in ? game.gensIn(a.in, a.faction ? facId(a.faction) : undefined) : a.officers || [a.officer];
        for (const id of who) {
          const st = s.gens[id];
          if (!st || st.status !== 'active') continue;
          if (a.troops !== undefined) st.troops = Math.max(1, Math.round(st.troops * a.troops));
          if (a.hp !== undefined) st.hp = Math.max(1, Math.round(st.hp * a.hp));
        }
        game.emit('roster');
        break;
      }
      case 'rally': { // stragglers come back: { in: city or [cities], faction?, troops: share of full strength added (capped at full) }
        // to the officers standing there and to those marching on a road into or out of them (a city taken by
        // storm is taken before its army is set down in it, and the men beside him are still on the road)
        const at = [].concat(a.in), f = a.faction ? facId(a.faction) : null;
        const marching = s.armies.filter((ar) => (!f || ar.fac === f) && [ar.path[ar.i], ar.path[ar.i + 1]].some((c) => at.includes(c))).map((ar) => ar.gen);
        const who = [...new Set([...at.flatMap((c) => game.gensIn(c, f ?? undefined)), ...marching])];
        for (const id of who) {
          const st = s.gens[id];
          if (!st || st.status !== 'active') continue;
          const mx = maxTroops(GEN[id], st);
          st.troops = Math.min(mx, Math.round(st.troops + mx * (a.troops ?? 0.25)));
        }
        game.emit('roster');
        break;
      }
      case 'seize': { // officers are taken by the player without a battle: { officers } or { faction } (all of them), optionally { in: city }
        const f = a.faction && facId(a.faction);
        const who = a.officers || Object.keys(s.gens).filter((id) => s.gens[id].faction === f);
        for (const id of who) {
          const st = s.gens[id];
          if (!st || st.status !== 'active' || st.faction === s.player || (f && st.faction !== f)) continue;
          if (a.in && st.city !== a.in) continue;
          game.captureGen(id, s.player);
        }
        game.emit('roster');
        break;
      }
      case 'look': // an officer is changed from now on: { officer, set: { eyepatch: true }, special?: {...}, quote? }
        game.setLook(a.officer, { look: a.set || {}, ...(a.special ? { special: a.special } : {}), ...(a.quote ? { quote: a.quote } : {}) });
        break;
      case 'baseless': { // a side loses its base: { faction } none of its cities is supplied from now on ({ off: true } restores it)
        const f = facId(a.faction);
        if (!s.facs[f]) break;
        if (a.off) { if (s.baseless) delete s.baseless[f]; } else (s.baseless ||= {})[f] = true;
        game.supply();
        break;
      }
      case 'flood': // a city is drowned: its walls count for `fort` (default 0), its garrison thins each week and fights hungry
        if (!s.cities[a.city]) break;
        // { city, off: true }: the water goes down (the walls stay as the flood left them)
        if (a.off) { if (s.flooded?.[a.city]) { delete s.flooded[a.city]; game.emit('flood', a.city, false); } break; }
        (s.flooded ||= {})[a.city] = true;
        s.cities[a.city].fort = Math.max(0, Math.min(5, a.fort ?? 0));
        game.emit('flood', a.city, true);
        break;
      case 'supply': // gold and grain come in (or go out)
        s.gold = Math.max(0, Math.round(s.gold + (a.gold || 0)));
        s.food = Math.max(0, Math.round(s.food + (a.food || 0)));
        break;
      case 'level': { // an officer rises: { officer, add } levels, or { officer, to } at least that level (Guan Yu at Baima)
        const st = s.gens[a.officer];
        // through game.setLevel, so a level the story gives can awaken him (覺醒) as one he earned would
        // it also lifts a chapter's hold on him (`capLv`); { officer, free: true } only lifts it
        if (st && st.status === 'active') {
          st.uncapped = true;
          if (!a.free) game.setLevel(a.officer, a.to !== undefined ? Math.max(st.lv, a.to) : st.lv + (a.add || 1));
          game.emit('roster', a.officer);
        }
        break;
      }
      case 'fight': // a battle the story starts itself; in play it waits its turn behind the scene before it
        if (this.syncFight) this.startFight(a); else pres.push(a);
        break;
      case 'battle': {
        const { do: _d, ...rest } = a;
        if (override.endure && rest.duel) break; // an escape already set for this battle outranks a duel
        if (rest.tag) {
          // a tag team is whoever on the list serves the player now (a captive or unrecruited hero sits out)
          rest.tag = rest.tag.filter((id) => s.gens[id]?.status === 'active' && s.gens[id]?.faction === s.player);
          if (!rest.tag.length) { delete rest.tag; delete rest.duel; delete rest.retreatAt; delete rest.fate; }
        }
        // whoever the story itself calls out stands fit to fight (Lu Bu, beaten in the field that same week, met the fire at Puyang on 1 HP)
        for (const id of [rest.att, rest.def]) this.fit(id);
        // Gao Shun, beaten in the field the same week, met "The Formation Breakers" with 1 HP and no men: his second wind
        // blew at the first drum, over an empty field. The first time, he has gathered what he could.
        if (rest.boss && ctx?.player && ev?.id && !s.staged?.[ev.id]) {
          const id = [rest.def, ctx.att, ctx.def].find((x) => x && s.gens[x] && s.gens[x].faction !== s.player), st = s.gens[id];
          if (st?.status === 'active' && GEN[id]) {
            const hp = Math.round(genStats(GEN[id], st).maxhp * (id === rest.def ? 0 : BOSS_HP)), men = rest.boss.men ?? BOSS_MEN; // (men: 0, the bridge: twenty riders are the point; a defender the story names has STAGE_HP, and Lu Bu at the White Gate is meant to be worn down)
            (s.staged ||= {})[ev.id] = st.hp < hp || st.troops < men ? 2 : 1;
            st.hp = Math.max(st.hp, hp); st.troops = Math.max(st.troops, men);
          }
        }
        Object.assign(override, rest);
        break;
      }
      case 'effects':
        for (const n of applyEffects(a.list, ev?.id || 'effects')) pres.push({ do: 'toast', text: n, story: true });
        break;
      case 'nighttalk': {
        const city = talkPlace(a);
        if (!city) break;
        s.lantern = { id: ev?.id || 'talk', city, pair: a.pair, effects: a.effects || [], lines: a.lines, week: s.week, title: a.title || null };
        s.talkWeek = s.week;
        game.emit('lantern', s.lantern);
        pres.push({ do: 'invite', id: s.lantern.id });
        break;
      }
      case 'burn':
        s.burning[a.city] = true;
        game.emit('burn', a.city);
        break;
      case 'ai': // a faction changes its mind: { faction, aggression?, rulerRides?, graceWeeks?, holds? } (read by Game.aiMilitary)
        s.aiMods ||= {};
        // (graceWeeks: a side that kept to its own bank until now may march from this week: Wu after the fire)
        s.aiMods[facId(a.faction)] = { ...s.aiMods[facId(a.faction)], ...(a.aggression !== undefined ? { aggression: a.aggression } : {}), ...(a.rulerRides !== undefined ? { rulerRides: a.rulerRides } : {}), ...(a.graceWeeks !== undefined ? { graceWeeks: a.graceWeeks } : {}),
          ...(a.holds !== undefined ? { holds: a.holds } : {}) }; // holds: [officers] who keep to their walls from now on (Guan Yu inside his rings)
        break;
      case 'succeed': // the lord is dead and his heir takes the banner: { faction, ruler, name? (the house's new name) }
        game.succeed(facId(a.faction), a.ruler, a.name);
        break;
      case 'date': // the years pass: { year, season? } the calendar reads this from now on (Ruxu in 213, Hefei in 215)
        game.setDate(a.year, a.season);
        break;
      case 'famine': // a hard season for everyone: { weeks, recovery (troop refill multiplier), orders (per week) }
        s.famine = { until: s.week + (a.weeks || 4), recovery: a.recovery ?? 0.5, orders: a.orders ?? -1 };
        break;
      case 'fort': // set (value) or change (add) a city's wall level, clamped to 0..5
        if (s.cities[a.city]) s.cities[a.city].fort = Math.max(0, Math.min(5, a.value ?? (s.cities[a.city].fort + (a.add || 0))));
        break;
      case 'relation':
        if (a.rel !== 'ally') partWays(game, facId(a.a), facId(a.b)); // (an alliance the player made ends here, and nobody is blamed for it)
        game.setRel(facId(a.a), facId(a.b), a.rel);
        game.supply(); // (who is a friend decides which towns the grain can pass through)
        break;
      case 'orders':
        s.orders = Math.max(0, (s.orders || 0) + (a.add || 0));
        break;
      case 'objective':
        // { text, towns?: [ids], then?, hold?: [ids] }: once every town in `towns` is the player's the line becomes `then`
        // (and goes back if one is lost); a town in `hold` that has fallen is named in front of it (Game.goalLine)
        s.goal = a.towns || a.hold ? { text: a.text, towns: a.towns, then: a.then, hold: a.hold } : null;
        s.objective = game.goalLine() ?? a.text;
        pres.push({ do: 'goal' });
        break;
      case 'end':
        s.over = a.result;
        s.overText = a.text || '';
        game.emit('over', a.result);
        break;
      default:
        console.warn('unknown event action', a);
    }
  }

  // A battle the story starts (action `fight`): { att, def, road: [cityA, cityB], sup: { officerId: [supporters] } }.
  // It is a field battle on that road between two officers wherever they stand, with the armies named in `sup`
  // (none when left out). The battle_start events that match it give the rest (endure, hunt, title, ...).
  /** An officer the story itself calls out stands fit to fight. */
  fit(id) { const st = game.s.gens[id]; if (st?.status === 'active' && GEN[id]) st.hp = Math.max(st.hp, Math.round(genStats(GEN[id], st).maxhp * STAGE_HP)); }
  startFight(a) {
    const s = game.s;
    if (!s || s.over || game.pending) return;
    recallEnvoy(game, a.att); recallEnvoy(game, a.def);
    const ok = (id) => s.gens[id]?.status === 'active';
    if (!ok(a.att) || !ok(a.def)) return;
    for (const id of [a.att, a.def]) this.fit(id); // (Zhou Tai met Zhao Yun on 1 HP of 1711, and Gan Ning rode after Huang Zu on 1)
    const sup = {};
    // supIn: only supporters standing in the same city as their officer come (the men aboard the fleet with Cao Cao)
    const near = (x, id) => !a.supIn || (s.gens[x].city && s.gens[x].city === s.gens[id]?.city && !s.gens[x].army);
    for (const [id, list] of Object.entries(a.sup || {})) sup[id] = list.filter((x) => x !== id && ok(x) && s.gens[x].faction === s.gens[id]?.faction && near(x, id)); // (a list such as 'every Wei officer' holds the man himself)
    game.encounter({ kind: 'field', att: a.att, def: a.def, road: a.road, forced: true, sup, armyA: game.armyOf(a.att)?.id, armyB: game.armyOf(a.def)?.id });
  }

  // A council is held where the lord can sit: a town named in the chapter's `seats` that has fallen gives way to the
  // largest town still held (Wu's fourth chapter held court in Chaisang while Huang Zu had it).
  seat(place) {
    const s = game.s, sc = C.scenario;
    if (!place || !s || !(sc?.seats || []).includes(place) || s.cities[place]?.owner === s.player) return place;
    const own = Object.keys(s.cities).filter((c) => s.cities[c].owner === s.player).sort((a, b) => (CITY[b]?.size || 0) - (CITY[a]?.size || 0));
    return own[0] || place;
  }
  async play(list) {
    const app = this.app;
    for (const a of list) {
      if (game.s?.over && a.do !== 'dialogue' && a.do !== 'narrate') continue;
      if ((a.do === 'dialogue' || a.do === 'narrate') && game.s) game.s.storyWeek = game.s.week; // no lantern in a week with a story scene
      switch (a.do) {
        case 'narrate': await app.narrate(a.lines, a.scene); break;
        case 'dialogue': await app.dialogue(a.lines, this.seat(a.place), { ...(a.scene ? { scene: a.scene } : {}), ...(a.where ? { where: a.where } : {}) }); break; // (where: { zh, en }, a place that is not on the map)
        case 'choice': {
          const at = this.seat(a.a.place), i = await app.choice({ ...a.a, place: at, prices: this.priced(a.a) });
          const sub = [];
          this.choose(a.a, i, a.ev, sub);
          await this.play(sub);
          break;
        }
        case 'apply': {
          const sub = [];
          this.apply(a.a, a.ctx, {}, sub, a.ev);
          await this.play(sub);
          break;
        }
        case 'camera':
          if (app.mode === 'map') { app.map.flyToCity(a.city, a.distance ?? 45, 1.2); await new Promise((r) => setTimeout(r, 1000)); }
          break;
        case 'goal': app.newGoal?.(); break;
        case 'toast': app.toast(a.text, a.story ? 3000 : 4200); if (a.story) await new Promise((r) => setTimeout(r, 450)); break;
        case 'invite':
          if (game.s?.lantern?.id === a.id) await app.nightInvitation?.();
          break;
        case 'tutorial': app.tutorial?.start(a.step, a); break;
        case 'fight': this.startFight(a); break;
        default: break;
      }
    }
  }
}

// Build the condition context for a campaign encounter.
export function encounterCtx(e) {
  const s = game.s;
  // in: every officer on the field, commanders and the officers who stand with them (condition `fights`)
  const inField = [e.att, e.def].filter(Boolean).flatMap((id) => [id, ...game.supporters(id, e)]);
  return { kind: e.kind, city: e.city, att: e.att, def: e.def, player: e.attFac === s.player || e.defFac === s.player, attFac: e.attFac, defFac: e.defFac, in: inField };
}
export function battleEndCtx(res) {
  const s = game.s;
  const e = res.e;
  return { ...encounterCtx(e), winner: res.W, loser: res.L, winnerFac: s.gens[res.W]?.faction, fate: res.fate, cityTaken: res.cityTaken, escaped: !!res.r?.escaped };
}
export { CITY };
