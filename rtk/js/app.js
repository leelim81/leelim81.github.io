import { Engine, shakeMode, setShakeMode, hapticsOn, setHaptics, closeUpMode, setCloseUp } from './engine.js';
import { chipShort } from './frame.js';
import { langRow, isChinese, currentLang } from './lang.js';
import { textSize, setTextSize, uiScale } from './uiscale.js';
import { classBadge, classInfo, CLASSES } from './classes.js';
import { gearSeals, gearDots, gearLines, gearMark, gearBonusText, gearOf, gearEffects, gearGoodFor, warText } from './gear.js';
import { treasury, giveTo, takeFor } from './gearui.js';
import { Audio } from './audio.js';
import { game, Game, CITY, GEN, ITEM, fac, DAY_SEC, ADJ, difficultyFor, foePowerOf, WALL_DEF, DRILL, LORDS_SLOT } from './game.js';
import { newNames } from './repute.js';
import { FACTIONS } from './data.js';
import { C, useScenario, useConquest, useWarlordsMap } from './content.js';
import { indexContent } from './game.js';
import { EventSystem, encounterCtx, battleEndCtx } from './events.js';
import { Tutorial } from './tutorial.js';
import { SCENARIOS as REG } from '../content/index.js';
import { deedsOf, profile, syncAnnals } from './profile.js';
import { conversation, warmDialogue } from './dialogue.js';
import { vistaClass, vistaHTML, airHTML } from './vistas.js';
import { chapterCard, choiceCard, teaserCard, pathEnding, showLantern, nightInvitation, visitLantern, annalsScreen, speakerOf } from './storyui.js';
import { hallScreen, noteAwake } from './hall.js';
import { keepMoment, backWeek, takeBack, moments } from './rewind.js';
import * as Career from './career.js';
import { startOffline } from './offline.js';
import { offlineChip, offlineRow } from './offlineui.js';
import { recordScreen, rankPlaque, sealsHTML, goalsHTML, goalsNow, goalSeals, hasPrep, prepScreen, meritsScreen, noteBadges, showBadges, dropBadges, tellSteam, chapterOnSteam } from './record.js';
import { versusModes } from './versusmode.js';
import { lordsHere, councilsHere, lordsEncounter, lordsHud, lordsDrama, lordsCanPick, resumeLords, lordTag, lordsMap, lordsSaveMenu, lordsSession } from './lords.js';
import { coopChoices } from './coop.js';
import { wholeTag } from './flawless.js';
import { setbackWords } from './setback.js';
import { afterCard, battleStrip, captiveTip } from './aftermath.js';
import { Counsel, tone, sees, adviserOf, mark, steady } from './adviser.js';
import { siegeChance } from './strategy.js';
import { envoysOpen, envoysWaiting, lessonsDue, envoysPage, envoysPress, planEnvoy, askBreak, sendScene, envoyScene, tells, rumour } from './envoyui.js';
import { awayNote, allyOf } from './envoys.js';
import { mapKeyCamera } from './appkeys.js';
const HULAO = REG.wei_01_hulao;
const PUYANG = REG.wei_02_puyang;
const WANCHENG = REG.wei_03_wancheng;
const XIAPI = REG.wei_04_xiapi;
const GUANDU = REG.wei_05_guandu;
const CHIBI = REG.wei_06_chibi;
const TONGGUAN = REG.wei_07_tongguan;
const XIAOYAO = REG.wei_08_xiaoyao;
const FANCHENG = REG.wei_08_fancheng; // (chapter 9: its id is from when there were eight, and saves know it by that)

// A chapter's painting. Wei's first six are a sheet of three columns and two rows (assets/art/campaigns.webp); the
// last three sit side by side on a second sheet (campaigns-b.webp, css/campaign.css .scene-paint.b: Tong Pass, Fan, Hefei). Wu's and
// Shu's are a sheet each, four columns and two rows (campaigns-wu.webp, campaigns-shu.webp, .scene-paint.p).
const scenePaint = (i, path = 'wei') => (path !== 'wei'
  ? `<span class="scene-paint p ${path}" style="--tile:${(i % 4) * 100 / 3}% ${Math.floor(i / 4) * 100}%"></span>`
  : i < 6
    ? `<span class="scene-paint" style="--tile:${i % 3 * 50}% ${Math.floor(i / 3) * 100}%"></span>`
    : `<span class="scene-paint b" style="--tile:${[0, 100, 50][i - 6]}% 0"></span>`);
// A hurt officer's health under his men on his card (none at full health): choosing who rides out, the card said
// how many men he had and nothing of the wound he carried into the fight.
const hurtBar = (id) => {
  const st = game.st(id), mx = game.stats(id).maxhp, hp = Math.ceil(Math.max(0, st.hp ?? mx));
  if (!(hp < mx)) return '';
  const k = hp / mx;
  return `<span class="hb${k < 0.35 ? ' low' : k < 0.7 ? ' mid' : ''}" title="HP ${hp} of ${mx}" aria-label="Health ${hp} of ${mx}"><i style="width:${Math.max(4, k * 100)}%"></i></span>`;
};
// Whether a lose objective can still happen, and so is listed: of the week limits the one that counts now
// (game.deadline) and any whose clock is only held (it can start again: Xiapi's thaw while both dykes are held),
// and not a rule the story has switched off (`notFlag`: Fan cannot be "stormed" once given up).
const loseListed = (o) => (o.type === 'deadline' ? o === game.deadline()?.of || game.clock(o) === 'held' : !(o.notFlag && game.s.flags[o.notFlag]));
// One lose objective as the Objectives panel says it ("Defeat if: ..."); a scenario can word it itself with `short`.
function loseLine(o) {
  if (o.short) return o.short.replace('{week}', game.deadlineWeek(o) ?? o.week ?? ''); // ({week}: a limit counted from a story flag)
  switch (o.type) {
    case 'deadline': return `week ${game.deadlineWeek(o) ?? o.week} ends`;
    case 'lose_city': return `${CITY[o.city].name} falls`;
    case 'lose_all': return `${(o.cities || []).map((c) => CITY[c].name).join(', ').replace(/, ([^,]*)$/, ' and $1')} have all fallen`;
    case 'captured': return `${GEN[o.officer].name} is captured`;
    case 'hungry': return `the army goes ${o.weeks || 1} week${(o.weeks || 1) > 1 ? 's' : ''} in a row without grain`;
    default: return o.text || o.type;
  }
}
import { TROOPS, advantageText, LINES, genStats, isAwake, AWAKE_LV } from './troops.js';
import { FORMATIONS, FORM_IDS, FORM_FX, formAdvantage, scoutAccuracy, scoutReport, historyDepth } from './formations.js';
import { portrait, prewarm, clearPortraits, setPortraitFactionResolver, NEUTRAL } from './portraits.js';
import { setAwakeResolver } from './models.js';
import { awakeTitle, awakeLine } from './awaken.js';
import { artName } from './arts.js';
import { affairLine, inviteLine, affairMoment, steward, cups, giftWords } from './affairs.js';
import { taleOf } from './finds.js';
import { guestsOf } from './defect.js';
import { prizesOf } from './prize.js';
import { dealEdges } from './edges.js';
import { prizeScene } from './prizeui.js';
import { lastStand, CUT } from './laststand.js';
import { guestScene, leftScene, guestLine, guestRumour } from './guests.js';
import { loadVoices, voicesSoon } from './voices.js';
import { releaseRep, executeRep, captiveLine, warnLine, oddsWord, lordLine, desertLine, homeLine, betrayLine, battleMood, intercedeLine, afterPleaLine, counselLine } from './court.js';
import { wireName, namePlate, drawPlate, nameBar, namePanel, rankNews, nameOrderScene, weekTags, nameTag, nameTags, did } from './reputeui.js';
import { natureOf, closeTo, bondWord } from './persona.js';
import { bloodOf, caughtBy, sparedBy } from './grudge.js';
import { WITHIN } from './onepress.js';
import { el, esc, sleep, pick, clamp, countTo, countDown, leave, SVG, sealHTML, setSeal, CREDIT } from './util.js';
import { toX, toZ } from './geo.js';
import { placeFor } from './backdrop.js';
import { proposals, signed, searchText } from './council.js';
import { roleId, REWARD_GOLD, BANQUET_GOLD, TRADE } from './economy.js';
import { DESKTOP, DEMO, inDemo } from './edition.js';
import { watchWindow, onDesk } from './deskwin.js';
import { fullGameCard } from './demo.js';
import { the } from './itemname.js';

const $ = (sel, root = document) => root.querySelector(sel);
// The men of an army that take the field. Difficulty scales every enemy army (Easy 4 in 5, Hard 23 in 20, capped at
// what its troop type can field); the player's own are never scaled. The screen before a fight and the battle both
// read this, so the two always agree.
const fieldMen = (n, type, f) => Math.min(TROOPS[type]?.maxCount || 100, Math.round(n * (f.id === game.s.player ? 1 : game.difficulty?.enemyTroops ?? 1)));
const ICON = {
  pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M3 6h18v2H3zM3 11h18v2H3zM3 16h18v2H3z"/></svg>',
  people: '<svg viewBox="0 0 24 24"><path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm7 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3.3 3.1-6 7-6s7 2.7 7 6v1H2zm15-6c2.8.3 5 2.4 5 5v2h-4v-1c0-2.4-.4-4.3-1-6z"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M12 3l10 9h-3v9h-5v-6h-4v6H5v-9H2z"/></svg>',
  full: '<svg viewBox="0 0 24 24"><path d="M3 3h7v2H5v5H3zm11 0h7v7h-2V5h-5zM3 14h2v5h5v2H3zm16 0h2v7h-7v-2h5z"/></svg>',
  tag: '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3L22 9.2l-5.2 4.9 1.4 7L12 17.8 5.8 21.1l1.4-7L2 9.2l7.1-.9z"/></svg>',
};
export const SCENARIOS = REG;
// the chapters of a path in their order, each opening when the one before it is cleared
const pathOf = (id) => Object.values(REG).filter((s) => s.path === id).sort((a, b) => a.chapter - b.chapter)
  .map((s, i, all) => ({ title: s.title, zh: s.zh, year: s.year, scenario: s, after: all[i - 1]?.id }));
const CHAPTERS = [
  { id: 'wei', name: 'Path of Wei', zh: '魏', color: '#2f6fd6', chapters: [
    { title: 'The Coalition at Hulao Gate', zh: '虎牢關之戰', year: 190, scenario: HULAO },
    { title: 'Flames of Puyang', zh: '濮陽之戰', year: 194, scenario: PUYANG, after: 'wei_01_hulao' },
    { title: 'Night Raid at Wancheng', zh: '宛城之戰', year: 197, scenario: WANCHENG, after: 'wei_02_puyang' },
    { title: 'The Flood of Xiapi', zh: '下邳之戰', year: 198, scenario: XIAPI, after: 'wei_03_wancheng' },
    { title: 'Battle of Guandu', zh: '官渡之戰', year: 200, scenario: GUANDU, after: 'wei_04_xiapi' },
    { title: 'Battle of Chibi', zh: '赤壁之戰', year: 208, scenario: CHIBI, after: 'wei_05_guandu' },
    { title: 'Tong Pass', zh: '潼關之戰', year: 211, scenario: TONGGUAN, after: 'wei_06_chibi' },
    { title: 'Eight Hundred Men', zh: '威震逍遙津', year: 215, scenario: XIAOYAO, after: 'wei_07_tongguan' },
    { title: 'The Flood at Fan Castle', zh: '樊城之戰', year: 219, scenario: FANCHENG, after: 'wei_08_xiaoyao' },
  ] },
  { id: 'shu', name: 'Path of Shu', zh: '蜀', color: '#2fa84f', chapters: pathOf('shu') },
  { id: 'wu', name: 'Path of Wu', zh: '吳', color: '#d33a2c', chapters: pathOf('wu') },
];
function progress() {
  try { return JSON.parse(localStorage.getItem('rtk.progress') || '{}') || {}; } catch (e) { return {}; }
}
// What a stand or a break-out asked of the player, said back to him when he has done it (a stand's battle speaks
// first, held.msg; a break-out does not). The order itself is not repeated: some open on a name or a scene
// ('Zhou Yu has landed ...'), which read wrongly here.
const goalMet = (held) => (held?.msg ? 'you held until the clock ran out.' : 'your men broke out, and the enemy could not stop them.');
function markCleared(id) {
  try { const p = progress(); p[id] = 'cleared'; localStorage.setItem('rtk.progress', JSON.stringify(p)); } catch (e) { /* ignore */ }
}
// the chapter's own numbers for this setting (call after useScenario)
function applyDifficulty(d, eased) {
  game.difficulty = difficultyFor(d, eased);
}
// After a defeat, on Easy and Normal: enemies a little weaker, if the player wants it. Offered, never done unasked;
// everything a chapter can earn still counts.
const mayEase = (sc, d) => d !== 'hard' && !!profile().losses[sc?.id];
const easeRow = (on) => `<div class="set-row ease"><div><b>Weaker enemies</b><small>Their blows are 10% lighter. Seals still count.</small></div><div class="seg easeopt"><button data-e="1" class="${on ? 'on' : ''}">On</button><button data-e="0" class="${on ? '' : 'on'}">Off</button></div></div>`;
const TIMES_BY_SEASON = { Spring: ['day', 'dawn', 'day'], Summer: ['day', 'day', 'dusk'], Autumn: ['dusk', 'day', 'dawn'], Winter: ['storm', 'day', 'dawn'] };



// A story battle on the water (js/naval.js), as the scenario gives it: sides by role ('player', 'foe'), and what
// the story has decided so far: `chainedIf` names the flag under which the player's fleet is chained, and
// `sickUnless` the flag that cures the northern men's seasickness.
function navalOf(n) {
  if (!n) return null;
  const S = (v) => (v === 'player' ? 0 : v === 'foe' ? 1 : v);
  const flags = game.s.flags || {};
  return {
    fire: !!n.fire, fireFrom: S(n.fireFrom ?? 'foe'), fireships: n.fireships, wind: n.wind,
    chained: n.chainedIf ? (flags[n.chainedIf] ? 0 : undefined) : S(n.chained),
    sick: n.sick && !(n.sickUnless && flags[n.sickUnless]) ? { 0: n.sick } : undefined,
    home: S(n.home), dyke: S(n.dyke), closeIn: n.closeIn,
  };
}

// Whose card it is, where players share a device ('' alone, and online), and how long a card waits when others wait for it
const lordName = (f) => (game.s?.lords && !lordsSession.net && lordsHere().length > 1 ? lordTag(f) : '');
const cardSecs = () => (lordsSession.net ? 12 : 0);

// Whom a town holds in its prison, on its sheet: the player's own prisoners, or officers of theirs in somebody else's.
const jail = (c) => {
  const p = game.s.player, mine = game.s.cities[c].owner === p, l = Object.keys(game.s.gens).filter((id) => { const st = game.st(id); return st.status === 'captive' && st.cell === c && (mine ? st.captor === p : st.faction === p); });
  if (!l.length) return '';
  const names = l.length < 3 ? l.map((id) => GEN[id].name).join(', ') : `${l.length} officers`;
  return `<span class="tag ${mine ? 'even' : 'bad'}"><b class="zh">獄</b> ${mine ? `In prison: ${esc(names)}` : `Yours in prison here: ${esc(names)}`}</span>`;
};

export class App {
  constructor({ ui, map, battle }) {
    this.ui = ui;
    this.map = map;
    this.battle = battle;
    this.layer = el('div', 'layer');
    this.layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
    ui.appendChild(this.layer);
    this.toasts = el('div', 'toast-area');
    ui.appendChild(this.toasts);
    this.speed = 1;
    this.paused = true;
    this.modalDepth = 0;
    this.sel = null;
    this.marchSel = new Set();
    this.mode = 'title';
    this.difficulty = 'normal';
    this.tutorialOn = true;
    this.events = new EventSystem(this);
    this.tutorial = new Tutorial(this);
    // the engine stepped the graphics down because the card was failing (js/engine.js stepDown)
    window.addEventListener('rtk:quality', (e) => this.toast(e.detail.bloom === false
      ? `The glow effect is off: ${e.detail.why} with it on. Choosing a Graphics setting in Settings turns it back on.`
      : `Graphics set to <b>${e.detail.name}</b>: ${e.detail.why} at the higher setting. Settings can change it.`));
    map.onPick = (o) => this.onPick(o);
    map.townsOnly = () => !!this.marching; // (a march wants a town)
    battle.signal = (name) => { if (!battle.versus) this.tutorial.signal(name); }; // (a Versus match is nobody's lesson)
    // 行軍 Manual is handed over at the first battle of chapter 2, with a lesson that plays once (js/battle.js teachManual)
    battle.guide = (steps, done) => this.tutorial.guide(steps, done);
    battle.onManualTaught = () => { try { localStorage.setItem('rtk.manualTaught', '1'); } catch (e) { /* private mode */ } if (game.s) game.s.flags.manual_taught = true; };
    battle.lookup = (id) => GEN[id];
    battle.lookupState = (id) => game.st(id);
    game.hooks.aiEncounter = (e) => {
      const t = this.events.trigger('ai_battle', encounterCtx(e));
      if (t.override) e.override = t.override;
      if (t.matched) this.queue(t.present);
    };
    game.on('battle', (res) => {
      this.noteFeat();
      const t = this.events.trigger('battle_end', battleEndCtx(res));
      if (t.matched) this.queue(t.present);
    });
    // a column of the computer side comes up to a fight and falls back from it (Game.aiBalks): the story may have a word
    game.on('balk', (e, id) => {
      const t = this.events.trigger('balk', { ...encounterCtx(e), officer: id });
      if (t.matched) this.queue(t.present);
    });
    game.on('ruler', () => { if (!game.s?.lords) this.reseat(); }); // a house has a new head: the HUD names him
    game.on('burn', (c) => this.map.setBurning(c, true));
    game.on('flood', (c, on) => this.map.setFlooded(c, on));
    game.on('look', () => { clearPortraits(); this.refreshSheet(); this.updateHud(true); }); // a changed face is painted again
    // 覺醒: whether an officer is awakened is read from the level he has reached in this campaign
    setAwakeResolver((g) => isAwake(g, game.s?.gens?.[g.id]));
    setPortraitFactionResolver((g, awake) => {
      const id = awake && (game.s?.gens?.[g.id]?.faction || g.faction);
      return (id && (C.FACTIONS[id] || FACTIONS[id])) || FACTIONS[g.faction] || NEUTRAL;
    });
    game.on('awaken', (id, lv0) => {
      noteAwake(id); // the Hall of Heroes shows his awakened form from now on
      this.map?.refreshToken?.(id);
      if (game.st(id)?.faction === game.s.player) { Career.bump('awakened'); this.queue(() => this.awakening(id, lv0)); }
      else this.feed(`${GEN[id].name} has awakened: ${awakeTitle(GEN[id]).name}.`, game.st(id)?.faction);
    });
    game.on('flag', () => { this.map.refreshLocks(); this.noteFeat(); }); // story flags can open locked roads
    game.on('roster', () => { this.muster(); this.refreshSheet(); this.updateHud(true); });
    // the career (js/career.js): what the badges count, away from the field
    game.on('found', () => Career.bump('found'));
    game.on('treasure', () => Career.bump('treasures'));
    game.on('goal', () => this.newGoal()); // the towns it asked for are taken, or one it holds is lost
    game.on('log', (m, cls, f) => { if (cls !== 'watch' || !councilsHere()) this.feed(m, f); }); // ('watch': whoever still holds council reads it there)
    wireName(this);
    game.on('city', (c, old, nw, by, info = {}) => {
      map.refreshOwners();
      map.captureFx(c);
      const here = lordsHere(), mine = here.includes(old) || here.includes(nw);
      if (here.includes(nw)) Career.noteTown(game.s, old, nw);
      // A town gone with nobody there to see it has a card of its own, and so has a gate that opened. One that fell in a
      // battle is told on that battle's card, by whoever settles it (js/aftermath.js). For the rest a note is enough.
      const t = this.events.trigger('capture', { city: c, from: old, to: nw });
      const card = !t.matched && info.how === 'empty' && here.includes(old) ? old : info.how === 'gate' && here.includes(nw) ? nw : null;
      const told = card || (info.how === 'battle' && mine);
      if (info.how === 'battle') this.fell = { c, gold: info.gold, food: info.food };
      if (card) this.tell({ me: card, town: { c, to: nw, from: old, how: info.how, g: by, gold: info.gold, food: info.food }, toll: info.toll || [] });
      if (!game.s.lords && nw === game.s.player) Career.bump('towns');
      if (told) Audio.sfx('capture');
      // (Warlords, js/lords.js: nobody is "you" while the week plays out, so the lord is named)
      else if (game.s.lords) { if (!game.isHuman(nw) && !game.isHuman(old)) this.aside(old ? `<b>${esc(fac(nw).name)}</b> takes ${esc(CITY[c].name)} from ${esc(fac(old).name)}.` : `<b>${esc(fac(nw).name)}</b> takes ${esc(CITY[c].name)}.`); else { Audio.sfx('capture'); this.toast(`<b>${esc(CITY[c].name)}</b> falls to ${esc(fac(nw).name)}${lordTag(nw) ? ` (${lordTag(nw)})` : ''}.`); } }
      else if (nw === game.s.player) { Audio.sfx('capture'); this.toast(`<b>${esc(CITY[c].name)}</b> is now yours!`); }
      else if (old === game.s.player) { Audio.sfx('defeat'); this.toast(`<b>${esc(CITY[c].name)}</b> has fallen to ${esc(fac(nw).name)}!`); }
      else if (old && info.how === 'empty') this.feed(`${fac(nw).name} takes ${CITY[c].name} from ${fac(old).name}.`, nw); // (nobody fought for it, so no battle tells it)
      if (game.s.burning?.[c] && nw === game.s.player) { delete game.s.burning[c]; this.map.setBurning(c, false); }
      this.refreshSheet();
      if (t.matched) this.queue(t.present);
    });
    // a player officer ends a march in a city: { city, att: officer, player: true } (Cao Cao halts at Gourd Gorge)
    game.on('stand', (g, c) => {
      if (game.s.gens[g]?.faction !== game.s.player) return;
      const t = this.events.trigger('stand', { city: c, att: g, player: true });
      if (t.matched) this.queue(t.present);
    });
    game.on('homecoming', (id, f) => { if (!game.s.lords) this.toast(`<b>${esc(GEN[id].name)}</b> escapes from ${esc(fac(f).name)} and is back with you.`, 4200); });
    game.on('fall', (f, by, c) => { // (to a player: a card or a scene of its own, js/prizeui.js)
      if (f !== game.s.player && !(by && game.isHuman(by))) this.toast(by ? `The house of <b>${esc(fac(f).name)}</b> has fallen! ${esc(fac(by).name)} took its last town.` : `The house of <b>${esc(fac(f).name)}</b> has fallen!`);
      Audio.sfx('gong');
    });
    game.on('army', () => this.map.updateRoutes());
    // (Warlords: a lord's court news waits for that lord's council, and a battle goes to the lord it concerns)
    game.on('drama', (d) => { if (game.s.lords) lordsDrama(d); else this.queue(() => this.drama(d)); });
    game.on('envoy', (r) => { // (how an errand ended; in Warlords each lord hears it at their own council, js/lords.js)
      if (game.s.lords) return;
      const t = tells(r, game.s.player), said = rumour(r);
      if (said && !t?.scene) this.feed(said, r.by); // (told once: a scene needs no line beside it)
      if (t?.scene) this.queue(() => this.drama({ kind: 'envoy', ...r }));
    });
    game.on('guest', (r) => { // (an officer who left one lord has asked another for a place; in Warlords: js/lords.js)
      if (game.s.lords) return;
      const said = guestLine(r, game.s.player) || guestRumour(r);
      if (said) this.feed(said, r.to);
    });
    game.on('encounter', (e) => this.queue(() => (game.s?.lords ? lordsEncounter(this, e) : this.handleEncounter(e))));
    game.on('week', () => {
      this.muster();
      const d = game.date();
      Audio.sfx(d.week === 1 ? 'week' : 'weekTap');
      if (game.s.lords) { this.updateHud(true); if (this.mode === 'map') this.applySeason(); return; } // (each lord reads the week's news as their council opens)
      this.councilNews();
      this.toast(`<span class="zh" style="font-size:calc(20px * var(--k))">${d.season === 'Spring' ? '春' : d.season === 'Summer' ? '夏' : d.season === 'Autumn' ? '秋' : '冬'}</span> Week ${game.s.week} · <b>${game.s.orders}</b> ${game.s.orders === 1 ? 'order' : 'orders'} available${this.weekName?.length ? ` <span class="nm-tags">${nameTags(this.weekName)}</span>` : ''}`);
      this.weekName = null;
      this.updateHud(true);
      if (this.mode === 'map') this.applySeason();
      const t = this.events.trigger('week', {});
      if (t.matched) this.queue(t.present);
      game.checkObjectives?.();
      if (this.mode === 'map' && !this.tutorial.cur) { this.tutorial.signal('week'); if (game.lapsed && !this.tutorial.cur) this.tutorial.signal('lapsed'); }
      this.queue(() => { for (const x of lessonsDue()) if (!this.tutorial.cur) this.tutorial.signal(x); }); // (a page of Domestic Affairs that is new to this player)
    });
    game.on('econ', (ec) => {
      if (game.s.lords) return; // (js/lords.js keeps it for that lord's council)
      const p = game.s.player;
      this.weekName = weekTags(ec.name); // (what the player's name brought in: said with the week, below)
      this.feed(`Taxes +${ec.gold}${ec.name?.gold ? ` (威 +${ec.name.gold})` : ''} gold. Harvest ${ec.food}${ec.name?.food ? ` (仁 +${ec.name.food})` : ''}, the soldiers ate ${ec.upkeep}: food ${ec.net >= 0 ? '+' : '−'}${Math.abs(ec.net)}.`, p);
      if (ec.hungry) {
        Audio.sfx('cancel');
        // a chapter that is lost to hunger (objective type `hungry`) says how many weeks are left
        const hw = C.scenario?.objectives?.lose?.find((o) => o.type === 'hungry')?.weeks;
        const left = hw ? hw - (game.s.hungry || 0) : 0;
        this.toast(`<b style="color:#ff8a6a">The granaries are empty!</b> No replacements arrive and soldiers are deserting.${left > 0 ? ` <b>${left} more week${left > 1 ? 's' : ''} of this and the army breaks.</b>` : ''} Buy grain, build farms or take farmland.`, 6000);
      }
      else if (ec.net < 0 && game.s.food + ec.net * 2 < 0) this.toast(`<b style="color:#ffc46a">Food is running low</b>: about ${Math.max(1, Math.ceil(game.s.food / -ec.net))} week${game.s.food / -ec.net > 1 ? 's' : ''} left. Armies on the march eat twice as much.`, 5000);
      this.updateHud(true);
    });
    // (the villages send help to a side on its knees: Game.rally)
    game.on('rally', (d) => this.queue(async () => {
      Audio.sfx('gong');
      this.updateHud(true);
      await this.ask('<span class="zh">義民</span>The villages send help', `<p>The people round <b>${esc(CITY[d.city].name)}</b> have heard how the fighting went. They are at the gate with their sons and their carts.</p><p class="rally"><b>+${d.men}</b> men <i>·</i> <b>+${d.food}</b> grain</p><p>Rest the men a week, or march where the enemy is thinnest.</p>`, [{ label: 'Continue', v: 1, cls: 'primary' }]);
    }));
    // (an enemy is on the road to a town the chapter cannot lose, and nobody holds it: Game.alarm, Game.gateHolds)
    game.on('alarm', (d) => this.queue(async () => {
      const c = CITY[d.city].name, empty = game.unmanned(d.city);
      if (game.s.over || game.s.cities[d.city].owner !== game.s.player || (!empty && !d.gates)) return; // (settled while a scene played)
      const help = empty ? game.helpFor(d.city).slice(0, 3) : [];
      const foe = esc(GEN[d.foe].name);
      const slow = C.scenario.objectives.lose.find((o) => o.city === d.city)?.short; // (Guandu: two weeks in his hands, not the day it falls)
      Audio.sfx('gong');
      this.map.flyToCity(d.city, 45, 0.9);
      const go = await this.ask(`<span class="zh">告急</span>${esc(c)} is in danger`, `<p>${d.gates ? `${foe} is before <b>${esc(c)}</b>, and there is no officer inside. The people have shut the gates and will hold out for ${d.gates} days.`
        : d.to === d.city ? `${foe} is marching on <b>${esc(c)}</b>, and no officer of yours is there.` : `${foe} is marching on <b>${esc(CITY[d.to].name)}</b>. <b>${esc(c)}</b> is next on the road, and no officer of yours is there.`}</p>${slow ? `<p>Defeat if: ${esc(slow)}</p>` : `<p>If <b>${esc(c)}</b> falls, the chapter is lost.</p>`}`,
      [...help.map((h, i) => ({ label: h.days > 1 ? `Send ${esc(GEN[h.id].name)} (${h.days} days)` : `Send ${esc(GEN[h.id].name)} (1 day)`, v: h.id, cls: i ? '' : 'primary' })), { label: help.length ? 'Not now' : 'Continue', v: null, cls: help.length ? 'ghost' : 'primary' }]);
      if (go && game.march(go, d.city)) { Audio.sfx('march'); this.toast(`${esc(GEN[go].name)} sets out for <b>${esc(c)}</b>.`); this.updateHud(true); }
    }));
    game.on('over', (k) => { if (k !== 'lords') this.queue(() => this.ending(k)); }); // (Warlords ends on a card of its own)
    game.on('lantern', () => showLantern(this));
    game.on('court', (kind, id) => {
      if (kind === 'joined') Career.bump('recruits');
      const t = this.events.trigger('court', { att: id, def: id, fate: kind });
      if (t.matched) this.queue(t.present);
    });
    this.tasks = [];
    this.running = false;
    this.routeT = 0;
    // The week's own save goes through save() below: a week that ends in a scene or a question is written as it stood
    // before them, and once more when they are over. (Written in between, it said that a chapter was won which nobody
    // had yet been told about, or that a question had been asked which nobody had answered, and neither came again.)
    game.autosave = () => { if (game.s.lords) game.save(); else this.saveSoon(); };
    Career.tidyAnnals();
    if (Career.settleOld(progress())) Career.checkBadges(); // (chapters won before careers were kept: their seals and badges, without a parade)
    tellSteam(Object.keys(progress()).map((id) => SCENARIOS[id]).filter(Boolean));
    Engine.onFrame((dt, rawDt) => this.frame(rawDt));
    watchWindow({ online: () => !!(lordsSession.net || game.s?.lordsCfg?.online), shown: () => this.mode !== 'title' && !this.battle.vs?.paused });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && game.s && !game.s.over && (this.mode === 'map' || this.mode === 'battle')) this.save();
    });
  }

  // ---------- task queue (modal flows run one at a time) ----------
  queue(fn) {
    this.tasks.push(fn);
    this.pump();
  }
  async pump() {
    if (this.running) return;
    this.running = true;
    const era = this.era;
    while (this.tasks.length) {
      const fn = this.tasks.shift();
      try { await fn(); } catch (e) { console.error(e); if (era === this.era) this.rescue(); }
      if (era !== this.era) return; // (what was being told was called off meanwhile: see abandon)
    }
    this.running = false;
    if (this.mode === 'map' && game.s) this.updateHud(true); // (a goal that waited for its scene)
    if (this.saveDue && this.mode === 'map' && game.s && !game.s.over && !game.pending) this.saveSoon();
    noteBadges();
  }
  // Nothing told or asked before this counts any more: another game is about to stand here. (A scene whose panel had been
  // swept off the screen never came to an end, and held the next game still.)
  callOff() {
    this._reports = this.weekName = this.untold = this.after = null; this.goalNew = false; // (what an officer said of a town, and the week's news, were the last game's)
    if (!this.running && !this.tasks.length) return;
    this.era = (this.era || 0) + 1;
    this.tasks = [];
    this.running = false;
    game.pending = null;
  }
  // Whatever is being told, asked, or fought is called off where it stands, and the map has the screen again. (Online:
  // the others have gone on without this player, js/online.js.)
  abandon() {
    this.untold = this.after = null;
    this.era = (this.era || 0) + 1;
    this.tasks = [];
    this.running = false;
    game.pending = null;
    if (this.mode === 'battle') {
      this.battle.halt?.();
      Engine.setScene(this.map);
      Engine.timeScale = 1;
      this.applySeason(true);
      this.map.setLabelsVisible(true);
      this.layer.style.display = '';
      this.toasts.style.display = '';
      Audio.music('map');
      Audio.ambience('map');
    }
    if (this.mode !== 'versus' && this.mode !== 'title') { this.mode = 'map'; Engine.covered = false; } // (a scene had the screen, and no frame was drawn behind it)
    for (const n of this.layer.querySelectorAll('.modal-wrap, .dlg, .narr, .choice, .cer, .blackout, .chcard')) n.remove();
    this.modalDepth = 0;
    if (this.hud) this.closeSheet();
    this.fade(false);
  }
  // A council opens: how long its alliance has stood is written down, and whoever advises it now is named, if that is
  // somebody new (one sharper has come, or the last one is gone).
  councilNews() {
    const f = game.s.player, A = adviserOf(f), was = this.advisers?.[f];
    Career.noteWeek(game.s, f);
    if (A?.int >= 95) Career.best('sage', 1);
    noteBadges();
    if (!A || A.id === was) return;
    (this.advisers ||= {})[f] = A.id;
    if (was && !game.isRuler(A.id)) this.toast(`<b>${esc(GEN[A.id].name)}</b> is your adviser now. ${mark(A.int)}`, 3600);
  }
  // Officers who are the player's now: they have been met, and the veterans of earlier chapters among them take up
  // the levels their stars are worth (Zhang Liao, who came over at Xiapi).
  muster() {
    const s = game.s;
    if (!s || s.lords || !C.scenario) return;
    Career.see(game.gensOf(s.player), s);
    for (const v of Career.takeVeterans(game, C.scenario, GEN)) this.toast(v.stars === 1 ? `<b>${esc(GEN[v.id].name)}</b> is a veteran of your earlier chapters: +1 level.` : `<b>${esc(GEN[v.id].name)}</b> is a veteran of your earlier chapters: +${v.stars} levels.`);
  }
  // The chapter's feat is done: said once, as soon as the story lets go of the screen.
  noteFeat() {
    const s = game.s;
    if (!s || s.lords || s.featTold || !Career.featDone(s, C.scenario)) return;
    s.featTold = s.week;
    this.queue(() => { if (game.s === s && !s.over) { Audio.sfx('stamp'); this.toast(`<b><span class="zh">功</span> Feat done</b> · ${esc(Career.FEATS[C.scenario.id].text)}`, 4600); } this.updateHud(true); });
  }
  // A fight whose screens failed (an error while it opened or closed) must not leave the campaign waiting on it
  // for ever: the clock stands still while an encounter is pending. The officers settle it on the field, and the
  // map takes the screen back.
  rescue() {
    try {
      const e = game.pending;
      if (!e || !game.s) return;
      game.pending = null;
      if (this.mode === 'battle') {
        Engine.setScene(this.map);
        this.mode = 'map';
        this.map.setLabelsVisible(true);
        this.layer.style.display = '';
        this.toasts.style.display = '';
        Audio.music('map');
        Audio.ambience('map');
      }
      this.fade(false);
      if (game.s.over) return;
      const res = game.applyResult(e, game.autoResolve(e));
      this.map.refreshOwners();
      this.toast('The battle was settled on the field.');
      this.keepAfter(res, game.isHuman(e.defFac) ? e.defFac : e.attFac);
      this.queue(() => (game.pending ? null : this.tellAfter()));
      if (res.nextDefender && !game.s.over && game.s.cities[e.city]?.owner === e.defFac && e.attFac !== game.s.player) game.continueSiege(res);
      this.updateHud(true);
    } catch (err) { console.error(err); game.pending = null; }
  }

  // The save a player asks for or the tab makes as it is put away. In the middle of a story screen, a choice or
  // a battle the game as it stands is half told: the event is marked as told and its question not yet answered,
  // a story battle is begun and not yet fought. A player who came back to such a save (a phone that ended the
  // tab while they were in another app) found the story had passed that beat by, and neither answer ever ran.
  // What is written then is the game as it stood a moment before (`snap`, kept by frame()): the same beat comes
  // round again as the clock runs. With no such moment yet (a chapter's opening and the battle it may begin
  // with), the save already there stays: the one written as the opening ended, or an earlier chapter's.
  save(slot = 'auto') {
    if (!game.s || game.s.lordsCfg?.online) return false;
    const ok = !this.running && !this.tasks.length && !game.pending ? game.save(slot) : this.snap ? Game.writeSave(slot, this.snap) : false;
    if (!ok && Game.refused && !this.saidRefused) { this.saidRefused = true; this.toast('This browser is not keeping your game. It is lost when you close this page.', 7000); }
    return ok;
  }
  // Save now, and again as soon as what is being told or asked is over.
  saveSoon() {
    this.saveDue = !!(this.running || this.tasks.length || game.pending);
    return this.save();
  }

  frame(rawDt) {
    // (the game as it stands with nothing in the middle of being told or fought, once a second: see save())
    if (game.s && !game.s.over && !game.s.lordsCfg?.online && !this.running && !this.tasks.length && !game.pending && this.mode === 'map') {
      const now = performance.now();
      if (now - (this.snapT || 0) > 1000) { this.snapT = now; try { this.snap = JSON.stringify(game.s); keepMoment(game.s, this.snap); } catch (e) { this.snap = null; } }
    }
    lordsSession.net?.frame(rawDt);
    this.flushNotes();
    if (this.mode !== 'battle' && this.mode !== 'ending' && !this.running && !(this.modalDepth > 0)) showBadges(this);
    // (`hold`: the lords of Warlords are giving their orders, and the clock waits for all of them, js/lords.js)
    game.paused = this.paused || this.running || this.mode !== 'map' || this.modalDepth > 0 || !!this.marching || !!this.hold;
    game.speed = this.speed;
    if (this.mode === 'map' && !game.paused && game.s && !game.pending && !game.s.over) {
      game.tick((rawDt * this.speed) / DAY_SEC);
      this.updateHud();
      this.routeT -= rawDt;
      if (this.routeT <= 0) { this.routeT = 1.5; this.map.updateRoutes(); }
    }
    if (this.mode === 'map' && this.sheetArmy) this.updateArmySheet();
    if (this.hud && this.hud.inert !== this.modalDepth > 0) this.hud.inert = this.modalDepth > 0;
    mapKeyCamera(this, rawDt); // (a PC: the arrows and + - move the map)
  }

  // ---------- generic widgets ----------
  // Notes that waited behind a panel are shown once it is closed and nothing is being told.
  flushNotes() {
    if (this.modalDepth > 0 || this.running) return;
    if (this.goalNew && this.mode === 'map') this.flashGoal();
    // (one after another: three at once were a wall of text over the map)
    if (!this.toastQ?.length || performance.now() < (this.noteAt || 0)) return;
    this.noteAt = performance.now() + 1500;
    const [h, ms] = this.toastQ.shift();
    this.flushing = true; this.toast(h, ms); this.flushing = false;
  }
  // A new objective: its own box says so and glows, as soon as the map can be seen (a note with the same words lay under it)
  newGoal() { this.goalNew = true; this.updateHud(true); }
  flashGoal() {
    this.goalNew = false;
    const ob = this.hud?.querySelector('.mh-obj');
    if (!ob || !game.s?.objective || game.s.over) return;
    const l = ob.querySelector('.objective-label');
    clearTimeout(this.goalT);
    l.textContent = 'New objective';
    ob.classList.remove('new'); void ob.offsetWidth; ob.classList.add('new');
    Audio.sfx('confirm');
    this.goalT = setTimeout(() => { ob.classList.remove('new'); l.textContent = 'Objective'; }, 4200);
  }
  toast(html, ms = 3200) {
    // a toast would sit over an open panel's title or names: hold it until the panel and the events behind it are done
    // (and while older notes still wait their turn, a new one waits behind them: shown at once, it was the oldest
    // on screen when they came back a moment later, and the limit of three took it down unread)
    if (this.modalDepth > 0 || (this.toastQ?.length && !this.flushing)) { (this.toastQ ||= []).push([html, ms]); if (this.toastQ.length > 5) this.toastQ.shift(); return; }
    const t = el('div', 'toast', html);
    t._note = [html, ms];
    this.toasts.appendChild(t);
    setTimeout(() => { t._note = null; t.style.transition = 'opacity .5s'; t.style.opacity = 0; }, ms);
    setTimeout(() => t.remove(), ms + 600);
    while (this.toasts.children.length > 3) this.toasts.firstChild.remove();
    this.seatToasts();
  }
  /** A note that is only worth reading now, and is told again at the next council: it waits for no panel, and takes no other note's place. */
  aside(html) {
    if (this.modalDepth > 0 || this.toastQ?.length || this.toasts.children.length > 2) return;
    this.toast(html);
    if (this.toasts.lastChild) this.toasts.lastChild._note = null; // (and is not brought back when a panel closes)
  }
  /** Every note on the screen or waiting its turn goes: the game they spoke of is over. */
  dropNotes() { this.toastQ = []; for (const t of [...this.toasts.children]) { t._note = null; t.remove(); } }
  // the notes come up under the top bar. Where the gold and food or the objective box hang there too (an upright
  // phone, or a long note on a narrow screen), or a tutorial bubble, the notes go below them and cover none
  seatToasts() {
    const a = this.toasts;
    a.style.top = '';
    const r = a.getBoundingClientRect();
    if (!r.height) return;
    let top = r.top;
    const boxes = [...document.querySelectorAll('.mhud .mh-res, .mhud .mh-obj, #ui > .tut')].map((n) => [n, n.getBoundingClientRect()])
      .filter(([n, q]) => q.width && q.height && n.style.visibility !== 'hidden').sort((x, y) => x[1].top - y[1].top); // (a box hidden for the moment counts: the march banner hides the objective, and the note outlives the banner)
    for (const [, q] of boxes) if (q.left < r.right && q.right > r.left && q.top < top + r.height && q.bottom > top) top = q.bottom + 6;
    if (top <= r.top + 1) return;
    // (on a phone held sideways there is room for two or three; under a tutorial bubble for fewer, and the oldest goes)
    const floor = window.innerHeight * (boxes.some(([n]) => n.classList.contains('tut')) ? 0.88 : 0.82);
    while (a.children.length > 1 && top + a.offsetHeight > floor) a.firstChild.remove();
    if (top + a.offsetHeight <= floor) a.style.top = Math.round(top) + 'px';
  }
  feed(msg, f) {
    if (!this.feedEl) return;
    const it = el('div', 'it', esc(msg));
    it.style.setProperty('--fc', fac(f).color);
    this.feedEl.appendChild(it);
    while (this.feedEl.children.length > 5) this.feedEl.firstChild.remove();
    setTimeout(() => it.classList.add('old'), 9000);
    setTimeout(() => it.remove(), 9800);
  }
  modal(html, cls = '', opts = {}) {
    const wrap = el('div', 'modal-wrap');
    const m = el('div', 'panel modal ' + cls, html);
    wrap.appendChild(m);
    this.layer.appendChild(wrap);
    this.modalDepth++;
    // (a screen reader is told that a panel has opened, and what it is; the map's own buttons behind it are out of reach: frame())
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    const h2 = m.querySelector('h2');
    if (h2) { h2.id ||= `mt${(this.panelN = (this.panelN || 0) + 1)}`; m.setAttribute('aria-labelledby', h2.id); }
    m.tabIndex = -1; m.focus?.({ preventScroll: true });
    // notes already on screen would sit over the panel: take them down, and show them again once it is closed
    for (const t of [...this.toasts.children]) { if (t._note) (this.toastQ ||= []).push(t._note); t.remove(); }
    if (this.toastQ?.length > 5) this.toastQ.splice(0, this.toastQ.length - 5);
    Audio.sfx('open');
    if (opts.dismiss) { wrap.dataset.dismiss = '1'; wrap.addEventListener('click', (e) => { if (e.target === wrap) { Audio.sfx('close'); close(); } }); } // (data-dismiss: Esc does the same, js/appkeys.js)
    // the panel plays its exit before it goes; the game state moves on at once (behind the title or a told scene no
    // frame runs to show the notes that waited, so the closing panel shows them itself)
    const close = () => { if (!wrap.parentNode || wrap.classList.contains('leaving')) return; wrap.classList.add('leaving'); setTimeout(() => wrap.remove(), 210); this.modalDepth = Math.max(0, this.modalDepth - 1); opts.onClose?.(); if (Engine.covered) setTimeout(() => this.flushNotes(), 0); };
    m.close = close;
    return m;
  }
  // `secs`: after so long the last button answers for the player (online, where the others are waiting).
  ask(title, body, buttons, secs = 0) {
    return new Promise((res) => {
      const m = this.modal(`<h2>${title}</h2><div class="body">${body}</div><div class="row${buttons.length > 3 ? ' four' : ''}">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.label}</button>`).join('')}</div>`);
      const all = [...m.querySelectorAll('.row .btn')];
      const stop = secs ? countDown(all[all.length - 1], secs) : null;
      all.forEach((b) => b.addEventListener('click', () => { stop?.(); Audio.sfx('click'); m.close(); res(buttons[+b.dataset.i].v); }));
    });
  }

  // ---------- title ----------
  title() {
    this.callOff();
    Engine.covered = true;
    this.mode = 'title';
    this.advisers = {};
    this.hold = false;
    this.toastQ = [];
    this.clearLayer();
    this.map.cinematic = true;
    this.map.setLabelsVisible(false);
    Engine.setScene(this.map);
    Audio.music('title');
    Audio.ambience('map');
    const has = Game.hasSave();
    // (six buttons with Continue, a seventh on a PC app: Quit)
    const t = el('div', 'title front', `
      <div class="front-art"></div><div class="glints" aria-hidden="true">${Array.from({length: 22}, (_,i) => `<i style="--x:${(43 + i * 23 % 57)}%;--t:${6 + i%5}s;--d:-${(i*1.71)%9}s"></i>`).join('')}</div>
      <div class="front-copy">
        <div class="wordmark"><div class="zh">三國天下</div><h1><span class="w1">Three Kingdoms</span> Force</h1><div class="strap">Chronicle of Wei, Shu and Wu</div>${DEMO ? '<div class="demo-tag">Demo</div>' : ''}</div>
        <nav aria-label="Main menu" class="front-menu${has ? ' six' : ''}">
          ${has ? '<button class="start" data-a="cont"><span class="zh">續</span>Continue</button>' : ''}
          <button class="${has ? '' : 'start'}" data-a="new"><span class="zh">戰</span>Chronicle</button>
          <button data-a="versus"><span class="zh">對</span>Versus</button>
          <button data-a="hall"><span class="zh">將</span>Heroes</button>
          <button data-a="record"><span class="zh">功</span>Achievements</button>
          <div class="front-sub">
            <button data-a="set"><span class="zh">設</span>Settings</button>
            <button data-a="credits"><span class="zh">謝</span>Credits</button>
            ${DESKTOP ? '<button data-a="quit"><span class="zh">退</span>Quit</button>' : ''}
          </div>
        </nav>
      </div>`);
    t.querySelectorAll('button[data-a]').forEach((b) => b.addEventListener('click', () => {
      Audio.sfx('confirm');
      const a = b.dataset.a;
      if (a === 'new') this.chapterSelect();
      if (a === 'cont') this.loadMenu();
      if (a === 'versus') versusModes(this, () => this.title());
      if (a === 'hall') hallScreen(this, () => this.title());
      if (a === 'record') recordScreen(this, () => this.title());
      if (a === 'set') this.settings();
      if (a === 'credits') this.credits();
      if (a === 'quit') globalThis.desktop?.quit();
    }));
    this.layer.appendChild(t);
    t.appendChild(rankPlaque(() => recordScreen(this, () => this.title())));
    t.appendChild(langRow(() => this.title()));
    t.appendChild(offlineChip(this));
    if (!this.offlineAsked) { this.offlineAsked = true; startOffline((msg) => this.toast(msg)); } // (js/offline.js; the web build only)
  }
  clearLayer() {
    this.layer.innerHTML = '';
    this.modalDepth = 0;
    this.hud = null;
    this.feedEl = null;
    this.sheet = null;
    this.sheetArmy = null;
    this.tutorial?.hide();
    // a march order left half-given must not freeze the clock after quitting to the title
    this.marching = null;
    this.marchBanner = null;
    this.marchSel?.clear();
    this.map?.setDest?.(null);
    this.map?.clearPath?.();
  }

  chapterSelect() {
    this.clearLayer();
    if (!this.path) try { this.path = localStorage.getItem('rtk.path') || 'wei'; } catch (e) { this.path = 'wei'; }
    const ch = CHAPTERS;
    // A chapter opens when the one it follows is cleared (PROGRESSION §1.3). ?open in the address opens all, for testing.
    const all = /[?&]open\b/.test(globalThis.location?.search || '');
    const done = progress();
    // (the demo plays the first chapters; the rest show, marked as the full game's: js/edition.js)
    const state = (c) => (!c.scenario ? 'locked' : !inDemo(c.scenario.chapter, c.scenario.path) ? 'full' : !c.after || all || done[c.after] || done[c.scenario.id] ? 'open' : 'sealed'); // (a chapter once cleared stays open, even if a new one has come before it)
    // Only display scenarios that can actually be played. Keep future chapters in the registry.
    const paths = ch.filter(p => p.chapters.some(c => c.scenario));
    const path = paths.find(p => p.id === this.path) || paths[0];
    const playable = path.chapters.filter(c => c.scenario);
    const next = playable.find(c => state(c) === 'open' && !done[c.scenario.id]);
    // a path whose last chapter (the one with the ending, scenario `finale`) is cleared is marked complete
    const last = path.chapters[path.chapters.length - 1]?.scenario;
    const complete = !!(last?.finale && done[last.id]);
    const m = el('div', 'chronicle', `
      <header><button class="back btn ghost">Back</button><h1>Chronicle</h1><span class="ch-end"><button class="btn record-btn">Achievements</button><button class="btn annals-btn">Annals</button></span></header>
      ${paths.length > 1 ? `<nav class="paths" role="tablist" aria-label="Story paths">${paths.map((p) => {
        const list = p.chapters.filter((c) => c.scenario), n = list.filter((c) => done[c.scenario.id]).length;
        const end = p.chapters[p.chapters.length - 1]?.scenario, whole = !!(end?.finale && done[end.id]);
        return `<button class="path-tab${p === path ? ' on' : ''}${whole ? ' done' : ''}" role="tab" aria-selected="${p === path}" data-path="${p.id}" style="--pc:${p.color}">${sealHTML(p.zh, p.color)}<b>${esc(p.name)}</b><small>${whole ? '<span class="zh">完</span>' : `${n} / ${list.length}`}</small></button>`;
      }).join('')}</nav>`
    : `<div class="path-title${complete ? ' done' : ''}">${sealHTML(path.zh, path.color)} <span class="pt-name">${esc(path.name)}</span> <small>${playable.filter(c=>done[c.scenario.id]).length} / ${playable.length} cleared</small>${complete ? '<span class="path-done"><span class="zh">完</span>Path complete</span>' : ''}</div>`}
      <div class="volumes scroll${playable.length > 6 ? ' many' : ''}" style="--cols:${playable.length > 6 ? Math.ceil(playable.length / 2) : 6}">${playable.map((c,i) => {
        const ready = state(c) === 'open', full = state(c) === 'full';
        const status = full ? 'Full game' : !ready ? 'Clear chapter ' + i : done[c.scenario.id] ? 'Replay' : 'Begin';
        return `<button class="volume ${ready ? 'open' : 'sealed'}${full ? ' full' : ''} ${next === c ? 'next' : ''}" data-p="${path.id}" data-i="${path.chapters.indexOf(c)}" ${ready || full ? '' : 'disabled'}>
          ${scenePaint(i, path.id)}
          <span class="folio">${String(i+1).padStart(2,'0')} <i></i> ${c.year} AD</span>
          <span class="zh">${esc(c.zh)}</span><b>${esc(c.title)}</b>
          ${ready ? sealsHTML(c.scenario.id) : ''}<small>${status}</small></button>`;
      }).join('')}</div>`);
    this.layer.appendChild(m);
    m.querySelector('.next')?.scrollIntoView({block:'nearest', inline:'nearest'});
    m.querySelector('.back').addEventListener('click', () => { Audio.sfx('cancel'); this.title(); });
    m.querySelectorAll('.path-tab').forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('on')) return;
      Audio.sfx('page');
      this.path = b.dataset.path;
      try { localStorage.setItem('rtk.path', this.path); } catch (e) { /* storage unavailable */ }
      this.chapterSelect();
      this.layer.querySelector('.path-tab.on')?.focus({ preventScroll: true });
    }));
    m.querySelector('.record-btn').addEventListener('click', () => { Audio.sfx('open'); recordScreen(this, () => this.chapterSelect(), 'seals'); });
    m.querySelector('.annals-btn').addEventListener('click', () => { Audio.sfx('open'); annalsScreen(this, ch, () => this.chapterSelect()); });
    m.querySelectorAll('.volume.open').forEach((b) => b.addEventListener('click', () => {
      Audio.sfx('chapter');
      const c = ch.find((p) => p.id === b.dataset.p).chapters[+b.dataset.i];
      this.chapterIntro(c.scenario);
    }));
    m.querySelectorAll('.volume.full').forEach((b) => b.addEventListener('click', () => {
      const c = ch.find((p) => p.id === b.dataset.p).chapters[+b.dataset.i];
      fullGameCard(this, `Chapter ${c.scenario.chapter}, ${c.title}, is in the full game.`);
    }));
  }

  chapterIntro(sc) {
    this.path = sc.path; // (Back, and the Chronicle after the chapter, show the path it is on)
    warmDialogue();
    this.clearLayer();
    const i = sc.chapter - 1, lvl = Career.challengeOf(sc);
    if (!mayEase(sc)) this.eased = false;
    const box = el('div', 'chintro', `<div class="chapter-preview"><div class="preview-art">${scenePaint(i, sc.path)}</div>
      <div class="panel modal"><div class="eyebrow">Chapter ${sc.chapter} &nbsp; / &nbsp; ${sc.year} AD<span class="lvl" role="img" aria-label="Challenge: ${lvl} of 5"><em>Challenge</em>${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= lvl ? 'on' : ''}"></i>`).join('')}</span></div>
      <h2><span class="zh">${esc(sc.zh)}</span>${esc(sc.title)}</h2>
      <p>${esc(sc.blurb)}</p>
      <p style="color:var(--gold2)"><b>Objective</b> · ${esc(sc.objectives.text)}</p>
      ${goalsHTML(sc)}
      <div class="set-rows"><div class="set-row">Difficulty<div class="seg diff">${['easy', 'normal', 'hard'].map((d) => `<button data-d="${d}" class="${d === this.difficulty ? 'on' : ''}">${d}</button>`).join('')}</div></div>
      <div class="set-row">Tutorial<div class="seg tutopt"><button data-t="1" class="${this.tutorialOn ? 'on' : ''}">On</button><button data-t="0" class="${this.tutorialOn ? '' : 'on'}">Off</button></div></div>${profile().losses[sc.id] ? easeRow(this.eased) : ''}</div>
      <div class="row"><button class="btn ghost back">Back</button><button class="btn primary go"><span class="zh">出陣</span>Begin</button></div></div></div>`);
    box.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:auto;padding:calc(16px * var(--k));background:rgba(0,0,0,.45)';
    Audio.music('intro');
    this.layer.appendChild(box);
    box.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { this.difficulty = b.dataset.d; box.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('on', x === b)); easeSeen(); Audio.sfx('click'); }));
    const easeSeen = () => { const r = box.querySelector('.ease'); if (r) r.hidden = !mayEase(sc, this.difficulty); };
    easeSeen();
    this.bindEase(box);
    box.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { this.tutorialOn = b.dataset.t === '1'; box.querySelectorAll('[data-t]').forEach((x) => x.classList.toggle('on', x === b)); Audio.sfx('click'); }));
    box.querySelector('.back').addEventListener('click', () => { Audio.sfx('cancel'); Audio.music('title'); this.chapterSelect(); });
    // (with veterans, treasures, or a brocade bag to take along: the Preparations screen first)
    box.querySelector('.go').addEventListener('click', async () => {
      Audio.sfx('confirm');
      if (!hasPrep(sc)) { this.startChapter(sc); return; }
      const bags = await prepScreen(this, sc);
      if (bags) this.startChapter(sc, bags); else this.chapterIntro(sc);
    });
  }

  // the weaker enemies of a chapter once lost: its two buttons, on the chapter's card and on the defeat
  bindEase(box) {
    box.querySelectorAll('[data-e]').forEach((b) => b.addEventListener('click', () => { this.eased = b.dataset.e === '1'; box.querySelectorAll('[data-e]').forEach((x) => x.classList.toggle('on', x === b)); Audio.sfx('click'); }));
  }

  async startChapter(sc, bags = []) {
    this.callOff();
    this.saveDue = false;
    useScenario(sc);
    indexContent();
    game.newGame(sc.player);
    Career.marchIn(game, sc, C, GEN, ITEM, bags); // the veterans, treasures, and brocade bags that come along
    Career.see(game.gensOf(sc.player), game.s);
    this.snap = null; this.snapT = Infinity; // (no quiet moment of this game until its opening has been told: see save())
    game.s.difficulty = this.difficulty;
    game.s.tutorial = this.tutorialOn;
    game.s.orders = 3;
    game.s.eased = !!this.eased && mayEase(sc, this.difficulty);
    applyDifficulty(this.difficulty, game.s.eased);
    game.s.objective = sc.objectives.text;
    this.map.loadContent();
    this.map.refreshOwners();
    this.map.clearTokens();
    clearPortraits(); // a chapter may give an officer another look than the last one did
    prewarm(game.gensOf(sc.player).map((id) => GEN[id]));
    this.enterMap();
    this.paused = true;
    this.map.flyToCity(sc.camera?.city || C.FACTIONS[sc.player].capital, sc.camera?.distance || 60, 1.6);
    await sleep(500);
    this.storyClacked = false;
    this.queue(async () => {
      await chapterCard(this, sc);
      await this.events.trigger('start').present();
      this.paused = false;
      game.save('auto');
      this.snapT = 0;
    });
  }

  loadMenu() {
    const saves = Game.listSaves();
    const name = (s) => (s.scenario ? (SCENARIOS[s.scenario]?.title || s.scenario) : 'Conquest');
    const chapterOf = (s) => SCENARIOS[s.scenario]?.chapter;
    const m = this.modal(`<h2><span class="zh">續</span>Continue</h2>
      <div class="citypick scroll">${saves.map((s) => `<button data-s="${s.slot}"><b>${s.slot === 'auto' ? 'Autosave' : 'Slot ' + s.slot}: ${esc(name(s))}</b><small>${chapterOf(s) ? `Chapter ${chapterOf(s)} · ` : ''}${s.scenario && s.difficulty !== 'normal' ? `${s.difficulty === 'hard' ? 'Hard' : 'Easy'} · ` : ''}Week ${s.week} · ${s.year} AD${s.savedAt ? ' · ' + esc(new Date(s.savedAt).toLocaleString(isChinese() ? currentLang() : undefined)) : ''}${s.over ? ' · ' + s.over : ''}</small></button>`).join('') || '<p>No saved games.</p>'}</div>
      <div class="row"><button class="btn ghost">Back</button></div>`, '', { dismiss: true });
    m.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { m.close(); this.loadSlot(b.dataset.s); }));
    m.querySelector('.row .btn').addEventListener('click', () => m.close());
  }

  loadSlot(slot) {
    warmDialogue();
    this.loadGame(Game.readSave(slot));
  }
  // A game taken up from its JSON: a save, or a moment before a defeat (js/rewind.js).
  loadGame(raw) {
    if (!raw) return;
    let s;
    try { s = JSON.parse(newNames(raw)); } catch (e) { this.toast('Save could not be loaded.'); return; }
    if (DEMO && (s.lords || (s.scenario && !inDemo(SCENARIOS[s.scenario]?.chapter, SCENARIOS[s.scenario]?.path)))) { fullGameCard(this, 'That game is from the full game.'); return; }
    if (s.scenario && SCENARIOS[s.scenario]) useScenario(SCENARIOS[s.scenario]);
    else if (s.lords && s.lordsCfg?.map) useWarlordsMap(s.lordsCfg.map); // (a game of Warlords on its part of the map)
    else useConquest();
    indexContent();
    try { game.load(s); } catch (e) { console.error(e); this.toast('Save could not be loaded.'); return; }
    this.snap = null; this.snapT = 0; this.saveDue = false;
    this.callOff();
    if (!s.lords) this.difficulty = s.difficulty || 'normal'; // (Try Again stands on the difficulty this game was played at)
    Career.relist(s, C, ITEM);
    Career.see(game.gensOf(game.s.player), game.s);
    applyDifficulty(s.difficulty || 'normal', !!s.eased);
    this.eased = !!s.eased;
    if (!s.lords) this.tutorialOn = !!s.tutorial;
    this.hold = false;
    this.map.loadContent();
    this.map.refreshOwners();
    this.map.clearTokens();
    for (const c of Object.keys(s.burning || {})) this.map.setBurning(c, true);
    for (const c of Object.keys(s.flooded || {})) this.map.setFlooded(c, true);
    clearPortraits();
    prewarm(game.gensOf(game.s.player).map((id) => GEN[id]));
    this.enterMap();
    const cap = C.FACTIONS[game.s.player].capital;
    const c = game.s.cities[cap]?.owner === game.s.player ? cap : game.citiesOf(game.s.player)[0];
    if (c) this.map.flyToCity(c, 60, 1.2);
    this.paused = false;
    if (game.s.lords) resumeLords(this);
    else if (game.s.over) this.queue(() => this.ending(game.s.over)); // (closed on the last scene of a chapter that was already decided)
  }

  // Warlords (js/lords.js): a new game, each of one to four players a lord, and `rivals` the lords the computer plays at
  // the table; the map is the part of the realm sized for them all, or of the `size` they chose (js/warmap.js). Normal
  // difficulty, no tutorial.
  // `online`: the game is one of a room's (js/online.js), and is not kept on this device.
  startLords(facs, weeks, clock = 0, rivals = [], online = false, size = 'auto') {
    warmDialogue();
    const map = lordsMap([...facs, ...rivals], size);
    useWarlordsMap(map);
    indexContent();
    game.newGame(facs[0]);
    game.seatLords(facs);
    game.s.rivals = rivals.map((fac) => ({ fac }));
    game.s.lordsCfg = { weeks, clock, size, map, ...(online ? { online: true } : {}) };
    game.s.difficulty = 'normal';
    applyDifficulty('normal');
    dealEdges(game, [...facs, ...rivals]);
    this.snap = null; this.snapT = 0;
    Career.see(facs.flatMap((f) => game.gensOf(f)), game.s);
    this.map.loadContent();
    this.map.refreshOwners();
    this.map.clearTokens();
    clearPortraits();
    prewarm([...facs, ...rivals].flatMap((f) => game.gensOf(f)).map((id) => GEN[id]));
    this.enterMap();
    resumeLords(this);
  }
  // The lord seated has changed: the map HUD shows theirs.
  reseat() {
    if (!this.hud || !game.s) return;
    const F = C.FACTIONS[game.s.player], seal = this.hud.querySelector('.mh-fac .seal');
    setSeal(seal, F.zh, F.color);
    this.hud.querySelector('.mh-fac .nm').firstChild.textContent = GEN[F.ruler].name;
    this.marchSel.clear();
    this.updateHud(true);
  }

  saveMenu() {
    const saves = Object.fromEntries(Game.listSaves().map((s) => [s.slot, s]));
    const m = this.modal(`<h2><span class="zh">存</span>Save Game</h2>
      <div class="citypick">${['1', '2', '3'].map((k) => `<button data-s="${k}"><b>Slot ${k}</b><small>${saves[k] ? `Week ${saves[k].week} · ${esc(new Date(saves[k].savedAt || Date.now()).toLocaleString(isChinese() ? currentLang() : undefined))}` : 'Empty'}</small></button>`).join('')}</div>
      <div class="row"><button class="btn ghost">Cancel</button></div>`, '', { dismiss: true });
    m.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
      m.close();
      this.toast(this.save(b.dataset.s) ? `Saved to slot ${b.dataset.s}.` : 'Could not save.');
      Audio.sfx('confirm');
    }));
    m.querySelector('.row .btn').addEventListener('click', () => m.close());
  }

  narrate(lines, scene = null) { // scene: a painted place behind the words (js/vistas.js)
    return new Promise((res) => {
      const n = el('div', 'narr' + (scene ? ` scenic ${scene} ${vistaClass(scene)}` : ''), `${scene ? vistaHTML(scene) + airHTML(scene) : ''}<div class="line"></div><button class="btn ghost skip" data-kc="Esc">Skip ›</button>`);
      this.layer.appendChild(n);
      let i = 0, done = false, timer = null, since = -1e4;
      const line = n.querySelector('.line');
      const finish = () => { if (done) return; done = true; clearTimeout(timer); n.remove(); res(); };
      const next = () => {
        if (i >= lines.length) return finish();
        line.style.animation = 'none';
        void line.offsetWidth;
        line.style.animation = '';
        line.textContent = lines[i++]; since = performance.now();
        if (i === 1 && !this.storyClacked && C.scenario) { this.storyClacked = true; Audio.sfx('woodblock'); } // the Storyteller's first word of a chapter
        else Audio.sfx(i === 1 ? 'gong' : 'drum', { vol: 0.5 });
        const ms = Math.max(4200, 1600 + line.textContent.length * (isChinese() ? 140 : 58)); // a long line stays long enough to be read
        // (nobody is looking: the line waits for the player to come back, and then for its time again)
        const turn = () => {
          if (!document.hidden) { next(); return; }
          const back = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', back); if (!done && i === at) timer = setTimeout(turn, ms); };
          document.addEventListener('visibilitychange', back);
        }, at = i;
        timer = setTimeout(turn, ms);
      };
      n.addEventListener('click', (e) => { if (e.target.classList.contains('skip') || performance.now() - since < WITHIN) return; clearTimeout(timer); next(); });
      n.querySelector('.skip').addEventListener('click', finish);
      next();
    });
  }

  // Visual-novel style dialogue: lines = [[speakerId | 'narrator', text, { side, mood }?], ...]
  // A speaker is an officer (GEN) or one of the scenario's npcs; anyone else reads as narration.
  // side: 'left' | 'right' (default: the player's side and its allies on the left). mood: calm, angry, grief, wry.
  // opts.night: the dark-blue tint of a Night Talk.
  choice(a) { return choiceCard(this, a); }
  nightInvitation() { return nightInvitation(this); }
  cleared(id) { return !!progress()[id]; }
  dialogue(lines, place, opts = {}) {
    Career.see(lines.map(([id]) => id).filter((id) => GEN[id]), game.s); // (who has spoken in a scene has been met)
    return conversation(this, lines, place, opts);
  }

  async credits() {
    // (the panel opens at once, and the long list is written into it when it has come)
    const rowsOf = (list) => list.map((c) => `<div class="cr"><b>${esc(c.name)}</b> · ${esc(c.author || '')} · <i>${esc(c.license)}</i>${c.source ? ` · <span class="src">${esc(c.source)}</span>` : ''}${c.attribution ? `<br><small>${esc(c.attribution)}</small>` : ''}</div>`).join('');
    const m = this.modal(`<h2><span class="zh">謝</span>Credits</h2>
      <div class="scroll credits" style="max-height:60vh">
        ${CREDIT.by}
        <p><b>Three Kingdoms Force</b> is an original strategy game. Its people and story come from Luo Guanzhong's 14th-century novel <i>Romance of the Three Kingdoms</i>.</p>
        <p>The title painting, chapter illustrations, portraits and dialogue scenes began as generative-AI (ChatGPT) images that were hand-painted over and edited by the developer. The council theme, <i>Lanterns at Dusk</i>, plays live using synthesised instruments.</p>
        <p>Built with <b>three.js</b> (MIT). Online play uses Google's <b>Firebase</b> kit (Apache 2.0). Cinzel, Barlow Condensed, Ma Shan Zheng, Yuji Boku, LXGW WenKai, Noto Serif, and Noto Sans are distributed under the SIL Open Font License. The table of simplified characters comes from OpenCC (Apache License 2.0).</p>
        <div class="cr-list"></div>
        ${CREDIT.owner}
      </div>
      <div class="row"><button class="btn primary">Close</button></div>`, '', { dismiss: true });
    m.querySelector('.row .btn').addEventListener('click', () => m.close());
    try { const rows = rowsOf(await (await fetch('assets/credits.json')).json()); if (rows) m.querySelector('.cr-list').innerHTML = `<h3>Third-party assets</h3>${rows}`; } catch (e) { /* no line: the rest stands */ }
  }

  // ---------- map HUD ----------
  // The campaign map takes on the colour of the season: fresh spring, golden summer, russet autumn, cold winter.
  applySeason(snap = false) {
    const T = { Spring: [0.99, 1.03, 0.97], Summer: [1.04, 1.02, 0.94], Autumn: [1.1, 0.97, 0.84], Winter: [0.9, 0.97, 1.09] }[game.date().season] || [1, 1, 1];
    Engine.tintTarget.setRGB(T[0], T[1], T[2]);
    if (snap) Engine.tint.copy(Engine.tintTarget);
  }
  enterMap() {
    Engine.covered = false;
    this.mode = 'map';
    this.clearLayer();
    this.map.cinematic = false;
    this.map.setLabelsVisible(true);
    Engine.setScene(this.map);
    Audio.music('map');
    Audio.ambience('map');
    this.applySeason(true);
    const F = C.FACTIONS[game.s.player];
    const h = el('div', 'mhud', `
      <div class="mh-top">
        <div class="mh-fac">${sealHTML(F.zh, F.color)}<div class="nm">${esc(GEN[F.ruler].name)}<small class="sub"></small></div></div>
        <button class="mh-res" data-a="res" title="Treasury and granaries">
          <span class="rs g"><b class="zh">金</b><strong>Gold</strong><em></em><i></i></span><span class="rs f"><b class="zh">糧</b><strong>Food</strong><em></em><i></i></span>
        </button>
        <button class="mh-name" data-a="name" data-kc="N" title="Your name: what Virtue and Dread do for you">${namePlate()}</button>
        <div class="mh-date"><span class="d"></span><small class="w"></small><div class="daybar"><i></i></div></div>
        <div class="mh-ctl">
          <button class="ic" aria-label="Pause" data-s="0" data-kc="Space">${ICON.pause}</button>
          <button class="ic" aria-label="Play" data-s="1" data-kc="1">${ICON.play}</button>
          <button class="ic" data-s="2" data-kc="2">×2</button>
          <button class="ic" aria-label="Campaign menu" data-a="menu" data-kc="Esc">${ICON.menu}</button>
        </div>
      </div>
      <div class="mh-right">
        <button class="ic aff cap" data-a="affairs" title="Domestic affairs" data-kc="A"><span class="zh" style="font-size:calc(20px * var(--k))">政</span><b class="badge"></b><small>Affairs</small></button>
        <button class="ic cap" data-a="roster" title="Your officers" data-kc="O">${ICON.people}<small>Officers</small></button>
        <button class="ic cap" data-a="home" title="Fly to your capital. Again: your next town" data-kc="H">${ICON.home}<small>Capital</small></button>
      </div>
      <div class="mh-obj" role="button" tabindex="0" aria-label="Objectives" data-kc="J"><b class="objective-label">Objective</b><span class="t"></span><small class="wk"></small><span class="gs" aria-hidden="true"></span></div>
      <div class="feed"></div>`);
    this.layer.appendChild(h);
    this.hud = h;
    this.feedEl = h.querySelector('.feed');
    h.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
      const v = +b.dataset.s;
      Audio.sfx('click');
      if (v === 0) this.paused = true;
      else { this.paused = false; this.speed = v; }
      this.updateHud(true);
    }));
    h.querySelector('[data-a=menu]').addEventListener('click', () => this.gameMenu());
    h.querySelector('.mh-obj').addEventListener('click', () => { if (!this.running && C.scenario && !game.s.lords) { Audio.sfx('open'); this.objectives(); } });
    h.querySelector('.mh-obj').addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') { e.preventDefault(); e.currentTarget.click(); } });
    h.querySelector('[data-a=roster]').addEventListener('click', () => this.roster());
    h.querySelector('[data-a=affairs]').addEventListener('click', () => { if (!this.running) this.queue(() => this.domestic()); });
    h.querySelector('[data-a=res]').addEventListener('click', () => { if (!this.running) this.queue(() => this.domestic()); });
    h.querySelector('[data-a=name]').addEventListener('click', () => { if (this.running || !lordsCanPick()) return; Audio.sfx('open'); this.queue(() => { namePanel(this); }); });
    h.querySelector('[data-a=home]').addEventListener('click', () => {
      if (!lordsCanPick()) return;
      // (with one of your towns open, on to the next: a player on the keyboard walks all of them)
      const cap = C.FACTIONS[game.s.player].capital, mine = game.citiesOf(game.s.player).sort((a, b) => (b === cap) - (a === cap));
      const at = this.sheet?.isConnected && !this.sheetArmy ? mine.indexOf(this.sheetCity) : -1;
      const c = mine[(at + 1) % mine.length];
      if (c) { this.map.flyToCity(c, 50); this.onPick({ kind: 'city', id: c }); }
    });
    this.paused = false;
    this.updateHud(true);
    this.map.updateRoutes();
    showLantern(this);
    loadVoices(); // (what the officers say is wanted at the first march, battle, or order: it can be on its way now)
  }

  updateHud(force) {
    if (!this.hud) return;
    const d = game.date();
    const key = `${d.year}${d.season}${d.week}${d.day}${this.paused}${this.speed}${game.s.orders}|${game.s.gold}|${game.s.food}`;
    this.hud.querySelector('.daybar i').style.transform = `scaleX(${(game.s.day % 7) / 7})`;
    if (key === this.hudKey && !force) return;
    this.hudKey = key;
    this.hud.querySelector('.d').textContent = `${d.season} ${d.year}`;
    const ob = this.hud.querySelector('.mh-obj');
    ob.style.display = game.s.objective ? '' : 'none';
    // (while scenes still wait to be told, the box keeps the old goal: the new one gave away how they end)
    const gt = ob.querySelector('.t');
    if (game.s.lords || this.goalNew || !gt.textContent || !(this.running || this.tasks.length)) gt.textContent = game.s.objective || '';
    const dl = game.deadline(); // (the limit that counts now: a chapter can bring it forward, as Fan does when the city is given up)
    ob.querySelector('.wk').textContent = dl ? `Week ${game.s.week} of ${dl.week}` : '';
    const gs = game.s.lords ? '' : goalSeals(game.s, C.scenario), gb = ob.querySelector('.gs');
    if (gb && gb.dataset.k !== gs) { gb.dataset.k = gs; gb.innerHTML = gs; }
    ob.classList.toggle('late', !!dl && dl.week - game.s.week <= 4);
    this.hud.querySelector('.w').textContent = `Week ${d.week} · Day ${d.day}`;
    const nc = game.citiesOf(game.s.player).length, ng = game.gensOf(game.s.player).length;
    this.hud.querySelector('.sub').textContent = `${nc} ${nc === 1 ? 'city' : 'cities'} · ${ng} ${ng === 1 ? 'officer' : 'officers'}`;
    const ec = game.economy(), res = this.hud.querySelector('.mh-res');
    const sg = (n) => (n >= 0 ? '+' : '−') + Math.abs(Math.round(n));
    countTo(res.querySelector('.g em'), game.s.gold);
    res.querySelector('.g i').textContent = sg(ec.gold);
    countTo(res.querySelector('.f em'), game.s.food);
    res.querySelector('.f i').textContent = sg(ec.net);
    res.querySelector('.f').classList.toggle('neg', ec.net < 0);
    res.querySelector('.f').classList.toggle('low', game.s.hungry > 0 || (ec.net < 0 && game.s.food + ec.net * 2 < 0));
    drawPlate(this.hud.querySelector('.mh-name'));
    const badge = this.hud.querySelector('.aff .badge');
    badge.textContent = game.s.orders || '';
    this.hud.querySelector('.aff').classList.toggle('pulse', game.s.orders > 0);
    this.hud.querySelectorAll('[data-s]').forEach((b) => {
      const v = +b.dataset.s;
      b.classList.toggle('on', v === 0 ? this.paused : !this.paused && this.speed === v);
    });
    if (game.s.lords) lordsHud(this);
    this.fitTop();
  }
  // The map's top bar on a screen it is too long for (large type on an open foldable): the chips stand on top of one
  // another, then the ruler's name goes, then the date is set closer. On a phone held upright the plate of the player's
  // name (仁威) hangs below the bar, and stands on end where it would meet the buttons at the right. Asked again when what it says has changed length, or the window its size.
  fitTop() {
    const t = this.hud?.querySelector('.mh-top');
    if (!t || this.fitting) return;
    if (!this.fitOn) { this.fitOn = true; addEventListener('resize', () => { this.fitKey = null; this.fitTop(); }); }
    // (a part of the bar has another size than it had: its letters have come, End turn has taken the place of the clock,
    // the bar is on the screen again. A size that is as it was after a refit is not told again, so this comes to rest.)
    if (this.fitRO?.bar !== t && globalThis.ResizeObserver) {
      this.fitRO?.disconnect();
      this.fitRO = new ResizeObserver(() => { this.fitKey = null; this.fitTop(); });
      this.fitRO.bar = t;
      for (const x of t.children) this.fitRO.observe(x);
    }
    this.fitting = requestAnimationFrame(() => { // (after the Chinese is in, js/lang.js)
      this.fitting = 0;
      if (!t.isConnected || !t.getClientRects().length) return; // (put away: measured when it is back)
      const key = `${innerWidth}|${innerHeight}|${[...t.children].map((x) => x.textContent.length).join()}|${getComputedStyle(t).fontSize}`;
      if (this.fitKey === key && this.fitBar === t) return;
      this.fitKey = key; this.fitBar = t;
      t.classList.remove('tight', 'tighter', 'tightest');
      const end = t.getBoundingClientRect().right - parseFloat(getComputedStyle(t).paddingRight) + 1; // (clear of a notch too)
      const plate = t.querySelector('.mh-name'), side = this.hud.querySelector('.mh-right');
      if (getComputedStyle(plate).position === 'absolute') { if (plate.getBoundingClientRect().right > side.getBoundingClientRect().left - 4) t.classList.add('tight'); return; }
      for (const c of ['tight', 'tighter', 'tightest']) { if (t.lastElementChild.getBoundingClientRect().right <= end) break; t.classList.add(c); }
    });
  }

  // what wins and loses the chapter, and how its Swift and Feat seals stand (the chip on the map, and the menu)
  objectives() {
    return this.ask('<span class="zh">目標</span>Objectives', `<p>${esc(game.s.objective || '')}</p>${goalsNow(game.s, C.scenario)}${(C.scenario?.objectives?.lose || []).filter(loseListed).map((o) => `<p style="color:var(--muted);font-size:calc(15px * var(--k))">Defeat if: ${esc(loseLine(o))}</p>`).join('')}`, [{ label: 'Close', v: 1, cls: 'primary' }]);
  }
  goBack(week, ease) {
    const raw = takeBack(game.s, week);
    if (!raw) return;
    const eased = ease ?? !!game.s.eased;
    this.loadGame(raw);
    syncAnnals(C.scenario, game.s); // (what the lost weeks wrote is unwritten)
    game.s.eased = this.eased = eased;
    applyDifficulty(game.s.difficulty || 'normal', eased);
    this.toast(`Back in week ${week}.`);
  }
  // the weeks this run can be taken up again from, with what stood then
  earlierWeeks(list) {
    const m = this.modal(`<h2>Back to which week?</h2><p>The game goes back to how it stood then. Everything since is undone.</p>
      <div class="citypick scroll">${list.map((x) => `<button data-w="${x.week}"><b>Week ${x.week}</b><small>${x.cities} ${x.cities === 1 ? 'city' : 'cities'} · ${x.men} men</small></button>`).join('')}</div>
      <div class="row"><button class="btn primary">Stay</button></div>`, '', { dismiss: true });
    m.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => { Audio.sfx('confirm'); m.close(); this.goBack(+b.dataset.w); }));
    m.querySelector('.row .btn').addEventListener('click', () => { Audio.sfx('click'); m.close(); });
  }
  gameMenu() {
    Audio.sfx('open');
    const back = C.scenario && !game.s.lords && !game.s.over ? moments(game.s) : []; // (a cause lost in week 12 need not be sat out to week 27: js/rewind.js)
    const m = this.modal(`<h2><span class="zh">軍議</span>Council</h2>
      <div class="row menu-list">
        ${lordsCanPick() ? '<button class="btn" data-a="roster">Officers</button>' : ''}
        ${game.s.lantern && lordsCanPick() ? '<button class="btn" data-a="night">Night Talk · Ready</button>' : ''}
        ${game.s.lords ? (game.s.over || game.s.lordsCfg?.online ? '' : '<button class="btn" data-a="save">Save Game</button>') : '<button class="btn" data-a="save">Save Game</button><button class="btn" data-a="obj">Objectives</button>'}
        ${back.length ? '<button class="btn" data-a="back">Back to an Earlier Week</button>' : ''}
        <button class="btn" data-a="record">Achievements</button>
        <button class="btn" data-a="set">Settings</button>
        ${document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen ? '<button class="btn" data-a="full">Toggle Fullscreen</button>' : ''}
        <button class="btn ghost" data-a="quit">${game.s.lordsCfg?.online ? 'Leave the room' : 'Quit to Title'}</button>
        <button class="btn primary" data-a="close">Resume</button>
      </div>`, '', { dismiss: true });
    m.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', async () => {
      Audio.sfx('click');
      const a = b.dataset.a;
      m.close();
      if (a === 'roster') this.roster();
      if (a === 'night') visitLantern(this);
      if (a === 'save') { if (game.s.lords) lordsSaveMenu(this); else this.saveMenu(); }
      if (a === 'set') this.settings();
      if (a === 'obj') this.objectives();
      if (a === 'record') { noteBadges(); recordScreen(this); }
      if (a === 'back') this.earlierWeeks(back);
      if (a === 'full') toggleFullscreen();
      if (a === 'quit' && game.s.lordsCfg?.online) { lordsSession.net?.leaving(); return; }
      if (a === 'quit') {
        this.save('auto');
        if (Game.refused && !game.s.over && !(await this.ask('Quit without a saved game?', '<p>This browser is not keeping your game. If you quit now, it is lost.</p>', [{ label: 'Quit', v: true }, { label: 'Keep playing', v: false, cls: 'primary' }]))) return;
        this.map.clearTokens(); this.map.select(null); this.title();
      }
    }));
  }

  // ---------- picking ----------
  onPick(o) {
    if (this.mode !== 'map' || this.running || !lordsCanPick()) return; // (Warlords: only the lord whose council is open)
    if (!o) { this.closeSheet(); return; }
    if (this.marching && o.kind === 'army') return; // (a march wants a town)
    Audio.sfx('select');
    if (this.marching && o.kind === 'city') return this.chooseDest(o.id);
    this.map.select(o);
    if (o.kind === 'city') {
      this.citySheet(o.id);
      const short = window.innerHeight < 520;
      this.map.flyToCity(o.id, clamp(this.map.cam.d, 30, 70), 0.7, short ? 0.42 : 0.25);
    }
    else this.armySheet(o.id);
  }
  tapAt(x, y) {
    if (this.mode !== 'map') return;
    const o = this.map.pickAt(x, y, !!this.marching);
    if (o) this.onPick(o);
    else if (!this.marching) this.closeSheet();
  }
  // (a mouse over a town or an army shows that it can be clicked: js/main.js)
  overAt(x, y) { return this.mode === 'map' && !this.running && this.modalDepth === 0 && lordsCanPick() && !!this.map.pickAt(x, y, !!this.marching); }

  closeSheet() {
    leave(this.sheet);
    this.sheet = null;
    this.sheetArmy = null;
    this.map.select(null);
    this.endMarchMode();
  }

  citySheet(id) {
    // The same city's sheet is redrawn in place: it does not slide in again and keeps its scroll.
    // Another sheet (a different city, an army) slides out as this one slides in.
    const prev = this.sheet;
    const same = !!prev?.isConnected && !this.sheetArmy && prev.dataset.city === id;
    const keep = same ? prev.querySelector('.olist')?.scrollTop || 0 : 0;
    if (!same) leave(prev);
    this.sheetArmy = null;
    this.sheetCity = id;
    const c = CITY[id], cs = game.s.cities[id], F = fac(cs.owner);
    const mine = cs.owner === game.s.player;
    const gens = game.gensIn(id);
    const isCap = C.FACTIONS[cs.owner]?.capital === id;
    const y = game.cityYield(id), R = y.role;
    const pips = (n, max) => `<span class="pips">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(Math.max(0, max - n))}</span>`;
    const cinfo = `<div class="cinfo${y.cut || game.s.flooded?.[id] ? ' cut' : ''}">
        <span class="role" title="${esc(R.desc)}"><b class="zh">${R.zh}</b>${esc(R.name)}</span>
        <span class="yd"><b class="zh">金</b>${y.cut ? '0' : '+' + y.gold}<small>Markets ${pips(cs.market, 5)}</small></span>
        <span class="yd"><b class="zh">糧</b>${y.cut ? '0' : '+' + y.food}<small>Farms ${pips(cs.farm, 5)}</small></span>
        <span class="yd" title="Troops back each week"><b class="zh">兵</b>${y.cut || game.s.flooded?.[id] ? '0' : '+' + Math.round(y.recruit * 100)}%<small>Recovery</small></span>
        ${jail(id)}
        ${game.s.flooded?.[id] ? '<span class="tag bad"><b class="zh">水</b> Flooded: −15% men a week</span>' : ''}
        ${y.cut ? '<span class="tag bad"><b class="zh">孤</b> Cut off: −10% men a week</span>' : ''}
      </div>`;
    const sh = el('div', 'panel sheet', `
      <div class="hd">${sealHTML(cs.owner ? F.zh : '空', F.color)}
        <div class="tt"><div class="a"><span class="zh">${esc(c.zh)}</span>${esc(c.name)} ${isCap ? '<span class="tag even">Capital</span>' : ''}${cs.owner && allyOf(game, game.s.player) === cs.owner ? '<span class="tag good">Ally</span>' : ''}${c.kind === 'gate' ? '<span class="tag">Fortress</span>' : ''}</div>
        <div class="b">${cs.owner ? esc(F.title || F.name) : 'Unclaimed'} · Walls <span class="fort">${'★'.repeat(cs.fort)}${'☆'.repeat(5 - cs.fort)}</span></div></div>
        <button class="x" aria-label="Close">${SVG.x}</button></div>
      ${cinfo}
      <div class="olist scroll"></div>
      <div class="acts"></div>`);
    sh.querySelector('.x').addEventListener('click', () => { Audio.sfx('close'); this.closeSheet(); });
    const list = sh.querySelector('.olist');
    this.marchSel = new Set([...this.marchSel].filter((g) => gens.includes(g)));
    if (!gens.length) list.innerHTML = `<div class="note">${cs.owner ? 'No officers garrisoned. The city lies open!' : 'An empty city. Any army can claim it.'}</div>`;
    for (const g of gens) list.appendChild(this.ocard(g, () => {
      if (!mine) return this.officer(g);
      if (this.marchSel.has(g)) this.marchSel.delete(g); else this.marchSel.add(g);
      Audio.sfx('click');
      this.citySheet(id);
    }, this.marchSel.has(g)));
    const acts = sh.querySelector('.acts');
    if (mine && gens.length) {
      const n = this.marchSel.size;
      acts.innerHTML = `<span class="note" style="margin-right:auto">${n ? `${n} selected` : 'Select officers to march'}</span>
        <button class="btn" data-a="all">Select all</button>
        <button class="btn" data-a="info" ${n === 1 ? '' : 'disabled'}>Details</button>
        <button class="btn primary" data-a="march" data-kc="M" ${n ? '' : 'disabled'}><span class="zh">出陣</span>March</button>`;
      acts.querySelector('[data-a=all]').addEventListener('click', () => { gens.forEach((g) => this.marchSel.add(g)); this.citySheet(id); });
      acts.querySelector('[data-a=info]').addEventListener('click', () => this.officer([...this.marchSel][0]));
      acts.querySelector('[data-a=march]').addEventListener('click', () => this.startMarchMode(id));
    } else if (!mine) {
      const adjMine = ADJ[id].filter((n) => game.s.cities[n].owner === game.s.player && game.gensIn(n).length && game.roadOpen(n, id, game.s.player));
      const barred = ADJ[id].filter((n) => !game.roadOpen(n, id, game.s.player));
      if (game.friendly(cs.owner, game.s.player)) acts.innerHTML = `<span class="note">${C.scenario ? 'Allied camp: your officers cannot stay here.' : 'An ally\'s town: your armies may pass, but not stay.'}</span>`;
      else if (adjMine.length) acts.innerHTML = `<span class="note">Attack from ${adjMine.map((n) => esc(CITY[n].name)).join(' or ')}.</span>`;
      if (barred.length && !game.friendly(cs.owner, game.s.player)) acts.innerHTML += `<span class="note" style="color:#ffc46a">The road${barred.length > 1 ? 's' : ''} from ${barred.map((n) => esc(CITY[n].name)).join(' and ')} ${barred.length > 1 ? 'are' : 'is'} barred.</span>`;
            if (game.s.burning?.[id]) acts.innerHTML += `<span class="note" style="color:#ff8a5a">${esc(CITY[id].name)} is burning.</span>`;
    }
    if (mine) {
      const manage = el('button', 'manage', 'Manage');
      manage.addEventListener('click', () => { if (!this.running) this.queue(() => this.domestic(id)); });
      sh.querySelector('.cinfo').appendChild(manage);
    }
    sh.dataset.city = id;
    if (same) { sh.classList.add('still'); prev.replaceWith(sh); list.scrollTop = keep; }
    else this.layer.appendChild(sh);
    this.tutorial.signal('sheet:' + id);
    this.sheet = sh;
  }
  refreshSheet() {
    if (this.sheet && this.sheetCity && !this.sheetArmy && !this.marching) this.citySheet(this.sheetCity);
  }

  ocard(id, onClick, on = false) {
    const g = GEN[id], st = game.st(id);
    const mx = game.maxTroops(id);
    const F = fac(st.faction || st.captor);
    const c = el('button', 'ocard' + (on ? ' on' : ''), `
      <span class="ty zh">${TROOPS[st.type].zh[0]}</span><span class="lv">Lv${st.lv}</span>
      ${st.status === 'captive' ? '<span class="st">Captive</span>' : st.status === 'envoy' ? '<span class="st">Away</span>' : ''}${gearSeals(st)}
      <span class="nm">${esc(g.name)}</span><span class="tc">${Math.round(st.troops)}</span><span class="tb"><i style="width:${(st.troops / mx) * 100}%"></i></span>${hurtBar(id)}`);
    c.style.backgroundImage = `url(${portrait(g)})`;
    c.style.setProperty('--fc', F.color);
    c.addEventListener('click', onClick);
    return c;
  }

  armySheet(aid) {
    leave(this.sheet);
    this.sheet = null;
    const a = game.s.armies.find((x) => x.id === aid);
    if (!a) return;
    const g = GEN[a.gen], F = fac(a.fac);
    const mine = a.fac === game.s.player;
    const sh = el('div', 'panel sheet', `
      <div class="hd">${sealHTML(F.zh, F.color)}
        <div class="tt"><div class="a">${esc(g.name)} <small class="tag">${TROOPS[game.st(a.gen).type].name}</small></div><div class="b eta"></div></div>
        <button class="x" aria-label="Close">${SVG.x}</button></div>
      <div class="olist"></div>
      <div class="acts">${mine ? '<button class="btn" data-a="recall">Recall</button>' : ''}<button class="btn" data-a="info">Details</button></div>`);
    sh.querySelector('.olist').appendChild(this.ocard(a.gen, () => this.officer(a.gen)));
    sh.querySelector('.x').addEventListener('click', () => { Audio.sfx('close'); this.closeSheet(); });
    sh.querySelector('[data-a=info]').addEventListener('click', () => this.officer(a.gen));
    sh.querySelector('[data-a=recall]')?.addEventListener('click', () => { const turned = game.recall(a.id); Audio.sfx('cancel'); this.toast(turned ? `${esc(g.name)} turns back.` : `The road is barred. ${esc(g.name)} cannot go that way.`); });
    this.layer.appendChild(sh);
    this.sheet = sh;
    this.sheetArmy = aid;
    this.updateArmySheet();
  }
  updateArmySheet() {
    const a = game.s.armies.find((x) => x.id === this.sheetArmy);
    if (!a || !this.sheet) { if (this.sheetArmy) this.closeSheet(); return; }
    const eta = this.etaDays(a);
    const tgtOwner = game.s.cities[a.dest].owner;
    const verb = tgtOwner === a.fac ? 'Marching to' : 'Attacking';
    this.sheet.querySelector('.eta').textContent = `${verb} ${CITY[a.dest].name} · next stop ${CITY[a.path[a.i + 1]].name} · ~${Math.ceil(eta)} days`;
  }
  etaDays(a) {
    let d = (1 - a.t) * this.roadLen(a.path[a.i], a.path[a.i + 1]);
    for (let i = a.i + 1; i < a.path.length - 1; i++) d += this.roadLen(a.path[i], a.path[i + 1]);
    return d / game.speedOf(a);
  }
  roadLen(x, y) {
    return Math.hypot(toX(CITY[x].lon) - toX(CITY[y].lon), toZ(CITY[x].lat) - toZ(CITY[y].lat)) * 1.08;
  }

  // ---------- marching ----------
  startMarchMode(from) {
    this.marching = { from, gens: [...this.marchSel] };
    leave(this.sheet);
    this.sheet = null;
    const dests = Object.keys(game.s.cities).filter((c) => c !== from && game.path(from, c));
    this.map.setDest(ADJ[from]);
    const b = el('div', 'panel banner', `<span class="zh" style="font-size:calc(22px * var(--k))">出陣</span> Choose a destination <button class="btn ghost" style="min-height:calc(40px * var(--k));padding:calc(6px * var(--k)) calc(14px * var(--k))">Cancel</button>`);
    b.querySelector('button').addEventListener('click', () => { Audio.sfx('cancel'); this.endMarchMode(); this.citySheet(from); this.map.select({ kind: 'city', id: from }); });
    this.layer.appendChild(b);
    this.marchBanner = b;
    this.seatBanner();
    void dests;
    // back from the sheet's view (the town held high, clear of the sheet) to the town with its neighbours round it,
    // a little below the middle on a short screen, where the bar and this banner take the top third
    this.map.flyToCity(from, Math.max(this.map.cam.d, 75), 0.8, window.innerHeight < 520 ? -0.14 : -0.04);
    this.tutorial.signal('marchmode');
  }
  // the march banner hangs in the middle under the top bar. On a screen that is narrow for its text size (an open
  // foldable) the middle reaches the objective box at the left: the banner then moves right, clear of the box, or
  // goes below it when there is no room beside. (Offsets, not the drawn box: the banner is still rising into place)
  seatBanner() {
    const b = this.marchBanner;
    if (!b) return;
    b.style.marginLeft = b.style.top = '';
    const o = document.querySelector('.mhud .mh-obj');
    if (!o || getComputedStyle(o).visibility === 'hidden') return;
    const q = o.getBoundingClientRect(), gap = 8 * uiScale();
    if (!q.width || !q.height) return;
    const P = b.offsetParent?.getBoundingClientRect() || { left: 0, top: 0 };
    const w = b.offsetWidth, h = b.offsetHeight, top = P.top + b.offsetTop;
    const left = P.left + b.offsetLeft - (getComputedStyle(b).transform === 'none' ? 0 : w / 2);
    if (top >= q.bottom || top + h <= q.top || left >= q.right + gap) return;
    const R = document.querySelector('.mhud .mh-right')?.getBoundingClientRect();
    const lim = (R && R.width && R.top < top + h && R.bottom > top ? R.left : window.innerWidth) - gap;
    const shift = q.right + gap - left;
    if (left + shift + w <= lim) b.style.marginLeft = `${Math.ceil(shift)}px`;
    else b.style.top = `${Math.ceil(q.bottom + gap - P.top)}px`;
  }
  endMarchMode() {
    this.marching = null;
    leave(this.marchBanner);
    this.marchBanner = null;
    this.map.setDest(null);
    this.map.clearPath();
  }
  async chooseDest(dest) {
    const M = this.marching;
    if (!M || dest === M.from) return;
    const owner = game.s.cities[dest].owner;
    if (owner && owner !== game.s.player && game.friendly(owner, game.s.player)) { this.toast(C.scenario ? `${esc(CITY[dest].name)} is an allied camp.` : `${esc(CITY[dest].name)} is your ally's town.`); return; }
    const path = game.path(M.from, dest);
    if (!path) { this.toast('No road leads there.'); return; }
    if (M.asking) return; // (the words are on their way: a second tap put a second question on top of the first)
    M.asking = true;
    this.map.showPath(path);
    await voicesSoon();
    M.asking = false;
    if (this.marching !== M) return; // (put off meanwhile)
    this.map.showPath(path);
    // (an army goes through an ally's town as through its own)
    const theirs = (c) => { const o = game.s.cities[c].owner; return o !== game.s.player && !(o && game.friendly(o, game.s.player)); };
    const firstHostile = path.slice(1).find(theirs);
    const tgt = CITY[dest], cs = game.s.cities[dest];
    const defs = game.gensIn(dest);
    let dist = 0;
    for (let i = 0; i < path.length - 1; i++) dist += this.roadLen(path[i], path[i + 1]);
    const days = Math.max(1, Math.ceil(dist / Math.min(...M.gens.map((g) => game.speedOf({ gen: g }))))); // (they keep the pace of the slowest)
    const week = Math.floor((game.s.day + days) / 7 - Math.floor(game.s.day / 7)); // (weeks from this one)
    const hostile = cs.owner !== game.s.player;
    // (said before the order, not found out at the gate: an officer who has lost his men has them again after a week or two)
    const bare = hostile ? M.gens.filter((g) => game.st(g).troops < 5) : [];
    // (a town with nobody in it falls to the first army that comes: said while there is still time to leave somebody)
    const left = game.gensIn(M.from, game.s.player).every((g) => M.gens.includes(g)) && ADJ[M.from].filter((c) => c !== dest).map((c) => game.s.cities[c].owner).find((o) => o && game.hostile(game.s.player, o));
    const body = `<p><b>${M.gens.map((g) => esc(GEN[g].name)).join(', ')}</b> will march ${path.length - 1} road${path.length > 2 ? 's' : ''} (${days === 1 ? '1 day' : `${days} days`}) to <b>${esc(tgt.name)}</b>${week > 0 ? `, and arrive in week ${game.s.week + week}` : ''}.</p>
      ${bare.length ? `<p style="color:var(--bad)">No men left to lead: <b>${bare.map((g) => esc(GEN[g].name)).join(', ')}</b>. A week or two at home brings new ones.</p>` : ''}
      ${left ? `<p style="color:var(--bad)">Nobody will be left to defend <b>${esc(CITY[M.from].name)}</b>, and ${esc(fac(left).name)} holds the next town.</p>` : ''}
      ${firstHostile && firstHostile !== dest ? (game.s.cities[firstHostile].owner ? `<p style="color:var(--bad)">The route passes ${esc(CITY[firstHostile].name)} (${esc(fac(game.s.cities[firstHostile].owner).name)}); the army will besiege it first.</p>` : `<p>The route passes ${esc(CITY[firstHostile].name)}, which nobody holds. The army will claim it.</p>`) : ''}
      ${hostile ? `<p>${cs.owner ? `Held by <b style="color:${fac(cs.owner).color2}">${esc(fac(cs.owner).name)}</b>` : 'Unclaimed'} · ${defs.length} defender${defs.length === 1 ? '' : 's'} · walls ${'★'.repeat(cs.fort)}</p>` : ''}`;
    // what the adviser thinks of it: the first town in the way, with the garrison it has today (js/strategy.js plays the siege out)
    const gate = firstHostile || (hostile ? dest : null), column = M.gens.filter((g) => game.st(g).troops >= 5).sort((a, b) => game.power(b) - game.power(a));
    const K = gate && column.length && game.s.cities[gate].owner && game.gensIn(gate).length ? new Counsel('march') : null;
    let counsel = '';
    if (K?.A) {
      const q = K.reads(steady(`${gate}|${column.join()}`, () => siegeChance(game, column, gate, 40).take), gate), first = game.bestDefender(gate, column[0]);
      counsel = K.html(q, gate, { vs: first, other: game.s.cities[gate].owner, city: gate });
    }
    const ok = await this.ask(`<span class="zh">${esc(tgt.zh)}</span>${hostile ? `Attack ${esc(tgt.name)}?` : `March to ${esc(tgt.name)}?`}`, body + counsel, [{ label: 'Cancel', v: false, cls: 'ghost' }, { label: hostile ? '<span class="zh">攻</span>Attack' : 'March', v: true, cls: 'primary' }]);
    this.map.clearPath();
    if (!ok) return;
    let n = 0;
    n = game.marchTogether(M.gens, dest).length; // one order, one column: they keep the pace of the slowest and arrive together
    this.marchSel.clear();
    this.endMarchMode();
    this.closeSheet();
    if (n) {
      Audio.sfx('march');
      Audio.sfx('horn', { vol: 0.5 });
      this.toast(`${n} officer${n > 1 ? 's' : ''} set out for <b>${esc(tgt.name)}</b>.`);
      this.paused = false;
      this.updateHud(true);
      this.tutorial.signal('marched');
      const t = this.events.trigger('march', { player: true, path, dest, gens: M.gens });
      if (t.matched) this.queue(t.present);
    }
  }

  // ---------- officer details ----------
  // (`into`: the card already open, written again in place when his troops change)
  officer(id, into = null) {
    const g = GEN[id], st = game.st(id);
    const gs = game.stats(id);
    const mine = st.faction === game.s.player && st.status === 'active';
    const bar = (k, v, max = 100, up = false) => `<span class="k">${k}</span><span class="sbar"><i style="width:${clamp(v / max, 0, 1) * 100}%"></i></span><span class="v${up ? ' up' : ''}">${Math.round(v)}</span>`;
    const need = 80 + st.lv * 30;
    // who they are, who they are tied to, and what they remember of the player
    const N = natureOf(g), pl = game.s.player;
    const ties = closeTo(id).filter((x) => game.s.gens[x] && game.s.gens[x].status !== 'dead').slice(0, 3).map((x) => `${esc(GEN[x].name)} (${bondWord(id, x)})`);
    const deeds = deedsOf(id).slice(0, 4);
    const mem = [...Object.entries(st.blood || {}).filter(([f, x]) => GEN[x] && game.lord(f)).sort(([f]) => (f === pl ? -1 : 1)).slice(0, 2).map(([f, x]) => (f === pl ? `Swore to avenge ${esc(GEN[x].name)} on you` : `Swore to avenge ${esc(GEN[x].name)} on ${esc(game.lord(f).name)}`)), st.owes === pl && !mine ? 'Owes you a debt' : '', st.betrayed === pl ? 'Broke an oath to you' : '', !mine && sparedBy(st, pl) ? `Released by you ${sparedBy(st, pl)}×` : ''].filter(Boolean);
    // what they carry can be handed to somebody else here, and another treasure given to them (js/gearui.js)
    const deal = mine && lordsCanPick() && !game.s.over, stays = deal && gearOf(st).length ? game.gearStays(id) : '';
    const more = deal && game.treasures().some((x) => x.id !== id);
    const html = `
      <h2><span class="zh">${esc(g.zh)}</span>${esc(g.name)}${gs.awake ? `<span class="aw-tag" title="Awakened"><b class="zh">${awakeTitle(g).zh}</b> ${esc(awakeTitle(g).name)}</span>` : ''}</h2>
      <div class="odetail${gs.awake ? ' awake' : ''}">
        <div class="por" style="background-image:url(${portrait(g)})"></div>
        <div>
          <div class="stats">
            ${bar('WAR', gs.war, 100, gs.war > g.war)}${bar('LEAD', gs.lead, 100, gs.lead > g.lead)}${bar('INT', gs.int, 100, gs.int > g.int)}
            ${bar('HP', st.hp, gs.maxhp)}${bar('TROOPS', st.troops, game.maxTroops(id))}${bar('EXP', st.xp, need)}
          </div>
          ${gearLines(g, st, deal && !stays ? (it) => `<button class="gl-go" data-give="${it.id}">Give to…</button>` : null)}
          ${stays ? '<p class="gr-note">On the march. What they carry can change hands once they are in a town.</p>' : ''}
          ${more ? '<button class="gl-add" data-a="gear"><b class="gdot zh">寶</b> Add a treasure</button>' : ''}
          ${st.status === 'captive' && CITY[st.cell] ? `<p class="gr-note">In prison at ${esc(CITY[st.cell].name)}. Whoever takes the town takes its prisoners.</p>` : ''}
          <p style="margin:calc(8px * var(--k)) 0 0;font-size:calc(15px * var(--k))">Lv <b>${st.lv}</b> · ${esc(fac(st.faction || st.captor).name)} · Medals ${st.medals || 0}${st.status === 'active' && st.faction === game.s.player && !game.isRuler(id) ? ` · Loyalty ${Math.round(st.loyalty)}` : ''}${st.drilled ? ' · <b style="color:var(--gold2)">練 Drilled</b>' : ''}</p>
          <p style="margin:calc(4px * var(--k)) 0;font-size:calc(15px * var(--k))">Musou: <b class="zh" style="font-size:calc(20px * var(--k))">${esc(artName(g, gs.awake).zh)}</b> ${esc(artName(g, gs.awake).name)}${gs.awake ? '' : mine && game.awakeReady(id) ? ` <small class="aw-soon">ready: awakens after his next battle</small>` : st.lv >= AWAKE_LV - 3 && mine ? ` <small class="aw-soon">awakens at Lv ${AWAKE_LV}</small>` : ''}</p>
          <p class="court-nature" title="${esc(N.note)}"><b class="zh">${N.zh}</b> ${esc(N.name)}<small>${esc(N.note)}${ties.length ? ` Ties: ${ties.join(', ')}.` : ''}${mem.length ? ` <em class="omem">${mem.join(' · ')}.</em>` : ''}</small></p>
          ${awayNote(game, id) && st.faction === pl ? `<p class="oaway"><b class="zh">使</b> ${esc(awayNote(game, id))}</p>` : ''}
          <div class="tsel">${g.troops.map((t) => `<button data-t="${t}" class="${st.type === t ? 'on' : ''}" ${mine ? '' : 'disabled'}><span class="zh">${TROOPS[t].zh}</span> ${TROOPS[t].name}</button>`).join('')}</div>
          <p style="margin:calc(6px * var(--k)) 0 0;color:var(--muted);font-size:calc(14px * var(--k))">${esc(TROOPS[st.type].desc)}</p>
        </div>
      </div>
      <p style="font-style:italic;color:var(--gold2)">“${esc(g.quote || '')}”</p>
      ${deeds.length ? `<div class="odeeds"><b class="zh">功</b> Deeds<ul>${deeds.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="row"><button class="btn primary" data-a="ok">Close</button></div>`;
    const m = into || this.modal(html, '', { dismiss: true });
    if (into) into.innerHTML = html;
    m.querySelector('[data-a=ok]').addEventListener('click', () => { Audio.sfx('close'); m.close(); });
    m.querySelectorAll('[data-give], [data-a=gear]').forEach((b) => b.addEventListener('click', async () => {
      if (m.inert) return;
      m.inert = true; // (one at a time: the page is written again when the choice is made)
      Audio.sfx('click');
      const r = b.dataset.give ? await giveTo(this, b.dataset.give) : await takeFor(this, id);
      m.inert = false;
      if (!r) return;
      if (b.dataset.give) Audio.sfx(r.ok ? 'edict' : 'cancel');
      let shown = true;
      try { shown = localStorage.getItem('rtk.ceremonies') !== '0'; } catch { /* (on, unless the player has unticked it) */ }
      if (r.ok && r.gift && shown) { await voicesSoon(); await this.affairFx('treasure', r); } // (out of the treasury: a gift from the lord)
      this.officer(id, m);
      this.toast(esc(r.msg));
    }));
    m.querySelectorAll('.tsel button').forEach((b) => b.addEventListener('click', () => {
      if (!mine) return;
      game.setType(id, b.dataset.t);
      Audio.sfx('confirm');
      this.officer(id, m);
      this.refreshSheet();
    }));
  }

  roster() {
    if (!lordsCanPick()) return; // (Warlords: a lord's officers are that lord's business, in their own council)
    const p = game.s.player;
    const out = Object.keys(game.s.gens).filter((id) => game.st(id).status === 'envoy' && game.st(id).faction === p); // (on an errand: js/envoys.js)
    const gens = [...game.gensOf(p), ...out].sort((a, b) => game.st(b).lv - game.st(a).lv);
    const caps = game.captivesOf(p);
    const m = this.modal(`<h2><span class="zh">將軍</span>Officers <small style="color:var(--muted);font-size:calc(14px * var(--k))">${gens.length}</small></h2>
      <div class="scroll" style="flex:1;min-height:0"><div class="grid g1"></div>${caps.length ? '<div class="sub">Captives</div><div class="grid g2"></div>' : ''}</div>
      <div class="row"><button class="btn primary">Close</button></div>`, 'roster', { dismiss: true });
    const g1 = m.querySelector('.g1');
    for (const id of gens) {
      const card = this.ocard(id, () => this.officer(id));
      const st = game.st(id);
      const where = st.city ? CITY[st.city].name : 'On the march';
      card.querySelector('.nm').innerHTML = `${esc(GEN[id].name)}<br><small style="font-weight:400;color:#ccc">${esc(where)}</small>`;
      card.querySelector('.nm').style.bottom = 'calc(16px * var(--k))';
      g1.appendChild(card);
    }
    const g2 = m.querySelector('.g2');
    for (const id of caps) g2.appendChild(this.ocard(id, () => this.officer(id)));
    m.querySelector('.row .btn').addEventListener('click', () => m.close());
  }

  // ---------- domestic phase ----------
  domestic(initialCity) {
    return new Promise((res) => {
      if (game.s.over || !lordsCanPick()) return res(); // (Warlords: nothing is ordered while the week plays out)
      this.closeSheet();
      this.tutorial.signal('affairs');
      const p = game.s.player, s = game.s;
      let tab = initialCity ? 'cities' : 'advice', city = initialCity, officer, busy = false, active = [], list = [];
      const tabs = { advice:'Priorities', cities:'Cities', officers:'Officers', court:'Court', ...(envoysOpen() ? { envoys:'Envoys' } : {}) };
      if (!initialCity && envoysWaiting()) tab = 'envoys'; // (a lord waits for an answer)
      const m = this.modal(`
        <header><h2>Domestic Affairs <span class="zh">內政</span></h2><button class="btn done">Back to map</button></header>
        <div class="balance"></div>
        <nav aria-label="Domestic affairs">${Object.entries(tabs).map(([k,t])=>`<button data-tab="${k}">${t}</button>`).join('')}</nav>
        <div class="pickbar" hidden></div>
        <div class="agenda scroll"></div>
        <footer><div class="receipt scroll" role="status"></div><label><input type="checkbox" class="scenes" checked> Ceremonies</label></footer>`, 'council');
      m.setAttribute('role','dialog');
      m.setAttribute('aria-label','Domestic Affairs');
      const area = $('.agenda',m), log = $('.receipt',m), scenes = $('.scenes',m), bar = $('.pickbar',m);
      try { scenes.checked = localStorage.getItem('rtk.ceremonies') !== '0'; } catch {} // (on, until the player unticks it)
      scenes.addEventListener('change', () => { try { localStorage.setItem('rtk.ceremonies', scenes.checked ? '1':'0'); } catch {} });
      const refresh = (reset = false) => {
        const { cities, officers, ec, trade, civic, military, court, best } = proposals(game);
        if (!cities.includes(city)) city = cities[0];
        if (!officers.includes(officer)) officer = officers[0];
        const pos = reset ? 0 : area.scrollTop;
        const danger = ec.weeks < 2;
        Audio.council(danger);
        $('.balance',m).innerHTML = `<span>Orders <b>${s.orders}</b><em>${game.weekOrders()} next week</em></span>
          <span>Gold <b>${Math.round(s.gold)}</b><em>${signed(ec.gold)}/wk</em></span>
          <span>Food <b>${Math.round(s.food)}</b><em class="${ec.net < 0 ? 'minus' : ''}">${signed(ec.net)}/wk</em></span>
          <button class="nm-b" data-name title="Your name: what Virtue and Dread do for you"><span class="virtue"><b class="zh">仁</b>${s.rep.virtue}</span><span class="dread"><b class="zh">威</b>${s.rep.dread}</span></button>`;
        m.querySelectorAll('[data-tab]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.tab === tab); if (b.dataset.tab === 'envoys') b.classList.toggle('waits', !!envoysWaiting()); });
        // Whose orders these are: a bar of its own above the cards, which stays while they scroll. Arrows step to the next
        // town or officer, and the name opens the whole list.
        const picker = (ids, face, small, name, about) => `${ids.length > 1 ? `<button class="pb-step" data-step="-1" aria-label="Previous">‹</button>` : ''}
          <button class="pb-who" data-pick ${ids.length > 1 ? '' : 'disabled'}>${face}<span><small>${small}</small><b>${esc(name)}</b></span>${ids.length > 1 ? '<u>Change</u>' : ''}</button>
          ${ids.length > 1 ? '<button class="pb-step" data-step="1" aria-label="Next">›</button>' : ''}<p>${about}</p>`;
        let whose = '';
        const till = `<div class="exchange">${trade.map(a=>`<button data-trade="${a.key}" ${a.disabled?'disabled':''}>${a.key==='buy' ? `Buy ${TRADE.buy.food} food · ${-TRADE.buy.gold} gold` : `Sell ${-TRADE.sell.food} food · +${TRADE.sell.gold} gold`}</button>`).join('')}</div>`;
        active = best;
        let lead = `<div class="forecast ${danger?'warning':''}"><b>${esc(ec.note)}</b><small>Harvest ${ec.food} · Upkeep ${ec.upkeep} · Marching troops eat twice as much.</small></div>`;
        if (tab === 'cities') {
          active = civic.filter(a=>a.target===city);
          const y = city && game.cityYield(city);
          lead = y ? this.stewardHtml(city) : '';
          if (y) whose = picker(cities, '<i class="zh">城</i>', cities.length > 1 ? `City ${cities.indexOf(city) + 1} of ${cities.length}` : 'City', CITY[city].name,
            `${esc(y.role.name)} · ${y.cut ? 'Supply cut' : `+${y.gold} gold · +${y.food} food per week`}`);
        }
        if (tab === 'officers') {
          active = [...military.filter(a=>a.target===officer), ...court.filter(a=>a.key==='treasure')];
          const u = officer && game.st(officer);
          lead = '';
          if (u) whose = picker(officers, `<img src="${portrait(GEN[officer])}" alt="">`, officers.length > 1 ? `Officer ${officers.indexOf(officer) + 1} of ${officers.length}` : 'Officer', GEN[officer].name,
            game.isRuler(officer) ? `Level ${u.lv} · ${Math.floor(u.xp)}/${80+u.lv*30} XP · ${Math.round(u.troops)}/${game.maxTroops(officer)} troops`
              : `Level ${u.lv} · ${Math.floor(u.xp)}/${80+u.lv*30} XP · Loyalty ${Math.round(u.loyalty)} · ${Math.round(u.troops)}/${game.maxTroops(officer)} troops`);
        }
        if (tab === 'court') { active = court; lead = nameBar(); }
        if (tab === 'envoys') { const E = envoysPage(); active = E.decrees; lead = E.rows || '<div class="ev-lead"></div>'; }
        const action = (a,i) => {
          const target = (a.target && (military.includes(a) ? GEN : CITY)[a.target])?.name;
          return `<button class="decree" data-action="${i}" data-key="${a.key}" ${a.disabled?'disabled':''}>
            <span class="decree-name"><i class="zh">${a.zh}</i>${esc(a.title)}</span>
            ${tab === 'advice' ? `<strong>${esc(target || (a.key==='buy' ? 'Market' : 'Court'))}</strong>`:''}
            <span class="benefit">${esc(a.benefit)}</span>${a.name?.length ? `<span class="nm-tags">${nameTags(a.name)}</span>` : ''}<span class="price">${esc(a.disabled || a.cost)}</span></button>`;
        };
        area.innerHTML = lead + '<div class="decrees">' + active.map(action).join('') + '</div>' +
          (!active.length ? '<p class="quiet">No orders to issue here. Review the court or return to the map.</p>' : '') +
          (tab === 'advice' || tab === 'cities' ? till : '');
        area.scrollTop = pos;
        if (bar.innerHTML !== whose) bar.innerHTML = whose;
        bar.hidden = !whose;
        m.dataset.tab = tab;
        list = tab === 'cities' ? cities : tab === 'officers' ? officers : [];
        if (!log.textContent) log.textContent = 'Orders last until the week ends. The more towns you hold, the more each week brings. Trading costs none.';
      };
      const choose = (id, n) => { if (tab === 'cities') city = id; else officer = id; Audio.sfx('paper'); refresh(true); bar.children[n]?.focus({preventScroll:true}); };
      let quiet = 0; // (the list is drawn again under the finger: a second tap at once would buy whatever lies there now)
      const say = r => {
        quiet = performance.now() + 300;
        log.innerHTML = `${esc(r.msg)}${r.name?.length ? ` ${nameTags(r.name)}` : ''}`;
        log.scrollTop = 0;
        log.classList.toggle('error', r.ok === false);
        log.classList.remove('updated');
        void log.offsetWidth;
        log.classList.add('updated');
        Audio.sfx(r.ok === false ? 'cancel' : 'edict');
        refresh();
      };
      refresh();
      if (envoysOpen() && !game.s.lords && lessonsDue().length) this.tutorial.signal(tab === 'envoys' ? 'envoysPage' : 'envoysTab');
      m.addEventListener('click', async e => {
        const b = e.target.closest('button');
        if (!b || busy || b.disabled || !m.contains(b)) return;
        if (performance.now() < quiet && (b.dataset.trade || b.dataset.ev || b.dataset.action)) return;
        if (b.classList.contains('done')) {
          busy = true;
          Audio.sfx('close');
          m.close();
          Audio.music('map');
          this.updateHud(true);
          res();
          return;
        }
        if (b.dataset.name !== undefined) { Audio.sfx('open'); namePanel(this); return; }
        if (b.dataset.tab) { tab = b.dataset.tab; Audio.sfx('paper'); refresh(true); if (tab === 'envoys') this.tutorial.signal('envoysPage'); return; }
        if (b.dataset.step) { const n = list.length, i = list.indexOf(tab === 'cities' ? city : officer); choose(list[(i + +b.dataset.step + n) % n], b.dataset.step > 0 ? 2 : 0); return; }
        if (b.dataset.pick !== undefined) {
          busy = true;
          Audio.sfx('open');
          const id = tab === 'cities' ? await this.pickCity('Which city?', list, city) : await this.pickGen('Which officer?', list, null, null, { on: officer });
          busy = false;
          if (id) choose(id, 1);
          return;
        }
        if (b.dataset.trade) { say(game.actTrade(b.dataset.trade)); return; }
        if (b.dataset.ev) {
          busy = true;
          m.inert = b.dataset.ev === 'slay'; // (the scene in the hall stands over this page)
          try { const r = await envoysPress(this, b); if (r) say(r); } finally { m.inert = false; busy = false; }
          return;
        }
        const order = active[b.dataset.action];
        if (!order || order.disabled) return;
        const {key:a, target:id} = order;
        busy = true;
        m.inert = true;
        try {
          const fx = async (r, kind = a) => {
            if (r.ok !== false && scenes.checked) await this.affairFx(kind, r);
            say(r);
          };
          if (a === 'buy') say(game.actTrade('buy'));
          if (['farm','market','fort'].includes(a)) await fx(game.actBuild(id,a), a === 'fort' ? 'fort':'build');
          if (a === 'levy') await fx(game.actConscript(id));
          if (a === 'train') await fx(game.actTrain(id));
          if (a === 'reward') await fx(game.actReward(id));
          if (a === 'feast') await fx(game.actBanquet());
          if (a === 'relief' || a === 'law') await fx(a === 'relief' ? game.actRelief() : game.actLaw(), 'name');
          if (a === 'spy' || a === 'envoy') { const r = await planEnvoy(this, a); if (r) { if (r.ok && scenes.checked) await sendScene(this, r.d); say(r); } }
          if (a === 'break') { const r = await askBreak(this); if (r) say(r); }
          if (a === 'search') {
            const c = id;
            const r = game.actSearch(c);
            if (r.ok === false) { say(r); return; }
            if (scenes.checked) await this.affairFx('search', { ...r, city: c });
            say(r.found ? r : { ...r, msg: `${r.msg} ${searchText(game, c).text}` });
            const ev = this.events.trigger('search', { city: c });
            if (ev.matched) await ev.present();
            if (r.found && !(game.st(r.found)?.status === 'active' && game.st(r.found)?.faction === p)) { // a story scene may already have recruited them
              const g = GEN[r.found];
              const at = affairMoment(game, { city: c, rep: game.s.rep });
              await this.dialogue([[r.found, affairLine('found', g, at)]]);
              const yes = await this.ask(`<span class="zh">${esc(g.zh)}</span>${esc(g.name)}`, `<div class="odetail"><div class="por" style="background-image:url(${portrait(g)})"></div><div><p>${esc(g.quote || '')}</p><p>Lv ${game.st(r.found).lv} · WAR ${g.war} · LEAD ${g.lead} · INT ${g.int}</p></div></div>`, [{ label: 'Let them go', v: false, cls: 'ghost' }, { label: 'Invite to serve', v: true, cls: 'primary' }]);
              if (yes) {
                const lordId = C.FACTIONS[p]?.ruler;
                const rr = game.recruitFound(r.found, c);
                await this.dialogue([[lordId, inviteLine(game.s.rep, GEN[lordId], at, g)], [r.found, affairLine(rr.ok ? 'foundJoin' : 'foundRefuse', g, { ...at, why: rr.why })]]);
                say(rr);
              }
            }
          }
          if (a === 'prison') {
            const g = await this.pickGen('Which captive?', game.captivesOf(p));
            if (g) await this.court(g, say);
          }
          if (a === 'guest') { const g = guestsOf(game)[0], r = g && await guestScene(this, g, { talk: false }); if (r) say(r); }
          if (a === 'prize') { const P = prizesOf(game)[0], r = P && await prizeScene(this, P.f, { talk: false }); if (r) say(r); }
          if (a === 'treasure') { const r = await treasury(this, (x) => (scenes.checked ? this.affairFx('treasure', x) : null)); if (r) say(r); }
          await rankNews(this); // (a name that has reached a new rank is told at once, while its reason is fresh)
        } finally {
          busy = false;
          m.inert = false;
          refresh();
          this.updateHud(true);
        }
      });
    });
  }

  // The officer in charge of a town says how it stands (the same words all week, however often the card is opened).
  stewardHtml(city) {
    const at = `${game.s.year}.${game.s.week}.${game.s.player}`, R = (this._reports = this._reports?.at === at ? this._reports : { at });
    if (!R[city]) { const id = steward(game, city); R[city] = { id, text: id && affairLine('report', GEN[id], affairMoment(game, { city })) }; }
    const { id, text } = R[city];
    return text ? `<div class="steward"><img src="${portrait(GEN[id])}" alt=""><p>“${esc(text)}”<small>${esc(GEN[id].name)}</small></p></div>` : '';
  }

  // ---------- domestic ceremonies: every affair plays a short animated scene ----------
  // o: { kind, zh, title, sub, visual, stats:[{label,from,to,max,fmt}], quote:{id,text}, note, sfx:[[name,ms,opts]], delay,
  //      before: the title until the find is shown, auto: closes itself after so many ms }
  ceremony(o) {
    return new Promise((res) => {
      const d0 = o.delay ?? 0.9;
      const pct = (v, m) => `${clamp((v / (m || 100)) * 100, 0, 100)}%`;
      const fmt = (s, v) => (s.fmt ? s.fmt(v) : String(Math.round(v)));
      const stats = (o.stats || []).map((st, i) => {
        const dv = st.to - st.from;
        return `<div class="cs" style="--d:${d0 + i * 0.22}s"><span class="cs-l">${st.label}</span>
          <span class="cs-bar"><i style="--a:${pct(st.from, st.max)};--b:${pct(st.to, st.max)}"></i></span>
          <span class="cs-v" data-i="${i}">${fmt(st, st.from)}</span><em class="${dv > 0 ? 'up' : dv < 0 ? 'dn' : ''}">${dv ? (dv > 0 ? '+' : '') + fmt({ fmt: st.dfmt }, dv) : ''}</em></div>`;
      }).join('');
      const qs = [].concat(o.quote || []).filter((x) => x.text && speakerOf(x.id)).slice(0, 2);
      const d = el('div', `cer cer-${o.kind}`, `<div class="cer-rays"></div>
        <div class="cer-card panel">
          <div class="cer-stamp zh">${o.zh}</div>
          <h3 class="cer-title">${o.before ? `<span class="ct-a">${o.before}</span><span class="ct-b">${o.title}</span>` : o.title}</h3>
          ${o.sub ? `<p class="cer-sub">${o.sub}</p>` : ''}
          <div class="cer-stage">${o.visual || ''}</div>
          ${stats ? `<div class="cer-stats">${stats}</div>` : ''}
          ${o.name?.length ? `<p class="cer-names" style="--d:${d0 + (o.stats?.length || 0) * 0.22}s">${nameTags(o.name, 'land')}</p>` : ''}
          ${o.note ? `<p class="cer-note" style="--d:${d0 + (o.stats?.length || 0) * 0.22}s">${o.note}</p>` : ''}
          ${qs.length ? `<div class="cer-quotes">${qs.map((x, i) => `<div class="cer-quote" style="--d:${d0 + 0.4 + (o.stats?.length || 0) * 0.22 + i * 0.9}s"><div class="cq-por" style="background-image:url(${portrait(speakerOf(x.id), x.side || fac(game.st(x.id)?.faction || GEN[x.id].faction))})"></div><p>“${esc(x.text)}”<small>${esc(speakerOf(x.id).name)}</small></p></div>`).join('')}</div>` : ''}
          <div class="cer-tap">Tap to continue</div>
        </div>`);
      this.layer.appendChild(d);
      this.modalDepth++;
      const t0 = performance.now();
      (o.stats || []).forEach((st, i) => {
        const v = d.querySelector(`.cs-v[data-i="${i}"]`);
        const start = t0 + (d0 + i * 0.22) * 1000;
        const step = (now) => {
          if (!d.isConnected) return;
          const k = clamp((now - start) / 700, 0, 1);
          v.textContent = fmt(st, st.from + (st.to - st.from) * (1 - (1 - k) * (1 - k)));
          if (k < 1) requestAnimationFrame(step);
          else if (st.to !== st.from) { v.classList.add('pop'); if (st.to > st.from) Audio.sfx('select', { vol: 0.5 }); }
        };
        requestAnimationFrame(step);
      });
      const timers = [['stamp', 330], ...(o.name?.length ? [['stamp', (d0 + (o.stats?.length || 0) * 0.22) * 1000 + 180, { vol: 0.7 }]] : []), ...(o.sfx || [])].map(([n, ms, op]) => setTimeout(() => d.isConnected && Audio.sfx(n, op), ms));
      let ready = false, closing = false;
      setTimeout(() => { ready = true; d.classList.add('ready'); }, o.before ? d0 * 1000 : 900);
      const close = () => {
        if (closing) return;
        closing = true;
        timers.forEach(clearTimeout);
        d.classList.add('out');
        setTimeout(() => { d.remove(); this.modalDepth = Math.max(0, this.modalDepth - 1); res(); }, 220);
      };
      d.addEventListener('click', () => { if (ready) close(); else { d.classList.add('skip'); ready = true; d.classList.add('ready'); } });
      if (o.auto) timers.push(setTimeout(close, o.auto));
    });
  }
  // 覺醒: the moment an officer of the player's becomes the figure of the stories. His old likeness burns away to
  // the new one, his title is named, his numbers step up and his art takes its true form.
  awakening(id, lv0) {
    const g = GEN[id], st = game.st(id);
    if (!g || !st) return Promise.resolve();
    const F = fac(st.faction || g.faction), T = awakeTitle(g), art = artName(g, true);
    const before = genStats(g, { ...st, lv: Math.min(lv0 ?? AWAKE_LV - 1, AWAKE_LV - 1) }), now = game.stats(id);
    const line = awakeLine(g);
    return this.ceremony({
      kind: 'awaken', zh: '覺', title: `${esc(g.name)} awakens`,
      sub: `<b class="zh">${T.zh}</b> ${esc(T.name)}`,
      visual: `<div class="cv-awaken"><i class="aw-ring"></i><i class="aw-ring b"></i>
        <div class="cv-por big aw-old" style="background-image:url(${portrait(g, F, false)})"></div>
        <div class="cv-por big aw-new" style="background-image:url(${portrait(g, F, true)})"></div>
        <span class="aw-zh zh">覺醒</span></div>`,
      stats: [
        { label: 'Max HP', from: before.maxhp, to: now.maxhp, max: Math.max(now.maxhp, 1) },
        { label: 'Attack', from: before.atk, to: now.atk, max: 70 },
        { label: 'Defence', from: before.def * 100, to: now.def * 100, max: 260, fmt: (v) => `${Math.round(v)}%`, dfmt: (v) => `${Math.round(v)}%` },
      ],
      note: `<span class="cer-buff"><b class="zh">${esc(art.zh)}</b> ${esc(art.name)}</span>: the art in its true form, wider and with a finishing blow.`,
      quote: line ? { id, text: line } : null,
      delay: 2.2,
      sfx: [['charge', 200], ['levelUp', 1500], ['sting', 1650]],
    });
  }

  affairFx(kind, r) {
    if (kind === 'name') return nameOrderScene(this, r);
    const p = game.s.player;
    // whoever has charge of the town says a word on what was done there
    const word = (moment) => { const id = r.city && steward(game, r.city, moment), text = id && affairLine(moment, GEN[id], affairMoment(game, { city: r.city })); return text ? { id, text } : null; };
    // a drilling spearman (faces right): body and spear animate separately
    const soldier = `<svg class="dr" viewBox="0 0 46 60" aria-hidden="true"><g class="dr-b"><path d="M18 40 12 57M22 40l6 17" stroke="#2b1d12" stroke-width="4.5" stroke-linecap="round" fill="none"/><rect x="12" y="20" width="15" height="23" rx="4.5" fill="var(--fc)"/><rect x="12" y="31" width="15" height="4" fill="#1c120a" opacity=".55"/><circle cx="20" cy="13" r="6.5" fill="#e6c49a"/><path d="M12 13a8 8 0 0 1 16 0z" fill="#6a6f7b"/><path d="M20 5V0" stroke="#d33a2c" stroke-width="3" stroke-linecap="round"/></g><g class="dr-s"><path d="M2 28h36" stroke="#9a7848" stroke-width="2.4" stroke-linecap="round"/><path d="M45 28l-9-3.6v7.2z" fill="#e3e7ee"/><path d="M17 23l6 5" stroke="var(--fc)" stroke-width="4.5" stroke-linecap="round"/></g></svg>`;
    const por = (id, cls = '') => `<div class="cv-por ${cls}" style="background-image:url(${portrait(GEN[id], fac(game.st(id)?.faction || GEN[id].faction))})"></div>`;
    // (five bars are what a phone held sideways has room for: those that gained the most)
    const ranks = (vol) => vol.slice().sort((x, y) => (y.to - y.from) - (x.to - x.from)).slice(0, 5).map((v) => ({ label: esc(GEN[v.id].name), from: v.from, to: v.to, max: v.cap }));
    if (kind === 'fort') {
      const tiers = [0, 1, 2, 3, 4].map((i) => `<div class="wt ${i < r.from ? 'on' : i === r.from ? 'new' : ''}"></div>`).join('');
      const stars = [0, 1, 2, 3, 4].map((i) => `<b class="${i < r.from ? 'on' : i === r.from ? 'new' : ''}">★</b>`).join('');
      return this.ceremony({
        kind, zh: '築', title: `${esc(CITY[r.city].name)}'s walls rise`, sub: 'Work crews labour day and night.',
        visual: `<div class="cv-wall"><div class="wall-tiers">${tiers}</div><div class="wall-dust"></div><i class="wall-spark" style="--x:24%;--y:calc(${r.from * 22 + 16}px * var(--k));--d:.48s"></i><i class="wall-spark" style="--x:68%;--y:calc(${r.from * 22 + 16}px * var(--k));--d:.7s"></i><i class="wall-spark" style="--x:44%;--y:calc(${r.from * 22 + 16}px * var(--k));--d:.9s"></i></div><div class="cv-stars">${stars}</div>`,
        stats: [{ label: 'Siege defence', from: r.from * WALL_DEF * 100, to: r.to * WALL_DEF * 100, max: 5 * WALL_DEF * 100, fmt: (v) => `+${Math.round(v)}%`, dfmt: (v) => `${Math.round(v)}%` }],
        note: `Paid ${r.cost} gold.${r.healed?.length ? ` The garrison's wounded are tended: ${r.healed.map((id) => esc(GEN[id].name)).join(', ')} at full strength.` : ''}`,
        quote: word('fort'), name: r.name,
        sfx: [['hammer', 480], ['hammer', 700, { rate: 1.1 }], ['hammer', 900, { rate: 0.92 }], ['quake', 1000, { vol: 0.4 }], ['capture', 1250, { vol: 0.6 }]], delay: 1.1,
      });
    }
    if (kind === 'build') {
      const farm = r.kind === 'farm';
      const pips = [0, 1, 2, 3, 4].map((i) => `<i class="${i < r.from ? 'on' : i === r.from ? 'new' : ''}"></i>`).join('');
      return this.ceremony({
        kind: 'build', zh: farm ? '農' : '商', title: farm ? `New fields at ${esc(CITY[r.city].name)}` : `New stalls at ${esc(CITY[r.city].name)}`,
        sub: farm ? 'Ditches are dug and the wasteland is put under the plough.' : 'Merchants raise their awnings along the high street.',
        visual: `<div class="cv-build ${farm ? 'farm' : 'mkt'}"><div class="bd-rows">${pips}</div><b class="zh">${farm ? '農' : '商'}</b></div>`,
        stats: [farm ? { label: 'Food a week', from: r.before.food, to: r.after.food, max: 60, fmt: (v) => `+${Math.round(v)}` } : { label: 'Gold a week', from: r.before.gold, to: r.after.gold, max: 45, fmt: (v) => `+${Math.round(v)}` }],
        note: r.cut ? `Paid ${r.cost} gold. Supply is cut: nothing arrives until the road is open.` : `Paid ${r.cost} gold.`,
        quote: word(farm ? 'farm' : 'market'),
        sfx: farm ? [['hammer', 420, { rate: 0.8 }], ['step', 640], ['hammer', 860, { rate: 0.85 }], ['coin', 1250, { vol: 0.5 }]] : [['wood', 420], ['paper', 640], ['coin', 900], ['coin', 1150, { rate: 1.15 }]], delay: 1.0,
      });
    }
    if (kind === 'levy') {
      return this.ceremony({
        kind: 'levy', zh: '徵', title: `${r.men} men answer the levy`, sub: `The drums beat in ${esc(CITY[r.city].name)}'s market square.`,
        visual: `<div class="cv-levy"><div class="sv-flags">${'<i></i>'.repeat(Math.min(7, 3 + r.vol.length * 2))}</div></div>`,
        stats: ranks(r.vol),
        note: r.vol.length > 5 ? `Paid ${r.cost} gold. ${r.vol.length - 5} more companies fill their ranks too.` : `Paid ${r.cost} gold.`,
        quote: word('levy'), name: r.name,
        sfx: [['drum', 250, { vol: 0.5 }], ['horn', 600, { vol: 0.45 }], ['march', 900, { vol: 0.9 }], ['coin', 1300, { vol: 0.5 }]], delay: 1.0,
      });
    }
    if (kind === 'search') {
      const c = esc(CITY[r.city].name);
      let res, title, quote = null, stats = [], auto = 0, sfx = [['paper', 200], ['step', 420, { vol: 1.1 }], ['step', 640, { vol: 0.9, rate: 1.1 }], ['paper', 860, { rate: 1.2 }], ['step', 1060, { vol: 1.1 }], ['step', 1280, { vol: 0.9, rate: 1.1 }]];
      if (r.found) { const g = GEN[r.found]; res = `<div class="sv-res flip">${por(r.found)}<b><span class="zh">${esc(g.zh)}</span> ${esc(g.name)}</b><small>WAR ${g.war} · LEAD ${g.lead} · INT ${g.int}</small></div>`; title = 'A hidden talent!'; sfx.push(['heaven', 1800, { vol: 0.6 }]); }
      else if (r.item) { const it = ITEM[r.item]; res = `<div class="sv-res item"><div class="sv-item zh n${[...(it.zh || '寶')].length}">${esc(it.zh || '寶')}</div><b>${esc(it.name)}</b><small>${gearBonusText(it)} · ${esc(taleOf(it.id) || it.desc)}</small></div>`; title = 'Treasure uncovered!'; sfx.push(['coin', 1800], ['levelup', 1950, { vol: 0.5 }]); }
      else if (r.vol) {
        res = `<div class="sv-res vol"><div class="sv-flags">${'<i></i>'.repeat(Math.min(7, 3 + r.vol.length * 2))}</div><b>Volunteers flock to your banner!</b></div>`; title = 'The people answer your call';
        stats = ranks(r.vol); quote = word('volunteers');
        sfx.push(['horn', 1750, { vol: 0.5 }], ['march', 2050, { vol: 0.9 }], ['cheer', 2650, { vol: 0.5 }]);
      } else if (r.rumour) { res = `<div class="sv-res dim"><div class="sv-q">?</div><b>Only a rumour…</b><small>${esc(GEN[r.rumour].name)} is said to wander near ${esc(CITY[game.st(r.rumour).city]?.name || 'the frontier')}.</small></div>`; title = 'Nothing found'; auto = 4600; sfx.push(['miss', 1850]); }
      else if (r.hint) { res = `<div class="sv-res dim"><div class="sv-q">?</div><b>Only a rumour…</b><small>Traders say that they saw ${esc(the(ITEM[r.hint].name))} in ${esc(CITY[r.at].name)}.</small></div>`; title = 'Nothing found'; auto = 4600; sfx.push(['miss', 1850]); }
      else { res = `<div class="sv-res dim"><div class="sv-q">…</div><b>Dust and empty roads.</b></div>`; title = 'Nothing found'; quote = word('trail'); auto = quote ? 0 : 3200; sfx.push(['miss', 1850]); }
      // the town in ink: walls, two streets, the market, the inn, the temple. The glass stops at each before the find.
      const roof = (x, y, w = 18) => `<path d="M${x} ${y + 7}q${w * 0.2}-1 ${w / 2}-7q${w * 0.3} 6 ${w / 2} 7zM${x + 3} ${y + 7}v7h${w - 6}v-7" />`;
      const town = `<svg class="sv-town" viewBox="0 0 260 150" preserveAspectRatio="none" aria-hidden="true">
        <path class="st" d="M10 78H250M132 12V140" />
        <path d="M12 14H248V138H12zM118 14v-6h28v6M118 138v6h28v-6" />
        ${[[30, 24], [58, 30], [92, 24], [150, 26], [218, 26], [24, 50], [84, 52], [152, 52], [222, 52], [96, 92], [92, 114], [150, 94], [182, 92], [214, 98], [156, 116], [190, 114], [220, 118]].map(([x, y]) => roof(x, y)).join('')}
        <g class="sv-stall"><path d="M34 100h40l5 9H29zM36 109v11M72 109v11M42 100l-3 9M54 100v9M66 100l3 9" /></g>
        <g class="sv-stall"><path d="M178 48q14-2 20-11q6 9 20 11zM183 48v14h30V48M190 38h16M196 62v-8h7v8" /></g>
        <g class="sv-stall"><path d="M116 70q12-1 16-7q4 6 16 7zM121 70v6h22v-6M112 85q15-1 20-9q5 8 20 9zM118 85v10h28V85M128 95v-6h8v6" /></g></svg>`;
      return this.ceremony({ kind, zh: '探', before: `Searching ${c}…`, title, sub: `Your agents comb ${c}.`, auto,
        visual: `<div class="cv-search"><div class="sv-map">${town}<b class="sv-ask a">?</b><b class="sv-ask b">?</b><i class="sv-lens"></i></div><i class="sv-ping"></i>${res}</div>`, stats, note: r.found ? '' : searchText(game, r.city).text, name: r.name, quote, sfx, delay: 1.95 });
    }
    if (kind === 'reward') {
      const g = GEN[r.id];
      const env = r.envious ? ` <span class="cer-envy">${esc(GEN[r.envious].name)} mutters: “${esc(affairLine('envy', GEN[r.envious], affairMoment(game, { who: r.id })))}” (loyalty −3)</span>` : '';
      return this.ceremony({
        kind, zh: '賞', title: `${esc(g.name)} is honoured`, sub: `Medal of honour #${r.medals}`,
        visual: `<div class="cv-honour">${por(r.id, 'big')}<i class="cv-burst"></i><div class="cv-medal"><span class="zh">勳</span></div><div class="cv-glints"><i></i><i></i><i></i><i></i></div></div>`,
        stats: [...(game.isRuler(r.id) ? [] : [{ label: 'Loyalty', from: r.from.loyalty, to: r.to.loyalty }]), { label: 'Command', from: r.from.cap, to: r.to.cap, max: 100 }, { label: 'Troops', from: r.from.troops, to: r.to.troops, max: r.to.cap }],
        note: `Paid ${REWARD_GOLD} gold.${r.to.cap > r.from.cap ? (r.to.cap - r.from.cap === 1 ? ' 1 more man joins a wider command.' : ` ${r.to.cap - r.from.cap} more men join a wider command.`) : ''}${env}`,
        name: r.name,
        quote: { id: r.id, text: affairLine('reward', g, { ...affairMoment(game), st: game.st(r.id) }) },
        sfx: [['gong', 150, { vol: 0.4 }], ['coin', 820], ['levelup', 900, { vol: 0.6 }], ['cheer', 1100, { vol: 0.55 }]],
      });
    }
    if (kind === 'train') {
      const g = GEN[r.id], up = r.lv > r.lv0;
      const xpTo = up ? r.xp / r.need : r.xp / r.need0;
      const row = soldier.repeat(3);
      return this.ceremony({
        kind, zh: '練', title: up ? `${esc(g.name)} reaches level ${r.lv}!` : r.held ? `${esc(g.name)} is ready to awaken` : `${esc(g.name)} drills the troops`,
        sub: r.held ? 'The yard has nothing more to teach. Battle will do the rest.' : up ? 'The drill yard rings with one voice.' : 'Sweat in the yard saves blood on the field.',
        visual: `<div class="cv-train ${up ? 'up' : ''}" style="--fc:${fac(p).color}">${por(r.id, 'big')}
          <div class="cv-yard"><div class="yd-row back">${row}</div><div class="yd-row">${row}</div>
            <i class="yd-dust d1"></i><i class="yd-dust d2"></i><b class="yd-ha h1 zh">哈!</b><b class="yd-ha h2 zh">哈!</b></div>
          ${up ? `<div class="cv-lvup">LEVEL UP<b>Lv ${r.lv0} → ${r.lv}</b></div>` : ''}</div>`,
        stats: [
          { label: up || r.held ? `XP (Lv ${r.lv})` : 'XP', from: up ? 0 : (r.xp0 / r.need0) * 100, to: xpTo * 100, fmt: (v) => `${Math.round(v)}%` },
          ...(up ? [{ label: 'Max HP', from: r.hp0, to: r.hp, max: r.hp * 1.1 }, { label: 'Command', from: r.cap0, to: r.cap, max: 100 }] : []),
        ],
        note: `<b class="cer-buff">練 Drilled</b> +${Math.round((DRILL - 1) * 100)}% troop attack in their next battle.${r.held ? `<br><b class="cer-buff zh">覺</b> <b>Ready to awaken:</b> Lv ${AWAKE_LV} comes with his next battle. More drill adds only the attack.` : ''}`,
        name: r.name,
        quote: { id: r.id, text: affairLine(up ? 'levelup' : 'train', g, affairMoment(game)) },
        // drum, drum, "Ha!" twice over: the times match the cerDrill keyframes in style.css
        sfx: [['drum', 300, { vol: 0.5, rate: 1.3, dur: 0.22 }], ['drum', 520, { vol: 0.5, rate: 1.3, dur: 0.22 }], ['drill', 740],
          ['drum', 1100, { vol: 0.55, rate: 1.3, dur: 0.22 }], ['drum', 1320, { vol: 0.55, rate: 1.3, dur: 0.22 }], ['drill', 1540, { vol: 1.15 }],
          ...(up ? [['levelup', 2000], ['cheer', 2150, { vol: 0.5 }]] : [['drum', 1960, { vol: 0.6, dur: 0.9 }]])],
        delay: 1.9,
      });
    }
    if (kind === 'feast') {
      const list = r.list.slice(0, 6);
      const avg = (k) => (r.list.length ? r.list.reduce((a, x) => a + x[k], 0) / r.list.length : 0);
      const at = affairMoment(game, { rep: game.s.rep }), two = cups(list.map((x) => x.id), at), toaster = pick(r.list)?.id;
      return this.ceremony({
        kind, zh: '宴', title: 'A great banquet', sub: 'Wine flows, and the hall rings with laughter.',
        visual: `<div class="cv-hall"><i class="lantern l1"></i><i class="lantern l2"></i><div class="cv-feast">${list.map((x, i) => `<div class="cf" style="--i:${i}">${por(x.id)}<i class="cup"></i><em>+${x.to - x.from}</em></div>`).join('')}</div></div>`,
        stats: [{ label: 'Avg. loyalty', from: avg('from'), to: avg('to') }], name: r.name,
        note: `Paid ${BANQUET_GOLD} gold. Officers recover fully and gain 5 loyalty, or 10 below 50. The ruler is excluded.`,
        quote: two || (toaster ? { id: toaster, text: affairLine('banquet', GEN[toaster], at) } : null),
        sfx: [['drum', 200, { vol: 0.5 }], ['clink', 1000], ['clink', 1130, { rate: 1.08 }], ['cheer', 1200, { vol: 0.6 }], ['clink', 1420, { rate: 0.95 }], ['clink', 1900, { rate: 1.12, vol: 0.7 }]],
      });
    }
    if (kind === 'treasure') {
      const g = GEN[r.id], it = ITEM[r.item];
      return this.ceremony({
        kind, zh: '寶', title: `${esc(g.name)} receives ${esc(the(it.name))}`, sub: esc(it.desc),
        visual: `<div class="cv-bestow">${por(r.id, 'big')}<div class="cv-gift n${[...(it.zh || '寶')].length}"><span class="zh">${esc(it.zh || '寶')}</span></div><div class="cv-badge n${[...(it.zh || '寶')].length}"><span class="zh">${esc(it.zh || '寶')}</span></div><div class="cv-glints"><i></i><i></i><i></i><i></i></div></div>`,
        note: `<b class="cer-buff">${gearBonusText(it)}</b>`,
        quote: giftWords(r).map((text) => ({ id: r.id, text })), stats: r.up ? [{ label: 'Loyalty', from: r.was, to: r.was + r.up }] : [],
        sfx: [['whoosh', 200, { vol: 0.7 }], ['heaven', 650, { vol: 0.6 }], ['levelup', 1150, { vol: 0.5 }]],
      });
    }
    return Promise.resolve();
  }

  // ---------- the court: persuade, release or execute a captive ----------
  async court(id, say) {
    await voicesSoon();
    const p = game.s.player, rep = game.s.rep, g = GEN[id], st = game.st(id);
    const lordId = C.FACTIONS[p]?.ruler;
    const info = game.persuadeInfo(id), c = info.c, N = natureOf(g);
    // (how likely he is to agree, as the adviser reads it; that he never will is known to everybody)
    const K = new Counsel('court', p), never = info.lordOfOld || info.p <= 0, q = never ? 0 : K.reads(info.p, id);
    const odds = info.lordOfOld ? 'A lord who will never kneel' : never || !K.A ? oddsWord(info.p) : '';
    // what stands for and against, strongest first: as much of it as the adviser can tell
    const notes = info.lordOfOld ? [] : info.why.filter((w) => w.text).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, never || !K.A ? 3 : Math.min(3, sees(K.grade)));
    const seen = `Your charisma ${info.cha} · loyalty to ${esc(c.n.old)} ${Math.round(st.loyalty)}`;
    if (c.caught >= 2) notes.push({ d: 0, text: `Taken ${c.caught} times, released ${c.spared}.` });
    if (rep.dread >= 40 && !info.lordOfOld) notes.push({ d: 0, text: 'Your dread makes captives quick to swear… and quick to lie.' });
    // what the player's name is worth with this one, and what each answer will make of the name (js/repute.js)
    const worth = never ? [] : ['virtue', 'dread'].map((k) => [k, Math.round(info.parts[k] * 100)]).filter(([, n]) => Math.abs(n) >= 2).map(([k, n]) => did(k, `${n > 0 ? '+' : '−'}${Math.abs(n)}% to join you`, n < 0));
    const moves = (r) => ['virtue', 'dread'].filter((k) => r[k]).map((k) => did(k, `${r[k] > 0 ? '+' : '−'}${Math.abs(r[k])}`, r[k] < 0));
    // what the captive says on being brought in: fixed while this card is open, new each visit
    const mood = captiveLine('mood', c);
    const noOrders = game.s.orders <= 0;
    const v = await this.ask(`<span class="zh">${esc(g.zh || '')}</span>${esc(g.name)}`,
      `<div class="odetail"><div class="por" style="background-image:url(${portrait(g, fac(st.faction || g.faction))})"></div><div>
        <p class="court-mood">“${esc(mood)}”</p>
        <p class="court-nature" title="${esc(N.note)}"><b class="zh">${N.zh}</b> ${esc(N.name)}<small>${esc(N.note)}</small></p>
        <p>Lv ${st.lv} · WAR ${g.war} · LEAD ${g.lead} · INT ${g.int}</p></div><div class="court-adv">
        ${odds ? `<p class="court-odds bad"><b>${odds}</b><small>${seen}</small></p>` : `<div class="court-odds">${K.html(q, id, { vs: id, other: st.faction }, `<span class="${tone(q)}"><b>${K.put(q)}</b> to join you</span><small>${seen}</small>`)}</div>`}
        ${notes.map((n) => `<p class="court-note ${n.d > 0 ? 'for' : n.d < 0 ? 'against' : ''}">${esc(n.text)}</p>`).join('')}
        ${worth.length ? `<p class="nm-tags">${nameTags(worth)}</p>` : ''}
      </div></div>
      <p class="court-hint"><span><b>Persuade</b> uses an order</span><span><b>Release</b> ${nameTags(moves(releaseRep(c)))}</span><span><b>Execute</b> ${nameTags(moves(executeRep(c)))}</span></p>`,
      [{ label: 'Back', v: 0, cls: 'ghost' }, { label: '<span class="zh">斬</span>Execute', v: 3, cls: 'danger' }, { label: '<span class="zh">放</span>Release', v: 2 }, ...(noOrders ? [] : [{ label: '<span class="zh">說</span>Persuade', v: 1, cls: 'primary' }])]);
    if (v === 3) return this.courtExecute(id, say, lordId);
    if (v === 2) return this.courtRelease(id, say, lordId);
    if (v !== 1) return;
    if (!game.canAct()) return say({ ok: false, msg: 'No orders left this week.' });
    const r = game.persuade(id);
    const lines = [[lordId, lordLine('ask', c)]];
    if (!r.agree) {
      lines.push([id, captiveLine('refuse', c)]);
      await this.dialogue(lines);
      if (!r.lordOfOld) game.applyRefuse(id);
      const top = info.why.filter((w) => w.d < 0 && w.text).sort((a, b) => a.d - b.d)[0];
      return say({ ok: false, name: r.by ? [did(r.by, 'Decided it', true)] : null, msg: r.lordOfOld ? `${g.name} is a lord and will never kneel.` : `${g.name} refuses to serve you.${top ? ` ${top.text}` : ''}` });
    }
    lines.push([id, captiveLine(r.feigned ? 'feign' : 'join', c)]);
    if (r.warn) lines.push([r.advisor, warnLine(g.name)]);
    await this.dialogue(lines);
    if (r.warn) {
      const w = await this.ask(`Trust ${esc(g.name)}?`, `<p>${esc(GEN[r.advisor].name)} suspects a false oath. Advisors are not always right.</p>`,
        [{ label: '<span class="zh">斬</span>Execute', v: 3, cls: 'danger' }, { label: '<span class="zh">放</span>Release', v: 2 }, { label: '<span class="zh">信</span>Accept the oath', v: 1, cls: 'primary' }]);
      if (w === 3) return this.courtExecute(id, say, lordId);
      if (w === 2) return this.courtRelease(id, say, lordId);
    }
    const friend = c.friend;
    await this.dialogue([[lordId, lordLine(r.yields ? 'yield' : 'accept', c)], ...(friend && !r.feigned ? [[friend, pick(['I knew you would see it. Welcome.', 'At last we ride on the same side again.', 'I told my lord you were worth the wait.'])]] : [])]);
    game.applyJoin(id, r.feigned, r.yields ? 'yield' : null);
    say({ ok: true, name: r.by ? [did(r.by, 'Decided it')] : null, msg: `${g.name} swears loyalty to you!` });
  }
  async courtExecute(id, say, lordId) {
    const g = GEN[id];
    const sc = game.executeScene(id), c = sc.c;
    const signed = (n) => (n > 0 ? `+${n}` : `−${-n}`);
    const pre = [];
    const counsel = sc.advisor && sc.advisor !== sc.pleader ? counselLine(GEN[sc.advisor], 'execute', c) : null;
    if (counsel && !sc.pleader) pre.push([sc.advisor, counsel]);
    pre.push([lordId, lordLine('execute', c)]);
    await this.dialogue(pre);
    // someone dear to the captive steps between the block and the axe
    let denied = null;
    if (sc.pleader) {
      await this.dialogue([[sc.pleader, intercedeLine(GEN[sc.pleader], c)]]);
      const w = await this.ask(`${esc(GEN[sc.pleader].name)} pleads for ${esc(g.name)}`,
        `<p>${esc(GEN[sc.pleader].name)} is ${esc(g.name)}'s ${esc(c.n.fw)}. Refuse, and that loyalty will not survive the stroke.</p>`,
        [{ label: '<span class="zh">斬</span>Refuse', v: 0, cls: 'danger' }, { label: '<span class="zh">恕</span>Heed the plea', v: 1, cls: 'primary' }]);
      if (w === 1) {
        game.heedPlea(id, sc.pleader);
        await this.dialogue([[lordId, lordLine('heed', c)], [sc.pleader, afterPleaLine(true)]]);
        return say({ ok: true, msg: `${g.name} is spared. ${GEN[sc.pleader].name} stands surety, and is more loyal for it. 仁 Virtue +2.` });
      }
      denied = sc.pleader;
      await this.dialogue([[lordId, lordLine('deny', c)]]);
    }
    // the captive breaks and begs
    let begged = false;
    if (sc.begs) {
      await this.dialogue([[id, captiveLine('plea', c)]]);
      const w = await this.ask(`${esc(g.name)} begs for life`,
        `<p>An oath sworn under the axe: it may be kept, or it may be worth nothing. Striking down one who begs costs more 仁 Virtue.</p>`,
        [{ label: '<span class="zh">斬</span>Strike', v: 0, cls: 'danger' }, { label: '<span class="zh">牢</span>Back to the cells', v: 2 }, { label: '<span class="zh">降</span>Accept the oath', v: 1, cls: 'primary' }]);
      if (w === 1) {
        await this.dialogue([[lordId, lordLine('acceptPlea', c)]]);
        game.acceptPlea(id);
        return say({ ok: true, msg: `${g.name} swears loyalty with the axe still raised. 威 Dread +3.` });
      }
      if (w === 2) return say({ ok: true, msg: `${g.name} is dragged back to the cells, alive.` });
      begged = true;
      await this.dialogue([[lordId, lordLine('denyPlea', c)]]);
    }
    const last = captiveLine('last', c);
    const r = game.actExecute(id, { begged, denied });
    await this.dialogue([[id, last]]);
    const dark = el('div', 'blackout');
    this.layer.appendChild(dark); // blocks input while the screen goes dark for the stroke
    this.modalDepth++;
    Audio.sfx('blade');
    requestAnimationFrame(() => dark.classList.add('on'));
    await sleep(950);
    Audio.sfx('gong', { vol: 0.6 });
    dark.classList.remove('on');
    await sleep(500);
    dark.remove();
    this.modalDepth = Math.max(0, this.modalDepth - 1);
    const tale = c.traitor ? `${g.name} is executed. The camp calls it justice.` : c.tyrant ? `${g.name} is executed. In the markets, people weep and laugh at once.` : `${g.name} is executed. Word of it spreads across the land…`;
    const lines = [['narrator', tale]];
    for (const x of r.reactions) lines.push([x.id, x.id === denied ? afterPleaLine(false) : x.line]);
    if (r.mourners.length) lines.push(['narrator', `${r.mourners.slice(0, 3).map((x) => GEN[x].name).join(' and ')} ${r.mourners.length > 1 ? 'swear' : 'swears'} to answer this in blood.`]);
    await this.dialogue(lines);
    const upset = r.reactions.filter((x) => x.d < 0).map((x) => GEN[x.id].name);
    say({ ok: true, msg: `${g.name} was executed. 威 Dread ${signed(r.rep.dread)}${r.rep.virtue ? ` · 仁 Virtue ${signed(r.rep.virtue)}` : ''}.${upset.length ? ` ${upset.join(' and ')} lost faith in you.` : ''}` });
  }
  async courtRelease(id, say, lordId) {
    const g = GEN[id];
    const c = game.courtCtx(id);
    const adv = game.advisorFor(id);
    const counsel = adv ? counselLine(GEN[adv], 'release', c) : null;
    const r = game.actRelease(id);
    if (r.yields) {
      // spared a third time, the captive will not go
      await this.dialogue([[lordId, lordLine('release', c)], [id, captiveLine('yield', c)], [lordId, lordLine('yield', c)]]);
      game.applyJoin(id, false, 'yield');
      return say({ ok: true, msg: `${g.name} will not leave: spared three times, they swear to serve you. 仁 Virtue +4.` });
    }
    await this.dialogue([...(counsel ? [[adv, counsel]] : []), [lordId, lordLine('release', c)], [id, captiveLine('thanks', c)]]);
    say(r);
  }
  // a false oath comes due, or a captive-turned-officer walks away
  async drama(d) {
    if (d.kind === 'envoy') { await envoyScene(this, d); this.refreshSheet(); this.updateHud(true); return; }
    if (d.kind === 'guest' || d.kind === 'left') { await (d.kind === 'guest' ? guestScene(this, d.id) : leftScene(this, d)); this.refreshSheet(); this.updateHud(true); return; }
    if (d.kind === 'conquest') { await prizeScene(this, d.house); this.refreshSheet(); this.updateHud(true); return; }
    const g = GEN[d.id], lordId = C.FACTIONS[game.s.player]?.ruler;
    if (d.kind === 'betray') {
      Audio.sfx('sting');
      const home = d.home ? fac(d.home).name : null;
      await this.dialogue([
        ['narrator', d.errand ? `${g.name} never reached ${fac(d.errand).name}.${d.gift ? ' Your gift is gone as well.' : ''}${home ? ` They have gone back to ${home}.` : ' Nobody knows where they are.'}` : `Alarming news! ${g.name} has fled in the night${d.took ? `, taking ${d.took} of your soldiers` : ''}${home ? ` back to ${home}` : ''}!${d.stole ? ` They took ${the(ITEM[d.stole].name)} as well.` : ''}`],
        [d.id, betrayLine(g)],
        [lordId, lordLine('betrayed', { n: {}, face: 'plain' })],
      ]);
      this.feed(`${g.name}'s oath was a lie. They betrayed you!`, game.s.player);
    } else if (d.kind === 'home') {
      const x = GEN[d.gen], c = CITY[d.city];
      await this.ceremony({ kind: 'envoy', zh: d.jail ? '釋' : '歸', title: d.jail ? `${esc(x.name)} is free` : `${esc(x.name)} comes home`, sub: d.jail ? `The prison of ${esc(CITY[d.jail].name)} is open. ${esc(fac(d.from).name)} held ${esc(x.name)} there.` : `The house of ${esc(fac(d.from).name)} has fallen, and its prisons stand open.`,
        visual: `<div class="cer-visual"><div class="cv-por big" style="background-image:url(${portrait(x, fac(d.faction))})"></div></div>`,
        note: `Back in ${esc(c.name)}, thin and unarmed. A few weeks of rest will bring new men.`, quote: { id: d.gen, text: homeLine(x) }, sfx: [['gong', 150, { vol: 0.4 }], ['cheer', 1100, { vol: 0.4 }]] });
      this.feed(`${x.name} is freed, and comes home to ${c.name}.`, d.faction);
    } else if (d.kind === 'desert') {
      const dead = d.dead && GEN[d.dead] ? GEN[d.dead].name : '';
      await this.dialogue([['narrator', d.why === 'blood' ? `${g.name} has left your service. The death of ${dead} could not be forgiven.` : `${g.name} has lost faith in you and left your service.`], [d.id, desertLine(g, d.why, { dead })]]);
    }
    this.refreshSheet();
  }

  // Choose an officer: resolves to their id, or null. `on`: the one it is now (their card is lit); `also`: { label, v } one
  // more answer than the officers themselves.
  pickGen(title, list, vsType, tag, { on = null, also = null, stay = null } = {}) { // (stay: the officer who goes if nobody else is chosen, where there is nothing to cancel)
    return new Promise((res) => {
      const m = this.modal(`<h2>${title}</h2><div class="pickgrid scroll"></div><div class="row">${also ? `<button class="btn also">${also.label}</button>` : ''}<button class="btn ghost">${stay ? `${esc(GEN[stay].name)} leads` : 'Cancel'}</button></div>`, `picker${also ? ' two' : ''}`);
      if (also) m.querySelector('.also').addEventListener('click', () => { m.close(); res(also.v); });
      m.style.setProperty('--n', list.length);
      const grid = m.querySelector('.pickgrid');
      for (const id of list) {
        const card = this.ocard(id, () => { m.close(); res(id); }, id === (on || stay));
        if (vsType) {
          const adv = advantageText(game.st(id).type, vsType);
          const arm = TROOPS[vsType].zh[0], say = { good: `Strong vs ${arm}`, bad: `Weak vs ${arm}`, even: `Even vs ${arm}` }[adv.c]; // (short: the card is narrow)
          card.insertAdjacentHTML('beforeend', `<span class="vtag ${adv.c}" title="${TROOPS[game.st(id).type].name} vs ${TROOPS[vsType].name}">${say}</span>`);
        }
        const t = tag?.(id);
        if (t) card.insertAdjacentHTML('beforeend', t);
        grid.appendChild(card);
      }
      m.querySelector('.row .ghost').addEventListener('click', () => { m.close(); res(null); });
    });
  }
  /** One of the player's own towns, from a list that says how each stands. */
  pickCity(title, list, on = null) {
    return new Promise((res) => {
      const line = (c) => { const y = game.cityYield(c), n = game.gensOf(game.s.player).filter((id) => game.st(id).city === c).length; return `${esc(y.role.name)} · ${y.cut ? 'Supply cut' : `+${y.gold} gold · +${y.food} food`}<br>Walls ${game.s.cities[c].fort} · ${n} ${n === 1 ? 'officer' : 'officers'}`; };
      const m = this.modal(`<h2>${title}</h2><div class="citypick towns scroll">${list.map((c) => `<button data-c="${esc(c)}" aria-current="${c === on}"><b>${esc(CITY[c].name)}</b><small>${line(c)}</small></button>`).join('')}</div>
        <div class="row"><button class="btn ghost">Cancel</button></div>`, '', { dismiss: true });
      const end = (v) => { m.close(); res(v); };
      m.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => end(b.dataset.c)));
      m.querySelector('.row .btn').addEventListener('click', () => end(null));
      m.closest('.modal-wrap').addEventListener('click', (e) => { if (e.target.classList.contains('modal-wrap')) res(null); });
      m.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest' });
    });
  }
  // (what an envoy may take along as a gift: only what lies in the treasury)
  pickItem() {
    return new Promise((res) => {
      const m = this.modal(`<h2><span class="zh">寶</span>Treasury</h2><div class="citypick scroll">${game.s.treasury.map((i) => `<button data-i="${i}"><b><i class="gdot zh">${gearMark(ITEM[i])}</i> ${esc(ITEM[i].name)} <span class="up">${gearBonusText(ITEM[i])}</span></b><small>${gearGoodFor(ITEM[i])} <i>${esc(ITEM[i].desc)}</i></small></button>`).join('')}</div><div class="row"><button class="btn ghost">Cancel</button></div>`);
      m.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { m.close(); res(b.dataset.i); }));
      m.querySelector('.row .btn').addEventListener('click', () => { m.close(); res(null); });
    });
  }

  // ---------- encounters & battles ----------
  async handleEncounter(e) {
    await this.fieldBattle(e);
    if (!game.pending) await this.tellAfter(); // (or the siege goes on, and it waits)
  }
  async fieldBattle(e) {
    if (!game.s || game.s.over) { game.pending = null; return; } // (the chapter ended while this one waited its turn)
    const p = game.s.player;
    this.closeSheet();
    // (the few left of a column just beaten here do not try again one by one: game.spent)
    if (!(game.isHuman(e.attFac) && game.isHuman(e.defFac)) && game.spent(e)) {
      game.s.stats.stepped = (game.s.stats.stepped || 0) + 1;
      this.fallBack(game.withdraw(e));
      game.pending = null;
      return;
    }
    const playerAtt = e.attFac === p;
    // Several officers at one town are several fights in a row. From the second one (within four days of the last at
    // the same place) the panel offers "Auto all": the rest of the fighting there is settled without a panel for each.
    // A battle of the story, a duel, or a few quiet days, and the player is asked again.
    const here = `${p}|${e.kind === 'siege' ? e.city : [...(e.road || [])].sort().join('-')}`, now = game.s.day;
    if (this.fights?.game !== game.s) this.fights = { game: game.s, last: {}, rest: null };
    const F = this.fights, soon = now - (F.last[here] ?? -99) < 4;
    F.last[here] = now;
    const again = soon && !(game.isHuman(e.attFac) && game.isHuman(e.defFac));
    let rest = soon && F.rest === here && !e.forced;
    // What is left of a beaten side (a handful before a whole army) is swept up without a panel: game.mopUp
    let mop = !rest && !(game.isHuman(e.attFac) && game.isHuman(e.defFac)) ? game.mopUp(e, p) : null;
    if (mop) rest = true;
    // (a handful of the player's own before a whole army, with nowhere to go: the offer to settle it, js/laststand.js)
    const doom = !rest && game.overrun(e), lost = doom?.f === p ? doom : null;
    const where = e.kind === 'siege' ? CITY[e.city] : CITY[e.road[0]];
    if (e.kind === 'siege') this.map.flyToCity(e.city, 40, 0.9);
    else {
      const a = game.armyOf(e.att);
      if (a) { const v = this.map.armyWorldPos(a, new (this.map.camera.position.constructor)()); this.map.flyTo(v.x, v.z + 8, 40, 0.9); }
      else if (CITY[e.road?.[0]]) this.map.flyToCity(e.road[0], 40, 0.9); // a battle the story set up: no army on the road
    }
    Audio.sfx('horn');
    // player defending a city may pick the defender
    const whoDefends = async () => {
      const defs = game.gensIn(e.city), pickd = defs.length > 1 && await this.pickGen(`${esc(GEN[e.att].name)} besieges ${esc(CITY[e.city].name)}! Who will defend?`, defs, game.st(e.att).type, null, { stay: defs.includes(e.def) ? e.def : null });
      if (pickd) e.def = pickd;
    };
    if (e.forced) { /* the story has named both officers */ } else if (!playerAtt && e.kind === 'siege') {
      if (rest || lost) e.def = game.bestDefender(e.city, e.att);
      else await whoDefends();
    } else {
      // officers marching together: choose who rides out against this foe
      const mine = playerAtt ? e.att : e.def, foe = playerAtt ? e.def : e.att;
      const group = game.companions(mine);
      if (group.length > 1 && !rest) {
        const foeTxt = foe ? `${esc(GEN[foe].name)}'s ${TROOPS[game.st(foe).type].name}` : 'the enemy';
        const pickd = await this.pickGen(`Your army group meets ${foeTxt}. Who rides out first?`, group, foe ? game.st(foe).type : null, null, { stay: mine });
        if (pickd && pickd !== mine) {
          if (playerAtt) { e.att = pickd; e.armyA = game.armyOf(pickd)?.id; } else { e.def = pickd; e.armyB = game.armyOf(pickd)?.id; }
          if (playerAtt && e.kind === 'siege') e.def = game.bestDefender(e.city, e.att);
        }
      }
    }
    // scripted story beats (dialogue, duels, special rules)
    const ev = this.events.trigger('battle_start', encounterCtx(e));
    await ev.present();
    const ov = ev.override || {};
    if (ov.title || ov.duel || ov.tag) { rest = false; mop = null; }
    else if (lost) {
      if (await lastStand(this, e, lost)) { F.rest = here; rest = true; } // (and what is left of the fighting here with it)
      else if (!playerAtt && e.kind === 'siege') await whoDefends();
    }
    if (ov.title) e.title = ov.title; // (the chapter's feat asks how the story's battles went: js/career.js)
    // a story beat can name who holds the gate (the fire trap puts Lu Bu himself in the way), if he is there
    if (ov.def && playerAtt && e.kind === 'siege' && ov.def !== e.def) {
      const ds = game.st(ov.def);
      if (ds?.status === 'active' && ds.faction === e.defFac && ds.city === e.city && !game.armyOf(ov.def)) { e.def = ov.def; e.armyB = null; }
    }
    const [A, D] = game.battleSides(e);
    let L = playerAtt ? A : D;
    const R = playerAtt ? D : A;
    const champ = ov.left || ov.tag?.[0];
    if (champ && GEN[champ]) L = { ...L, gen: GEN[champ], state: game.st(champ), hp: game.stats(champ).maxhp, fac: L.fac };
    const adv = advantageText(L.type, R.type);
    // the armies each side brings: the commander's own men (one body or two divisions) and the officers at hand
    const myId = playerAtt ? e.att : e.def, foeId = playerAtt ? e.def : e.att;
    if (!ov.duel) game.aiArray(foeId);
    // (an army with no men left is not listed: the battle leaves it out, and "12 men in 2 armies" over a row of 0
    // was one army; if nobody has a man, the commander's own empty army stands for the side)
    const manned = (list) => { const l = list.filter((c) => c.troops > 0); return l.length ? l : list.slice(0, 1); };
    let myCorps = ov.duel ? [] : manned(game.battleCorps(myId, e));
    const foeCorps = ov.duel ? [] : manned(game.battleCorps(foeId, e));
    // the army a second player commands (its key), or null: remembered while the page is open
    let p2 = null;
    // (Warlords with others at the table: they have names of their own, so the one who helps is an ally)
    const ally = (game.s.lords?.length || 0) > 1 ? { name: 'Ally', tag: '副' } : null, addP2 = ally ? 'Add an ally' : 'Add Player 2';
    if (this.coopOn && !ov.duel) { const opts = coopChoices(myCorps); p2 = (opts.find((c) => String(c.key) === String(this.coopKey)) || opts[0])?.key ?? null; }
    // The enemy's numbers are the men who take the field: difficulty scales them (fieldMen), and the panel must
    // say what the battle's own bars will say a moment later. (It showed the campaign count: on Easy the panel
    // said 100 men and the fight opened on 80, on Hard 115.)
    const shown = (c, mine) => (mine ? c.troops : fieldMen(c.troops, c.type, R.fac));
    const men = (list, mine) => list.reduce((n, c) => n + shown(c, mine), 0);
    const obRow = (c, mine) => {
      const T = TROOPS[c.type], ln = LINES[c.line];
      const stats = `${T.name}: Speed ${T.speed} · Atk ${T.atk} · Def ${T.def}${T.ranged ? ` · Range ${T.range}` : ''}`;
      const two = mine && p2 !== null && String(c.key) === String(p2);
      return `<div class="ob${two ? ' p2' : ''}"><span class="zh">${T.zh[0]}</span><b>${shown(c, mine)}</b><span class="obn" title="${stats}">${T.name}${c.gen ? ` <small>${esc(c.gen.name)}</small>${gearDots(game.st(c.gen.id))}` : ''}${two ? `<i class="p2t">${ally ? ally.tag : 'P2'}</i>` : ''}</span>${mine ? `<button class="obl" data-line="${c.key}" title="Where this army forms up">${ln.zh} ${ln.name}</button>` : `<span class="obl ro">${ln.zh} ${ln.name}</span>`}</div>`;
    };
    const oob = () => {
      const alt = game.altType(myId), st = game.st(myId);
      const can = alt && st.troops >= 20 && (st.split || myCorps.length < 3);
      const split = can ? `<button class="obs" data-split>${st.split ? 'Rejoin as one army' : `Split evenly with ${TROOPS[alt].zh[0]} ${TROOPS[alt].name}`}</button>` : '';
      // a friend may command any army but the commander's first (js/coop.js); the choice lasts the session
      const opts = coopChoices(myCorps);
      if (p2 !== null && !opts.some((c) => String(c.key) === String(p2))) p2 = this.coopOn && opts.length ? opts[0].key : null;
      const two = opts.length ? `<button class="obp${p2 !== null ? ' on' : ''}" data-p2 title="A second player commands one army from a pad of their own">${p2 !== null ? `${ally ? 'Ally' : 'Player 2'} commands` : addP2}</button>` : '';
      return `<div class="ob-side">${myCorps.map((c) => obRow(c, true)).join('')}${split || two ? `<div class="ob-acts">${split}${two}</div>` : ''}</div><div class="ob-side foe">${foeCorps.map((c) => obRow(c, false)).join('')}</div>`;
    };
    // formations: the enemy commits first; a clever officer can read it
    let myForm = game.formOf(L.gen.id);
    R.form = game.aiFormFor(R.gen.id, L.gen.id);
    // scouting: a report that is right with a probability set by both officers' INT, plus their recorded habits
    const K = new Counsel('fight', L.state?.faction || p), wit = K.A?.int ?? genStats(L.gen, L.state).int; // (the adviser reads the scouts' reports: js/adviser.js)
    const acc = scoutAccuracy(wit, genStats(R.gen, R.state).int);
    const seen = scoutReport(R.form, acc);
    const depth = historyDepth(wit);
    const hist = game.formHistory(R.gen.id, depth);
    // the panel keeps to what a player decides with; the reasons and the rules sit behind the ? button (tips())
    const word = (c) => ({ good: 'Strong', bad: 'Weak', even: 'Even' }[c] || 'Even');
    const chip = (zh, label, c) => `<span class="edge"><b class="zh">${zh}</b>${label} <span class="tag ${c}">${word(c)}</span></span>`;
    const lesson = ov.duel || rest ? null : this.tutorial.moment('m_formation'); // the formation lesson, the second panel a player sees
    const lesson2 = ov.duel || rest || lesson || !this.tutorial.done('m_formation') ? null : this.tutorial.moment('m_adviser'); // and what an adviser is worth, on a later one
    // How Auto would settle it, as the adviser reads it: the odds the automatic result is rolled at, with the enemy's
    // formation as they expect it. A word on the Auto button, where nobody changes formation, and nowhere else. (A
    // player who only pressed Auto lost the same fight for 30 weeks and nothing told him why.)
    const chance = () => {
      const q = game.fightOdds({ ...e, formA: playerAtt ? myForm : seen, formD: playerAtt ? seen : myForm });
      return K.reads(playerAtt ? q : 1 - q, `${foeId}|${e.kind}|${e.city || (e.road || []).join('-')}`);
    };
    // What the adviser says goes by the strength of the two sides alone (men, arms, officers, walls, hunger), and no
    // chance to win is given: the formations change in a battle and the player commands it, so a number promised what
    // nobody can know (the owner, 26 December 2026: "remove this info altogether so that it does not mislead player").
    const standing = () => {
      const q = game.fightOdds({ ...e, formA: myForm, formD: myForm });
      return K.reads(playerAtt ? q : 1 - q, `${foeId}|${e.kind}|${e.city || (e.road || []).join('-')}`);
    };
    const advice = () => {
      const q = standing(), mine = men(myCorps, true), theirs = men(foeCorps, false);
      const is = [e.kind !== 'siege' ? 'field' : playerAtt ? 'siege' : 'wall', ov.naval && 'water', mine * 1.5 < theirs && 'few', mine > theirs * 1.5 && 'many', game.starving(myId, e) && 'hungry'].filter(Boolean);
      return K.html(q, foeId, { vs: R.gen.id, other: R.state?.faction, who: R.gen.name, city: e.city || e.road?.[0], is },
        `<span>Expects <b class="nw"><span class="zh">${FORMATIONS[seen].zh}</span> ${FORMATIONS[seen].name}</b></span>${hist.length ? `<small class="fmhist">Before: ${hist.map((f) => FORMATIONS[f].zh).join(' → ')}</small>` : ''}`);
    };
    const formRow = () => `<div class="forms">${FORM_IDS.map((id) => { const F = FORMATIONS[id]; return `<button class="fm ${id === myForm ? 'on' : ''}" data-f="${id}" title="${esc(F.desc)}"><span class="zh">${F.zh}</span><span class="fn">${F.name}<small>${FORM_FX[id] || ''}</small></span></button>`; }).join('')}</div>
      ${advice()}${lesson ? `<p class="fmlesson"><b class="zh">教</b>${lesson}</p>` : lesson2 ? `<p class="fmlesson"><b class="zh">教</b>${lesson2}</p>` : ''}`;
    const edges = () => {
      if (ov.duel) return '';
      const a = classInfo(L.gen), b = classInfo(R.gen);
      const cc = a.beats.includes(b.id) ? 'good' : b.beats.includes(a.id) ? 'bad' : 'even';
      return `<div class="edges">${chip('兵', 'Troops', adv.c)}${chip(a.zh, `${a.name === b.name ? 'Officer class' : a.name + ' vs ' + b.name}`, cc)}<span class="edge-f">${chip('陣', 'Formation', formAdvantage(myForm, seen).c)}</span>${e.kind === 'siege' && game.s.cities[e.city].fort > 0 ? `<span class="edge"><b class="zh">城</b>Walls ${'★'.repeat(game.s.cities[e.city].fort)}</span>` : ''}${R.fac.id !== p && game.repute().fear ? nameTag(did('dread', `Enemy morale −${Math.round(game.repute().fear * 100)}%`)) : ''}</div>`;
    };
    const title = ov.titleZh || (e.kind === 'siege' ? `${where.zh}之戰` : '遭遇戰');
    const sub = ov.title || (e.kind === 'siege' ? `${playerAtt ? 'Siege of' : 'Defence of'} ${where.name}` : 'Field Battle');
    // (the battle's bar prints health rounded up, so the panel does too; a hurt officer shows it of his full health)
    const hpText = (s) => { const hp = Math.ceil(Math.max(0, s.hp)), mx = genStats(s.gen, s.state).maxhp; return hp < mx ? `${hp}/${mx}` : `${hp}`; };
    const force = (s) => { const mine = s === L, list = mine ? myCorps : foeCorps; return `Lv${s.state.lv} · ${ov.duel ? 'Single combat' : list.length > 1 ? `${men(list, mine)} men in ${list.length} armies` : `${list.length ? men(list, mine) : Math.round(s.troops)} ${TROOPS[list[0]?.type || s.type].name}`}`; };
    const side = (s, names) => `<div class="sd" style="--fc:${s.fac.color}"><div class="por" style="background-image:url(${portrait(s.gen, s.fac)})"></div>
      <div class="nm">${names ? '' : classBadge(s.gen)}<span class="zh">${esc(names ? names.map((n) => GEN[n].zh).join('·') : s.gen.zh)}</span>${esc(names ? names.map((n) => GEN[n].name).join(', ') : s.gen.name)}</div>
      <div class="info"${s === L ? ' data-men' : ''}>${force(s)}</div><div class="info">HP ${hpText(s)} · ${warText(s.gen, s.state)}</div>${(names || [s.gen.id]).map((n) => gearLines(GEN[n], n === s.gen.id ? s.state : game.st(n))).join('')}</div>`;
    // everything the panel leaves out, one tap away: both classes and their auras, the counters, formations, lines, scouting
    const tips = () => {
      const a = classInfo(L.gen), b = classInfo(R.gen);
      const an = esc(K.A ? GEN[K.A.id].name : L.gen.name);
      const recall = depth === 0 ? `${an} (INT ${wit}) cannot recall their past formations.` : `${an} (INT ${wit}) recalls their last ${depth} formation${depth > 1 ? 's' : ''}.`;
      return `<div class="vstips">
        ${a.name === b.name ? `<p><b>${a.zh} ${a.name}</b> (both sides): ${esc(a.tip)} <i>${a.aura.zh} ${a.aura.name}</i>: ${esc(a.aura.desc)}.</p>` : `<p><b>${a.zh} ${a.name}</b> (yours): ${esc(a.tip)} <i>${a.aura.zh} ${a.aura.name}</i>: ${esc(a.aura.desc)}.</p>
        <p><b>${b.zh} ${b.name}</b> (theirs): ${esc(b.tip)} <i>${b.aura.zh} ${b.aura.name}</i>: ${esc(b.aura.desc)}.</p>`}
        ${[L, R].flatMap((s) => gearOf(s.state).map((it) => `<p><b class="up">${esc(it.name)}</b> (${s === L ? 'yours' : 'theirs'}): ${gearBonusText(it)}<br>${gearEffects(s.gen, s.state, it).map((x) => `<span>${x}</span>`).join(' · ')}</p>`)).join('')}
        <p><b>Officers</b> · Riders beat archers and mages. Armour stops riders. Mages beat armour, and archers beat mages.</p>
        <p><b>Formations</b>: Arrowhead beats Square, Square beats Crane Wing, Crane Wing beats Arrowhead. Fish Scale is neutral.</p>
        <p><b>Lines</b>: tap 前 Front, 中 Middle or 後 Rear to place each army. A line never passes the one ahead, so shields in front screen bowmen behind.</p>
        <p><b>Adviser</b>: the officer of yours with the highest INT reads the scouts' reports. The higher their INT, the more often their advice and the formation they expect are right. Both sides can change formation in a battle. ${recall}</p>
        <p><b>Two players</b>: with two armies or more, ${addP2} hands one to a friend, who commands it from a pad of their own. Tap again for the next army, or to take it back.</p>
        <p class="guide-row"><span><b>Field guide</b>: every counter on one page.</span> ${guideLink()}</p></div>`;
    };
    const hunger = () => (ov.duel ? '' : [[L, 'Your men are starving.'], [R, e.kind === 'siege' && R.gen.id === e.def ? `${esc(where.name)} is cut off: its garrison starts weaker.` : 'Their men are starving.']].filter(([sd]) => game.starving(sd.gen.id, e)).map(([sd, t]) => `<p class="hunger ${sd === L ? 'bad' : 'good'}"><b class="zh">飢</b> ${t}</p>`).join(''));
    // Stepping back from a fight: only when there is a road home (game.canWithdraw). A battle the story started is
    // fought (its Retreat button skipped the battle, and the story started it again every week for ever), and a
    // garrison has nowhere to step back to. `trapped`: an army on the road that would fall back but cannot.
    const mayRetreat = game.canWithdraw(e);
    const trapped = !mayRetreat && !e.forced && !(e.kind === 'siege' && !playerAtt) && game.withdrawGroup(e).length > 0;
    // The other side of that: an enemy on the road with a handful of men who would have fallen back (Game.aiBalks)
    // and has no road to a town of his own. The panel says so, or it reads as three men attacking a hundred.
    const foeFac = playerAtt ? e.defFac : e.attFac;
    const foeCut = !ov.duel && !e.forced && !(e.kind === 'siege' && playerAtt) && !!game.armyOf(foeId) && game.tooFew(foeId, e) && !game.canWithdraw(e, foeFac);
    // (on the Auto button in a word: the adviser's reading, not the truth)
    const odds = () => { const q = chance(); return q >= 0.65 ? '<small class="od good">Likely win</small>' : q <= 0.35 ? '<small class="od bad">Likely loss</small>' : '<small class="od">Even odds</small>'; };
    // (an army with a handful of men left falls back rather than be spent on the wall, where it has a road home)
    const choice = rest ? (mayRetreat && !game.cutOff(e) && game.tooFew(myId, e) ? 'retreat' : 'auto') : await new Promise((res) => {
      const m = this.modal(`<div class="vs-l"><div class="title2"${ov.title ? ' data-story' : ''}><span class="zh">${esc(title)}</span>${esc(sub)}${ov.duel ? '' : '<button class="vs-help" aria-label="Battle tips" title="Battle tips">?</button>'}</div>
        <div class="sides">${side(L, ov.tag)}<div class="mid">VS</div>${side(R)}</div>
        ${hunger()}${trapped ? '<p class="hunger bad noway">No road home from here: this army must fight.</p>' : mayRetreat && game.cutOff(e) ? `<p class="hunger bad noway">${CUT}</p>` : ''}${foeCut ? `<p class="hunger good noway">${esc(R.gen.name)} is cut off from his own towns and must fight.</p>` : ''}
        ${ov.duel ? '' : `<div class="oob">${oob()}</div>`}</div>
        <div class="vs-r">${ov.duel ? (ov.tag ? '<p class="duelnote">Tag duel: switch heroes between rounds.</p>' : '') : `<div class="fmwrap">${formRow()}</div>${edges()}`}
        <div class="row${again && mayRetreat && !ov.title && !ov.duel && !e.forced ? ' four' : ''}" style="justify-content:center">
          ${mayRetreat ? '<button class="btn ghost" data-v="retreat">Retreat</button>' : ''}
          ${ov.duel || e.forced ? '' : `<button class="btn b-auto" data-v="auto" title="Resolve the battle automatically">Auto${odds()}</button>`}
          ${again && !ov.title && !ov.duel && !e.forced ? '<button class="btn" data-v="rest" title="Settle the rest of the fighting here automatically">Auto all</button>' : ''}
          <button class="btn primary" data-v="fight"><span class="zh">戰</span>${ov.duel ? 'Duel' : 'Fight'}</button>
        </div></div>`, 'vs');
      m.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { Audio.sfx('confirm'); m.close(); if (lesson) this.tutorial.learnt('m_formation'); if (lesson2) this.tutorial.learnt('m_adviser'); res(b.dataset.v); }));
      const ob = m.querySelector('.oob'), fw = m.querySelector('.fmwrap');
      ob?.addEventListener('click', (ev) => {
        const st = game.st(myId);
        const b = ev.target.closest('[data-line]');
        if (b) {
          const c = myCorps.find((x) => String(x.key) === b.dataset.line);
          if (!c) return;
          (st.lines ||= {})[c.key] = (c.line + 1) % LINES.length;
        } else if (ev.target.closest('[data-split]')) st.split = st.split ? null : game.altType(myId);
        else if (ev.target.closest('[data-p2]')) {
          // off, then each army a friend may take in turn, then off again
          const opts = coopChoices(myCorps), i = opts.findIndex((c) => String(c.key) === String(p2));
          p2 = (p2 === null ? opts[0] : opts[i + 1])?.key ?? null;
          this.coopOn = p2 !== null;
          if (p2 !== null) this.coopKey = p2;
        } else return;
        Audio.sfx('select');
        myCorps = manned(game.battleCorps(myId, e));
        ob.innerHTML = oob();
        const info = m.querySelector('[data-men]');
        if (info) info.innerHTML = force(L);
        fw.innerHTML = formRow();
        const od = m.querySelector('.b-auto .od');
        if (od) od.outerHTML = odds();
      });
      m.querySelector('.vs-help')?.addEventListener('click', () => { Audio.sfx('open'); this.ask('<span class="zh">兵法</span>Battle tips', tips(), [{ label: 'Close', v: 1, cls: 'primary' }]); });
      fw?.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-f]');
        if (!b) return;
        myForm = b.dataset.f;
        Audio.sfx('select');
        fw.innerHTML = formRow();
        const ef = m.querySelector('.edge-f');
        if (ef) ef.innerHTML = chip('陣', 'Formation', formAdvantage(myForm, seen).c);
        const od = m.querySelector('.b-auto .od');
        if (od) od.outerHTML = odds();
      });
    });
    L.form = myForm;
    R.scouted = seen;
    if (!ov.duel && choice !== 'retreat') { game.recordForm(L.gen.id, L.form); game.recordForm(R.gen.id, R.form); }
    if (!ov.duel && game.st(L.gen.id)) game.st(L.gen.id).form = myForm;
    if (playerAtt) { e.formA = L.form; e.formD = R.form; } else { e.formA = R.form; e.formD = L.form; }
    if (choice === 'retreat') {
      game.s.stats.stepped = (game.s.stats.stepped || 0) + 1;
      Career.see([L.gen.id, R.gen.id], game.s);
      this.fallBack(game.withdraw(e));
      game.pending = null;
      return;
    }
    if (choice === 'rest') { F.rest = here; rest = true; }
    const hope = ov.duel || !K.A ? 1 : standing(); // (what the adviser gave it, before anybody has fallen)
    let result;
    if (choice === 'fight') result = await this.runBattle(e, playerAtt, L, R, ov, myCorps, foeCorps, p2);
    else result = game.autoResolve(e);
    // scripted fates only apply when the player wins; a beaten champion simply falls back
    const playerWon = (result.winner === 0) === playerAtt;
    if (ov.fate && playerWon) result.fate = ov.fate;
    else if (ov.duel && !playerWon) result.fate = 'fled';
    else if (ov.loseFate && !playerWon) result.fate = ov.loseFate; // the story decides what a lost story battle costs
    // an escape won is not a city won: the column gets out with what it has left, and the gate stays theirs
    if (ov.endure && playerWon) result = { ...result, winner: playerAtt ? 1 : 0, fate: 'fled', withdraw: true, escaped: true, heldLine: ov.held?.line, heldLog: ov.held?.log };
    if (choice === 'fight') {
      if (playerWon && hope < 0.35) Career.bump('defied');
      const lone = ov.duel ? 0 : 1, sum = (l) => l.reduce((n, c) => n + c.troops, 0);
      Career.noteBattle({ ...result.raw, winner: playerWon ? 0 : 1 }, { mine: lone * (myCorps?.length ? sum(myCorps) : L.troops), foe: lone * (foeCorps?.length ? sum(foeCorps) : R.troops), duelOnly: !!ov.duel, defended: e.kind === 'siege' && !playerAtt, water: !!ov.naval, edge: adv.t === 'Advantage', coop: p2 !== null });
    }
    if (result.withdraw && !playerWon) game.s.stats.stepped = (game.s.stats.stepped || 0) + 1;
    const met = Career.see([L.gen.id, R.gen.id, ...(myCorps || []).map((c) => c.gen?.id), ...(foeCorps || []).map((c) => c.gen?.id)], game.s);
    if (champ && GEN[champ]) result.champ = { side: playerAtt ? 0 : 1, ids: (ov.tag || [champ]).filter((x) => GEN[x] && game.st(x)) };
    if (ov.quiet) result.quiet = true; // what became of the loser is told by the scene that follows, not by the card
    game.pending = null;
    const res = game.applyResult(e, result);
    if (result.escaped) { res.escaped = true; res.held = ov.held || null; }
    res.met = met;
    this.map.refreshOwners();
    if (mop && playerWon) this.toast(`${esc(GEN[mop.foe].name)}'s last ${mop.men} men are swept aside.`);
    if (rest && !(mop && !playerWon)) { for (const l of res.lines) if (l.c === 'lvup' || (mop && l.c === 'good' && !l.told)) this.toast(esc(l.t)); this.keepAfter(res, p); }
    else { if (this.after) { res.toll.unshift(...this.after.toll); this.after = null; } await this.showResults(res, playerAtt); }
    this.tutorial.signal('afterBattle');
    // (a story event may have handed the city over when this defender fell: then there is no next defender)
    if (res.nextDefender && !game.s.over && game.s.cities[e.city]?.owner === e.defFac) {
      const attMine = res.W === e.att && playerAtt;
      if (attMine && (!rest || mop)) {
        // what he goes on with, as the next screen will count it: his own men and those of the officers with him
        // (it named only his own: "29 troops" before a screen that said "70 men in 2 armies")
        const ws = game.st(res.W), wmx = game.stats(res.W).maxhp, whp = Math.ceil(Math.max(0, ws.hp));
        const group = game.battleCorps(res.W, e).filter((c) => c.troops > 0);
        const groupTxt = group.length > 1
          ? `${group.reduce((n, c) => n + c.troops, 0)} men in ${group.length} armies (${group.map((c) => `${c.troops} ${TROOPS[c.type].name}${c.gen ? ` under ${esc(c.gen.name)}` : ''}`).join(', ')})`
          : `${Math.round(ws.troops)} ${TROOPS[ws.type].name}`;
        // (stepping back is offered only when there is a road home: see game.canWithdraw)
        const back = { kind: 'siege', att: res.W, attFac: p, city: e.city, defFac: e.defFac };
        const canBack = game.canWithdraw(back);
        const go = await this.ask('The siege continues', `<p><b>${esc(GEN[res.nextDefender].name)}</b> rides out to defend ${esc(CITY[e.city].name)}. ${esc(GEN[res.W].name)} has ${groupTxt} and ${whp < wmx ? `${whp} of ${wmx}` : whp} HP left.</p>${canBack ? game.cutOff(back) ? `<p class="hunger bad noway">${CUT}</p>` : '' : '<p class="hunger bad noway">No road home from here: this army must fight on.</p>'}`,
          [...(canBack ? [{ label: 'Retreat', v: false, cls: 'ghost' }] : []), { label: 'Press on', v: true, cls: 'primary' }]);
        if (go) game.continueSiege(res);
        else { game.s.stats.stepped = (game.s.stats.stepped || 0) + 1; this.fallBack(game.withdraw(back)); }
      } else game.continueSiege(res);
    }
    this.updateHud(true);
  }

  // A town lost or won with no battle to show for it (see the `city` handler): the map shows it, and then a card says it.
  // Several that go at the same time are one card.
  tell(x) {
    const l = this.untold ||= [], at = l.find((y) => y.me === x.me);
    if (at) { at.towns.push(x.town); at.toll.push(...x.toll); return; }
    l.push({ me: x.me, towns: [x.town], toll: [...x.toll] });
    if (l.length === 1) this.queue(async () => {
      this.map.flyToCity(x.town.c, 40, 0.9);
      await sleep(cardSecs() ? 500 : 900);
      const all = this.untold || [];
      this.untold = null;
      for (const y of all) if (game.s && !game.s.over && game.citiesOf(y.me).length) await afterCard(this, { ...y, won: y.towns[0].to === y.me, seat: lordName(y.me) }, cardSecs());
    });
  }
  // What came of a fight with no card of its own (settled by the officers, or a remnant swept up) is kept until the siege
  // or the meeting is over, and told on one card. `me`: whose fight it was.
  keepAfter(res, me) {
    const e = res.e, a = this.after ||= { me, towns: [], toll: [] }, wf = res.W === e.att ? e.attFac : e.defFac;
    a.toll.push(...res.toll);
    a.won = wf === me;
    a.at = e.kind === 'siege' ? (a.won ? `The officers settled the fight at ${CITY[e.city].name}, and won it.` : `The officers settled the fight at ${CITY[e.city].name}, and lost it.`)
      : a.won ? 'The officers settled the fight on the road, and won it.' : 'The officers settled the fight on the road, and lost it.';
    if (res.cityTaken) { const t = this.fell; a.towns.push({ c: e.city, to: wf, from: e.defFac, how: 'battle', g: res.W, gold: t?.c === e.city ? t.gold : 0, food: t?.c === e.city ? t.food : 0 }); }
    this.fell = null;
  }
  async tellAfter() {
    const a = this.after;
    this.after = null;
    if (!a || !game.s || game.s.over) return;
    if (await afterCard(this, { ...a, seat: lordName(a.me) }, cardSecs())) return;
    for (const t of a.towns) this.toast(t.to === a.me ? `<b>${esc(CITY[t.c].name)}</b> is now yours!` : `<b>${esc(CITY[t.c].name)}</b> has fallen to ${esc(fac(t.to).name)}!`);
  }

  // The officers who stepped back from a fight (game.withdraw), said in one line.
  fallBack(ids) {
    if (!ids.length) return;
    const a = game.armyOf(ids[0]);
    const to = a && CITY[a.dest] ? ` on ${esc(CITY[a.dest].name)}` : '';
    const who = ids.length > 2 ? `${esc(GEN[ids[0]].name)} and ${ids.length - 1} others fall` : ids.length === 2 ? `${esc(GEN[ids[0]].name)} and ${esc(GEN[ids[1]].name)} fall` : `${esc(GEN[ids[0]].name)} falls`;
    this.toast(`${who} back${to}.`);
    this.map.updateRoutes?.();
  }

  // How the field of a campaign battle looks: the hour, the weather, the backdrop, and water on the ground.
  // The season shows: storms bring rain (snow in winter), spring petals, autumn leaves, embers over a burning city.
  // (see navalOf below for a story battle on the water)
  fieldOf(e, ov = {}) {
    const season = game.date().season;
    const time = ov.time || pick(TIMES_BY_SEASON[season] || ['day']);
    const roll = Math.random();
    const weather = ov.weather ?? (e.city && game.s.burning?.[e.city] ? 'embers'
      : time === 'storm' ? (season === 'Winter' ? 'snow' : 'rain')
      : season === 'Winter' ? (roll < 0.5 ? 'snow' : null)
      : season === 'Spring' ? (roll < 0.45 ? 'petals' : null)
      : season === 'Autumn' ? (roll < 0.5 ? 'leaves' : null) : null);
    return {
      time, weather,
      place: ov.place ?? (e.road ? placeFor(...e.road.map((id) => CITY[id] && roleId(CITY[id]))) : null),
      flood: ov.flood ?? !!(e.city && game.s.flooded?.[e.city]),
    };
  }

  async runBattle(e, playerAtt, L, R, ov = {}, myCorps = null, foeCorps = null, p2 = null) {
    await this.fade(true);
    this.mode = 'battle';
    this.map.setLabelsVisible(false);
    this.layer.style.display = 'none';
    this.toasts.style.display = 'none';
    this.tutorial.hide();
    const { time, weather, place, flood } = this.fieldOf(e, ov);
    const champ = (ov.left || ov.tag?.[0]) && GEN[ov.left || ov.tag[0]] ? (ov.tag || [ov.left]).filter((x) => GEN[x] && game.st(x)) : undefined; // (who rides out in the commander's place: applyResult has it as result.champ)
    const siegeSide = e.kind === 'siege' ? (playerAtt ? 1 : 0) : null;
    const enemyTroops = fieldMen(R.troops, R.type, R.fac);
    // difficulty scales every enemy army's fielded numbers (`real` keeps the campaign count to convert back)
    const several = !ov.duel && myCorps?.length && foeCorps?.length;
    const fielded = several ? foeCorps.map((c) => ({ ...c, real: c.troops, troops: fieldMen(c.troops, c.type, R.fac) })) : null;
    // an awakened officer on this field has been seen in his awakened form (the Hall of Heroes)
    for (const x of [L, R]) if (isAwake(x.gen, x.state)) noteAwake(x.gen.id);
    Engine.setScene(this.battle);
    Engine.tintTarget.setRGB(1, 1, 1);
    Engine.tint.setRGB(1, 1, 1);
    const p = this.battle.start({
      curtain: () => this.fade(true),
      sides: [
        { gen: L.gen, fac: L.fac, troops: ov.duel ? 0 : L.troops, type: L.type, hp: L.hp, state: L.state, ai: false, musou: game.s.bags?.includes('spirit') ? 50 : undefined, power: ov.myPower ?? 1, hungry: game.starving(L.gen.id, e), tag: ov.tag, form: L.form, drill: L.state?.drilled ? DRILL : 1, corps: several ? myCorps : undefined },
        { gen: R.gen, fac: R.fac, troops: ov.duel ? 0 : enemyTroops, type: R.type, hp: R.hp, state: R.state, ai: true, power: (R.fac.id === game.s.player ? 1 : foePowerOf(game.difficulty, e)) * (ov.foePower ?? 1), hungry: game.starving(R.gen.id, e), form: R.form, scouted: R.scouted, drill: R.state?.drilled ? DRILL : 1, corps: several ? fielded.map(({ real, ...c }) => c) : undefined },
      ],
      time,
      weather,
      place,
      siege: siegeSide !== null ? { side: siegeSide, fac: siegeSide === 1 ? R.fac : L.fac, kind: CITY[e.city]?.kind, fort: game.s.cities[e.city]?.fort || 0, wallDef: WALL_DEF } : null,
      // there is no withdrawing from inside a burning city, nor, in Warlords, from behind one's own walls (the owner: "defender cannot retreat")
      allowRetreat: !ov.duel && !ov.endure && (siegeSide !== 0 || !!C.scenario),
      leaveNote: game.cutOff(e) ? CUT : '',
      multiplayer: !!game.s.lordsCfg?.online, // the campaign is single player: Manual pauses the battle (online, others are waiting: it does not)
      coop: p2 !== null && !ov.duel ? { key: p2, ...((game.s.lords?.length || 0) > 1 ? { name: 'Ally', tag: '副' } : {}) } : null, // a friend commands this army of the player's (js/coop.js)
      // chapter 1 fights with the orders alone; Manual comes in chapter 2, taught the first time it is there
      manual: (C.scenario?.chapter ?? 2) >= 2,
      manualTeach: (C.scenario?.chapter ?? 2) >= 2 && !manualTaught(),
      duelOnly: !!ov.duel,
      endure: ov.endure ? { side: 0, secs: ov.endure, ...(ov.held || {}) } : null, // held: the words for a stand that is not a break-out
      boss: ov.boss ? { side: 1, ...ov.boss } : null, // a second wind for the enemy officer (battle.js bossWatch)
      hero: ov.hero ? { side: 0, ...ov.hero } : null, // the same for the player's own officer
      flood, // ankle-deep water on the field
      naval: navalOf(ov.naval), // a battle on the water (js/naval.js)
      hunt: ov.hunt ? { side: 1 } : null, // a story battle where the whole enemy hunts your officer (as Lu Bu's men hunt Cao Cao through burning Puyang)
      retreatAt: ov.retreatAt ? { side: 1, frac: ov.retreatAt, men: ov.retreatMen } : null, // (retreatMen: also when his men are down to that share)
      title: ov.titleZh ? { zh: ov.titleZh, en: ov.title } : null,
      flawless: () => ({ ...game.wholeGain(e, playerAtt ? 0 : 1, champ), count: Career.flawlessCount() }), // won unhurt: what the banner says it brings
      note: ov.note, // one line said as the fighting starts (a pop-up note would sit on the battle plan)
      music: ov.music,
      tutorial: this.tutorialOn && game.s.tutorial,
      aiSkill: game.difficulty?.ai ?? 1,
      talk: { local: C.scenario?.banter, year: game.s.year, season: game.date().season, with: (x, f) => game.st(x)?.status === 'active' && game.st(x).faction === f },
      repMood: R.fac.id !== game.s.player && game.s.rep ? battleMood(game.s.rep, game.st(R.gen.id), game.s.player) : null,
      avenge: GEN[bloodOf(game.st(R.gen.id), L.fac.id)]?.name || null,
      fear: R.fac.id !== game.s.player ? game.repute().fear : 0, // (their men have heard of the player's Dread: js/repute.js)
    });
    await Promise.race([loadVoices(), sleep(4000)]);
    await Engine.warm(this.battle); // shaders and uploads while the screen is still black, not in the first seen frames
    await this.fade(false);
    const r = await p;
    this.tutorial.hide(); // a battle hint must not follow us back to the map
    // difficulty scales the enemy's fielded numbers only: convert survivors back to campaign troops
    if (several && r.sides?.[1]?.corps) {
      let own = 0;
      for (const c of r.sides[1].corps) {
        const f = fielded.find((x) => x.key === c.key);
        if (f && f.troops > 0) c.troops = Math.min(f.real, Math.round(c.troops * f.real / f.troops));
        if (!c.gen) own += c.troops;
      }
      r.sides[1].troops = Math.min(R.troops, own);
    } else if (!ov.duel && enemyTroops > 0 && enemyTroops !== R.troops && r.sides?.[1]) r.sides[1].troops = Math.min(R.troops, Math.round(r.sides[1].troops * R.troops / enemyTroops));
    await this.fade(true);
    Engine.setScene(this.map);
    this.applySeason(true);
    this.mode = 'map';
    this.map.setLabelsVisible(true);
    this.layer.style.display = '';
    this.toasts.style.display = '';
    Audio.music('map');
    Audio.ambience('map');
    await this.fade(false);
    // map back to attacker/defender order
    let sides = playerAtt ? r.sides : [r.sides[1], r.sides[0]];
    const winner = playerAtt ? r.winner : 1 - r.winner;
    if (ov.duel) {
      // a champion duel leaves the marching armies intact
      const [A0, D0] = game.battleSides(e);
      const substitute = !!(ov.left || ov.tag);
      sides = sides.map((sd, i) => {
        const orig = i === 0 ? A0 : D0;
        const fought = !(substitute && ((i === 0) === playerAtt));
        return { ...sd, troops: orig.troops, hp: fought ? sd.hp : orig.hp };
      });
    }
    return { winner, sides, timeout: r.timeout, withdraw: r.withdraw || r.retreated, defeated: r.defeated, escaped: r.escaped && r.winner === 0, raw: r };
  }

  /** The adviser, after the third attack on one town has failed (js/setback.js). */
  setbackBox(x) {
    const A = adviserOf(x.f), [head, say] = setbackWords(x, (id) => GEN[id].name, (c) => CITY[c].name);
    const words = `<p class="sb-n">${esc(head)}</p><p class="adv-say">“${esc(say)}”</p>`;
    return A ? `<div class="advb rs-advice g-${A.grade}"><i class="adv-por" style="background-image:url(${portrait(GEN[A.id], fac(x.f))})"></i><div class="adv-b"><p class="adv-h"><span>Adviser</span> <b>${esc(GEN[A.id].name)}</b></p>${words}</div></div>` : `<div class="advb rs-advice"><div class="adv-b">${words}</div></div>`;
  }

  showResults(res, playerAtt) {
    return new Promise((done) => {
      const p = game.s.player;
      const won = res.escaped || game.st(res.W).faction === p || (res.fate === 'captured' && game.st(res.L).captor === p) || GEN[res.W] && (playerAtt ? res.W === res.e.att : res.W === res.e.def);
      const lines = res.lines.filter((l) => !l.told).map((l, i) => `<div class="${l.c === 'lvup' ? 'lvup' : l.name ? 'nm-line' : ''}" style="--i:${i};${l.c === 'good' ? 'color:var(--good)' : l.c === 'bad' ? 'color:var(--bad)' : ''}">${l.name ? nameTag(did(l.name, l.name === 'dread' ? 'Dread' : 'Virtue')) + ' ' : ''}${esc(l.t)}</div>`).join('');
      // both commanders side by side: who won, what they have left, how many they cut down
      const card = (id, i) => {
        // (a champion's duel shows the champion, not the officer whose army he rode out of, and no count of men)
        const ch = res.r?.champ, them = ch?.side === i && ch.ids.length ? ch.ids : [id];
        const g = GEN[them[0]], st = game.st(id), sd = res.r?.sides?.[i] || {}, w = id === res.W;
        if (!g) return '';
        const fate = !w && res.fate && !(res.r?.quiet && !res.escaped) ? (res.escaped ? res.held?.done || 'Escaped' : { slain: 'Slain', defiant: 'Died fighting', captured: 'Captured', surrendered: 'Surrendered', gone: 'Got away', fled: 'Fled' }[res.fate]) || '' : '';
        const out = !w && res.escaped; // the officer who broke out of an escape lost the field, not himself
        const checked = w && res.escaped && res.held; // a stand that held: the side that came for him did not win
        return `<div class="rs-side ${(w && !checked) || out ? 'w' : 'l'}"><div class="rs-por" style="background-image:url(${portrait(g, fac(i === 0 ? res.e.attFac : res.e.defFac))})"><span class="zh">${out ? res.held?.zh1 || '脫' : w && !checked ? '勝' : '敗'}</span></div>
          <b>${esc(them.map((x) => GEN[x].name).join(', '))}</b>${ch ? '' : `<small>${sd.troops ?? Math.round(st?.troops || 0)} troops left${sd.kos ? ` · ${sd.kos} KO` : ''}</small>`}${fate ? `<em${out ? ' class="ok"' : ''}>${fate}</em>` : ''}${wholeTag(sd)}</div>`;
      };
      const toll = battleStrip(res, p) + captiveTip(this, res, p); // (who was taken, who was killed, who got away: js/aftermath.js)
      const vs = res.e ? `<div class="rs-vs">${(playerAtt ? [card(res.e.att, 0), card(res.e.def, 1)] : [card(res.e.def, 1), card(res.e.att, 0)]).join('<i>VS</i>')}</div>` : '';
      const m = this.modal(`<div class="big ${won ? 'win' : 'lose'}">${res.escaped ? res.held?.zh1 || '脫' : won ? '勝' : '敗'}</div>
        <h2 style="justify-content:center">${res.escaped ? `Victory: ${esc(res.held?.done || 'Escaped')}` : won ? 'Victory' : 'Defeat'}</h2>
        ${vs}
        <div class="lines">${toll}${res.escaped ? `<div class="goal" style="--i:0"><b>Objective met:</b> ${esc(goalMet(res.held))}</div>` : ''}${lines}</div>
        ${res.setback ? this.setbackBox(res.setback) : ''}
        ${res.met?.length ? `<div class="rs-met"><b>Met for the first time</b> · ${res.met.slice(0, 3).map((id) => esc(GEN[id].name)).join(', ')}${res.met.length > 3 ? ` +${res.met.length - 3}` : ''}</div>` : ''}
        <div class="row" style="justify-content:center"><button class="btn primary">Continue</button></div>`, `results${lines || toll || res.escaped ? '' : ' bare'}`);
      Audio.sfx(won ? 'victory' : 'defeat'); // skipped by the audio engine if the battle scene has just played it
      setTimeout(() => m.isConnected && Audio.sfx('stamp'), 250);
      // each LEVEL UP line chimes as it slides in (the rows are staggered 0.55 s + 0.16 s apart in style.css)
      res.lines.filter((l) => !l.told).forEach((l, i) => { if (l.c === 'lvup') setTimeout(() => m.isConnected && Audio.sfx('levelUp'), 600 + i * 160); });
      m.querySelector('.btn').addEventListener('click', () => { Audio.sfx('click'); m.close(); done(); });
    });
  }

  fade(on) {
    return new Promise((res) => {
      let f = document.getElementById('fader');
      if (!f) {
        f = el('div', '');
        f.id = 'fader';
        f.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .45s;z-index:40';
        document.body.appendChild(f);
      }
      f.style.pointerEvents = on ? 'auto' : 'none'; // (a curtain on its way down takes the presses: the button that brought it is not pressed twice)
      this.veiled = on; // (from the first moment: a lesson that waited behind a panel does not take the half second for its turn)
      if (on && this.dark) { res(); return; } // (dark already: a battle draws its own curtain as it ends)
      this.dark = false; const nth = this.fades = (this.fades || 0) + 1;
      requestAnimationFrame(() => { if (nth === this.fades) f.style.opacity = on ? 1 : 0; });
      setTimeout(() => { if (nth === this.fades) this.dark = on; res(); }, 480);
    });
  }

  // A chapter's closing text may depend on how it went: a list of { when, text }, first match wins.
  storyText(v) {
    if (!Array.isArray(v)) return v || '';
    return (v.find((x) => this.events.check(x.when || {}, {})) || v[v.length - 1])?.text || '';
  }

  // ---------- ending ----------
  async ending(kind) {
    this.mode = 'ending';
    this.paused = true;
    this.tutorial.hide();
    this.dropNotes(); // (the last week's notes lay over this card, and over the opening of the chapter started again)
    const p = game.s.player;
    const sc = C.scenario;
    Game.deleteSave('auto');
    if (kind === 'victory' && sc) {
      markCleared(sc.id);
      chapterOnSteam(sc); // (Steam achievements on the PC app: js/edition.js)
    }
    dropBadges();
    const merits = kind === 'victory' && sc ? Career.chapterWon(game, sc) : null;
    if (kind !== 'victory' && sc) Career.chapterLost(sc);
    // the sting, then the main theme under the ending card for as long as it stays up
    Audio.music(kind === 'victory' ? 'victory' : 'defeat', 'title');
    const st = game.s.stats;
    const back = kind !== 'victory' && sc ? backWeek(game.s) : null; // (a quiet moment some weeks before the end: js/rewind.js)
    const text = kind === 'victory'
      ? (sc ? this.storyText(C.STORY.victory) : (C.STORY.factions?.[p]?.victory || 'All under heaven is united.'))
      : (game.s.overText || C.STORY.defeat);
    // Scenario ending: big glyphs + camera target come from data (sc.ending) or the first capture objective.
    const winCity = sc?.objectives?.win?.flatMap((o) => (o.type === 'capture' ? [o.city] : o.towns || []))[0];
    const big = sc?.ending?.[kind]?.zh || (kind === 'victory' ? (sc ? (CITY[winCity]?.zh || '勝利') : '天下統一') : '敗走');
    const e = el('div', 'ending', `<div class="zh${[...big].length > 4 ? ' long' : ''}">${big}</div>
      ${sc ? `<p style="font-size:calc(15px * var(--k));letter-spacing:.2em;color:var(--gold2)">${kind === 'victory' ? 'CHAPTER COMPLETE' : 'CHAPTER FAILED'} · ${esc(sc.title.toUpperCase())}</p>` : ''}
      <p>${esc(text)}</p>
      <div class="end-stats"><span><b>${game.s.week}</b>weeks</span><span><b>${st.battles}</b>battles</span><span><b>${st.wins}</b>won</span><span><b>${st.captured}</b>captured</span></div>
      ${kind !== 'victory' && mayEase(sc, this.difficulty) ? easeRow(this.eased) : ''}
      <div class="row">${back ? `<button class="btn primary" data-a="back">Back to Week ${back}</button>` : ''}${kind !== 'victory' && sc ? `<button class="btn${back ? '' : ' primary'}" data-a="retry">${back ? 'Start Over' : 'Try Again'}</button>` : ''}${kind === 'victory' && (sc?.story?.teaser || sc?.finale) ? '<button class="btn primary" data-a="next">Continue</button>' : `<button class="btn${kind !== 'victory' && sc ? '' : ' primary'}" data-a="title">Return to Title</button>`}</div>`);
    this.layer.appendChild(e);
    this.bindEase(e);
    const city = sc ? (sc.ending?.[kind]?.city || (kind === 'victory' ? winCity : sc.camera?.city)) : C.FACTIONS[p].capital;
    if (city && CITY[city]) this.map.flyToCity(city, 90, 3);
    const a = await new Promise((r) => e.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => r(b.dataset.a))));
    Audio.sfx('confirm');
    this.map.clearTokens();
    this.dropNotes();
    if (a === 'back') { const w = back; e.remove(); this.goBack(w, this.eased); }
    else if (a === 'retry' && sc) this.chapterIntro(sc);
    else if (a === 'next') {
      // the Storyteller's teaser, then the next chapter's couplet, then the Chronicle where it now waits
      const list = CHAPTERS.find((x) => x.id === sc.path)?.chapters || [];
      const k = list.findIndex((c) => c.scenario?.id === sc.id);
      const next = list.slice(k + 1).find((c) => c.scenario)?.scenario || null;
      e.remove();
      await meritsScreen(this, sc, merits);
      // the last chapter of a path has no teaser: the Storyteller reads the whole path back (scenario `finale`)
      const demoEnd = !!next && !inDemo(next.chapter, next.path); // (the demo's last chapter: the next is the full game's)
      if (sc.finale) await pathEnding(this, sc, CHAPTERS.find((x) => x.id === sc.path));
      else await teaserCard(this, sc, next, { full: demoEnd });
      if (demoEnd) { this.title(); await fullGameCard(this, 'The demo ends here. Thank you for playing.'); return; }
      this.title();
      this.chapterSelect();
      const m = this.layer.querySelector('.chronicle'); // (a tap too many on the story's last card is not the choice of a chapter)
      if (m) { m.inert = true; setTimeout(() => { m.inert = false; }, 700); }
    } else this.title();
  }

  // ---------- settings ----------
  settings() {
    const q = Engine.qualityName;
    const seg = (key, cur, opts) => `<div class="seg" role="group">${opts.map(([v, label]) => `<button data-${key}="${v}" class="${cur === v ? 'on' : ''}" aria-pressed="${cur === v}">${label}</button>`).join('')}</div>`;
    const buzz = !DESKTOP && typeof navigator !== 'undefined' && 'vibrate' in navigator; // (iPhones have no vibration for web pages)
    const pc = globalThis.desktop; // (the PC app: full screen or a window, also F11 or Alt+Enter)
    const m = this.modal(`<h2><span class="zh">設定</span>Settings</h2>
      <div class="set-grid">
      <div class="set-col">
      <div class="set-row">Graphics${seg('q', q, [['low', 'low'], ['medium', 'medium'], ['high', 'high']])}</div>
      <div class="set-row lang-set"><span>Language</span></div>
      <div class="set-row">Text size${seg('t', textSize(), [['normal', 'Normal'], ['large', 'Large'], ['larger', 'Larger']])}</div>
      <div class="set-row">Camera shake${seg('s', shakeMode(), [['full', 'Full'], ['less', 'Less'], ['off', 'Off']])}</div>
      <div class="set-row">Musou close-up${seg('cu', closeUpMode(), [['first', 'First use'], ['always', 'Always'], ['off', 'Off']])}</div>
      ${buzz ? `<div class="set-row">Vibration${seg('h', hapticsOn() ? '1' : '0', [['1', 'On'], ['0', 'Off']])}</div>` : ''}
      ${pc ? `<div class="set-row">Display${seg('fs', pc.isFullscreen() ? '1' : '0', [['1', 'Full screen'], ['0', 'Window']])}</div>` : ''}
      </div><div class="set-col">
      <div class="set-row">Music<input class="vol" type="range" min="0" max="1" step="0.05" value="${Audio.musicVolume ?? 0.7}" data-v="music" aria-label="Music volume"></div>
      <div class="set-row">Effects<input class="vol" type="range" min="0" max="1" step="0.05" value="${Audio.sfxVolume ?? 0.8}" data-v="sfx" aria-label="Effects volume"></div>
      <div class="set-row">Sound${seg('m', Audio.muted ? '1' : '0', [['0', 'On'], ['1', 'Off']])}</div>
      <div class="set-row">Field guide${guideLink()}</div>
      </div></div>
      <div class="set-foot"><p class="set-note">Some graphics changes need a reload. Less camera shake also softens the flashes of light.${chipShort(Engine.chip || '') ? `<span class="set-chip"><span>Graphics chip:</span> <span>${esc(chipShort(Engine.chip))}</span></span>` : ''}</p><button class="btn primary">Done</button></div>`, 'settings', { dismiss: true });
    // the language changes at once: what is showing is built again in it, and Settings opened over it
    m.querySelector('.lang-set').appendChild(langRow(() => {
      if (this.running || (this.mode !== 'map' && this.mode !== 'title')) return; // (something is being told or fought: it goes on, and what comes next is in the new words)
      if (this.mode === 'map' && this.hud) {
        // (the clock stands as it stood, and the lesson on the screen is said again)
        const stood = this.paused, lesson = this.tutorial.g ? null : this.tutorial.cur?.id;
        this.map.relabel(); this.enterMap();
        if (game.s.lords) resumeLords(this); else { this.paused = stood; this.updateHud(true); if (lesson) this.tutorial.start(lesson); }
      } else this.title();
      this.settings();
    }, 'seg'));
    m.querySelectorAll('.set-col')[1].appendChild(offlineRow(this));
    // one choice of a row: mark it, then do it
    const pick1 = (key, fn) => m.querySelectorAll(`[data-${key}]`).forEach((b) => b.addEventListener('click', () => {
      m.querySelectorAll(`[data-${key}]`).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      fn(b.dataset[key]);
    }));
    pick1('q', (v) => { Engine.setQuality(v); Audio.sfx('click'); });
    pick1('t', (v) => { setTextSize(v); Audio.sfx('click'); });
    pick1('s', (v) => { setShakeMode(v); Audio.sfx('click'); if (v !== 'off') Engine.addShake?.(0.5); });
    pick1('cu', (v) => { setCloseUp(v); Audio.sfx('click'); });
    pick1('h', (v) => { setHaptics(v === '1'); Audio.sfx('click'); Engine.haptic(20); });
    pick1('m', (v) => Audio.setMuted(v === '1'));
    pick1('fs', (v) => { pc?.setFullscreen(v === '1'); Audio.sfx('click'); });
    const unhear = onDesk((w) => { // (F11 and Alt+Enter while this is open)
      if (!m.isConnected) { unhear(); return; }
      m.querySelectorAll('[data-fs]').forEach((x) => { const on = (x.dataset.fs === '1') === w.fullscreen; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
    });
    // the gold fill of a volume slider follows its thumb (--p in .vol, css)
    const fill = (r) => r.style.setProperty('--p', `${Math.round(+r.value * 100)}%`);
    m.querySelectorAll('input.vol').forEach(fill);
    m.querySelector('[data-v=music]').addEventListener('input', (e) => { fill(e.target); Audio.setMusicVolume(+e.target.value); });
    m.querySelector('[data-v=sfx]').addEventListener('input', (e) => { fill(e.target); Audio.setSfxVolume(+e.target.value); Audio.sfx('click'); });
    m.querySelector('.set-foot .btn').addEventListener('click', () => { Audio.sfx('close'); m.close(); });
  }
}

// the one-page field guide (docs/field-guide.pdf): how to play, who beats whom, formations, orders and the duel
const guideLink = () => `<a class="guide-link" href="docs/field-guide${isChinese() ? '-' + currentLang() : ''}.pdf" target="_blank" rel="noopener"><span class="zh">兵法</span>&nbsp;Open PDF</a>`;

export function toggleFullscreen() {
  const pc = globalThis.desktop; // (the PC app: the window itself. The page's own full screen would end with Esc, which is a key of the game)
  if (pc) { pc.setFullscreen(!pc.isFullscreen()); return; }
  const d = document;
  if (!d.fullscreenElement && !d.webkitFullscreenElement) {
    const r = d.documentElement;
    (r.requestFullscreen || r.webkitRequestFullscreen)?.call(r)?.catch?.(() => {});
    try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch (e) { /* unsupported */ }
  } else (d.exitFullscreen || d.webkitExitFullscreen)?.call(d);
}

// Has this player had the Manual lesson (on this device, or in this campaign)?
function manualTaught() {
  if (game.s?.flags?.manual_taught) return true;
  try { return localStorage.getItem('rtk.manualTaught') === '1'; } catch (e) { return false; }
}
