import { choreography } from './performance.js';
import { tr, isChinese } from './lang.js';
import { flourish, petals, piercingWind } from './brushfx.js';
import * as THREE from 'three';
import { Engine, REDUCED_MOTION, closeUpMode } from './engine.js';
import { ArmyMesh, buildGeneral, animateGeneral, makeFlag, flagMaterial, WIND, buildCastle, treeGeos, mat, merge, cone, bakeModel } from './models.js';
import { Lib, VatArmy, VAT_TYPES } from './chars.js';
import { Env, capGlint, groundMaterial, paintedSky, triplanar } from './materials.js';
import { BladeTrail, FX, Projectiles, Weather } from './fx.js';
import { battleBust } from './dialogue.js';
import { Battlefield } from './field.js';
import { buildBackdrop } from './backdrop.js';
import { TROOPS, mult, genStats, LINES, defaultLine } from './troops.js';
export { genStats };
import { skyMaterial, TIMES, grassTexture, bannerTexture, BRUSH } from './textures.js';
import { Audio } from './audio.js';
import { HeroAura, AuraRing, ClassKit } from './aura.js';
import { CLASSES, classEdge, FRAGILE, classBadge, battleLook } from './classes.js';
import { artOf, artName } from './arts.js';
import { musouDrama, clearDrama, MUSOU_OPEN, QUICK_OPEN, BAND_IN, chestY } from './musoudrama.js';
import { musouFinish, finCam, moveCam, FIN_LEAD, QUIET } from './musoufin.js';
import { Naval, waterTroops, shipOf, ROW_GAP, navalPlace } from './naval.js';
import { SUPERS, hitStop, launch, heading, aimSpecial, specialAim, selfMove, strikeSpot, shockDome, crescentWave, dragonSpirit, roarRing, FIELD_X as FX_X, FIELD_Z as FX_Z } from './supers.js';
import { form, formMult, slots, defaultForm, scoutAccuracy } from './formations.js';
import { duelStyle } from './banter.js';
import { voice, exchange, hasOwn } from './voices.js';
import { FACTIONS as REALM } from './data.js';
import { MOVE, BASIC, COUNTER, SPIRIT_MAX, SPIRIT_GAIN, outcome as duelOutcome, WEATHER, WEATHER_PIERCE, comboMult, comboHits, splitHits, signatureOf, swingClip, HIT_CLIPS, pickVariant, duelAI as duelPick, handHTML, EFFECTS as SIG_EFFECTS, RIDE_TECH, SIG_RIDE, rideString, techClip, weaponFam } from './duel.js';
import { auraColor } from './hanchar.js';
import { portrait } from './portraits.js';
import { gearDots, gearGlow, gearPlate } from './gear.js';
import { flawlessRite, unhurt, wound } from './flawless.js';
import { CMD, portraitHTML, wireCommand, toggleCommand, closeCommand, closeCommands, commandTick, commandHolds, commandKey, showCommand, mayCommand } from './command.js';
const _aimV = new THREE.Vector3();
import { clamp, lerp, rand, pick, chance, angleLerp, smoothstep, makeNoise2D, el, esc, shade, SVG } from './util.js';
const RULERS = new Set(Object.values(REALM).map((f) => f.ruler)); // (in a match without lords, such a one still serves nobody)
import { PlanView, orderPlan, orderOutlook, planBox } from './plan.js';
import { HUNGER_MORALE } from './economy.js';
import { applyBattleHUD, applyVersusHUD } from './hudlayout.js';
import { keysOn, keyHeld, keyName } from './keys.js';
import { PLAYER_KEYS, keyIndex, keyIs } from './battlekeys.js';
import { coopMarkup, wireCoop, refreshCoop, updateCoop, coopKey, coopDeny, coopWho, COOP_SIDE } from './coop.js';
import { versusState, versusMarkup, wireVersus, disposeVersus, refreshVersus, updateVersus, versusHold, versusKey, setTurn, vsDare, vsDareOff, vsDuelPads, vsTeam } from './versus.js';
import { PathMark, shapePath, makeWalk, pointAt, headingAt } from './pathdraw.js';

const DEPLOY_X = 46; // the front line of each side forms up this far from the centre line
const BATTLE_TIME = 180;
const FIELD_CAP = 150; // most soldiers one side puts on the field; bigger hosts are scaled down (each man stands for several)
const BOX_PAD = 12; // how far past its box (made once a frame) a man may be by the time someone searches it: a thrown man in a slow frame
const HOLD_AHEAD = 3; // an army on Hold (or falling back) meets foes this far in front of its first rank and no further (heldBy)
const AGGRO = 16; // how close a foe must come before men on the march break ranks and go for him
// A side fields up to three armies. Each is one troop type under its own orders and forms up in a line:
// front, middle or rear. On the march a line never passes the line ahead of it, so shields screen archers.
export { LINES, defaultLine };
// The armies a side brings: its own list, or (older callers) one army of the commander's troop type.
export const corpsSpec = (sd) => {
  const list = (sd.corps?.length ? sd.corps : [{ type: sd.type, troops: sd.troops, over: sd.over }]).filter((c) => c.troops > 0);
  return list.length ? list.slice(0, 3) : [{ type: sd.corps?.[0]?.type || sd.type || 'spear', troops: 0 }];
};
// The most men one army fields: 100, or fewer of the great beasts. A Versus handicap raises it (`over`, a factor).
const corpsCap = (c) => Math.round((TROOPS[c.type]?.maxCount || 100) * (c.over > 1 ? c.over : 1));

export const ORDERS = [
  { id: 'advance', zh: '前進', name: 'Advance', desc: 'Engage the nearest foes' },
  { id: 'charge', zh: '突擊', name: 'Charge', desc: 'Rush the enemy officer' },
  { id: 'flank', zh: '迂迴', name: 'Flank', desc: 'Wings circle wide to strike the rear; riders hunt a weak officer' },
  { id: 'hold', zh: '待機', name: 'Hold', desc: 'Keep formation, defend' },
  { id: 'retreat', zh: '後退', name: 'Fall Back', desc: 'Pull back and guard officer' },
];
// Orders form a cycle like formations do: Charge overruns an Advance (and cuts down troops falling back),
// a braced Hold breaks a Charge, an Advance envelops a static Hold. Fall Back pulls the troops in around
// the officer and lets morale recover, but they hit back weakly and a Charge runs them down. Changing orders takes a few seconds to pass down the ranks.
// Flank splits the army: the centre pins the enemy while both wings circle wide and fall on the rear, where
// blows land far harder and break morale. It ruins a static Hold, but a Charge smashes the thinned centre.
export const ORDER_FX = {
  advance: { atk: 1, def: 1, beats: [] },
  charge: { atk: 1.2, def: 0.95, beats: ['advance', 'retreat', 'flank'] },
  flank: { atk: 1, def: 0.95, beats: ['hold'] },
  hold: { atk: 1, def: 1.45, beats: ['charge'] },
  retreat: { atk: 0.45, def: 0.9, beats: [] },
};
export const ORDER_COUNTER = { advance: 'charge', charge: 'hold', hold: 'flank', retreat: 'charge', flank: 'charge' };
// damage multiplier for an army under order o hitting one under eo. Advance's edge over Hold is positional
// (a static block gets surrounded), so it needs no bonus here; Hold's braced spears need a big one.
const ORDER_EDGE = {
  charge: { advance: 1.55, retreat: 1.6, hold: 0.65, flank: 1.45 },
  advance: { charge: 0.75 },
  hold: { charge: 1.6 },
};
export const orderMult = (o, eo) => ORDER_EDGE[o]?.[eo] ?? 1;
const ORDER_CD = 5;
const RETREAT_T = 8, RETREAT_CD = 20; // Fall Back is a short regroup, then the troops brace (Hold)
const ordName = (o) => ORDERS.find((x) => x.id === o);
// what an army's badge says it is doing: its order, or 行軍 (on the march) while it walks a drawn path
const orderLabel = c => c.path ? 'Manual' : ordName(c.order).name;
// turn `yaw` toward `to` by at most `max` radians (men in the press cannot spin on the spot)
const turnTo = (yaw, to, max) => { const d = ((((to - yaw + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI; return yaw + clamp(d, -max, max); };
// An army faces the enemy's main body and can only wheel slowly, so whoever gets round it strikes men
// who are looking the other way: a blow from the side or from behind finds no shield.
// [front, flank, rear] damage multipliers, and the morale an army loses for each man cut down that way.
const FLANK_DMG = [1, 1.3, 1.7];
const FLANK_SHOCK = [0, 0.3, 1];
const MORALE_HIT = 0.034; // morale lost per man cut down from behind in an army of 60 (a third of that from the side)
const TROOP_VS_GEN = 0.5; // a soldier's blow on an officer, against the same blow on another soldier
const MOB_CAP = 0.05; // the most a crowd of soldiers can take off an officer in one second, as a share of his full health
const GUARD = 0.45; // ...and while his own men still stand around him most of those blows never reach him
// The press round an officer. Only as many men as can stand shoulder to shoulder round him fight him (the ring);
// men whose weapons reach over the front rank (spears, lances) make a second row; the rest fight his guards or
// stand in their ranks a step behind, and step up as places fall empty.
const RING_GAP = 0.18; // clear ground between an officer and the men closing with him
const RING_ELBOW = 0.08; // room each man in the ring needs either side of him
const RING_NEAR = 7; // how close a man comes before he looks for a place in the ring
// How many of an army's men may go for the other side's officer at once, as a share of its men in the fight.
// While his own men still stand, an officer is one target among many: the men nearest him close in (enough to
// fill the ring round him and a circle behind it) and the rest fight his men. A Charge sends a bigger party at
// him, and a badly wounded officer draws more. No army ever sends most of its men at him unless the battle
// earns it (see allOutOn): a story battle that asks for it, an officer with no army left, or a peerless one.
const ON_GEN = 0.3, ON_GEN_CHARGE = 0.35, ON_GEN_HURT = 0.1, ON_GEN_MIN = 3, ON_GEN_FRAGILE = 0.12;
const FOE_SHARED = 14; // how much further off an enemy army seems when another of ours is already fighting it
// Walking a drawn path, a man turns on a foe only this close (he fights what blocks him, not what he passes),
// and the army stops walking while more than PATH_BUSY of its men are fighting.
const PATH_REACH = 4, PATH_BUSY = 0.3;
// A man on a path fights a foe who stands in his way: one within PATH_REACH and ahead of him along the road
// (PATH_AHEAD: the cosine of the widest angle off it). A foe beside or behind him he fights only when the man is
// right on him (PATH_CONTACT), so a path can lead an army out of a fight and its rear still turns on a pursuer.
// Given to an army that is in contact, the path opens with a run (PATH_BREAK times the marching pace for
// PATH_BREAK_T seconds) in which the men turn their backs on everything behind them to get clear.
const PATH_AHEAD = 0.2, PATH_CONTACT = 2.2, PATH_BREAK = 1.3, PATH_BREAK_T = 3;
const DRAW_SLOW = 0.25; // the battle's pace while a finger is drawing a path (multiplayer only: single player pauses)
const DRAW_PICK = 38; // how close (screen px) a finger must come to one of an army's men to pick that army
// Officers who can beat an army on their own: the enemy throws everything at them, because nothing less stops them.
export const PEERLESS = new Set(['lubu']);
const GEN_FLANK_DMG = [1, 1.12, 1.3]; // a blow on an officer from his side or from behind (he faces whoever he is fighting)
const RING_DMG = 1.1; // a blow from a man with a place in the ring, against the same blow in a loose scrum
const WHIRL_DMG = 0.4, TRAMPLE_DMG = 0.4; // an officer's break-out against his ordinary sweep: it throws men about more than it kills
const GEN_SWEEP = 2; // men an officer's swing can reach (one more for the mightiest)
const genVsTroop = (war) => clamp(0.35 + (war - 60) / 100, 0.3, 0.8); // how hard it lands on them: the great warriors cut a man down in one blow
const GEN_VS_GEN = 0.55; // officers trading blows in the press wear each other down slowly: the duel is where they settle it
// A special may cut down only so many men; the rest it throws are bowled over and get up again.
const AWAKE_MARK = '<b class="bh-awake zh" title="Awakened">覺</b>'; // beside an awakened officer's name on the battle bar
const AWAKE_ART = { dmg: 1.1, kills: 1.2 }; // the true form of an art (an awakened officer's): damage and kill budget
const specialKills = (gs) => clamp(Math.round(16 + (gs.war - 60) / 4 + (gs.int - 60) / 8), 14, 30);
// A musou is the answer to being hemmed in: the more of them press round the caster when it fires, the more it
// may cut down (CROWD_KILLS more per man within CROWD_R), and it opens with a burst that throws back everyone
// pressing him (radius grows with the crowd, BURST_R). An army that loses TIDE_ROUT of its men to one move,
// cut down or thrown, breaks and runs for a moment: that is how one officer turns a fight he was losing.
const CROWD_R = 10, CROWD_KILLS = 0.2, CROWD_MIN = 8;
const BURST_R = [6, 11];
const TIDE_ROUT = 0.4, TIDE_T = 4;
// Officer classes (js/classes.js): what each aura does for the men inside it, and how each kind of officer fights.
const AURA = {
  rider: { speed: 1.18, atk: 1.1, mom: 1.8 }, // move faster, hit harder, gather a charge's momentum sooner
  armor: { taken: 0.86, flank: 0.4, block: 0.25, speed: 0.92 }, // take less harm, turn a quarter of the arrows on their shields, lose little nerve to a flank; they keep a slower, locked step
  archer: { crit: 0.33, critX: 1.8 }, // a third of their blows land as critical hits
  mage: { slow: 0.66, weak: 0.78, slowIron: 0.55, weakIron: 0.65 }, // (on the enemy) slowed, and their blows softened; an Ironclad's men most of all
  commander: { atk: 1.06, taken: 0.95, regen: 0.05, cap: 0.12, rout: 0.1 }, // steadier, recover faster, break later
};
// Each class's own way of fighting (its technique, js/classes.js `move`):
const LANCE_CD = 7, LANCE_MIN = 5, LANCE_MAX = 16, LANCE_DMG = 0.7, LANCE_GEN = 1.5; // a Rider's Lance Charge: when, how far, how hard on men and on an officer
const BASH_CD = 6, BASH_R = 4.4, BASH_ARC = 0.35, BASH_STUN = 1.3; // an Ironclad's Shield Bash: how often, how far, how wide (cos of the half angle), how long they lie
const SHIELD_BLOCK = 0.4; // arrows an Ironclad turns on his own shield (from in front)
const PIERCE_EVERY = 3, PIERCE_MEN = 5, PIERCE_POW = 2, PIERCE_W = 0.9; // an Archer's Piercing Shot: every third shot, through so many men
const RALLY_CD = 20, RALLY_MORALE = 1.0; // a Commander's Rally Call: how often, and the nerve it gives back
// a '#rrggbb' class colour as an [r, g, b] list for the particle effects, brightened by k
const hex3 = (c, k = 1) => { const n = parseInt(String(c).slice(1), 16); return [((n >> 16) & 255) / 255 * k, ((n >> 8) & 255) / 255 * k, (n & 255) / 255 * k]; };
const MAGE_CHANT = 3; // a Strategist's gauge fills this much faster with time
const MAGE_BACK = 14, ARCHER_BACK = 9; // how far behind his own men each of them stands
const MAGE_FLEE = 7, ARCHER_KITE = 4.5; // how close a foe comes before the one runs and the other steps back
const ARCHER_RANGE = 22, ARCHER_CD = 1.1, ARCHER_POW = 0.9;
const ARMOR_MOB = 0.85; // a crowd's blows wear an Ironclad down this much slower
const SPELL_R = 15, SPELL_KILLS = [1.35, 2.6]; // a Strategist's great spell: its radius, and how many more it may cut down (more of an Ironclad's men: sorcery goes through armour)
const CHANT_LOSS = [1.2, 5]; // gauge a Strategist loses to a soldier's blow and to an officer's
const MUSOU_RATE = 0.5, MUSOU_KILL = 0.35; // how fast the gauge fills with time (scaled by INT) and with each foe cut down
const CHARGE_SHOCK = 0.9; // extra damage of a mounted blow struck at full momentum (a quarter of it against braced fronts)
const SHIELD_OPEN = 1.8; // arrows that reach a shield army from the side or rear undo its cover
const TROOP_DMG = 0.42; // soldiers wear each other down slowly enough for manoeuvres to matter
const BOARD_ATK = 0.78; // a boarder's blows on the defenders' own deck (js/naval.js)
const TOWER_SHOT = 1.2; // archers and Taoists on their own tower ship (js/naval.js) shoot down from its storeys
const ENDURE_GEN = 0.25; // share of the damage an escaping officer takes (smoke and dark: see dealDamage); cfg.endure.gen overrides it
const ROUT_AT = 0.58, ROUT_T = 6.5; // morale below which the ranks break, and how long they run
const DUEL_SCORN = [
  'Single combat? Count my banners first, {n}!',
  'Ha! Why should I duel a man I can simply bury?',
  'A beaten general begs for a duel. Come through my army if you want me!',
  'My soldiers will answer for me, {n}.',
  'You have no army left, so you offer me your neck? Keep it a little longer.',
  'Ha ha ha! Is this how {n} hopes to turn the day?',
];
const DARE_CD = 30; // seconds before the same officer may call for single combat again
const VS_DARE_MS = 7000; // Versus: how long a challenge waits for the other player's answer (then it counts as refused)
const VS_DUEL_T = 5; // Versus: seconds both players have to choose a duel move
const VS_DUEL_IDLE = 3; // Versus: a duel in which both hold back this many times running is called off
export const SWAP_CD = 15; // Versus teams: seconds before a side may call in another officer again
// Versus on flooded ground (cfg.mire): everything wades, and horses most of all
export const MIRE = { foot: 0.88, mount: 0.7 };
// An officer's figure leaving the field: free its meshes, and the bone texture each skinned part of it holds
// (three.js keeps one per skeleton, and frees it only when asked).
const freeRig = (root) => root.traverse((o) => {
  if (o.isMesh && o.geometry && o.geometry.type !== 'PlaneGeometry') o.geometry.dispose();
  if (o.isSkinnedMesh) o.skeleton?.dispose();
  if (o.isInstancedMesh && o.geometry.hasAttribute('aVat')) { o.dispose(); o.material.dispose(); o.customDepthMaterial?.dispose(); }
});

const SPECIAL_COL = {
  sweep: [0.4, 1, 0.55], pierce: [1, 0.35, 0.25], fire: [1, 0.55, 0.15], lightning: [0.6, 0.8, 1], arrows: [1, 0.9, 0.5],
  tornado: [0.7, 1, 0.85], quake: [1, 0.7, 0.35], rally: [1, 0.85, 0.3], dragon: [0.45, 0.8, 1], stampede: [1, 0.6, 0.3],
};

class Grid {
  constructor() {
    this.cs = 3;
    this.w = Math.ceil((FX_X * 2 + 40) / this.cs);
    this.h = Math.ceil((FX_Z * 2 + 40) / this.cs);
    this.cells = Array.from({ length: this.w * this.h }, () => []);
    this.used = [];
  }
  key(x, z) {
    const ix = clamp(Math.floor((x + FX_X + 20) / this.cs), 0, this.w - 1);
    const iz = clamp(Math.floor((z + FX_Z + 20) / this.cs), 0, this.h - 1);
    return iz * this.w + ix;
  }
  clear() {
    for (const k of this.used) this.cells[k].length = 0;
    this.used.length = 0;
  }
  add(u) {
    const k = this.key(u.x, u.z);
    if (this.cells[k].length === 0) this.used.push(k);
    this.cells[k].push(u);
  }
  query(x, z, r, fn) {
    const cs = this.cs;
    const x0 = clamp(Math.floor((x - r + FX_X + 20) / cs), 0, this.w - 1), x1 = clamp(Math.floor((x + r + FX_X + 20) / cs), 0, this.w - 1);
    const z0 = clamp(Math.floor((z - r + FX_Z + 20) / cs), 0, this.h - 1), z1 = clamp(Math.floor((z + r + FX_Z + 20) / cs), 0, this.h - 1);
    for (let iz = z0; iz <= z1; iz++) for (let ix = x0; ix <= x1; ix++) {
      const c = this.cells[iz * this.w + ix];
      for (let i = 0; i < c.length; i++) fn(c[i]);
    }
  }
}

// the duel's moves, outcomes, combos, spirit and signature moves: js/duel.js

const _EAR = new THREE.Vector3(), _EARF = new THREE.Vector3();
// Opening and follow-through. The effects script still decides where and when hits land.
export function artMotion(gen, weapon) {
  const kind = gen.special?.kind;
  const pair = (a, b) => [techClip(weapon, a), techClip(weapon, b)];
  const cast = 'Ranged_Magic_Spellcasting', send = 'Ranged_Magic_Shoot', raise = 'Ranged_Magic_Raise';
  if (weapon === 'bow') return ['Ranged_Bow_Release', 'Ranged_Bow_Release'];
  const personal = choreography(gen.id, weapon, techClip);
  if (personal) return personal;
  if (gen.id === 'lubu') return pair('spin', 'chop');
  if (gen.id === 'guanyu') return pair('sweep', 'chop');
  if (gen.id === 'zhangfei') return pair('chop', 'spin');
  switch (kind) {
    case 'rally': return [raise, 'Cheering'];
    case 'fire': return [cast, send];
    case 'lightning': return [raise, cast];
    case 'arrows': return [raise, send];
    case 'tornado': return [cast, raise];
    case 'quake': return pair('chop', 'sweep');
    case 'pierce': return pair('stab', 'sweep');
    case 'stampede': return pair('sweep', 'stab');
    case 'dragon': return pair('stab', 'spin');
    default: return pair('spin', 'sweep');
  }
}

export class BattleScene {
  constructor(uiRoot) {
    this.uiRoot = uiRoot;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.5, 3000);
    this.grid = new Grid();
    this.scanned = 0; // enemy men looked at by searches for a foe (tools/battle-start-check.mjs counts them a frame)
    this.noise = makeNoise2D(5);
    this.build();
  }

  build() {
    const s = this.scene;
    s.environment = Engine.envMap;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyMaterial(TIMES.day));
    this.sky.renderOrder = -1;
    s.add(this.sky);
    this.hemi = new THREE.HemisphereLight(0xbcd4ff, 0x6a5a40, 1.0);
    s.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    const sc = this.sun.shadow.camera;
    sc.left = -115; sc.right = 115; sc.top = 84; sc.bottom = -84; sc.near = 1; sc.far = 380;
    this.sun.shadow.mapSize.set(Engine.q.shadowSize, Engine.q.shadowSize);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;
    s.add(this.sun, this.sun.target);
    s.fog = new THREE.Fog(0xb9cbdc, 120, 900);
    // ground
    const gtex = grassTexture();
    gtex.repeat.set(60, 60);
    const gmat = new THREE.MeshStandardMaterial({ map: gtex, roughness: 0.95, metalness: 0 });
    gmat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed,1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWP;
        float bh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float bn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(bh(i),bh(i+vec2(1,0)),f.x), mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x), f.y); }
        float bf(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<4;i++){ s+=a*bn(p); p*=2.1; a*=0.5;} return s; }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        float pa = bf(vWP.xz * 0.035);
        float dirt = smoothstep(0.55, 0.72, pa);
        float lush = smoothstep(0.45, 0.25, bf(vWP.xz * 0.02 + 7.0));
        float path = 1.0 - smoothstep(2.5, 6.0, abs(vWP.z - sin(vWP.x * 0.03) * 6.0));
        vec3 dirtC = vec3(0.42, 0.34, 0.24) * (0.8 + 0.4 * bn(vWP.xz * 0.8));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.8, 1.05, 0.75), lush);
        diffuseColor.rgb = mix(diffuseColor.rgb, dirtC, max(dirt * 0.85, path * 0.7));
        diffuseColor.rgb *= 0.85 + 0.3 * bf(vWP.xz * 0.12);`);
    };
    // the worn-ground map is laid into the ground's own shader when it can be (no second sheet to draw)
    this.field = new Battlefield(s, FX_X + 24, FX_Z + 14, !Env.ready);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400, 1, 1), Env.ready ? groundMaterial(this.field.wear) : gmat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    s.add(ground);
    this.ground = ground;
    this.buildScenery();
    this.fx = new FX(s);
    this.fx.field = this.field;
    this.buildFxKeep();
    this.proj = new Projectiles(s, 500);
    // general aura rings
    this.auraTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,0.0)');
      gr.addColorStop(0.6, 'rgba(255,255,255,0.25)');
      gr.addColorStop(0.85, 'rgba(255,255,255,0.9)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
  }

  // Every effect makes a fresh material and disposes it when it fades. With nothing else holding its shader, the
  // renderer deletes it, so the next blow of that kind compiled it again: a hitch on a phone each time. A hidden
  // copy of each kind stays in the scene for good: Engine.warm compiles them before a battle shows, and they keep
  // those shaders alive for every effect after. (They are never drawn and never disposed.)
  buildFxKeep() {
    const keep = this.fxKeep = new THREE.Group();
    keep.name = 'fxKeep';
    keep.visible = false;
    this.scene.add(keep);
    const fx = this.fx, n0 = fx.items.length;
    fx.slash(0, -50, 0, 0);
    fx.ring(0, 0, 0.5, 1);
    fx.pillar(0, 0);
    fx.streak(0, -50, 0, 1, -50, 1);
    fx.arrowTrail(0, 0, 2, 2);
    fx.guardArc(0, -50, 0, 1).shatter();
    for (const it of fx.items.splice(n0)) { this.scene.remove(it.obj); keep.add(it.obj); }
    // the lightning bolt's segments (made here: fx.lightning also scorches the ground and throws sparks)
    keep.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 4), new THREE.MeshBasicMaterial({ color: 0xaad4ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
  }

  buildScenery() {
    const s = this.scene;
    const tg = treeGeos();
    const N = Env.trees.PineTree_1 ? ({ high: 420, medium: 260, low: 140 }[Engine.qualityName] || 260) : 520;
    const QT = Env.trees;
    const useQ = !!(QT.PineTree_1 && QT.CommonTree_1);
    const qgeo = (k) => { const m = bakeModel(QT[k]); return m.geometry; };
    const qmat = useQ ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }) : null;
    const pine = useQ ? new THREE.InstancedMesh(qgeo('PineTree_1'), qmat, N) : new THREE.InstancedMesh(tg.pine, mat('#ffffff', { r: 0.9 }), N);
    const broad = useQ ? new THREE.InstancedMesh(qgeo('CommonTree_1'), qmat, N) : new THREE.InstancedMesh(tg.broad, mat('#ffffff', { r: 0.85, flat: true }), N);
    const trunk = new THREE.InstancedMesh(tg.trunk, mat('#4a3523', { r: 0.9 }), useQ ? 1 : N * 2);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
    let pi = 0, bi = 0, ti = 0;
    const trees = this._trees = [];
    for (let i = 0; i < N * 2; i++) {
      let x, z;
      const r = Math.random();
      if (r < 0.55) { x = rand(-300, 300); z = rand(-240, -FX_Z - 14); }
      else if (r < 0.8) { x = rand(FX_X + 18, 300) * (Math.random() < 0.5 ? 1 : -1); z = rand(-FX_Z - 14, FX_Z + 30); }
      else { x = rand(-300, 300); z = rand(FX_Z + 60, 260); }
      if (this.noise(x * 0.02, z * 0.02) < -0.15 && Math.random() < 0.7) continue;
      const scale = useQ ? rand(2.2, 3.6) : rand(1.4, 2.6);
      q.setFromAxisAngle(v.set(0, 1, 0), rand(0, 6.28));
      m4.compose(v.set(x, 0, z), q, sc.set(scale, scale * rand(0.9, 1.3), scale));
      const isPine = Math.random() < 0.5;
      const tint = useQ ? c.setHSL(rand(0.1, 0.3), rand(0.05, 0.3), rand(0.72, 0.92)) : null;
      let slot = null;
      if (isPine && pi < N) {
        slot = [pine, pi];
        pine.setMatrixAt(pi, m4);
        pine.setColorAt(pi++, useQ ? tint : c.setHSL(rand(0.27, 0.33), rand(0.35, 0.5), rand(0.16, 0.24)));
      } else if (bi < N) {
        slot = [broad, bi];
        broad.setMatrixAt(bi, m4);
        broad.setColorAt(bi++, useQ ? tint : c.setHSL(rand(0.2, 0.3), rand(0.4, 0.55), rand(0.22, 0.32)));
      } else continue;
      trees.push({ x, z, m: m4.clone(), mesh: slot[0], i: slot[1], trunk: !useQ && ti < N * 2 ? ti : -1, roll: Math.random() });
      if (!useQ && ti < N * 2) trunk.setMatrixAt(ti++, m4);
    }
    pine.count = pi; broad.count = bi; trunk.count = ti;
    this._trunks = trunk;
    for (const m of [pine, broad, trunk]) { m.castShadow = true; m.receiveShadow = true; s.add(m); }
    // rocks
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rocks = new THREE.InstancedMesh(rockGeo, mat('#8a857c', { r: 0.95, flat: true }), 90);
    for (let i = 0; i < 90; i++) {
      const x = rand(-FX_X - 60, FX_X + 60), z = Math.random() < 0.6 ? rand(-FX_Z - 30, -FX_Z - 6) : rand(FX_Z + 8, FX_Z + 40);
      const scl = rand(0.4, 2.2);
      q.setFromEuler(new THREE.Euler(rand(0, 3), rand(0, 3), rand(0, 3)));
      m4.compose(v.set(x, scl * 0.3, z), q, sc.set(scl, scl * rand(0.5, 1), scl));
      rocks.setMatrixAt(i, m4);
      trees.push({ x, z, m: m4.clone(), mesh: rocks, i, trunk: -1, roll: Math.random() });
    }
    rocks.castShadow = true;
    rocks.receiveShadow = true;
    s.add(rocks);
    // grass tufts
    // (a blade narrower than a pixel is drawn wider and as much fainter, as the arms on the ground are: js/field.js.
    // The whole field twinkled when the camera moved. aOff: how far each corner stands from its blade's middle line.)
    const blades = (w) => merge([cone(0.05 * w, 0.32, 3, [0, 0.16, 0], [0.25, 0, 0.1]), cone(0.04 * w, 0.26, 3, [0.07, 0.13, 0.03], [-0.2, 0, -0.3]), cone(0.04 * w, 0.24, 3, [-0.06, 0.12, -0.04], [0.1, 0, 0.35])]);
    const tuftGeo = blades(1), line = blades(1e-6).attributes.position.array;
    tuftGeo.setAttribute('aOff', new THREE.BufferAttribute(tuftGeo.attributes.position.array.map((x, i) => x - line[i]), 3));
    const least = Engine.q.samples && !Engine.tileShy ? 2 : 2.8; // (pixels: with one sample a pixel nothing smooths a blade's edge)
    const tuftMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true });
    tuftMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND; sh.uniforms.uTall = this.field.tall;
      sh.vertexShader = 'uniform float uWind, uTall; attribute vec3 aOff; varying float vCover;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 ip = instanceMatrix * vec4(0.0,0.0,0.0,1.0);
        float sway = sin(uWind * 2.5 + ip.x * 0.3 + ip.z * 0.2) * 0.25 * position.y;
        transformed.x += sway; transformed.z += sway * 0.4;
        float pixel = 2.0 * max(0.1, -(viewMatrix * modelMatrix * ip).z) / (projectionMatrix[1][1] * uTall);
        float wider = max(1.0, ${(least / 2).toFixed(3)} * pixel / (0.045 * length(instanceMatrix[0].xyz)));
        transformed += aOff * (wider - 1.0); vCover = 1.0 / wider;`);
      sh.fragmentShader = 'varying float vCover;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vCover;');
    };
    tuftMat.customProgramCacheKey = () => 'tuft' + least;
    const TN = Engine.qualityName === 'low' ? 2200 : 8000;
    const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, TN);
    for (let i = 0; i < TN; i++) {
      const x = rand(-FX_X - 30, FX_X + 30), z = rand(-FX_Z - 12, FX_Z + 12);
      const scl = rand(0.6, 1.6);
      q.setFromAxisAngle(v.set(rand(-0.3, 0.3), 1, rand(-0.3, 0.3)).normalize(), rand(0, 6));
      m4.compose(v.set(x, 0, z), q, sc.set(scl, scl * rand(0.7, 1.5), scl));
      tufts.setMatrixAt(i, m4);
      tufts.setColorAt(i, c.setHSL(rand(0.2, 0.27), rand(0.3, 0.45), rand(0.22, 0.34)));
    }
    tufts.receiveShadow = true;
    tufts.renderOrder = -0.45; // (over what lies on the ground, under all else that is seen through)
    s.add(tufts);
    this._tufts = tufts;
    // distant mountains
    const mg = new THREE.ConeGeometry(1, 1, 7, 1);
    const mm = new THREE.InstancedMesh(mg, mat('#5d6a6e', { r: 1, flat: true }), 40);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const R = rand(650, 900);
      const h = rand(80, 220);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand(0, 6));
      m4.compose(v.set(Math.cos(a) * R, h / 2 - 5, Math.sin(a) * R - 100), q, sc.set(rand(120, 260), h, rand(120, 260)));
      mm.setMatrixAt(i, m4);
    }
    s.add(mm);
    // siege wall placeholder group
    this.siegeGroup = new THREE.Group();
    s.add(this.siegeGroup);
  }

  setTime(name) {
    const p = TIMES[name] || TIMES.day;
    this.timePreset = p;
    // painted sky + HDRI lighting when environment assets are loaded
    if (this.painted) { this.scene.remove(this.painted); this.painted.geometry.dispose(); this.painted.material.dispose(); this.painted = null; }
    const skyTex = Env.ready && (name === 'day' ? Env.sky.day : name === 'dawn' || name === 'dusk' ? Env.sky.morning : null);
    this.sky.visible = !skyTex;
    if (skyTex) {
      this.painted = paintedSky(skyTex, p.sunDir);
      if (name === 'dusk') this.painted.material.color.set('#ffb48a');
      this.scene.add(this.painted);
    }
    if (Env.ready) {
      this.scene.environment = name === 'storm' || name === 'night' ? Env.hdr.overcast : name === 'day' ? Env.hdr.day : Env.hdr.golden || Env.hdr.day;
      this.scene.environmentIntensity = p.env ?? 0.3;
    }
    const u = this.sky.material.uniforms;
    u.uTop.value.set(p.top); u.uHorizon.value.set(p.horizon); u.uBottom.value.set(p.bottom);
    u.uSun.value.set(p.sunColor); u.uSunDir.value.set(...p.sunDir).normalize(); u.uCloud.value.set(p.cloud); u.uCover.value = p.cover;
    this.sun.color.set(p.sun);
    this.sun.intensity = p.sunI;
    const d = new THREE.Vector3(...p.sunDir).normalize();
    (this._sunDir ||= new THREE.Vector3()).copy(d);
    this.sun.position.copy(d).multiplyScalar(150);
    this.sun.target.position.set(0, 0, 0);
    this.hemi.color.set(p.hemiSky);
    this.hemi.groundColor.set(p.hemiGround);
    this.hemi.intensity = p.hemiI * (Env.ready ? 0.6 : 1);
    if (Env.ready) this.sun.intensity = p.sunI * 0.85;
    this.scene.fog.color.set(p.fog);
    this.fx.smoke.air = p.air || null;
    // Separate the blue and red ranks from earth tones in shade, even on low graphics.
    if (!this.edgeLight) {
      this.edgeLight = new THREE.DirectionalLight();
      this.scene.add(this.edgeLight);
    }
    this.edgeLight.position.set(-d.x, .36, -Math.abs(d.z)-.5);
    this.edgeLight.color.set(name === 'night' || name === 'storm' ? 0xabcfff : 0xffdeb2);
    this.edgeLight.intensity = Math.min(.86, .21 * p.sunI + .22);
    Engine.renderer.toneMappingExposure = p.exposure;
  }

  // ---------------- battle setup ----------------
  start(cfg) {
    if (cfg.versus) cfg = { ...cfg, manual: false, allowRetreat: false };
    this.cfg = cfg;
    this.result = null;
    this.mode = 'intro';
    this.time = 0;
    this.poseTime = 0;
    // an escape (cfg.endure = { side, secs }): the clock is the way out, and the side that lasts it wins
    this.timeLeft = cfg.endure?.secs ?? BATTLE_TIME;
    this.kos = [0, 0];
    this.feats = { arts: [0, 0], artKO: false, duel: null }; // (what the career's badges ask of a battle: js/career.js noteBattle)
    this.musouActive = null;
    // each side's Musou pressed while another move was playing (answered when it ends): the seconds the wish still
    // holds, counted in frames like the move it waits for (a slow phone must not let it lapse), and who pressed first
    this._musouWant = [0, 0];
    this._musouSeen = new Set();
    this._musouOrd = [0, 0];
    this.events = [];
    this.realEvents = [];
    this.rite = null; // the flawless banner is up: this takes it away (js/flawless.js)
    this.slowmo = 0;
    this.speedUp = false;
    this._musouSignalled = false;
    this._losingSignalled = false;
    this._spiritSignalled = false;
    this._climax = false;
    Engine.timeScale = 1;
    this.setTime(cfg.time || 'day');
    // weather: rain (with lightning) under storm skies, or whatever the season brings
    this.weather?.dispose();
    this.weather = new Weather(this.scene, cfg.weather || (cfg.time === 'storm' ? 'rain' : null));
    this._boltT = rand(5, 10);
    this.air?.dispose();
    this.air = !this.weather.kind && Engine.qualityName !== 'low' ? new Weather(this.scene, 'motes') : null;
    this._clashed = false;
    // per-battle caches and flags must not leak from the previous battle
    this._ordBox = this._rtBtn = this._hv = null;
    this._queuedShown = null;
    this._safe = null;
    this._camIn = {};
    this._aloneT = 0; // (lastTwo: one duel for the last two, in every battle)
    // said once a battle, or not again for a while by the battle's clock, which starts over
    this._boarded = this._rammed = this._fireLoosed = this._chainMsg = false;
    this._boardSay = this._ramMsg = this._fireMsg = this._critT = undefined;
    this._introMsg = false;
    this.superCam = null;
    this._revealUp = false;
    this._sayQ = [];
    this._talk = null;
    this._quietUntil = 0;
    this.fx.clear();
    this.proj.clear();
    this.field.reset();
    this.contactSound = false;
    this.battleDust = 0; this._blows = 0; this._heatT = 0;
    // a host too big for the field is scaled down evenly on both sides; the result is scaled back up
    // a battle on the water (js/naval.js): ships under every army, horsemen on foot. Not for a duel alone or a siege.
    this.naval?.dispose();
    this.naval = null;
    this.navalCfg = cfg.naval && !cfg.duelOnly && !cfg.siege ? (cfg.naval === true ? {} : cfg.naval) : null;
    const fielded = (sd) => corpsSpec(sd).reduce((n, c) => n + Math.min(c.troops, corpsCap(c)), 0);
    this.manScale = Math.min(1, FIELD_CAP / Math.max(1, ...cfg.sides.map(fielded)));
    this.armies = cfg.sides.map((sd, side) => this.makeArmy(sd, side));
    for (const a of this.armies) battleBust(a.gen);
    this.armies[0].enemy = this.armies[1];
    this.armies[1].enemy = this.armies[0];
    for (const a of this.armies) { this.measureSide(a); for (const c of a.corps) this.measure(c); }
    for (const a of this.armies) { this.measureSide(a); for (const c of a.corps) c.foe = this.pickFoe(c); }
    if (this.navalCfg) {
      this.naval = new Naval(this, this.navalCfg);
      this.naval.launch(this.armies);
      // the north off its land: weaker blows; a river-born side keeps its strength
      for (const a of this.armies) { a.sick = this.navalCfg.sick?.[a.side] || 0; if (a.sick) a.power *= 1 - a.sick; }
      this.drowned = 0;
    }
    // on the water there is no ground: no grass, no worn earth (the river covers the field)
    this.ground.visible = this._tufts.visible = !this.naval;
    if (this.field.layer) this.field.layer.visible = !this.naval;
    this.sel = null; // which of the player's armies the order buttons speak to (null = all of them)
    // drawn paths (js/pathdraw.js): draw mode, the stroke under the finger, and every band on the ground
    for (const m of this.pathMarks || []) m.dispose();
    this.pathMarks = [];
    this.drawMode = false;
    this.coachHold = false;
    this.stroke = null;
    // Manual mode pauses the battle only in single player. In multiplayer (cfg.multiplayer, not in the game yet)
    // the other player's clock cannot be stopped, so Manual works without a pause, as it first did.
    // Versus (cfg.versus, js/versus.js): a second player leads side 1 from a pad of their own. Orders go out at once
    // (no plan card, no stopped clock), the camera is the director's, and there is no Manual, Withdraw or duel.
    this.versus = !!cfg.versus;
    this.multiplayer = !!cfg.multiplayer || this.versus;
    // Versus fields (js/versus.js VS_FIELDS): flooded ground slows every man (mire), and at night neither player
    // is shown what the other has ordered (dark). The campaign's flood and night change the look only.
    this.mire = this.versus && cfg.mire ? MIRE : null;
    this.dark = this.versus && !!cfg.dark;
    disposeVersus(this);
    this.vs = this.versus ? versusState() : null;
    // Second commander (cfg.coop, js/coop.js): a friend commands one of the player's armies from a pad of their
    // own. Any army but the commander's first; nothing else about the battle changes.
    this.coop = null;
    if (cfg.coop && !this.versus && !cfg.duelOnly && !this.armies[0].ai && this.armies[0].corps.length > 1) {
      const c = this.armies[0].corps.find((k, i) => i > 0 && String(k.key) === String(cfg.coop.key));
      if (c) this.coop = { c };
    }
    this.buildSiege(cfg.siege);
    this.setPlace(cfg.siege ? null : this.naval ? navalPlace(cfg.place, this.navalCfg) : cfg.place);
    this.setFlood(!!cfg.flood && !this.naval);
    this.buildHUD();
    this.dare = null; this.plan = null;
    this._chips = null;
    // fr = the frame the director has settled on, cur = where the camera is on its way there, man = the player's own frame
    this.camState = { x: this.armies[0].G.x - 14, y: 5, z: 14, tx: this.armies[0].G.x + 10, ty: 2.5, tz: 0, fr: null, cur: null, vel: { x: 0, z: 0, s: 0, tilt: 0 }, man: null, manual: false, planView: false, hold: 0, chase: false, blend: 0, dir: false, from: null };
    this.camera.position.set(this.camState.x, 5, 14);
    this.introT = 0;
    this._introCut = -1;
    // long enough to read what the two commanders say to each other: the title of the battle clears their lines
    this.introLen = Math.min(4.4, Math.max(2.8, 0.9 + this.armies.slice(0, 2).reduce((n, a) => n + (a.gen.quote || '').length, 0) / 30));
    Audio.music(cfg.music || (cfg.siege ? 'siege' : 'battle'));
    Audio.ambience('battle', this.weather.kind, { water: !!this.naval });
    Audio.ambienceLevel(0);
    Engine.grade.uniforms.uContrast.value = 1.045;
    Engine.grade.uniforms.uSat.value = 1.02;
    Audio.sfx('horn');
    return new Promise((res) => { this.resolve = res; });
  }

  makeArmy(sd, side) {
    const dir = side === 0 ? 1 : -1;
    const gs = genStats(sd.gen, sd.state);
    artOf(sd.gen); // his art is his from the first moment (the AI and the aim read it)
    const army = {
      side, dir, sd, gen: sd.gen, fac: sd.fac, gs,
      musou: sd.musou ?? 30, units: [], corps: [],
      buff: { atk: 1, def: 1, t: 0 }, aiT: 1.5, ai: !!sd.ai,
      cx: dir * -DEPLOY_X, cz: 0, hw: 10, hd: 6,
      // domestic affairs reach the battlefield: city walls harden a siege defender, drilled troops hit harder
      wall: this.cfg.siege && this.cfg.siege.side === side ? 1 + (this.cfg.siege.fort || 0) * (this.cfg.siege.wallDef || 0.06) : 1,
      // the difficulty setting: every ordinary blow this side lands is scaled by it (specials keep their budget)
      power: sd.power ?? 1,
    };
    corpsSpec(sd).forEach((cs, i) => army.corps.push(this.makeCorps(army, cs, i)));
    this.deploy(army);
    for (const c of army.corps) for (const u of c.units) army.units.push(u);
    // The side as one body, for everything that does not care which army a man belongs to.
    const live = () => army.corps.filter((c) => c.alive > 0);
    Object.defineProperties(army, {
      alive: { get: () => army.corps.reduce((n, c) => n + c.alive, 0), set() {} },
      start: { get: () => army.corps.reduce((n, c) => n + c.start, 0), set() {} },
      // the army the commander rides with: his own while it stands, otherwise whichever is left
      home: { get: () => army.corps.find((c) => c.own && c.alive > 0) || live()[0] || army.corps[0] },
      morale: {
        get: () => { const L = live(); return L.length ? L.reduce((m, c) => m + c.morale * c.alive, 0) / army.alive : army.corps[0].morale; },
        set: (v) => { for (const c of army.corps) c.morale = v; },
      },
      order: { get: () => army.home.order }, T: { get: () => army.home.T }, type: { get: () => army.home.type },
      F: { get: () => army.home.F }, form: { get: () => army.home.form }, drill: { get: () => army.home.drill },
      rout: { get: () => (live().length && live().every((c) => c.rout > 0) ? 1 : 0) },
    });
    const home = army.corps.find((c) => c.own) || army.corps[0];
    const T = home.T, count = army.start;
    // general
    const gm = this.buildOfficer(sd.gen, sd.fac, gs);
    this.scene.add(gm.root);
    army.heroAura = new HeroAura(auraColor(sd.gen, sd.fac));
    this.scene.add(army.heroAura.group);
    const G = {
      side, isGen: true, gm, gen: sd.gen,
      x: home.anchorX - dir * 2, z: home.anchorZ, y: 0, vx: 0, vz: 0, vy: 0, yaw: dir > 0 ? Math.PI / 2 : -Math.PI / 2,
      hp: sd.hp ?? gs.maxhp, maxhp: gs.maxhp, dead: false, deadT: 0, walk: 0, moving: 0, atk: -1, special: -1, cdT: 0, rad: gm.mounted ? 1.0 : 0.6,
      speed: (gm.mounted ? (gm.mount.kind === 'elephant' ? 5.5 : 8.5) : 5.6) * gs.speed, target: null, retarget: 0, hitT: 0,
    };
    G.hp = Math.min(G.hp, G.maxhp);
    army.G = G;
    if (sd.tag?.length) {
      // (ids of campaign officers, or in Versus the officers themselves with the level they fight at)
      army.tag = sd.tag.map((id) => {
        const own = typeof id === 'object' && id;
        const gen = own ? own.gen : this.lookup?.(id) || sd.gen;
        const st = own ? own.state : this.lookupState?.(id);
        const gs2 = genStats(gen, st);
        return { gen, gs: gs2, hp: gs2.maxhp, out: false };
      });
      army.tagIdx = 0;
    }
    // aura
    const aura = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.auraTex, color: new THREE.Color(sd.fac.color).multiplyScalar(2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    aura.rotation.x = -Math.PI / 2;
    aura.scale.setScalar(gm.mounted ? 6 : 4.5);
    this.scene.add(aura);
    army.aura = aura;
    army.ring = new AuraRing('', '#fff', BRUSH);
    this.scene.add(army.ring.mesh);
    this.setClass(army);
    const fmat = flagMaterial(0xffffff, bannerTexture(sd.fac, (sd.gen.zh || sd.gen.name)[0]));
    const gf = makeFlag(fmat, 1.3, 0.85);
    gm.rider.add(gf);
    army.genFlag = gf;
    this.sizeFlag(army);
    army.fmat = fmat;
    void T; void count;
    // with no army left, the officer alone is what the enemy faces
    army.hq = { pseudo: true, army, side, dir, i: -1, units: [], alive: 0, start: 0, rout: 0, morale: 1, press: 0, hits: [0, 0, 0], hd: 2, hw: 2, cx: G.x, cz: G.z, kx: G.x, kz: G.z, faceYaw: dir * Math.PI / 2, depth: 4, slotMid: 4 };
    Object.defineProperties(army.hq, { order: { get: () => army.home.order }, T: { get: () => army.home.T }, type: { get: () => army.home.type }, F: { get: () => army.home.F }, form: { get: () => army.home.form } });
    return army;
  }

  // The officer's class (js/classes.js): his aura's reach and the ring that shows it.
  setClass(army) {
    const C = CLASSES[army.gs.cls] || CLASSES.rider;
    army.cls = C.id;
    army.C = C;
    army.auraR = C.aura.r * (0.92 + army.gs.lead / 600);
    army.ring?.set(C.aura.zh, C.color, BRUSH);
    // what marks the class on the field besides the officer himself: a Strategist's sigil and talismans, an
    // Ironclad's wall of shields (his musou), a Commander's great banner
    army.kit?.dispose();
    army.kit = this.cfg.duelOnly ? null : new ClassKit(C.id, C.color, BRUSH);
    if (army.kit) this.scene.add(army.kit.group);
    this.sizeFlag(army);
  }

  // The banner on an officer's back: a Commander carries a great one, high over his men.
  sizeFlag(army) {
    const f = army.genFlag;
    if (!f) return;
    const big = army.cls === 'commander' && !this.cfg.duelOnly;
    f.scale.setScalar(big ? 1.9 : 0.85);
    f.position.set(-0.3, big ? 3.1 : 2.4, -0.45);
  }

  // The officer's figure on the field. Outside the duel-only screens his class decides the silhouette (a Rider on
  // horseback, an Ironclad on foot behind a great shield, an Archer with his bow, a Strategist walking with fan
  // or staff: js/classes.js battleLook), whatever he wears on the map.
  buildOfficer(gen, fac, gs) {
    const cls = CLASSES[gs.cls] ? gs.cls : 'rider';
    const awake = !!gs.awake; // 覺醒: the battle goes by the level he fights at, not the one on the map
    const gear = gearGlow(gs.gear); // the light on a famous weapon
    if (this.cfg.duelOnly) return Object.assign(buildGeneral(gen, fac, { scale: 1.2, aura: true, awake, gear }), { gearHue: gear });
    const gm = buildGeneral({ ...gen, look: battleLook(gen, cls) }, fac, { scale: 1.2, aura: true, awake, gear });
    gm.addKit?.(cls, CLASSES[cls].color);
    gm.gearHue = gear; // (and his strokes leave it in the air)
    return gm;
  }

  // Each frame: which of the side's men stand inside their officer's aura (u.inA = his class), what share of each
  // army that is (c.auraK), and, for a Strategist, which enemies are inside his hex (u.hexed).
  auraScan(a) {
    const G = a.G, on = !G.dead && this.mode !== 'duel', R2 = a.auraR * a.auraR, cls = a.cls;
    for (const c of a.corps) {
      let n = 0, live = 0;
      for (const u of c.units) {
        if (u.dead) { u.inA = null; continue; }
        live++;
        const inside = on && (u.x - G.x) ** 2 + (u.z - G.z) ** 2 < R2;
        u.inA = inside ? cls : null;
        if (inside) n++;
      }
      c.auraK = live ? n / live : 0;
    }
    const hex = on && cls === 'mage';
    if (hex || a._hexOn) {
      for (const u of a.enemy.units) u.hexed = hex && !u.dead && (u.x - G.x) ** 2 + (u.z - G.z) ** 2 < R2;
      a._hexOn = hex;
    }
  }

  // What an officer's aura adds to a soldier's blow: harder for a Rider's or a Commander's men, softer from men
  // inside a Strategist's hex, and now and then a critical hit near an Archer.
  auraBlow(src, t) {
    if (!src || src.isGen) return 1;
    let m = 1;
    const A = src.inA;
    if (A === 'rider' || A === 'commander') m *= AURA[A].atk;
    else if (A === 'archer' && Math.random() < AURA.archer.crit) {
      m *= AURA.archer.critX;
      this.crits = (this.crits || 0) + 1;
      if (this.time - (this._critT ?? -9) > 0.7 && this.mode === 'fight') { this._critT = this.time; this.floatText(t, '會心', 'crit'); }
    }
    if (src.hexed) m *= src.c.army.cls === 'armor' ? AURA.mage.weakIron : AURA.mage.weak;
    if (t.inA === 'armor' || t.inA === 'commander') m *= AURA[t.inA].taken;
    return m;
  }

  // The men an army stands for, as its bars and badges count them. A host too big for the field is scaled down
  // (manScale), so one soldier stands for more than one man: counted from the army's own start, the number opens
  // on exactly what the screen before the fight said (dividing by the scale put it one or two men out).
  menOf(c) { return c.start > 0 ? Math.min(c.real, Math.round(c.alive * c.real / c.start)) : 0; }

  // One army of a side: a block of one troop type with its own orders, morale and banners.
  makeCorps(army, cs, i) {
    const { side, dir, sd } = army;
    const T0 = TROOPS[cs.type] || TROOPS.spear;
    const afloat = this.navalCfg && this.navalCfg.dyke !== side; // (a side on the bank keeps its horses)
    const T = afloat ? waterTroops(T0) : T0; // on the water horsemen fight on foot (js/naval.js)
    const lgs = cs.gen ? genStats(cs.gen, cs.state) : army.gs; // a lieutenant's men fight by his leadership
    const real = Math.max(0, Math.min(cs.troops, corpsCap(cs)));
    const count = real > 0 ? Math.max(1, Math.round(real * this.manScale)) : 0;
    const formId = cs.form || sd.form || defaultForm(T.id);
    const c = {
      army, side, dir, i, key: cs.key ?? i, own: !cs.gen, leader: cs.gen || null, real,
      type: T.id, homeType: T0.id, ship: afloat ? shipOf(T0.id) : null, T, line: cs.line ?? defaultLine(T0.id), form: formId, F: form(formId),
      order: 'advance', orderCd: 0, retreatT: 0, retreatCd: 0, queued: null,
      units: [], alive: count, start: count,
      morale: (sd.ai && this.cfg.fear ? 1 - this.cfg.fear : 1) - (sd.hungry ? HUNGER_MORALE : 0), rout: 0, shockT: 0, press: 0, hits: [0, 0, 0],
      anchorX: dir * -DEPLOY_X, anchorZ: 0, laneZ: 0, cx: dir * -DEPLOY_X, cz: 0, kx: dir * -DEPLOY_X, kz: 0, hw: 10, hd: 6, faceYaw: dir * Math.PI / 2,
      drill: cs.drill ?? sd.drill ?? 1, foe: null, engaged: 0, volT: 0, vol: 0, fullFlank: false, seenT: 0,
    };
    const S = slots(count, T.id, formId);
    const scaleAtk = 0.7 + lgs.lead / 160 + lgs.lv * 0.015;
    const scaleHp = 0.85 + lgs.lead / 300;
    for (let k = 0; k < count; k++) {
      const fx = S[k][0] + rand(-0.3, 0.3);
      const fz = S[k][1] + rand(-0.3, 0.3);
      c.units.push({
        side, idx: k, type: T.id, isGen: false, c,
        x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, air: false,
        slotX: fx, slotZ: fz, yaw: dir > 0 ? Math.PI / 2 : -Math.PI / 2,
        hp: T.hp * scaleHp, maxhp: T.hp * scaleHp, atkV: T.atk * scaleAtk, def: T.def, range: T.range, speed: T.speed * rand(0.92, 1.08), cd: T.cd,
        cdT: rand(0, 1), retarget: rand(0, 0.5), target: null, dead: false, deadT: 0, hidden: false,
        walk: rand(0, 6), moving: 0, atk: -1, hitT: 0, rad: T.id === 'beast' ? 1.6 : T.mount ? 0.8 : 0.45, mom: 0,
      });
    }
    // the outer files of the formation are the wings that a Flank order sends around the enemy
    const wingK = T.mount ? 0.34 : 0.25;
    [...c.units].sort((p, q) => p.slotZ - q.slotZ).forEach((u, k, all) => {
      const f = (k + 0.5) / all.length;
      u.wing = all.length < 8 ? 0 : f < wingK ? -1 : f > 1 - wingK ? 1 : 0;
      u.fl = 0;
    });
    c.depth = c.units.reduce((m, u) => Math.max(m, u.slotX), 4);
    c.wide = c.units.reduce((m, u) => Math.max(m, Math.abs(u.slotZ)), 4);
    // bowmen in the rear ranks shoot over the heads of the ranks in front: the whole body is in bowshot together
    if (T.ranged) for (const u of c.units) u.range = T.range + Math.min(12, c.depth - u.slotX);
    c.width = c.units.reduce((m, u) => Math.max(m, Math.abs(u.slotZ)), 2) * 2;
    c.slotMid = c.units.length ? c.units.reduce((m, u) => m + u.slotX, 0) / c.units.length : 4;
    c.mesh = Lib.ready && VAT_TYPES.has(T.id) && count > 0
      ? new VatArmy(this.scene, T.id, count, sd.fac)
      : new ArmyMesh(this.scene, T.id, Math.max(1, count), { armor: sd.fac.color, trim: '#b8954a', cloth: shade(sd.fac.color, -0.55), cloth2: shade(sd.fac.color, -0.2) }, sd.fac.id);
    // banners carry the troop type, so each army can be told apart on the field
    c.flags = [];
    c.fmat = flagMaterial(0xffffff, bannerTexture(sd.fac, T.zh[0]));
    const nf = Math.min(3, Math.ceil(count / 22));
    for (let k = 0; k < nf; k++) {
      const f = makeFlag(c.fmat, 1.5, 0.95);
      this.scene.add(f);
      c.flags.push({ obj: f, unit: Math.floor((k + 0.5) * count / nf) });
    }
    return c;
  }

  // Form the side up: lines one behind another (front nearest the enemy), armies in the same line side by side.
  deploy(army) {
    const { dir } = army;
    const rows = [...new Set(army.corps.map((c) => c.line))].sort((p, q) => p - q);
    // (on the water the enemy's boats may start closer in: Guan Yu's all round the dyke)
    let back = DEPLOY_X - (this.navalCfg?.closeIn && army.side === 1 ? this.navalCfg.closeIn : 0);
    for (const line of rows) {
      const row = army.corps.filter((c) => c.line === line);
      const depth = Math.max(...row.map((c) => c.depth));
      const ships = this.navalCfg && this.navalCfg.dyke !== army.side; // (a side on the dyke stands on earth)
      const lane = ships ? 8.5 : 5; // ships are wider than the ranks on them
      const total = row.reduce((w, c) => w + c.width, 0) + (row.length - 1) * lane;
      let z = -total / 2;
      for (const c of row) {
        c.row = rows.indexOf(line);
        // slots run from 4 m ahead of the anchor to `depth`: the front rank of every line stands on the same mark
        c.anchorX = dir * -(back + depth);
        c.anchorZ = c.laneZ = clamp(z + c.width / 2, -FX_Z + 6, FX_Z - 6);
        z += c.width + lane;
        for (const u of c.units) { u.x = c.anchorX + dir * u.slotX; u.z = c.anchorZ + u.slotZ; }
        c.cx = c.kx = c.anchorX + dir * c.slotMid; c.cz = c.kz = c.anchorZ;
      }
      back += depth - 4 + 6 + (ships ? ROW_GAP : 0);
    }
  }

  // The country behind the field (see backdrop.js). Trees standing where it goes are taken away for this battle.
  setPlace(place) {
    if (this.backdrop) { this.scene.remove(this.backdrop.group); this.backdrop.dispose(); this.backdrop = null; }
    const b = this.backdrop = (place && buildBackdrop(place, FX_Z)) || null;
    if (b) this.scene.add(b.group);
    if (!b && !this._cleared) return;
    this._cleared = !!b;
    const zero = this._m0 || (this._m0 = new THREE.Matrix4().makeScale(0, 0, 0));
    const touched = new Set();
    for (const t of this._trees || []) {
      const gone = !!b && b.clear.some((r) => t.x > r.x0 && t.x < r.x1 && t.z > r.z0 && t.z < r.z1 && t.roll >= (r.keep || 0));
      t.mesh.setMatrixAt(t.i, gone ? zero : t.m);
      touched.add(t.mesh);
      if (t.trunk >= 0) { this._trunks.setMatrixAt(t.trunk, gone ? zero : t.m); touched.add(this._trunks); }
    }
    for (const m of touched) m.instanceMatrix.needsUpdate = true;
  }

  // Flooded ground (a drowned city, a broken dyke): ankle-deep water over the whole field. It is one clear sheet
  // just above the grass, so the worn ground, the blood and the fallen still show through it.
  setFlood(on) {
    if (!on) { if (this.floodMesh) this.floodMesh.visible = false; return; }
    if (!this.floodMesh) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0x53707a, roughness: 0.3, metalness: 0.45, envMapIntensity: 1.8, transparent: true, opacity: 0.62, depthWrite: false }));
      m.material.onBeforeCompile = (sh) => capGlint(sh, 0.32);
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.11;
      m.renderOrder = 1;
      this.scene.add(m);
      this.floodMesh = m;
    }
    this.floodMesh.visible = true;
  }

  buildSiege(siege) {
    // what the last siege made for itself (the wall models themselves are shared and stay loaded)
    for (const d of this._siegeOwn || []) d.dispose();
    const own = this._siegeOwn = [];
    this.siegeGroup.clear();
    if (!siege) return;
    const A = Env.arch;
    if (A.wall_gate_struct && A.wall_long && A.wall_tower) {
      // authentic Han gate/walls (0 A.D. models) behind the defenders
      const sx = siege.side === 1 ? 1 : -1;
      const g = new THREE.Group();
      const put = (src, x, z, ry = 0, sc = 0.82) => { const o = src.clone(); o.position.set(x, -0.4, z); o.rotation.y = ry; o.scale.setScalar(sc); g.add(o); return o; };
      const centre = siege.kind === 'gate' || !A.fortress ? A.wall_gate_struct : A.fortress;
      put(centre, 0, 0);
      for (const d of [-1, 1]) {
        put(A.wall_long, d * 31, 0);
        put(A.wall_tower, d * 47, 0);
        put(A.wall_long, d * 63, 0);
        if (A.great_tower && d === sx) put(A.great_tower, d * 80, -4);
      }
      g.position.set(sx * 34, 0, -FX_Z - 18);
      g.rotation.y = -sx * 0.12;
      this.siegeGroup.add(g);
      const fmat = flagMaterial(0xffffff, bannerTexture(siege.fac, siege.fac.zh));
      own.push(fmat);
      for (const fx of [-14, 14, -47, 47]) {
        const f = makeFlag(fmat, 3.2, 2.0);
        f.position.set(fx, 26, 2);
        own.push(f.children[0].geometry); // its pole (the cloth is one shared plane)
        g.add(f);
      }
    } else {
      this.buildSiegeProcedural(siege);
    }
    const sg = new THREE.ConeGeometry(0.25, 2.2, 5);
    const spikes = new THREE.InstancedMesh(sg, mat('#5a3d22', { r: 0.9 }), 70);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < 70; i++) {
      const x = (siege.side === 1 ? 1 : -1) * (FX_X + 13 + (i % 2) * 1.2);
      const z = -FX_Z - 6 + i * ((FX_Z * 2 + 12) / 69);
      q.setFromAxisAngle(v.set(0, 0, 1), (siege.side === 1 ? 1 : -1) * 0.5);
      m4.compose(v.set(x, 0.7, z), q, s1);
      spikes.setMatrixAt(i, m4);
    }
    spikes.castShadow = true;
    own.push(sg, spikes);
    this.siegeGroup.add(spikes);
  }

  buildSiegeProcedural(siege) {
    const c = buildCastle(3, 'gate');
    c.group.scale.setScalar(3.4);
    c.group.position.set(siege.side === 1 ? 80 : -80, 0, -FX_Z - 34);
    c.group.rotation.y = siege.side === 1 ? -0.25 : 0.25;
    this.siegeGroup.add(c.group);
    const fmat = flagMaterial(0xffffff, bannerTexture(siege.fac, siege.fac.zh));
    c.group.traverse((o) => { if (o.isMesh) this._siegeOwn.push(o.geometry); });
    this._siegeOwn.push(fmat);
    for (const spot of c.flagSpots) {
      const f = makeFlag(fmat, 1.2, 0.8);
      f.position.set(spot[0], spot[1], spot[2]);
      this._siegeOwn.push(f.children[0].geometry);
      c.group.add(f);
    }
  }

  cleanup() {
    const freeGeo = (root) => freeRig(root);
    for (const a of this.armies || []) {
      for (const c of a.corps) {
        c.mesh.dispose();
        for (const f of c.flags) { this.scene.remove(f.obj); f.obj.children[0].geometry.dispose(); }
        c.fmat.dispose();
      }
      this.scene.remove(a.G.gm.root);
      freeGeo(a.G.gm.root);
      a.heroAura?.dispose();
      a.blade?.dispose();
      a.ring?.dispose();
      a.kit?.dispose();
      this.scene.remove(a.aura);
      a.aura.geometry.dispose();
      a.aura.material.dispose();
      a.fmat.dispose();
    }
    this.armies = null;
    this.weather?.dispose();
    this.weather = null;
    this.air?.dispose();
    this.air = null;
    Engine.grade.uniforms.uContrast.value = 1;
    Engine.grade.uniforms.uSat.value = 1.04;
    this.drama?.stop();
    this.drama = null;
    this.fin?.stop?.();
    this.fin = null;
    clearDrama();
    this.naval?.dispose();
    this.naval = null;
    if (this.ground) this.ground.visible = true;
    if (this._tufts) this._tufts.visible = true;
    Audio.focusScore(false);
    this.setPlace(null);
    this.fx.clear();
    this.proj.clear();
    this.planView?.dispose();
    this.planView = null;
    this.plan = null;
    for (const m of this.pathMarks || []) m.dispose();
    this.pathMarks = [];
    this.stroke = null;
    this.drawMode = false;
    this.withdrawPrompt = null;
    disposeVersus(this);
    this.hud?.remove();
    this.hud = null;
    if (this._onResize) {
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('orientationchange', this._onResize);
      this._onResize = null;
    }
    Engine.timeScale = 1;
  }

  exit() {}

  // ---------------- HUD ----------------
  /** Places every bottom control (orders and Manual, badges, minimap, auto camera, Withdraw, speed, Duel, Musou) so that
   *  none overlap at this screen size. See js/hudlayout.js; tools/ui-check.mjs checks it at phone sizes. */
  layoutHUD() {
    if (!this.hud || !this.armies) return;
    if (this.versus) {
      this.hudLayout = applyVersusHUD(this.hud, { ordWords: ORDERS.map((o) => o.name), team: this.armies.map((a) => a.tag?.length || 1), solo: this.cfg.solo });
      if (this.cfg.solo === undefined) setTurn(this, !!this.hudLayout?.turn);
      this._safe = null;
      return;
    }
    this.hudLayout = applyBattleHUD(this.hud, {
      nUtil: this.cfg.allowRetreat !== false ? 3 : 2, // (Withdraw,) speed and Duel; Manual sits with the orders
      nCorps: this.armies[0].corps.length,
      ordWords: ORDERS.map((o) => o.name), // the English under the order buttons, sized to fit
      spectate: this.hud.classList.contains('spectate'),
      manual: this.cfg.manual !== false, // Manual is handed over at the first battle of chapter 2
      coop: !!this.coop, // the second player's pad
    });
    // a screen with no room for the second pad: that army answers Player 1 until there is (the phone is turned)
    if (this.coop) {
      const off = !!this.hudLayout?.coopDropped;
      if (this.coop.off !== off) {
        this.coop.off = off;
        if (off) this.coop.c.queued = null;
        this.hud.querySelector(`.cchip[data-c="${this.armies[0].corps.indexOf(this.coop.c)}"]`)?.classList.toggle('p2', !off);
        if (this.mode === 'fight') { if (this.sel === this.coop.c) this.select(null, true); else this.refreshOrders(); }
      }
    }
    this._safe = null; // the camera's safe frame follows the controls
  }

  setupWithdraw(h) {
    const button = h.querySelector('.wd');
    if (!button || this.armies[0].ai || this.versus) return;
    const prompt = el('dialog', 'withdraw-prompt', `
      <div class="panel modal">
        <h2 id="withdraw-title"><span class="zh">撤退</span>Withdraw?</h2>
        <p id="withdraw-effect">Your army will retreat. This counts as a defeat.</p>${this.cfg.leaveNote ? `
        <p class="noway">${this.cfg.leaveNote}</p>` : ''}
        <div class="row">
          <button type="button" class="btn danger" data-withdraw>Withdraw</button>
          <button type="button" class="btn" data-stay autofocus>Keep Fighting</button>
        </div>
      </div>`);
    prompt.setAttribute('aria-labelledby', 'withdraw-title');
    prompt.setAttribute('aria-describedby', 'withdraw-effect');
    button.setAttribute('aria-haspopup', 'dialog');
    h.appendChild(prompt);
    this.withdrawPrompt = prompt;
    const allowed = () => this.mode === 'fight' && !this.dare && !this.result;
    button.addEventListener('click', () => {
      if (!allowed() || prompt.open) return;
      prompt.showModal();
      Audio.sfx('open');
    });
    // Escape and the backdrop also keep the army on the field. Only a deliberate
    // tap on the separate confirmation can commit a withdrawal.
    prompt.addEventListener('click', e => {
      if (!prompt.open) return;
      const withdraw = e.target.closest('[data-withdraw]');
      if (!withdraw && e.target !== prompt && !e.target.closest('[data-stay]')) return;
      prompt.close();
      if (withdraw && allowed()) {
        Audio.sfx('cancel');
        this.finish(1, { withdraw: true });
      } else Audio.sfx('close');
    });
  }

  buildHUD() {
    this.hud?.remove();
    // a duel with no armies behind it (a challenge before the gate) shows no troop bars or orders
    const h = el('div', (this.cfg.duelOnly ? 'bhud duelonly' : 'bhud') + (this.cfg.manual === false ? ' nomanual' : '') + (this.versus ? ' versus' : '') + (this.coop ? ' coop' : ''));
    const VK = { ORDERS, ORDER_FX, orderMult, ORDER_CD, RETREAT_CD, DARE_CD, SWAP_CD }; // the rules the Versus pads read (js/versus.js)
    const side = (a, cls) => `
      <div class="bh-side ${cls}" style="--fc:${a.fac.color};--fc2:${a.fac.color2 || '#fff'}">
        ${portraitHTML(this, a, portrait(a.gen, undefined, !!a.gs.awake))}
        <div class="bh-info">
          <div class="bh-name${a.gs.awake ? ' awake' : ''}">${classBadge(a.gen)}<span class="zh">${esc(a.gen.zh || '')}</span><span class="en"> ${esc(a.gen.name)}</span> <small>Lv${a.gs.lv}</small>${a.gs.awake ? AWAKE_MARK : ''}${gearDots(a.gs.gear)}</div>
          <div class="bar hp"><u></u><i></i><b></b></div>
          <div class="dl-sp" aria-label="Fighting spirit"></div>
          <div class="bar tr"><u></u><i></i><b></b></div>
          <div class="bar mu"><i></i></div>
          <div class="bh-ord"></div>
        </div>
        <div class="bh-alert"></div>
      </div>`;
    h.innerHTML = `
      <div class="manual-dim"></div>
      <div class="bh-top">
        ${side(this.armies[0], 'left')}
        <div class="bh-center"><div class="bh-timer">3:00</div><div class="bh-ko"><b>0</b> KO${this.versus ? ' <b class="k2">0</b>' : ''}</div></div>
        ${side(this.armies[1], 'right')}
      </div>
      <div class="bh-orders">${this.armies[0].corps.length > 1 ? `<div class="bh-corps"><button class="cchip all" data-c="all"><b class="zh">全</b><span>All</span></button>${this.armies[0].corps.map((c, i) => `<button class="cchip${this.coop?.c === c ? ' p2' : ''}" data-c="${i}" data-tag="${coopWho(this.cfg).tag}" title="${this.coop?.c === c ? `${coopWho(this.cfg).name} commands this army` : `${LINES[c.line].name} line: ${c.T.name}`}"><b class="zh">${c.T.zh[0]}</b><span>${c.real}</span><em></em><u><i></i></u></button>`).join('')}</div>` : ''}<div class="ord-hint"></div>${ORDERS.map((o, i) => `<button class="ord" data-o="${o.id}"><span class="zh">${o.zh}</span><span class="en">${o.name}</span><em></em><kbd>${keyName(PLAYER_KEYS[0].ord[i])}</kbd></button>`).join('')}</div>
      <button class="bh-musou" disabled><span class="zh">無雙</span><span class="lbl">MUSOU</span><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg><kbd>Space</kbd></button>
      <button class="bh-manual" aria-pressed="false" aria-label="Manual: lead your armies by hand"><span class="zh">行軍</span><span class="en">Manual</span><kbd>M</kbd></button>
      <div class="bh-util">
        ${this.cfg.allowRetreat !== false ? '<button class="ub wd"><span class="zh">撤退</span><span class="en">Withdraw</span><kbd>Esc</kbd></button>' : ''}
        <button class="ub spd"><span class="zh">速</span><b>×1</b><kbd>R</kbd></button>
        <button class="ub duel"><span class="zh">一騎討</span><span class="en">Duel</span><i class="dz"></i><kbd>F</kbd></button>
      </div>
      <div class="bh-msgs"></div>
      <canvas class="bh-map" width="200" height="112"></canvas>
      <button class="bh-recentre" aria-label="Automatic camera"><b>${SVG.aim}</b><span>Auto camera</span><kbd>C</kbd></button>
      <div class="plan-banner"><b>作戰</b> Planning · battle paused</div>
      <div class="draw-banner"><b>行軍</b><em>Battle paused</em><span></span></div>
      <div class="plan-card hidden"></div>
      <div class="dare-card hidden"></div>
      ${!this.versus && window.innerHeight > window.innerWidth ? '<div class="rotate-hint">Rotate your device for the full battlefield</div>' : ''}
      ${this.versus ? versusMarkup(this, VK) : ''}
      ${this.coop ? coopMarkup(this, VK) : ''}
      <div class="bh-stamp"></div>
      <div class="dl-reveal"></div>
      <div class="bh-duel hidden">
        <div class="dl-q">Choose your move</div>
        <div class="dl-read"></div>
        <div class="dl-btns">
          <button data-m="strike" aria-label="Strike, scissors: beats Break"><span class="zh">斬${handHTML('strike')}</span>Strike<kbd>A</kbd></button>
          <button data-m="guard" aria-label="Guard, stone: beats Strike"><span class="zh">守${handHTML('guard')}</span>Guard<kbd>S</kbd></button>
          <button data-m="break" aria-label="Break, paper: beats Guard"><span class="zh">崩${handHTML('break')}</span>Break<kbd>D</kbd></button>
          <button data-m="sig" class="sig" disabled><span class="zh"></span><b></b><small></small><kbd>Space</kbd></button>
        </div>
        <div class="dl-tag"></div>
        <div class="dl-timer"><i></i></div>
      </div>`;
    this.uiRoot.appendChild(h);
    this.hud = h;
    if (this.versus) wireVersus(this, VK);
    if (this.coop) wireCoop(this, VK);
    const player = !this.armies[0].ai;
    h.classList.toggle('spectate', !player);
    h.classList.toggle('multi', this.armies[0].corps.length > 1);
    this.layoutHUD();
    if (!this._onResize) {
      // a phone turned or a window resized: lay the bottom controls out again for the new size
      this._onResize = () => requestAnimationFrame(() => this.layoutHUD());
      window.addEventListener('resize', this._onResize);
      window.addEventListener('orientationchange', this._onResize);
    }
    h.querySelectorAll('.cchip').forEach((b) => b.addEventListener('click', () => {
      if (this.dare) return;
      const c = b.dataset.c === 'all' ? null : this.armies[0].corps[+b.dataset.c];
      if (c && c === this.p2Corps()) { coopDeny(); return; } // the second player's army answers their pad only
      this.select(c && this.sel === c ? null : c);
    }));
    h.querySelectorAll('.ord').forEach((b) => b.addEventListener('click', () => this.tapOrder(b.dataset.o)));
    this.planView?.dispose();
    this.planView = new PlanView(this.scene, h);
    h.querySelector('.plan-card').addEventListener('click', (ev) => {
      if (ev.target.closest('.pc-x')) { Audio.sfx('cancel'); this.endPlan(); } else if (ev.target.closest('.pc-go')) this.confirmPlan();
    });
    h.querySelector('.bh-recentre').addEventListener('click', () => { Audio.sfx('click'); this.camAuto(); });
    h.querySelector('.bh-musou').addEventListener('click', () => this.pressMusou());
    h.querySelector('.duel').addEventListener('click', () => { this.endPlan(); if (this.duelReady(0)) this.toggleDraw(false, true); this.requestDuel(0); });
    h.querySelector('.bh-manual').addEventListener('click', () => this.toggleDraw(!this.drawMode));
    h.querySelector('.spd').addEventListener('click', (e) => {
      this.speedUp = !this.speedUp;
      e.currentTarget.querySelector('b').textContent = this.speedUp ? '×2' : '×1';
      e.currentTarget.classList.toggle('on', this.speedUp);
      Audio.sfx('click');
    });
    this.setupWithdraw(h);
    h.querySelectorAll('.dl-btns button').forEach((b) => b.addEventListener('click', () => this.duelChoose(b.dataset.m)));
    this._map = this._mapG = this._mapV = null;
    const mapEl = h.querySelector('.bh-map');
    const look = (ev) => {
      const r = mapEl.getBoundingClientRect();
      const V = this._mapV;
      if (V) this.lookAt(V.cx + ((ev.clientX - r.left) / r.width * 2 - 1) * V.hw, V.cz + ((ev.clientY - r.top) / r.height * 2 - 1) * V.hh);
    };
    mapEl.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); look(ev); });
    mapEl.addEventListener('pointermove', (ev) => { if (ev.buttons || ev.pointerType === 'touch') look(ev); });
    this.hudEls = {
      sides: [h.querySelector('.bh-side.left'), h.querySelector('.bh-side.right')],
      timer: h.querySelector('.bh-timer'), ko: h.querySelector('.bh-ko b'), ko2: h.querySelector('.bh-ko .k2'), musou: h.querySelector('.bh-musou'),
      msgs: h.querySelector('.bh-msgs'), stamp: h.querySelector('.bh-stamp'), duel: h.querySelector('.bh-duel'),
    };
    this._lblM = null; // (the sizes of the names and badges are read afresh)
    this.labels = this.armies.map((a) => {
      const l = el('div', 'glabel', `<div class="gn">${this.cfg.duelOnly ? '' : classBadge(a.gen)}<span>${esc(a.gen.name)}</span></div><i><b></b></i>`);
      l.style.setProperty('--fc', a.fac.color);
      h.prepend(l); // (part of the field: under every bar, button and card of the HUD, never over one)
      return l;
    });
    // speech bubbles: generals call out on their own throughout the battle
    this.bubbles = this.armies.map((a) => {
      const b = el('div', 'gbubble ' + (a.side === 0 ? 'l' : 'r'));
      b.style.setProperty('--fc', a.fac.color);
      h.appendChild(b);
      return b;
    });
    // a small badge over every army on the field: what it is, how many are left, what it is doing
    this.clabels = [];
    for (const a of this.armies) if (a.corps.length > 1 || this.armies[1 - a.side].corps.length > 1) for (const c of a.corps) {
      const l = el('div', `clabel s${a.side}`, `<b>${c.T.zh[0]}</b><span></span><em></em>`);
      l.style.setProperty('--fc', a.fac.color);
      h.prepend(l);
      this.clabels.push({ c, el: l, n: l.querySelector('span'), o: l.querySelector('em'), v: {} });
    }
    wireCommand(this);
    this._banterAt = 0;
    this.setOrder(0, 'advance', true);
    this.setOrder(1, 'advance', true);
  }

  // A general calls out a line (battle cry, taunt, aside) in a speech bubble over their head.
  say(side, ctx, force = false) {
    const a = this.armies?.[side];
    if (!a || !this.bubbles || a.G.dead) return;
    const now = performance.now() / 1000;
    if (!force && now - (a._sayT || -9) < 3.2) return;
    if (this._talk?.length) { if (!force) return; this._talk = null; } // (two officers are speaking to each other: only something that matters breaks in)
    const txt = voice(a.gen, ctx, this.moment(side));
    if (!txt) return;
    a._sayT = now;
    this._banterAt = Math.max(this._banterAt || 0, now + 2.5);
    if (this.bubbleBusy(now)) {
      // important lines wait their turn (latest per speaker); idle chatter is simply dropped
      if (force) this._sayQ = [...(this._sayQ || []).filter((q) => q.side !== side), { side, txt, exp: now + 4 }].slice(-2);
      return;
    }
    this.showBubble(side, txt, now);
  }

  // What a line may depend on (docs/VOICES.md): who serves whom, the ground, the hour, the odds.
  moment(side) {
    const a = this.armies[side], e = a.enemy, c = this.cfg, K = c.talk || {}, id = a.gen.id, is = new Set();
    const lordOf = (x) => x.sd.fac?.ruler || null, lord = lordOf(a);
    const mates = new Set((a.corps || []).map((x) => x.leader?.id).filter((x) => x && x !== id));
    if (this.naval) is.add('water'); else if (c.siege) is.add(c.siege.side === side ? 'wall' : 'siege'); else is.add('field');
    if (/night/.test(c.time || '')) is.add('night');
    if (this.weather?.kind === 'rain') is.add('rain'); if (this.weather?.kind === 'snow') is.add('snow');
    if (a.alive * 1.8 < e.alive) is.add('few'); else if (e.alive * 1.8 < a.alive) is.add('many');
    is.add(a.type || a.sd.type); if (K.season) is.add(K.season.toLowerCase());
    return {
      lord, ruler: lord ? lord === id : RULERS.has(id), vs: e.gen.id, vslord: lordOf(e), year: K.year ?? null, local: K.local, is, alone: !(a.alive > 0),
      with: (x) => mates.has(x) || !!K.with?.(x, a.sd.fac?.id), holes: { foe: e.gen.name, dead: side === 1 && c.avenge || '' }, // (dead: whom the player put to death, for a man come to answer it)
    };
  }

  // What an officer says as the battle opens: words of their own for this very battle (a motto, `quote`, may belong
  // to one year or one town, so it only fills in while the voices are still loading).
  opener(side) {
    const a = this.armies[side];
    return voice(a.gen, this.cfg.duelOnly ? 'duelStart' : 'start', this.moment(side)) || a.gen.quote || 'Forward!';
  }

  // Two with a history speak to each other: the first line now, the answer when it has been read.
  converse(moment, natures = false) {
    const [A, B] = this.armies || [];
    if (!this.bubbles || !A || A.G.dead || B.G.dead) return false;
    const T = exchange(A.gen, B.gen, moment, this.moment(0), this.moment(1), { natures });
    if (!T) return false;
    const now = performance.now() / 1000;
    this._sayQ = []; this._talk = T.map((l) => ({ side: l.by, txt: l.text })); this._talkEnd = now + 18;
    this.talkOn(now);
    return true;
  }
  talkOn(now) {
    const gone = now > this._talkEnd || this.armies.some((a) => a.G.dead);
    if (gone) { this._talk = null; return; }
    if (this.bubbleBusy(now)) return;
    const l = this._talk.shift();
    this.armies[l.side]._sayT = now;
    this._banterAt = Math.max(this._banterAt || 0, now + 3);
    this.showBubble(l.side, l.txt, now);
  }

  // Only one speech bubble at a time, and none while a stamp, the duel reveal or a call-out is on screen.
  bubbleBusy(now) {
    return now < (this._quietUntil || 0) || this._revealUp || this.mode === 'musou' || this.bubbles.some((b) => now < (b._until || 0));
  }

  showBubble(side, txt, now) {
    const b = this.bubbles[side];
    b.style.maxWidth = ''; // (a line shown beside the duel card may have been made narrower)
    b.textContent = txt;
    const len = tr(txt).length * (isChinese() ? 2.4 : 1); // (as long to read as so many English letters)
    b.classList.toggle('shout', /!/.test(txt) && len < 34);
    b.classList.remove('show');
    void b.offsetWidth;
    b._w = b.offsetWidth; b._h = b.offsetHeight; b._wh = window.innerWidth + 'x' + window.innerHeight; // its size for this line
    b.classList.add('show');
    b._on = true;
    b._until = now + 2.2 + len * 0.035;
  }

  // Unprompted chatter every few seconds, fitting how the fight is going.
  updateBanter() {
    if (!this.bubbles || (this.mode !== 'fight' && this.mode !== 'duel')) return;
    const now = performance.now() / 1000;
    if (this._talk?.length) { this.talkOn(now); return; }
    if (this._sayQ?.length) {
      this._sayQ = this._sayQ.filter((q) => q.exp > now && !this.armies[q.side].G.dead);
      if (this._sayQ.length && !this.bubbleBusy(now)) { const q = this._sayQ.shift(); this.showBubble(q.side, q.txt, now + 0.25); return; }
    }
    this._banterAt ||= now + 2;
    if (now < this._banterAt) return;
    if (this.bubbleBusy(now)) return;
    this._banterAt = now + rand(3.5, 7);
    const side = Math.random() < (this._lastSide === 0 ? 0.35 : 0.65) ? 0 : 1;
    this._lastSide = side;
    const a = this.armies[side], e = a.enemy;
    if (a.G.dead) return;
    let ctx = 'idle';
    if (this.mode === 'duel') {
      if (this.duel?.phase !== 'choose') return;
      ctx = side === 1 && this.cfg.repMood && Math.random() < 0.3 ? this.cfg.repMood : 'duelTaunt';
    } else if (side === 1 && this.cfg.repMood && Math.random() < 0.25) { ctx = this.cfg.repMood;
    } else if (a.G.hp / a.G.maxhp < 0.35) ctx = 'hurt';
    else {
      const r = (x) => x.alive / Math.max(1, x.start);
      const d = r(a) - r(e);
      if (d > 0.2 && Math.random() < 0.6) ctx = 'winning';
      else if (d < -0.2 && Math.random() < 0.6) ctx = 'losing';
    }
    this.say(side, ctx);
  }

  // ---------------- armies and orders ----------------
  // The player's armies that an order would go to now: the selected one, or every army still on its feet.
  selCorps() {
    if (this.sel && this.sel.alive > 0) return [this.sel];
    const mine = this.myCorps();
    const live = mine.filter((c) => c.alive > 0);
    return live.length ? live : [mine[0]];
  }

  // Player 1's armies: all of side 0, but for the one a second commander leads (cfg.coop).
  myCorps() {
    const a = this.armies[0], p2 = this.p2Corps();
    return p2 ? a.corps.filter((c) => c !== p2) : a.corps;
  }

  // The army the second commander leads now (null: no co-op, or no room on this screen for their pad).
  p2Corps() { return this.coop && !this.coop.off ? this.coop.c : null; }

  // Choose which army the order buttons speak to (null = all). The chosen army is ringed on the field for a moment.
  select(c, quiet = false) {
    if (c && (c.alive <= 0 || c.side !== 0 || c === this.p2Corps())) c = null;
    this.sel = c;
    if (this.plan) this.endPlan();
    this.refreshOrders();
    this.drawHint();
    if (quiet || this.mode !== 'fight' || !this.planView || this.armies[0].ai) return;
    Audio.sfx('select');
    const list = this.selCorps();
    this.planView.show([{ arrows: [], rings: [], bars: [], tags: [], units: list.map((x) => ({ list: x.units.filter((u) => !u.dead), color: '#ffd866' })), dim: false }]);
    // in draw mode the chosen army stays lit until another is chosen
    if (!(this.drawMode && c)) this.planView.fade(1.6);
  }

  // Tapping an order stops the clock and draws it on the field: who moves, where to, and what the enemy's
  // current orders do to it. Tapping the same order again (or "Give order") gives it; anything else cancels.
  tapOrder(o) {
    if (this.mode !== 'fight' || this.armies[0].ai || this.dare || this.versus) return;
    if (this.plan?.o === o) this.confirmPlan(); else this.beginPlan(o);
  }

  planOf(c, o, opt) { return orderPlan(c, o, { retreatT: RETREAT_T }, opt); }

  beginPlan(o) {
    const B = this.armies[1];
    closeCommands(this);
    Audio.sfx('select');
    const mine = this.selCorps();
    const plans = mine.map((c) => this.planOf(c, o, { label: mine.length > 1 ? c.T.zh[0] : '' }));
    for (const c of B.corps) if (c.alive > 0) {
      const eo = ordName(c.order);
      plans.push({ ...this.planOf(c, c.order, { enemy: true, label: `${B.corps.length > 1 ? `${c.T.zh[0]} ` : 'Enemy: '}${eo.zh} ${eo.name}` }), dim: true });
    }
    this.plan = { o, box: planBox(plans), corps: mine };
    this.planView.show(plans);
    this.camState.planView = true;
    this._safe = null;
    this.hud.classList.add('planning');
    this.hud.querySelectorAll('.ord').forEach((b) => b.classList.toggle('pre', b.dataset.o === o));
    this.renderPlanCard();
  }

  // why an order cannot be given to army c right now ('' when it can)
  blocked(c, o) {
    if (c.rout > 0) return 'routing';
    if (c.order === o) return 'same';
    if (o === 'retreat' && c.retreatCd > 0) return `not ready for ${Math.ceil(c.retreatCd)} s`;
    return '';
  }

  renderPlanCard() {
    const o = this.plan.o, mine = this.plan.corps;
    const K = { ORDERS, ORDER_FX, ORDER_COUNTER, orderMult, RETREAT_T, RETREAT_CD, aiSkill: this.cfg.aiSkill, mult };
    const looks = mine.map((c) => ({ c, L: orderOutlook(c, o, K), why: this.blocked(c, o) }));
    const open = looks.filter((x) => !x.why);
    const cd = Math.ceil(Math.max(0, ...open.map((x) => x.c.orderCd || 0)));
    const go = !open.length
      ? `<button class="pc-go" disabled>${looks.every((x) => x.why === 'routing') ? 'Troops are routing' : looks.every((x) => x.why === 'same') ? 'This is already the order' : `Fall Back ${looks.find((x) => x.why && x.why !== 'same' && x.why !== 'routing')?.why || 'is not ready'}`}</button>`
      : cd ? `<button class="pc-go">Give when ready (${cd} s)</button>` : '<button class="pc-go">Give order</button>';
    const card = this.hud.querySelector('.plan-card');
    const mark = (v) => (v === 'good' ? '▲' : v === 'bad' ? '▼' : '◆');
    const on = ordName(o);
    const key = '<div class="pc-key"><i class="k1"></i>your troops <i class="k2"></i>holding <i class="k3"></i>enemy</div>';
    if (looks.length === 1) {
      const { c, L } = looks[0];
      const multi = this.armies[0].corps.length > 1 || this.armies[1].corps.length > 1;
      card.className = 'plan-card ' + L.verdict;
      card.innerHTML = `
        <div class="pc-h"><b class="zh">${on.zh}</b><span class="pc-n">${on.name}${multi ? ` · ${c.T.zh[0]} ${c.T.name}` : ''}</span><button class="pc-x" aria-label="Cancel">${SVG.x}</button></div>
        <div class="pc-vs">${L.facing}</div>
        <div class="pc-why"><i>${mark(L.verdict)}</i><span>${L.why}</span></div>
        <div class="pc-chips">${L.chips.map((x) => `<i class="${x.c}">${x.t}</i>`).join('')}</div>
        <div class="pc-risk">${L.risk}</div>
        ${key}${go}`;
    } else {
      // an order to several armies: one line each, the worst outlook colours the card
      const worst = looks.some((x) => x.L.verdict === 'bad') ? 'bad' : looks.every((x) => x.L.verdict === 'good') ? 'good' : 'even';
      card.className = 'plan-card multi ' + worst;
      card.innerHTML = `
        <div class="pc-h"><b class="zh">${on.zh}</b><span class="pc-n">${on.name} · all armies</span><button class="pc-x" aria-label="Cancel">${SVG.x}</button></div>
        ${looks.map(({ c, L, why }) => `<div class="pc-row ${L.verdict}${why ? ' off' : ''}"><b class="zh">${c.T.zh[0]}</b><i>${mark(L.verdict)}</i><span>${why === 'same' ? 'Already doing this.' : why === 'routing' ? 'Routing: no order reaches them.' : why ? `Fall Back ${why}.` : L.short}</span></div>`).join('')}
        <div class="pc-risk">Tap one army's badge to give it a different order.</div>
        ${key}${go}`;
    }
  }

  confirmPlan() {
    const o = this.plan?.o;
    if (!o) return;
    const open = this.plan.corps.filter((c) => !this.blocked(c, o));
    if (!open.length) { Audio.sfx('cancel'); return; }
    this.endPlan(true);
    const wait = open.filter((c) => c.orderCd > 0), now = open.filter((c) => !(c.orderCd > 0));
    // an army whose last order is still passing down the ranks takes this one as soon as it can
    for (const c of wait) c.queued = o;
    if (now.length) this.giveOrder(o, now);
    else {
      Audio.sfx('confirm');
      const on = ordName(o);
      this.msg(`<span class="mv">${on.zh} ${on.name}</span> follows as soon as the ranks are ready.`);
    }
  }

  giveOrder(o, list, side = 0) {
    const a = this.armies[side];
    for (const c of list || this.selCorps()) { c.queued = null; this.orderCorps(c, o); }
    if (this.dark) {
      // night (a Versus field): the order goes out with one low drum, the same for every order, and nobody calls it
      Audio.sfx('drum', { vol: 0.5, pan: side ? 0.4 : -0.4 });
      this.refreshOrders();
      return;
    }
    this.say(side, 'order_' + o);
    if (o === 'charge') {
      Audio.sfx('charge', { vol: 0.8, pan: side ? 0.4 : -0.4 });
      if ((list || a.corps).some((c) => c.T.mount)) Audio.sfx('horse');
    } else this.orderCue(side, o);
    this.refreshOrders();
    Audio.sfx('confirm', side ? { pan: 0.4 } : undefined);
    if (side === 0) this.signal?.('order');
  }

  // Versus: a player's pad gives an order. It goes out at once, to every army of that side that can take it; an
  // army whose last order is still passing down the ranks takes this one the moment it can. For a moment the field
  // shows what the order sets in motion, in that player's colour, so both can read it.
  vsOrder(side, o) {
    if (!this.versus || this.mode !== 'fight' || this.result || this.dare || !ORDER_FX[o]) return;
    const a = this.armies[side];
    const open = a.corps.filter((c) => c.alive > 0 && !this.blocked(c, o));
    if (!open.length) { Audio.sfx('cancel', { vol: 0.5, pan: side ? 0.4 : -0.4 }); return; }
    const wait = open.filter((c) => c.orderCd > 0), now = open.filter((c) => !(c.orderCd > 0));
    for (const c of wait) c.queued = o;
    if (!now.length) { Audio.sfx('select', { pan: side ? 0.4 : -0.4 }); return; }
    this.giveOrder(o, now, side);
    if (this.planView && !this.dark) {
      const col = a.fac.color2 || a.fac.color;
      this.planView.show(now.map((c) => {
        const P = this.planOf(c, o, { enemy: true });
        for (const k of ['arrows', 'rings', 'bars', 'units']) for (const x of P[k]) x.color = col;
        return P;
      }));
      this.planView.fade(1.8);
    }
  }

  // The second commander's pad gives an order to their army (cfg.coop). Like a Versus pad it goes out at once, or
  // follows as soon as the last order has passed down the ranks; the field shows it in Player 2's colour.
  coopOrder(o) {
    const c = this.p2Corps();
    if (!c || this.mode !== 'fight' || this.result || !ORDER_FX[o]) return false;
    if (c.alive <= 0 || this.blocked(c, o)) { coopDeny(); return false; }
    // (the other player has a card open, and the clock stands: the order goes out as it closes)
    if (c.orderCd > 0 || this.dare || this.plan) { c.queued = o; Audio.sfx('select', { pan: 0.2 }); return true; }
    c.queued = null;
    this.orderCorps(c, o);
    Audio.sfx('confirm', { vol: 0.7, pan: 0.2 });
    this.orderCue(0, o);
    const on = ordName(o);
    this.msg(`<b style="color:${COOP_SIDE.color2}">${coopWho(this.cfg).name}</b> · ${c.T.zh[0]} <span class="mv">${on.zh} ${on.name}</span>`);
    this.refreshOrders();
    if (this.planView && !this.plan) {
      const P = this.planOf(c, o, { enemy: true });
      for (const k of ['arrows', 'rings', 'bars', 'units']) for (const x of P[k]) x.color = COOP_SIDE.color2;
      this.planView.show([P]);
      this.planView.fade(1.8);
    }
    return true;
  }

  endPlan(keep = false) {
    if (!this.plan) return;
    this.plan = null;
    this.camState.planView = false;
    this._safe = null;
    this.hud?.classList.remove('planning');
    this.hud?.querySelector('.plan-card')?.classList.add('hidden');
    this.hud?.querySelectorAll('.ord').forEach((b) => b.classList.remove('pre'));
    if (keep) this.planView?.fade(2.4); else this.planView?.clear();
  }

  // A tap on the open field puts the plan away; a tap on one of your armies picks it (again: back to all).
  onTap(x, y) {
    if (this.dare) return;
    if (!this.versus && this.ocmd?.[0]) { Audio.sfx('close'); closeCommand(this, 0); return; }
    if (!this.plan && !this.drawMode && x !== undefined) { const s = this.officerAt(x, y); if (s >= 0 && toggleCommand(this, s)) return; }
    if (this.versus) return;
    if (this.plan) { Audio.sfx('cancel'); this.endPlan(); return; }
    if (this.drawMode && x !== undefined) { this.drawTap(x, y); return; }
    const a = this.armies?.[0];
    if (!a || a.ai || this.mode !== 'fight' || this.myCorps().length < 2 || x === undefined) return;
    const v = new THREE.Vector3(), w = window.innerWidth, h = window.innerHeight;
    let best = null, bd = 64;
    for (const c of this.myCorps()) {
      if (c.alive <= 0) continue;
      v.set(c.cx, 1.2, c.cz).project(this.camera);
      if (v.z > 1) continue;
      const d = Math.hypot((v.x * 0.5 + 0.5) * w - x, (-v.y * 0.5 + 0.5) * h - y);
      if (d < bd) { bd = d; best = c; }
    }
    if (best) this.select(this.sel === best ? null : best);
  }

  // The side whose officer, one that a player leads, stands under a finger: on the figure or on the name over it. Or -1.
  officerAt(x, y) {
    const v = new THREE.Vector3(), w = window.innerWidth, h = window.innerHeight, k = Math.min(w, h) < 560 ? 26 : 32;
    let best = -1, bd = Infinity;
    for (const a of this.armies || []) {
      if (!mayCommand(this, a.side)) continue;
      const at = (y0) => { v.set(a.G.x, (a.G.y || 0) + y0, a.G.z).project(this.camera); return v.z > 1 ? null : [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]; };
      const lo = at(0), hi = at(a.G.gm.height * 1.2 + 1.2);
      if (!lo || !hi) continue;
      const d = Math.hypot(x - clamp(x, Math.min(lo[0], hi[0]), Math.max(lo[0], hi[0])), y - clamp(y, hi[1] - 22, lo[1]));
      if (d < k && d < bd) { bd = d; best = a.side; }
    }
    return best;
  }

  // 將令: what the officer does with their own hands, until told otherwise (js/command.js). `auto`: their own judgement.
  commandOfficer(side, id, quiet = false) {
    const a = this.armies?.[side], c = CMD[id];
    if (!a || !c || a.G.dead) return;
    const G = a.G, same = (a.cmd || 'auto') === id;
    a.cmd = id === 'auto' ? null : id;
    // a rider told to stand or pull back reins in at once, and the place to stand is where the horse stops
    if (G.dash && (id === 'hold' || id === 'back')) G.dash.len = Math.min(G.dash.len, G.dash.went + 2.5);
    a.cmdAt = { x: G.x + (G.dash ? G.dash.ux * (G.dash.len - G.dash.went) : 0), z: G.z + (G.dash ? G.dash.uz * (G.dash.len - G.dash.went) : 0) };
    G.target = null; G.retarget = 0; G.stuckT = 0;
    showCommand(this, side);
    if (quiet) return;
    const pan = this.versus ? { pan: side ? 0.4 : -0.4 } : undefined;
    Audio.sfx(same ? 'select' : 'confirm', pan);
    if (same) return;
    if (!(this.dark && this.versus)) this.msg(`<b style="color:${a.fac.color2 || '#fff'}">${esc(a.gen.name)}</b>: <span class="mv">${c.name(a)}</span>`);
    if (id !== 'auto') {
      this.say(side, `cmd_${id}`, true);
      if (id === 'hunt') { const F = a.enemy.G; this.fx.ring(F.x, F.z, 0.8, 4.5, a.fac.color, 0.9, 0.2, 3); }
      else this.fx.ring(G.x, G.z, 0.8, 4, a.fac.color, 0.7, 0.2, 3);
    }
    this.signal?.('cmd');
  }


  // ---------------- drawn paths (js/pathdraw.js) ----------------
  // Manual mode (the 行軍 Manual button; the code still calls it draw mode). In it, a finger that touches one of
  // your armies and drags draws the path that army will march; a tap on an army picks it (it stays picked until
  // another is tapped), and with an army picked a tap on open ground sends it straight there, and a drag that
  // starts anywhere draws its path. Two fingers still move and zoom the view. Your other buttons keep working as ever.
  //
  // Single player: Manual pauses the battle. The clock stops, a light dark tint lies over the field, and the
  // Manual button becomes Done; the player lays out as many paths as they like and taps Done to go on. Musou and
  // Duel also end the pause, since they need the battle running.
  // Multiplayer (cfg.multiplayer): there is no pause, because the other player's battle cannot be stopped. Manual
  // works as it did before the pause was added: the battle runs on, slowing to DRAW_SLOW only while a finger draws.
  manualPauses() { return !this.multiplayer; }

  /** The battle is stopped for Manual orders (single player only). */
  get manualPaused() { return this.drawMode && this.mode === 'fight' && this.manualPauses(); }

  toggleDraw(on, quiet = false) {
    if (!this.hud) return;
    if (on && (this.mode !== 'fight' || this.armies[0].ai || this.dare || this.cfg.manual === false)) return;
    const was = this.drawMode;
    this.drawMode = on;
    if (on) this.coachHold = false; // the lesson's hold gives way to Manual's own pause
    this.dropStroke();
    if (on) { this.endPlan(); if (!this.versus) closeCommands(this); }
    const pause = on && this.manualPauses();
    this.hud.classList.toggle('drawing', on);
    this.hud.classList.toggle('manual-paused', pause);
    const b = this.hud.querySelector('.bh-manual');
    if (b) {
      b.classList.toggle('on', on);
      b.classList.toggle('done', pause);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', pause ? 'Done: end Manual and go on with the battle' : 'Manual: lead your armies by hand');
      const zh = b.querySelector('.zh'), en = b.querySelector('.en');
      if (zh) zh.textContent = pause ? '完畢' : '行軍';
      if (en) en.textContent = pause ? 'Done' : 'Manual';
    }
    if (!quiet) Audio.sfx(on ? 'select' : 'click');
    if (was !== on) this.signal?.(on ? 'manualOn' : 'manualOff');
    if (on && this.sel && this.sel.alive > 0) this.select(this.sel, false);
    else if (!on && this.planView?.active && !this.plan) this.planView.fade(0.8);
    this.drawHint();
  }

  // The lesson that hands over 行軍 Manual (first battle of chapter 2; js/tutorial.js guide). The battle waits
  // while it asks for the first tap (coachHold); after that Manual's own pause holds it. this.guide is set by the app.
  teachManual() {
    if (!this.guide || !this.hud) return;
    const hold = () => { if (!this.drawMode) this.coachHold = true; };
    const done = this.manualPauses() ? ', then tap <b>Done</b> and they march' : '';
    const steps = [
      { text: '<b>New: 行軍 Manual.</b> Lead your armies by hand. Tap <b>Manual</b>' + (this.manualPauses() ? ': the battle waits while you plan.' : '.'), target: '.bhud .bh-manual', until: 'manualOn', show: hold },
      { text: 'Drag from one of your armies to draw its road. A tap on the ground sends it straight there.', until: 'pathDrawn', back: 'manualOff', drag: () => this.coachDrag(), at: 'low' },
      { text: `Good. Give each army its road if you like${done}.`, target: '.bhud .bh-manual', until: 'manualOff' },
      { text: 'They march your road and hold at its end. Use Manual to flank, or to pull a broken army back.', until: 'never', timeout: 7 },
    ];
    // a player who found the button before the lesson came starts at the drawing
    this.guide(this.drawMode ? steps.slice(1) : steps, (skipped) => { this.coachHold = false; this.onManualTaught?.(skipped); });
  }

  // 將令 The officer's own orders are shown once, in a battle after the lessons on Manual.
  teachCommand() {
    if (!this.guide || this.versus || this.coop) return;
    try { if (localStorage.getItem('rtk.cmdTip')) return; } catch (e) { return; }
    setTimeout(() => {
      if (!this.armies || !mayCommand(this, 0) || this.plan || this.drawMode || this.ocmd?.[0]) return;
      try { localStorage.setItem('rtk.cmdTip', '1'); } catch (e) { /* private window */ }
      this.guide([{ text: `<b>${esc(this.armies[0].gen.name)}</b> takes orders too. Tap the portrait.`, target: '.bh-side.left .bh-por', until: 'cmdOpen', timeout: 8 }]);
    }, 6500);
  }

  // the ghost finger's stroke for the lesson: from one of the player's armies most of the way toward the enemy
  coachDrag() {
    const a = this.armies?.[0], b = this.armies?.[1];
    const c = a && (this.sel?.alive > 0 ? this.sel : this.myCorps().find((k) => k.alive > 0));
    const e = b?.corps.filter((k) => k.alive > 0).sort((p, q) => Math.hypot(p.cx - c.cx, p.cz - c.cz) - Math.hypot(q.cx - c.cx, q.cz - c.cz))[0];
    if (!c || !e) return null;
    const w = window.innerWidth, h = window.innerHeight, v = new THREE.Vector3();
    const scr = (x, z) => { v.set(x, 1.2, z).project(this.camera); return v.z > 1 ? null : [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]; };
    const p0 = scr(c.cx, c.cz), p1 = scr(c.cx + (e.cx - c.cx) * 0.6, c.cz + (e.cz - c.cz) * 0.6 + 4);
    return p0 && p1 ? [...p0, ...p1] : null;
  }

  // the line under the top bar that says what a touch will do now
  drawHint() {
    const b = this.hud?.querySelector('.draw-banner span');
    if (!b || !this.drawMode) return;
    const c = this.sel && this.sel.alive > 0 ? this.sel : null;
    const done = this.manualPauses() ? ', then tap Done' : '';
    b.textContent = c
      ? `Drag a path for your ${c.T.name.toLowerCase()}, or tap the ground to send them there${done}`
      : `Touch one of your armies and drag the path it will march${done}`;
  }

  // the point on the ground under screen point (x, y), or null when the view does not meet the ground there
  groundAt(x, y) {
    const r = this._ray || (this._ray = new THREE.Raycaster());
    const v = this._rv || (this._rv = new THREE.Vector2());
    v.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    r.setFromCamera(v, this.camera);
    const o = r.ray.origin, d = r.ray.direction;
    if (d.y > -1e-4) return null;
    const t = -o.y / d.y;
    return [o.x + d.x * t, o.z + d.z * t];
  }

  // the player's army under a finger: the one with a man nearest it on screen (or whose block it is on)
  drawHit(x, y, reach = DRAW_PICK) {
    const a = this.armies?.[0];
    if (!a) return null;
    const v = this._hv2 || (this._hv2 = new THREE.Vector3()), w = window.innerWidth, h = window.innerHeight;
    const g = this.groundAt(x, y);
    let best = null, bd = reach;
    for (const c of this.myCorps()) {
      if (c.alive <= 0) continue;
      if (g && Math.abs(g[0] - c.cx) < c.hd * 0.8 + 1 && Math.abs(g[1] - c.cz) < c.hw * 0.8 + 1 && bd > 1) { best = c; bd = 1; continue; }
      const live = c.units.filter((u) => !u.dead);
      const step = Math.max(1, Math.floor(live.length / 40));
      for (let i = 0; i < live.length; i += step) {
        const u = live[i];
        v.set(u.x, 1, u.z).project(this.camera);
        if (v.z > 1) continue;
        const d = Math.hypot((v.x * 0.5 + 0.5) * w - x, (-v.y * 0.5 + 0.5) * h - y);
        if (d < bd) { bd = d; best = c; }
      }
    }
    return best;
  }

  // a finger comes down: in draw mode, on your army (or anywhere, with an army picked) it starts a path
  onDown(x, y) {
    this.stroke = null;
    if (!this.drawMode || this.mode !== 'fight' || this.dare || this.plan || this.armies[0].ai) return;
    const c = this.drawHit(x, y) || (this.sel && this.sel.alive > 0 ? this.sel : null);
    if (!c) return;
    const g = this.groundAt(x, y);
    this.stroke = { c, raw: g ? [g] : [], live: false, mark: null };
  }

  strokeTo(x, y) {
    const S = this.stroke;
    if (!S) return;
    if (S.c.alive <= 0 || S.c.rout > 0) { this.dropStroke(); return; }
    if (!S.live) {
      S.live = true;
      if (this.sel !== S.c) this.select(S.c);
      S.mark = new PathMark(this.scene);
      this.pathMarks.push(S.mark);
    }
    const g = this.groundAt(x, y);
    if (!g) return;
    const last = S.raw[S.raw.length - 1];
    if (last && Math.hypot(g[0] - last[0], g[1] - last[1]) < 0.5) return;
    S.raw.push(g);
    S.mark.set(shapePath(S.raw, [S.c.cx, S.c.cz], FX_X - 4, FX_Z - 6), true);
  }

  // the finger lifts: a drawn line becomes the army's march
  onUp() {
    const S = this.stroke;
    this.stroke = null;
    if (!S?.live) return;
    if (!this.sendPath(S.c, S.raw, S.mark)) S.mark.finish(0.3);
  }

  dropStroke() {
    const S = this.stroke;
    this.stroke = null;
    if (S?.mark) S.mark.finish(0.25);
  }

  drawTap(x, y) {
    this.stroke = null;
    const a = this.armies?.[0];
    if (!a || a.ai || this.mode !== 'fight') return;
    // with an army picked, only a tap right on another army switches to it; near misses send the picked one
    const mine = this.myCorps();
    const hit = this.drawHit(x, y, this.sel || mine.length === 1 ? DRAW_PICK * 0.45 : DRAW_PICK);
    if (hit && hit !== this.sel) { this.select(hit); return; }
    // A tap on the army already picked does not let it go. A player who comes back to Manual taps their army to be
    // sure of it and then the ground: letting it go on the first tap left the second with nothing to send. It is a
    // tap on the ground the army stands on: far enough from its middle, it sends the army there.
    const c = this.sel && this.sel.alive > 0 ? this.sel : mine.length === 1 && mine[0].alive > 0 ? mine[0] : null;
    const g = this.groundAt(x, y);
    if (c && g) { if (!this.sendPath(c, [g])) { if (hit) this.select(c); else Audio.sfx('cancel'); } return; }
    Audio.sfx('cancel');
    const b = this.hud?.querySelector('.draw-banner');
    if (b) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }
  }

  // Send army c along the line drawn through ground points `raw` (it starts from where the army stands).
  // Returns false when it cannot go (routing, gone, or the line is too short to be a path).
  sendPath(c, raw, mark = null) {
    if (c.alive <= 0 || c.side !== 0) return false;
    if (c.rout > 0) { this.msg(`Your ${c.T.name.toLowerCase()} are running and hear no orders.`, 'bad'); return false; }
    const pts = shapePath(raw, [c.cx, c.cz], FX_X - 4, FX_Z - 6);
    if (pts.length < 2) return false;
    const inFight = c.engaged > 0; // in contact as the order comes: the march opens with a run that breaks it
    this.orderCorps(c, 'advance', true); // ends any order or path it had
    c.queued = null;
    if (!mark) { mark = new PathMark(this.scene); this.pathMarks.push(mark); }
    mark.set(pts, false);
    const W = makeWalk(pts);
    c.path = { W, s: 0, t: 0, late: 0, mark, head: headingAt(W, 0, 5), run: inFight ? PATH_BREAK_T : 0 };
    for (const u of c.units) { u.wait = null; u.retarget = 0; }
    c.wheel ||= 0;
    Audio.sfx('confirm');
    this.orderCue(0, 'advance');
    this.say(0, 'order_advance');
    this.refreshOrders();
    this.signal?.('order');
    this.signal?.('pathDrawn');
    return true;
  }

  // What the ground takes from an army's pace: mud, or the river (chained ships go at half speed).
  groundK(c) { return (this.mire ? (c.T.mount ? this.mire.mount : this.mire.foot) : 1) * (this.naval ? this.naval.paceK(c) : 1); }
  // An army on a drawn path: its mark walks the line at the pace of its men, waits for them when they fall
  // behind or when a foe bars the way, and the ranks wheel to face the way they go. At the end it holds there.
  // Foes beside and behind the men do not hold them: a path leads an army out of a fight (and it is struck as it goes).
  followPath(c, dt) {
    const P = c.path, W = P.W;
    P.t += dt;
    const at = pointAt(W, P.s);
    const lag = Math.hypot(c.cx - at[0], c.cz - at[1]);
    // (only men with a foe in their way count as fighting: see PATH_AHEAD)
    const busy = c.engaged > Math.max(3, c.alive * PATH_BUSY);
    if (P.run > 0) P.run -= dt;
    if (!busy && lag < 6 + c.depth * 0.3 && P.s < W.len) P.s = Math.min(W.len, P.s + c.T.speed * 0.9 * c.F.speed * Math.max(0.6, c.morale) * (P.run > 0 ? PATH_BREAK : 1) * this.groundK(c) * dt);
    const p = pointAt(W, P.s);
    c.anchorX = p[0] - c.dir * c.slotMid;
    c.anchorZ = p[1];
    const [hx, hz] = P.head = headingAt(W, P.s, 5);
    c.wheel = turnTo(c.wheel || 0, Math.atan2(hz, hx) - Math.atan2(0, c.dir), 1.4 * dt);
    P.mark.walked(P.s - 2);
    if (P.s >= W.len) {
      // there: the men have caught up with the end of the line (or have been held off it for a good while, or are
      // set upon as they come up: then they turn and hold where they are)
      P.late += dt;
      if (Math.hypot(c.cx - p[0], c.cz - p[1]) < 3.5 || P.late > 8 || (busy && P.late > 0.5)) this.arrivePath(c);
    }
  }

  arrivePath(c) {
    const P = c.path;
    c.path = null;
    P.mark.walked(P.W.len);
    P.mark.finish(1.4);
    this.orderCorps(c, 'hold', true);
    c.orderCd = 0;
    this.refreshOrders();
    if (c.side === 0 && !c.army.ai) {
      this.msg(`Your ${c.T.name.toLowerCase()} reach the end of their path and hold there.`);
      this.orderCue(0, 'hold');
    }
    this.signal?.('path');
  }

  // Put one army under an order. Silent: announcing it is up to the caller.
  orderCorps(c, o, quiet = false) {
    const a = c.army, d = c.dir, changed = c.order !== o;
    if (c.path) { c.path.mark.finish(0.6); c.path = null; } // any order ends a march along a drawn path
    if (o === 'retreat' && changed) { c.retreatT = 0; c.retreatCd = RETREAT_CD + RETREAT_T; }
    c.order = o;
    if (changed && !quiet) c.orderCd = ORDER_CD;
    // with another army to hold the front, the whole of this one goes round; alone, it sends its wings
    c.navSide = null;
    c.fullFlank = !this.naval && o === 'flank' && a.corps.some((x) => x !== c && x.alive >= 8 && !(x.rout > 0) && x.order !== 'retreat' && x.order !== 'flank');
    c.navFlank = null;
    if (c.cx !== undefined && c.alive > 0) {
      // the ranks re-form on a new mark: where they stand, or (falling back) well behind it
      const back = o === 'retreat' ? 26 : 0;
      c.anchorX = clamp(c.cx - d * (c.slotMid * (o === 'retreat' ? 0.6 : 1) + back), -FX_X + 4, FX_X - 4);
      c.anchorZ = c.cz;
    }
    const e = a.enemy;
    const fs = e && Math.abs(c.cz - e.cz) > 4 ? Math.sign(c.cz - e.cz) : c.i % 2 ? -1 : 1;
    for (const u of c.units) { u.retarget = 0; u.fl = o === 'flank' && !this.naval && (u.wing || c.fullFlank) ? 1 : 0; u.fs = c.fullFlank ? fs : u.wing; }
    if (o === 'flank') c._flankedMsg = false;
  }

  // An order from outside the plan flow (tests, the opening, tools): to one army of a side, or to all of them.
  setOrder(side, o, quiet = false, which = null) {
    const a = this.armies[side];
    const list = which ? [which] : a.corps;
    const changed = list.filter((c) => c.order !== o && c.alive > 0);
    for (const c of list) this.orderCorps(c, o, quiet);
    if (changed.length && !quiet) {
      if (side === 1 || a.ai) this.announceOrders(a, changed);
      else this.say(side, 'order_' + o);
      if (o === 'charge') {
        Audio.sfx('charge', { vol: 0.8, pan: side === 0 ? -0.4 : 0.4 });
        if (changed.some((c) => c.T.mount)) Audio.sfx('horse');
      }
    }
    this.refreshOrders();
  }

  // Every order has a field signal, so a change of plan can be heard as well as read: drums to advance, a
  // single heavy beat and a clapper to hold, the horn to go round, the gong to fall back (鳴金). A charge has its own cry.
  orderCue(side, o) {
    if (this.mode !== 'fight' && this.mode !== 'intro') return;
    const pan = side === 0 ? -0.4 : 0.4, v = side === 0 ? 0.8 : 1;
    const at = (ms, name, vol) => setTimeout(() => { if (this.armies && this.mode !== 'end') Audio.sfx(name, { vol: vol * v, pan }); }, ms);
    if (o === 'advance') { at(0, 'drum', 0.55); at(300, 'drum', 0.45); at(600, 'drum', 0.6); }
    else if (o === 'hold') { at(0, 'drum', 0.6); at(160, 'wood', 0.5); }
    else if (o === 'flank') at(0, 'horn', 0.5);
    else if (o === 'retreat') { at(0, 'gong', 0.45); at(420, 'gong', 0.35); }
  }

  // An AI officer's new orders: one line in the log, and his intention flashes on the field for a moment.
  announceOrders(a, changed) {
    const many = a.corps.length > 1;
    const txt = changed.map((c) => { const on = ordName(c.order); return `${many ? `${c.T.zh[0]} ` : ''}<span class="mv">${on.zh} ${on.name}</span>`; }).join(' · ');
    this.msg(`<b style="color:${a.fac.color2 || '#fff'}">${esc(a.gen.name)}</b> orders ${txt}!`, a.side === 1 ? 'bad' : '');
    this.say(a.side, 'order_' + changed[0].order);
    if (changed.some((c) => c.order === 'charge')) {
      Audio.sfx('charge', { vol: 0.8, pan: a.side === 0 ? -0.4 : 0.4 });
      if (changed.some((c) => c.order === 'charge' && c.T.mount)) Audio.sfx('horse');
    } else this.orderCue(a.side, changed[0].order);
    this.refreshOrders();
    if (a.side === 1 && this.mode === 'fight' && this.planView && !this.plan && !this.planView.active) {
      this.planView.show(changed.map((c) => { const on = ordName(c.order); return { ...this.planOf(c, c.order, { enemy: true, label: `${many ? `${c.T.zh[0]} ` : 'Enemy: '}${on.zh} ${on.name}` }), dim: true }; }));
      this.planView.fade(3);
    }
  }

  // The army badges, the order buttons for the chosen army, and which order answers the army it faces.
  refreshOrders() {
    if (!this.hud || !this.armies) return;
    const [A, B] = this.armies;
    this.armies.forEach((a, i) => {
      const el2 = this.hudEls?.sides[i].querySelector('.bh-ord');
      if (!el2) return;
      const tags = `${a.wall > 1 ? `<i class="bh-tag" title="City walls">城 +${Math.round((a.wall - 1) * 100)}% def</i>` : ''}${a.drill > 1 ? `<i class="bh-tag" title="Drilled troops">練 +${Math.round((a.drill - 1) * 100)}% atk</i>` : ''}`;
      if (a.corps.length > 1) {
        el2.innerHTML = a.corps.map((c) => `<span class="bo${c.alive <= 0 ? ' out' : ''}${c.rout > 0 ? ' rout' : ''}"><b>${c.T.zh[0]}</b>${c.alive > 0 ? orderLabel(c) : SVG.x}</span>`).join('') + tags;
      } else {
        const on = a.corps[0]?.path ? { zh: '行軍', name: 'Manual' } : ordName(a.order);
        el2.innerHTML = `<b>${on.zh}</b> ${on.name}${tags}`;
      }
    });
    const mine = this.selCorps();
    const c0 = mine[0], f = c0.foe || B.hq;
    const same = mine.every((c) => c.order === c0.order);
    this.hud.querySelectorAll('.ord').forEach((b) => {
      const o = b.dataset.o;
      b.classList.toggle('on', same && c0.order === o);
      const good = ORDER_FX[o].beats.includes(f.order) || orderMult(o, f.order) > 1, bad = ORDER_FX[f.order].beats.includes(o) || orderMult(o, f.order) < 1;
      b.classList.toggle('adv', good && !bad);
      b.classList.toggle('dis', bad);
      b.querySelector('em').textContent = bad ? '▼' : good ? '▲' : '';
    });
    const eo = ordName(f.order), k = ordName(ORDER_COUNTER[f.order]);
    const hint = this.hud.querySelector('.ord-hint');
    const who = B.corps.length > 1 && !f.pseudo ? `Their ${f.T.name}` : 'Enemy';
    if (hint) hint.innerHTML = `${who} · <b>${eo.name}</b> &nbsp; Counter · <b class="g">${k.name}</b>${same && c0.order === k.id ? ' ✓' : ''}`;
    const box = this.hud.querySelector('.bh-corps');
    if (box) box.querySelectorAll('.cchip').forEach((b) => {
      const c = b.dataset.c === 'all' ? null : A.corps[+b.dataset.c];
      b.classList.toggle('sel', this.sel === c || (!c && !(this.sel && this.sel.alive > 0)));
      if (c) {
        b.classList.toggle('out', c.alive <= 0);
        b.disabled = c.alive <= 0;
        // the order's word, or its two characters when a narrow chip would cut the word off (checked when either changes)
        const w = c.alive <= 0 ? ['Lost', '敗'] : c.rout > 0 ? ['Rout', '潰'] : c.path ? ['Manual', '行軍'] : [ordName(c.order).name, ordName(c.order).zh];
        if (b._w !== w[0]) {
          const em = b.querySelector('em');
          b._w = w[0]; em.textContent = w[0]; em.classList.remove('zh');
          if (b.scrollWidth > b.clientWidth + 1) { em.textContent = w[1]; em.classList.add('zh'); }
        }
      }
    });
    if (this.versus) refreshVersus(this);
    if (this.coop) refreshCoop(this);
  }

  msg(text, cls = '', hold = 2600) {
    if (!this.hudEls || this.mode === 'duel') return;
    if (this.versus) cls = ''; // no side is "you": nothing is good news or bad
    const wait = (this._stampUntil || 0) - performance.now() / 1000;
    if (wait > 0) { // a title is up: say it when the title has gone, if the fight is still on
      const mode = this.mode;
      this.soon(() => this.armies && this.hudEls && (this.mode === mode || this.mode === 'fight') && this.msg(text, cls, hold), wait * 1000 + 30);
      return;
    }
    const m = el('div', 'bmsg ' + cls, text);
    this.hudEls.msgs.appendChild(m);
    setTimeout(() => m.classList.add('out'), hold);
    setTimeout(() => m.remove(), hold + 600);
    while (this.hudEls.msgs.children.length > 2) this.hudEls.msgs.firstChild.remove();
  }

  // ---- what happens on the water (js/naval.js calls these) ----
  // who an army is, in a line of news: "Your" for the player's own, the officer's name otherwise
  whose(side) { return side === 0 && !this.versus && !this.armies[0].ai ? 'Your' : `${esc(this.armies[side].gen.name)}'s`; }
  newsCls(side, bad = true) { return (side === 0) === bad ? 'bad' : 'good'; }
  // two enemy ships touch: the men can cross (the first time, the battle's cry)
  onBoard(A, B) {
    if (this.mode !== 'fight') return;
    if (!this._boarded) {
      this._boarded = true;
      if (A.dyke || B.dyke) this.stamp('登堤', 'UP THE BANK!'); else this.stamp('接舷', 'BOARD!');
      Audio.sfx('charge', { vol: 0.55 });
      this.say(A.side, 'board', true);
    } else if (this.time - (this._boardSay ?? -99) > 14) { this._boardSay = this.time; this.say(Math.random() < 0.5 ? A.side : B.side, 'board'); }
  }
  // a ship driven into another at speed
  onRam(by, hit, k) {
    if (this.mode !== 'fight') return;
    if (this.time - (this._ramMsg ?? -99) < 6) return;
    this._ramMsg = this.time;
    if (k > 0.6 && !this._rammed) { this._rammed = true; this.stamp('衝角', 'RAMMED!'); }
    this.say(by.side, 'ram', true);
    this.soon(() => this.armies && this.say(hit.side, 'rammed'), 1400);
    const kind = by.kind?.name?.toLowerCase() || 'ships';
    this.msg(`${this.whose(by.side)} <b>${by.kind?.zh || ''} ${kind}</b> ram ${hit.side === 0 && !this.versus && !this.armies[0].ai ? 'your' : `${esc(this.armies[hit.side].gen.name)}'s`} line: men go over the side!`, this.newsCls(hit.side));
  }
  // the fire ships are cut loose and the wind takes them in
  onFireships(from) {
    if (this.mode !== 'fight' || this._fireLoosed) return;
    this._fireLoosed = true;
    this.stamp('火船', 'FIRE SHIPS!', 'fire');
    Audio.sfx('horn', { vol: 0.6 });
    this.say(from, 'fireships', true);
    this.msg(`Fire ships on the wind, straight for ${this.whose(1 - from).replace('Your', 'your')} fleet!`, this.newsCls(1 - from));
  }
  // the first fire ship is set alight close in (its crew drop into the boats behind)
  onFireLit(f) {
    if (this.mode !== 'fight') return;
    Engine.addShake(0.2);
    this.msg('The fire ships are alight! Their crews drop into the boats behind.', this.newsCls(1 - (this.naval?.cfg.fireFrom ?? 1)));
  }
  // a ship catches fire
  onIgnite(d) {
    if (this.mode !== 'fight' && this.mode !== 'intro') return;
    if (d.side < 0 || this.time - (this._fireMsg ?? -99) < 5) return;
    this._fireMsg = this.time;
    const c = d.c;
    const what = d.dyke ? 'stand on the bank' : c ? `<b>${c.ship?.zh || ''} ${c.ship?.name?.toLowerCase() || 'ships'}</b>` : 'ships';
    this.msg(d.dyke ? 'Fire on the dyke!' : `${this.whose(d.side)} ${what} are burning!`, this.newsCls(d.side));
    this.soon(() => this.armies && this.say(d.side, 'burning', true), 900);
  }
  // the fire crosses along the chains (the price of a steady deck)
  onChainFire(d, o) {
    if (this._chainMsg) return;
    this._chainMsg = true;
    this.msg(`The fire runs along the chains: ${this.whose(d.side).replace('Your', 'your')} ships cannot break apart!`, this.newsCls(d.side));
  }

  stamp(zh, en, cls = '') {
    this._quietUntil = this._stampUntil = performance.now() / 1000 + 1.9;
    const s = this.hudEls.stamp;
    // the title has the screen to itself: the news on show makes way, and news that comes meanwhile waits (msg)
    for (const m of [...this.hudEls.msgs.children]) { m.classList.add('out', 'cut'); setTimeout(() => m.remove(), 220); }
    // (so do the names and numbers of the last blow: "The Duel Is Decided" fell across the move that decided it)
    for (const f of this.hud.querySelectorAll('.ftext, .dl-combo, .dcall, .dl-strike')) f.classList.add('cut');
    s.className = 'bh-stamp show ' + cls;
    s.style.setProperty('--n', Math.max(2, [...zh].length));
    s.innerHTML = `<div class="zh">${zh}</div><div class="en">${en}</div>`;
    clearTimeout(this._stampT);
    this._stampT = setTimeout(() => { s.className = 'bh-stamp'; }, 2200);
  }

  // The Musou banner (.mu): it arrives BAND_IN after the press, each character of the move's name slams down in
  // turn, and at the release it is cut away (css/techniques.css). It keeps to the real clock, as the opening does.
  // The quick one (.quick) is there at once, small and to his side, and stays a moment into the move.
  cutIn(army, quick = false) {
    const awake = !!army.gs?.awake;
    const c = el('div', 'cutin mu ' + (army.side === 0 ? 'l' : 'r') + (awake ? ' awake' : '') + (quick ? ' quick' : ''));
    c.style.setProperty('--fc', army.fac.color);
    c.style.setProperty('--mu-in', `${quick ? 0.03 : BAND_IN}s`);
    artOf(army.gen);
    const sp = artName(army.gen, awake);
    const chars = [...(sp.zh || '無雙')].map((ch, i) => `<span style="--i:${i}">${esc(ch)}</span>`).join('');
    c.innerHTML = `<div class="ci-band"></div><div class="ci-por"></div>
      <div class="ci-txt"><div class="zh">${chars}</div><div class="en">${esc(sp.name)}</div><div class="who">${esc(army.gen.name)}</div></div>`;
    this.hud.appendChild(c);
    battleBust(army.gen, c.querySelector('.ci-por'), c.classList.contains('l'), !!army.gs?.awake);
    const end = quick ? QUICK_OPEN + 0.5 : MUSOU_OPEN - 0.05;
    this.realEvents.push({ t: end, fn: () => c.classList.add('out') });
    this.realEvents.push({ t: end + 0.4, fn: () => c.remove() });
    return c;
  }

  // The slash that cuts the banner away at the release, and after the move the count of the men who fell in it.
  musouSlash(army) {
    const s = el('div', 'mu-slash ' + (army.side === 0 ? 'l' : 'r'));
    s.style.setProperty('--fc', army.fac.color);
    this.hud.appendChild(s);
    this.realEvents.push({ t: 0.5, fn: () => s.remove() });
    return s;
  }
  musouTally(army, n) {
    if (!this.hud || !(n > 0)) return;
    const t = el('div', 'mu-tally ' + (army.side === 0 ? 'l' : 'r'));
    t.style.setProperty('--fc', army.fac.color);
    t.innerHTML = `<b>${n}</b><span class="zh">人斬</span><span class="en">${n === 1 ? 'man felled' : 'men felled'}</span>`;
    this.hud.appendChild(t);
    this.realEvents.push({ t: 1.9, fn: () => t.classList.add('out') });
    this.realEvents.push({ t: 2.4, fn: () => t.remove() });
    return t;
  }

  updateHUD() {
    const e = this.hudEls;
    if (!e) return;
    const tn = performance.now();
    if (!(tn - (this._dzT || 0) < 400)) {
      // the Duel button says how the other officer is likely to answer
      this._dzT = tn;
      const b = e.duelBtn || (e.duelBtn = this.hud.querySelector('.ub.duel')), me = this.armies[0];
      if (b && !me.ai && !this.versus) {
        const ok = this.duelReady(0), wait = Math.ceil(DARE_CD - (this.time - (me.dareAt ?? -99)));
        const p = this.duelWill(me.enemy, me);
        const txt = this.mode !== 'fight' ? '' : !ok && wait > 0 ? `${wait}s` : p >= 0.7 ? 'will accept' : p >= 0.4 ? 'may accept' : p > 0 ? 'likely refuses' : 'will scorn you';
        const cls = !ok ? '' : p >= 0.7 ? 'good' : p >= 0.4 ? 'even' : 'bad';
        if (b._t !== txt) { b._t = txt; b.querySelector('.dz').textContent = txt; b.querySelector('.dz').className = `dz ${cls}`; }
        if (b.disabled !== !ok) b.disabled = !ok;
      }
    }
    this.armies.forEach((a, i) => {
      const s = e.sides[i];
      // cache the bar elements once; only touch the DOM when a value actually changes
      const q = s._q || (s._q = { hp: s.querySelector('.hp'), hpI: s.querySelector('.hp i'), hpU: s.querySelector('.hp u'), hpB: s.querySelector('.hp b'), trI: s.querySelector('.tr i'), trU: s.querySelector('.tr u'), trB: s.querySelector('.tr b'), muI: s.querySelector('.mu i'), por: s.querySelector('.bh-por'), v: {} });
      const hpk = clamp(a.G.hp / a.G.maxhp, 0, 1);
      const hp = Math.ceil(Math.max(0, a.G.hp)), trk = a.start ? a.alive / a.start : 0, mu = Math.round(a.musou * 2) / 2;
      if (q.v.hp !== hp) {
        if (q.v.hp !== undefined && hp < q.v.hp - a.G.maxhp * 0.02) { q.por.classList.remove('hurt'); void q.por.offsetWidth; q.por.classList.add('hurt'); } // portrait flinches on a real blow
        q.v.hp = hp;
        q.hpI.style.transform = q.hpU.style.transform = `scaleX(${hpk})`; // <u> is the pale "damage just taken" bar that drains after a beat
        q.hpB.textContent = `HP ${hp}`;
        q.hp.classList.toggle('low', hpk < 0.3 && hp > 0);
      }
      const mor = Math.round(clamp(a.morale, 0, 1.2) * 20) * 5;
      if (q.v.alive !== a.alive || q.v.form !== a.F.zh || q.v.mor !== mor) {
        q.v.alive = a.alive; q.v.form = a.F.zh; q.v.mor = mor;
        q.trI.style.transform = q.trU.style.transform = `scaleX(${trk})`;
        const men = a.corps.reduce((n, c) => n + this.menOf(c), 0);
        // parts in order of what matters: on a narrow bar the troop name drops first, then the formation (css: .tr b)
        q.trB.innerHTML = `<span class="n">${men}</span><span class="t"> ${a.corps.length > 1 ? 'troops' : a.T.name}</span><span class="f"> · ${a.F.name}</span><span class="m"> · <em>Morale</em> ${mor}</span>`;
        s.classList.toggle('shaken', mor < 80 && a.alive > 0);
      }
      // struck from the side or from behind, or broken and running
      // (the army under the most pressure speaks for the side)
      let pk = 0, pc = null;
      for (const c of a.corps) if (c.alive > 0) { const k = c.press / clamp(c.start / 90, 0.4, 1.2); if (k > pk) { pk = k; pc = c; } }
      const rc0 = a.corps.find((c) => c.alive > 0 && c.rout > 0);
      const al = a.alive === 0 || this.mode === 'end' || this.mode === 'duel' ? '' : rc0 ? 'rout' : pk > 19 ? 'rear' : pk > (q.v.al ? 9 : 13) ? 'flank' : '';
      const alc = a.corps.length > 1 ? (al === 'rout' ? rc0 : pc)?.T.zh[0] || '' : '';
      if (q.v.al !== al || q.v.alc !== alc) {
        const was = q.v.al;
        q.v.al = al; q.v.alc = alc;
        q.al ||= s.querySelector('.bh-alert');
        q.al.className = 'bh-alert ' + al;
        const whoz = alc ? `${alc} ` : '';
        q.al.innerHTML = al === 'rout' ? `<b>${whoz}潰走</b> Routed` : al === 'rear' ? `<b>${whoz}背擊</b> Hit from behind` : al === 'flank' ? `<b>${whoz}側擊</b> Flanked` : '';
        if (al === 'rear' && was !== 'rear' && this.mode === 'fight') {
          const now = performance.now() / 1000;
          if (now - (a._rearSay || -99) > 9) { a._rearSay = now; this.say(a.side, 'flanked'); Audio.sfx('alert', { vol: .86, pan: a.side ? .32 : -.32 }); }
        }
      }
      if (q.v.mu !== mu) { q.v.mu = mu; q.muI.style.transform = `scaleX(${mu / 100})`; }
      const full = a.musou >= 100;
      if (q.v.full !== full) { q.v.full = full; s.classList.toggle('full', full); }
      if (this.mode === 'fight' && ((a.start > 10 && a.alive < a.start * 0.35) || hpk < 0.3)) this.climax();
    });
    const t = Math.max(0, Math.ceil(this.timeLeft));
    if (e._t !== t) { // once a second, not sixty times
      e._t = t;
      e.timer.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
      e.timer.classList.toggle('low', t <= 20);
      // the last twenty seconds: an arrow points to the side the clock would give the field to, in its colour
      const lead = t <= 20 && t > 0 && this.mode === 'fight' && !this.cfg.endure && !this.cfg.duelOnly ? this.clockGoesTo() : null;
      e.timer.classList.toggle('lead0', !!lead && !lead.even && lead.winner === 0);
      e.timer.classList.toggle('lead1', !!lead && !lead.even && lead.winner === 1);
      if (lead) e.timer.style.setProperty('--lead', this.armies[lead.winner].fac.color2 || '#fff');
    }
    if (e._ko !== this.kos[0]) {
      e._ko = this.kos[0];
      e.ko.textContent = this.kos[0];
      if (this.kos[0] && this.kos[0] % 10 === 0) { e.ko.classList.remove('pop'); void e.ko.offsetWidth; e.ko.classList.add('pop'); }
    }
    if (e.ko2 && e._ko2 !== this.kos[1]) { e._ko2 = this.kos[1]; e.ko2.textContent = this.kos[1]; }
    if ((this._mapT = (this._mapT || 0) + 1) % 4 === 0) this.drawMap();
    const mine = this.selCorps();
    // (an army that has broken cannot be given orders at all: its longer wait is not the buttons')
    const cd = Math.max(0, ...mine.map((c) => (c.rout > 0 ? 0 : c.orderCd || 0)));
    if (!this._ordBox) this._ordBox = this.hud.querySelector('.bh-orders');
    const hv = this._hv || (this._hv = {});
    if (hv.cool !== cd > 0) { hv.cool = cd > 0; this._ordBox.classList.toggle('cool', cd > 0); }
    const qd = mine.find((c) => c.queued)?.queued || null;
    if (this._queuedShown !== qd) { this._queuedShown = qd; this.hud.querySelectorAll('.ord').forEach((b) => b.classList.toggle('queued', b.dataset.o === qd)); }
    const cdk = clamp(cd / ORDER_CD, 0, 1).toFixed(2);
    if (hv.cd !== cdk) { hv.cd = cdk; this._ordBox.style.setProperty('--cd', cdk); }
    const rc = Math.max(0, ...mine.map((c) => (c.order === 'retreat' ? 0 : c.retreatCd || 0)));
    if (!this._rtBtn) this._rtBtn = this.hud.querySelector('.ord[data-o="retreat"]');
    if (hv.rcool !== rc > 0) { hv.rcool = rc > 0; this._rtBtn.classList.toggle('rcool', rc > 0); }
    const rck = clamp(rc / RETREAT_CD, 0, 1).toFixed(2);
    if (hv.rc !== rck) { hv.rc = rck; this._rtBtn.style.setProperty('--rc', rck); }
    // army badges: numbers left and a bar each
    if (this.armies[0].corps.length > 1) {
      const chips = this._chips || (this._chips = [...this.hud.querySelectorAll('.cchip:not(.all)')].map((b) => ({ b, n: b.querySelector('span'), bar: b.querySelector('u i'), v: {} })));
      this.armies[0].corps.forEach((c, i) => {
        const ch = chips[i];
        if (!ch) return;
        const men = this.menOf(c), st = c.alive <= 0 ? 'out' : c.rout > 0 ? 'rout' : c.press / clamp(c.start / 90, 0.4, 1.2) > 11 ? 'hit' : '';
        if (ch.v.men !== men) { ch.v.men = men; ch.n.textContent = men; ch.bar.style.transform = `scaleX(${c.start ? c.alive / c.start : 0})`; }
        if (ch.v.st !== st) { ch.v.st = st; ch.b.classList.toggle('rout', st === 'rout'); ch.b.classList.toggle('hit', st === 'hit'); if (st === 'out' || st === 'rout' || ch.v.was === 'rout') this.refreshOrders(); ch.v.was = st; }
      });
    }
    const ready = !this.versus && this.armies[0].musou >= 100 && this.mode === 'fight' && !this.armies[0].G.dead; // (Versus: each pad has its own, js/versus.js)
    if (hv.ready !== ready) {
      hv.ready = ready; e.musou.disabled = !ready; e.musou.classList.toggle('ready', ready);
      // the gauge fills: a bright chime, a warm wash over the screen and a tap of the phone, once per fill
      if (ready) { Audio.sfx('ready', { vol: 0.8 }); Engine.flash('#ffd27a', 0.16, 0.004); Engine.haptic(25); }
    }
    if (ready && !this._musouSignalled) { this._musouSignalled = true; this.signal?.('musouReady'); }
    // a fight going badly (most of your men gone, most of theirs standing): the moment to learn Withdraw
    if (!this._losingSignalled && this.mode === 'fight' && !this.armies[0].ai) {
      const [A, B] = this.armies;
      if (A.start && B.start && A.alive / A.start < 0.4 && B.alive / B.start > 0.7) { this._losingSignalled = true; this.signal?.('losing'); }
    }
    if (this.cfg.retreatAt && this.mode !== 'end' && this.mode !== 'intro') {
      const a = this.armies[this.cfg.retreatAt.side];
      // (men: a raid also goes home when it has lost that share of its men: Gan Ning's boats at Red Cliffs)
      const R = this.cfg.retreatAt, men = R.men && a.start > 0 && a.alive / a.start <= R.men;
      if (!a.G.dead && (a.G.hp / a.G.maxhp <= R.frac || men)) this.retreatGeneral(a);
    }
    const dash = Math.round(289 * (1 - this.armies[0].musou / 100));
    if (hv.dash !== dash) { hv.dash = dash; (e.musouRing || (e.musouRing = e.musou.querySelector('circle'))).style.strokeDashoffset = `${dash}`; }
    if (this.versus) updateVersus(this);
    if (this.coop) updateCoop(this);
    // labels
    const v = new THREE.Vector3();
    const w = window.innerWidth, h = window.innerHeight;
    const wh = w + 'x' + h;
    const barY = this.hudTop(); // (the foot of the bars at the top)
    // the sizes of the names and badges: read in one go, now and then, and never between this frame's writes
    const tms = performance.now();
    if (!this._lblM || this._lblM.wh !== wh || tms - this._lblM.t > 2000) {
      this._lblM = { wh, t: tms };
      for (const l of this.labels) { const lv = l._v || (l._v = { bar: l.querySelector('b') }); lv.w = l.offsetWidth || 90; lv.h = l.offsetHeight || 30; }
      for (const L of this.clabels || []) { L.v.w = L.el.offsetWidth || 44; L.v.h = L.el.offsetHeight || 46; }
    }
    const hideC = this.mode === 'musou' || this.mode === 'duel' || this.mode === 'end' || this.mode === 'intro' && (this.introT < 1.2 || this.cfg.duelOnly);
    const badges = []; // (the badges on show: an officer's name keeps off them)
    for (const L of this.clabels || []) {
      const c = L.c;
      if (hideC || c.alive <= 0) { if (L.v.op !== 0) { L.v.op = 0; L.el.style.opacity = 0; } continue; }
      v.set(c.cx + c.dir * Math.min(5, c.hd * 0.6), c.T.id === 'beast' ? 6 : c.T.mount ? 4.2 : 3.4, c.cz).project(this.camera);
      // (an army up by the bars at the top keeps its badge just below them, the order row included)
      const lx = (v.x * 0.5 + 0.5) * w, ly0 = (-v.y * 0.5 + 0.5) * h, ly = Math.max(ly0, barY + 2 + (L.v.h || 46));
      const op = v.z < 1 && ly0 > 0 ? 1 : 0;
      if (!op && L.v.op !== 0) { L.v.op = 0; L.el.style.opacity = 0; }
      if (op) badges.push({ L, x: lx, y: ly, w: L.v.w || 44, h: L.v.h || 46 });
      else L.el.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px) translate(-50%,-100%)`;
      const men = this.menOf(c), ot = c.rout > 0 ? 'Rout' : this.dark ? '' : orderLabel(c); // (at night an army's badge keeps its order to itself)
      if (L.v.men !== men) { L.v.men = men; L.n.textContent = men; }
      if (L.v.ot !== ot) { L.v.ot = ot; L.o.textContent = ot; L.el.classList.toggle('rout', c.rout > 0); }
      const sel = c.side === 0 && this.sel === c;
      if (L.v.sel !== sel) { L.v.sel = sel; L.el.classList.toggle('sel', sel); }
    }
    // the officers' names: off while a move, a duel or the end banner has the screen, and never on the top bars
    const at = this.armies.map((a, i) => {
      const l = this.labels[i], lv = l._v || (l._v = { bar: l.querySelector('b'), w: 90, h: 30 });
      if (a.G.dead || this.mode === 'musou' || this.mode === 'duel' || this.mode === 'end' || this.mode === 'intro' && this.cfg.duelOnly) { if (lv.op !== 0) { lv.op = 0; l.style.opacity = 0; } return null; }
      v.set(a.G.x, a.G.gm.height * 1.2 + 1.2, a.G.z).project(this.camera);
      const lhp = clamp(a.G.hp / a.G.maxhp, 0, 1).toFixed(3);
      if (lv.hp !== lhp) { lv.hp = lhp; lv.bar.style.transform = `scaleX(${lhp})`; }
      const lw = lv.w || 90, nx = clamp((v.x * 0.5 + 0.5) * w, lw / 2 + 2, Math.max(lw / 2 + 2, w - lw / 2 - 2)); // (whole at the screen's edge)
      return { l, lv, x: nx, y: (-v.y * 0.5 + 0.5) * h, z: v.z };
    });
    // (at the edge of the screen a badge stays whole; in Versus, it keeps clear of each player's buttons down the sides)
    const S = this.versus ? this.vsSides() : null;
    const fit = (B) => {
      const sl = S && B.y > S.top - 4 && B.y - B.h < S.bottom + 4 ? 4 : -9999;
      const lo = B.w / 2 + 2 + Math.max(0, S ? S.l + sl : 0), hi = w - B.w / 2 - 2 - Math.max(0, S ? S.r + sl : 0);
      const x = clamp(B.x, lo, Math.max(lo, hi)), moved = Math.abs(x - B.x) > 0.5;
      B.x = x;
      return moved;
    };
    // armies in one melee: a badge that would lie on another (the nearer one keeps its place) moves up clear of it
    const stack = () => {
      badges.sort((a, b) => b.y - a.y);
      badges.forEach((B, i) => {
        for (let n = 0; n < 3; n++) {
          const O = badges.find((o, k) => k < i && Math.abs(o.x - B.x) < (o.w + B.w) / 2 - 3 && B.y - B.h < o.y && B.y > o.y - o.h);
          if (!O) break;
          B.y = O.y - O.h - 2;
        }
      });
    };
    badges.forEach(fit);
    stack();
    if (S && badges.map(fit).some(Boolean)) stack(); // (moved up beside a player's buttons: in from the side, and clear again)
    for (const B of badges) {
      const op = B.y - B.h > barY + 1 ? 1 : 0; // (moved up into the bars by the others: off until there is room)
      if (B.L.v.op !== op) { B.L.v.op = op; B.L.el.style.opacity = op; }
      if (!op) B.y = -9999; // (and no name keeps clear of it)
      B.L.el.style.transform = `translate(${B.x.toFixed(1)}px, ${B.y.toFixed(1)}px) translate(-50%,-100%)`;
    }
    // a name that would lie on a badge moves up clear of it (a badge above that one, and it moves up again)
    for (const p of at) {
      if (!p) continue;
      for (let n = 0; n < 4; n++) {
        const B = badges.find((r) => Math.abs(r.x - p.x) < (r.w + p.lv.w) / 2 && p.y - p.lv.h < r.y && p.y > r.y - r.h);
        if (!B) break;
        p.y = B.y - B.h - 2;
      }
    }
    // two officers face to face: the name higher on the screen moves up clear of the other
    if (at[0] && at[1] && Math.abs(at[0].x - at[1].x) < (at[0].lv.w + at[1].lv.w) / 2 + 4) {
      const [hi, lo] = at[0].y <= at[1].y ? at : [at[1], at[0]];
      if (lo.y - hi.y < lo.lv.h + 2) hi.y = lo.y - lo.lv.h - 2;
    }
    for (const p of at) {
      if (!p) continue;
      // (shown only below the bars at the top, the order row under them included)
      const lop = p.z < 1 && p.y - p.lv.h > barY + 2 ? 1 : 0;
      if (p.lv.op !== lop) { p.lv.op = lop; p.l.style.opacity = lop; }
      p.l.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%,-100%)`;
    }
    const now = performance.now() / 1000;
    // Measured only while somebody is speaking, and then a few times a second: reading a size in the middle of
    // the frame's style writes makes the browser lay the whole page out again, every frame both officers talk.
    let msgBottom = null;
    this.armies.forEach((a, i) => {
      const b = this.bubbles?.[i];
      if (!b) return;
      if (!b._until || now > b._until || a.G.dead || this.mode === 'musou') { if (b._on) { b._on = false; b.classList.remove('show'); } return; }
      b._on = true;
      if (msgBottom === null) {
        if (!this._msgB || now - this._msgB.t > 0.25 || this._msgB.wh !== wh) this._msgB = { t: now, wh, y: this.hudEls.msgs.getBoundingClientRect().bottom };
        msgBottom = this._msgB.y;
      }
      v.set(a.G.x, a.G.gm.height * 1.2 + 1.2, a.G.z).project(this.camera);
      if (b._wh !== wh || !b._w) { b._w = b.offsetWidth; b._h = b.offsetHeight; b._wh = wh; } // set by showBubble with each new line
      const bw = b._w || 120, bh = b._h || 30;
      const rx = (v.x * 0.5 + 0.5) * w;
      const y = Math.max((-v.y * 0.5 + 0.5) * h - (this.mode === 'duel' ? 4 : 24), msgBottom + 8 + bh);
      // Versus: the buttons down each side (pause, Duel, the team) are a player's own, and a bubble keeps clear of them
      const S = this.versus ? this.vsSides() : null, keep = S && y > S.top - 4 && y - bh < S.bottom + 4;
      let x = clamp(rx, bw / 2 + 6 + (keep ? S.l : 0), Math.max(bw / 2 + 6 + (keep ? S.l : 0), w - bw / 2 - 6 - (keep ? S.r : 0)));
      // (and of the card that asks both players for their move: the bubble stands beside it, on its officer's side)
      const Q = S?.q;
      if (Q && this.mode === 'duel' && y > Q[1] - 4 && y - bh < Q[3] + 4 && x + bw / 2 > Q[0] - 6 && x - bw / 2 < Q[2] + 6) {
        // (between the card and that player's side buttons there may be less room than the line is wide: the bubble
        // is then made narrower, and takes another line, so that it lies on neither)
        const left = rx < (Q[0] + Q[2]) / 2;
        const lo = left ? 6 + (keep ? S.l : 0) : Q[2] + 8, hi = left ? Q[0] - 8 : w - 6 - (keep ? S.r : 0), room = hi - lo;
        if (bw > room && room > 110) { b.style.maxWidth = `${Math.floor(room)}px`; b._w = 0; }
        x = left ? Math.max(lo + Math.min(bw, room) / 2, hi - bw / 2) : Math.min(hi - Math.min(bw, room) / 2, lo + bw / 2);
      }
      b.style.setProperty('--tail', `${clamp(rx - x + bw / 2, 14, bw - 14)}px`);
      b.style.transform = `translate(${x}px, ${y}px) translate(-50%,-100%)`;
      b.style.opacity = v.z < 1 ? '' : 0;
    });
  }

  // ---------------- keys (a PC: js/keys.js) ----------------
  // One player has the left hand's keys of js/battlekeys.js: W Advance, E Charge, A Flank, D Hold, S Fall Back (the same
  // key again, or Enter, gives the order on the card; Esc puts it away), 1 to 5 the officer's own orders (G the card that
  // explains them), Space Musou, F Duel. Then M Manual, R the speed, C the automatic camera, Tab the next army, and Esc
  // Withdraw. A challenge is taken up with F (or Y, Enter) and refused with S (or N), and in a duel A S D (or 1 2 3) are
  // the moves and Space the signature. The arrows move the camera and + and - bring it nearer or further (keyCamera,
  // every frame). In Versus each player has their own keys (js/versus.js).
  // Returns true when the key was used.
  onKey(code) {
    if (this.rite && this.armies && /^(?:Space|Enter|NumpadEnter|Escape)$/.test(code)) { this.rite(); return true; } // (js/flawless.js)
    if (!this.armies || !this.hud || this.result) return false;
    if (this.versus) return versusKey(this, code);
    if (this.armies[0].ai || this.coachHold) return false; // watching, or being shown where to tap
    // the second commander's keys (I O J K L, or the number pad) are theirs whatever Player 1 has open
    if (this.p2Corps() && this.mode === 'fight' && !this.dare && coopKey(this, code)) return true;
    if (this.mode === 'fight' && !this.dare && commandKey(this, code)) return true;
    const P = PLAYER_KEYS[0], digit = +(/^(?:Digit|Numpad)([1-9])$/.exec(code)?.[1] || 0);
    if (this.dare) {
      const d = keyIs(P, 'duel', code) || code === 'KeyY' || code === 'Enter' || code === 'NumpadEnter' ? '1' : code === P.ord[4] || code === 'KeyN' ? '0' : null;
      if (d === null) return false;
      this.hud.querySelector(`.dare-card [data-d="${d}"]`)?.click();
      return true;
    }
    if (this.mode === 'duel') {
      const m = ['strike', 'guard', 'break', 'sig'][digit ? digit - 1 : keyIndex(P, 'moves', code)] || (code === P.musou ? 'sig' : null);
      if (!m) return false;
      this.duelChoose(m);
      return true;
    }
    if (this.mode !== 'fight') return false;
    const o = ORDERS[keyIndex(P, 'ord', code)];
    if (o) { this.tapOrder(o.id); return true; }
    switch (code) {
      case 'Enter': case 'NumpadEnter':
        if (!this.plan) return false;
        this.confirmPlan();
        return true;
      case 'Escape':
        if (this.plan) { Audio.sfx('cancel'); this.endPlan(); }
        else if (this.drawMode) this.toggleDraw(false);
        else this.hud.querySelector('.ub.wd')?.click();
        return true;
      case P.musou: this.pressMusou(0); return true;
      case 'KeyM':
        if (this.cfg.manual === false) return false;
        this.toggleDraw(!this.drawMode);
        return true;
      case P.duel: this.hud.querySelector('.ub.duel')?.click(); return true;
      case 'KeyR': this.hud.querySelector('.ub.spd')?.click(); return true;
      case 'KeyC': Audio.sfx('click'); this.camAuto(); return true;
      case 'Tab': {
        // the next army (after the last, all of them again)
        const live = this.myCorps().filter((c) => c.alive > 0);
        if (this.myCorps().length < 2) return false;
        const i = this.sel ? live.indexOf(this.sel) : -1;
        this.select(live[i + 1] || null);
        return true;
      }
      case 'ArrowLeft': case 'ArrowRight': case 'ArrowUp': case 'ArrowDown': case 'Equal': case 'Minus': case 'NumpadAdd': case 'NumpadSubtract':
        return true; // the camera's (read while held)
    }
    return false;
  }

  // The camera from the keyboard: the arrows move it over the field, + and - bring it nearer or further. Like a
  // drag, it hands the camera to the player until "Auto camera" (C) takes it back.
  keyCamera(dt) {
    if (this.versus || !keysOn() || (this.mode !== 'fight' && this.mode !== 'end') || this.dare) return;
    const on = (...codes) => (codes.some(keyHeld) ? 1 : 0);
    const kx = on('ArrowRight') - on('ArrowLeft'), kz = on('ArrowDown') - on('ArrowUp'), kn = on('Equal', 'NumpadAdd') - on('Minus', 'NumpadSubtract');
    if (!kx && !kz && !kn) return;
    const m = this.camGrab();
    if (!m) return;
    const step = 36 * m.s * Math.min(dt, 0.1);
    m.x = clamp(m.x + kx * step, -FX_X - 10, FX_X + 10);
    m.z = clamp(m.z + kz * step, -FX_Z - 20, FX_Z + 40);
    m.s = clamp(m.s * Math.exp(-kn * 1.4 * Math.min(dt, 0.1)), 0.4, 3.2);
  }

  // ---------------- main update ----------------
  update(dt, rawDt) {
    if (!this.armies) return;
    // Freeze both the simulation and real-time callbacks without changing orders or speed.
    if (this.withdrawPrompt?.open) { Audio.focusScore(true); return; }
    // Versus: paused by both players, counting back in, or waiting for an upright phone to be turned
    if (this.vs && versusHold(this, rawDt)) { Audio.focusScore(true); return; }
    WIND.value += rawDt;
    this.sky.material.uniforms.uTime.value += rawDt;
    if (this.plan && this.mode !== 'fight') this.endPlan();
    if (this.dare?.until && performance.now() >= this.dare.until) this.answerDare(this.armies[this.dare.side], false);
    // the clock stops while an order, or a challenge, is being considered, and in Manual mode in single player
    commandTick(this, dt);
    let sdt = this.plan || this.dare || this.manualPaused || this.coachHold || commandHolds(this) ? 0 : dt;
    Audio.focusScore(!!(this.plan || this.dare || this.manualPaused || this.coachHold || commandHolds(this)));
    if (this.speedUp && this.mode === 'fight') sdt *= 2;
    // while a finger draws a path the battle slows right down, so the line can be drawn with care (this matters in
    // multiplayer, where Manual does not pause; in single player the clock is already stopped)
    if (this.stroke && this.mode !== 'fight') this.dropStroke();
    if (this.stroke?.live) sdt *= DRAW_SLOW;
    if (this.pathMarks.length) this.pathMarks = this.pathMarks.filter((m) => m.update(rawDt));
    for (let i = this.realEvents.length - 1; i >= 0; i--) {
      const ev = this.realEvents[i];
      ev.t -= rawDt;
      if (ev.t <= 0) { this.realEvents.splice(i, 1); ev.fn(); }
    }
    if (!this.armies) return;
    this.drama?.update(rawDt);
    this.fin?.update(rawDt);
    if (this.mode === 'intro') this.updateIntro(rawDt);
    this.updateBanter();
    if (this.mode === 'fight' || this.mode === 'musou' || this.mode === 'end' || this.mode === 'intro') {
      if (this.mode !== 'intro') this.time += sdt;
      for (let i = this.events.length - 1; i >= 0; i--) {
        const ev = this.events[i];
        ev.t -= sdt;
        if (ev.t <= 0) { this.events.splice(i, 1); ev.fn(); }
        if (!this.armies) return;
      }
      this.simulate(this.mode === 'intro' ? 0 : sdt);
    }
    if (this.mode === 'duel') this.updateDuel(sdt, rawDt);
    this.fx.update(sdt, rawDt);
    this.proj.update(sdt, (p) => this.onProjectileHit(p), this.fx);
    this.updateVisuals(sdt);
    this.keyCamera(rawDt);
    this.updateCamera(rawDt);
    this.updateRanks();
    this.field.update(rawDt);
    // how hard the fighting is right now (blows a second), which thickens the dust in the air
    if ((this._heatT += sdt) > 0.5) {
      const heat = this.mode === 'fight' || this.mode === 'musou' ? clamp(Math.sqrt(this._blows / this._heatT / 60), 0, 1) : 0;
      if (!this.contactSound && this.mode === 'fight' && heat > .36) {
        this.contactSound = true;
        Audio.sfx('muster');
      }
      this.battleDust += (heat - this.battleDust) * 0.25;
      Audio.ambienceLevel(this.mode === 'duel' ? 0.25 : this.mode === 'end' ? 0.1 : Math.max(heat, this.battleDust));
      this._blows = 0; this._heatT = 0;
    }
    this.planView?.update(rawDt, this.camera, window.innerWidth, window.innerHeight);
    if (this.mode === 'fight') for (const a of this.versus ? this.armies : [this.armies[0]]) for (const c of a.corps) if (c.queued) {
      if (c.rout > 0 || c.queued === c.order || c.alive <= 0) c.queued = null;
      else if (!(c.orderCd > 0)) { const o = c.queued; this.giveOrder(o, [c], a.side); }
    }
    this.air?.update(rawDt, this.camera, window.innerHeight);
    if (this.weather?.kind) {
      this.weather.update(rawDt, this.camera, window.innerHeight);
      if (this.weather.kind === 'rain' && this.mode !== 'end' && (this._boltT -= rawDt) <= 0) {
        // distant lightning: a soft flash, then thunder rolling in a moment later
        this._boltT = rand(7, 16);
        Engine.flashNow(0xe6eeff, 0.35);
        this.realEvents.push({ t: rand(0.3, 1.1), fn: () => Audio.sfx('thunder', { vol: 0.45, pan: rand(-0.7, 0.7) }) });
      }
    }
    const mw = this._musouWant;
    if (mw[0] > 0 || mw[1] > 0) {
      for (let i = 0; i < 2; i++) if (mw[i] > 0) mw[i] = Math.max(0, mw[i] - rawDt);
      if ((mw[0] > 0 || mw[1] > 0) && this.mode === 'fight' && !this.musouActive) {
        // whoever pressed first goes first; the other's press stays remembered and follows
        const q = this._musouOrd, first = mw[0] > 0 && (!(mw[1] > 0) || q[0] <= q[1]) ? 0 : 1;
        // (an order card or a challenge is open: the press waits out its time behind it)
        if (!this.plan && !this.dare) { mw[first] = 0; this.pressMusou(first); }
      }
    }
    this.updateHUD();
    if (this.mode === 'fight') {
      if (this.cfg.boss) this.bossWatch(this.cfg.boss);
      if (this.cfg.hero) this.bossWatch(this.cfg.hero);
      this.timeLeft -= sdt;
      if (this.timeLeft <= 0) this.onTimeout();
      this.lastTwo(sdt);
    }
  }

  // Nobody is left on the field but the two officers: they settle it. (The duel was called as the last man fell, and only
  // then. If he fell during a cut-in, or both rode out alone, two Strategists stood still until the clock ran out.)
  lastTwo(dt) {
    if (this._aloneT < 0 || this.cfg.endure || this.cfg.duelOnly || this.dare || this.plan || this.musouActive || this.result) return;
    if (this.armies.some((a) => a.alive > 0 || a.G.dead)) { this._aloneT = 0; return; }
    this._aloneT = (this._aloneT || 0) + dt;
    if (this._aloneT > 2.5) this.startDuel('mutual');
  }

  // Something said a moment later, in this battle and no other. (A timer of the page's own spoke its line in the next one.)
  soon(fn, ms) { this.realEvents.push({ t: ms / 1000, fn }); }

  updateIntro(dt) {
    this.introT += dt;
    if (this.introT > 0.25 && !this._introMsg) {
      this._introMsg = true;
      const a = this.armies, said = (s) => `<b style="color:${a[s].fac.color2 || '#fff'}">${esc(a[s].gen.name)}</b>: “${esc(this.opener(s))}”${gearPlate(a[s].gs.gear)}`; // (their words, and what they carry)
      this.msg(said(0), '', 4400);
      this.soon(() => this.armies && this.msg(said(1), '', 4400), this.cfg.duelOnly ? this.introLen * 500 : 450);
    }
    if (this.introT > this.introLen) {
      this.mode = 'fight';
      const T = this.cfg.title;
      this.stamp(T?.zh || '開戰', T?.en || 'BATTLE START');
      // what this battle asks of the player, said once the lines are moving: an escape's own words, or the story's note
      const note = this.cfg.endure ? this.cfg.endure.msg || `<b>Break out.</b> Hold on until the clock runs out and the column is free.` : this.cfg.note;
      if (note) this.soon(() => this.armies && this.mode === 'fight' && this.msg(note), 2300);
      // on the water: how fighting from ships works, said once a battle (the story's note goes first)
      if (this.naval) {
        const N = this.navalCfg, own = !this.versus && !this.armies[0].ai;
        const tips = ['<b>水戰 On the water.</b> Men fight only where ships touch: <b>Charge</b> to board, <b>Flank</b> to sail round and come alongside.'];
        const sick = this.armies.find((a) => a.sick);
        if (sick) this.soon(() => this.armies && this.say(sick.side, 'seasick'), 9000);
        if (sick) tips.push(`${this.whose(sick.side)} northerners are seasick on the river: they strike ${Math.round(sick.sick * 100)}% weaker.`);
        if (N.chained !== undefined && N.chained !== null && N.chained !== false) tips.push(`${this.whose(N.chained)} ships are chained: a steady deck, a slow fleet, and one fire for all.`);
        else if (N.home !== undefined && own && N.home === 1) tips.push('Their river ships are quicker than yours.');
        tips.forEach((t, i) => this.soon(() => this.armies && this.mode === 'fight' && this.msg(t), (note ? 5600 : 2300) + i * 3300));
      }
      Audio.sfx('gong');
      Audio.sfx('charge', { vol: 0.6 });
      if (this.cfg.duelOnly) this.startDuel();
      else {
        // an opening order chosen before the battle (a Versus plan): the ranks move off under it, with no wait
        this.armies.forEach((a, s) => { const o = a.sd.order; if (o && o !== 'advance' && o !== 'retreat' && ORDER_FX[o]) this.setOrder(s, o, true); });
        // each has had their opening words (`opener`). Now two with a history speak to each other; or the enemy
        // remembers how you treat captives (and whether you were fooled); or the first idle word comes soon
        const mood = this.cfg.repMood;
        if (/^(?:avenge|grateful)$/.test(mood || '') || !this.converse('start')) {
          if (mood) this.say(1, mood, true);
          else this._banterAt = performance.now() / 1000 + 2.2;
        }
        this.signal?.('battleStart');
        if (this.armies[0].corps.length > 1) this.soon(() => this.armies && this.mode === 'fight' && this.signal?.('battleCorps'), 2300); // (its lesson would sit on the battle's title)
        const [A, B] = this.armies, fm = formMult(A.form, B.form);
        const wrong = B.sd.scouted && B.sd.scouted !== B.form;
        if (this.cfg.fear && B.ai && B.alive) this.soon(() => this.armies && this.mode === 'fight' && this.msg(`<b class="zh">威</b> <b>They have heard of you.</b> Enemy morale −${Math.round(this.cfg.fear * 100)}%.`, 'good'), wrong || this.cfg.note ? 4800 : 1500);
        if (A.sd.hungry) this.msg('Your men are hungry: they start with less heart.', 'bad');
        else if (B.sd.hungry) this.msg('The enemy is short of food: their morale is low.', 'good');
        if (wrong && A.alive && B.alive) this.soon(() => this.armies && this.msg(`Your scouts were wrong! They deploy in ${B.F.zh} ${B.F.name}, not ${form(B.sd.scouted).name}.`, 'bad'), 2400);
        // the first battle of chapter 2 hands over 行軍 Manual with a guided lesson; a reminder for the next two
        if (!A.ai && A.alive && B.alive && this.cfg.manual !== false && this.cfg.manualTeach && this.guide) this.soon(() => this.armies && this.mode === 'fight' && !this.dare && this.teachManual(), 1800);
        else if (!A.ai && A.alive && B.alive && this.cfg.manual !== false) {
          let seen = 0;
          try { seen = +(localStorage.getItem('rtk.manualTip') || 0); localStorage.setItem('rtk.manualTip', String(seen + 1)); } catch (e) { /* private mode */ }
          if (seen >= 2) this.teachCommand();
          if (seen < 2) this.soon(() => this.armies && this.mode === 'fight' && !this.drawMode && this.msg(this.manualPauses() ? '<b>行軍 Manual</b>: tap it to pause the battle, drag paths from your armies, then tap Done.' : '<b>行軍 Manual</b>: tap it, then drag a path from one of your armies to lead them by hand.'), 5200);
        }
        const [up, dn] = fm > 1 ? [A, B] : [B, A];
        if (A.alive && B.alive && this.versus) this.soon(() => this.armies && this.msg(fm === 1 ? `${A.F.zh} ${A.F.name} vs ${B.F.zh} ${B.F.name}` : `${esc(up.gen.name)}'s ${up.F.zh} ${up.F.name} counters ${esc(dn.gen.name)}'s ${dn.F.name}!`), 600);
        else if (A.alive && B.alive) this.soon(() => this.armies && this.msg(fm > 1 ? `Your ${A.F.zh} ${A.F.name} counters their ${B.F.name}!` : fm < 1 ? `Their ${B.F.zh} ${B.F.name} counters your ${A.F.name}…` : `${A.F.zh} ${A.F.name} vs ${B.F.zh} ${B.F.name}`, fm > 1 ? 'good' : fm < 1 ? 'bad' : ''), 600);
      }
    }
  }

  simulate(dt) {
    const g = this.grid;
    g.clear();
    for (const a of this.armies) {
      // the box round the side's living men, for nearestEnemy (empty, x0 > x1, when none are left)
      const b = a.box || (a.box = {});
      b.x0 = b.z0 = 1e9; b.x1 = b.z1 = -1e9;
      for (const u of a.units) if (!u.dead) {
        g.add(u);
        if (u.x < b.x0) b.x0 = u.x;
        if (u.x > b.x1) b.x1 = u.x;
        if (u.z < b.z0) b.z0 = u.z;
        if (u.z > b.z1) b.z1 = u.z;
      }
      if (!a.G.dead) g.add(a.G);
    }
    for (const a of this.armies) { for (const c of a.corps) this.measure(c); this.measureSide(a); }
    // how many of each army's men are in the fight, and how many of them are going for the enemy officer
    for (const a of this.armies) for (const c of a.corps) {
      let n = 0, on = 0;
      const EG = a.enemy.G;
      if (!c.rout) for (const u of c.units) if (!u.dead && !u.air) { n++; if (u.target === EG || u.wait === EG) on++; }
      c.inFight = n; c.onGen = on;
    }
    if (dt <= 0) return;
    this.naval?.update(dt);
    for (const a of this.armies) for (const c of a.corps) c.foe = this.pickFoe(c);
    for (const a of this.armies) this.auraScan(a);
    for (const a of this.armies) {
      if (a.buff.t > 0) { a.buff.t -= dt; if (a.buff.t <= 0) { a.buff.atk = 1; a.buff.def = 1; } }
      if (a.wallT > 0) a.wallT -= dt;
      if (this.mode === 'fight') a.musou = Math.min(100, a.musou + dt * (1.6 + a.gs.int / 40) * MUSOU_RATE * (a.cls === 'mage' ? MAGE_CHANT : 1));
      if (a.ai && this.mode === 'fight') this.aiThink(a, dt);
      if (a.cls === 'commander' && this.mode === 'fight') this.rallyCall(a, dt);
      for (const c of a.corps) this.updateCorps(c, dt);
      for (const c of a.corps) {
        let n = 0;
        for (const u of c.units) { this.updateUnit(u, c, dt); if (!u.dead && (u.target || u.wait)) n++; }
        c.engaged = n;
      }
      this.updateGeneral(a, dt);
    }
    this.naval?.keep(dt);
  }

  // Bottom edge of the bars at the top of the screen (measured now and then, not every frame).
  // Versus: how far the buttons down each side reach in from the edge, and between which heights (read now and then).
  vsSides() {
    const t = performance.now(), wh = window.innerWidth + 'x' + window.innerHeight;
    if (!this._vsS || t - this._vsS.t > 800 || this._vsS.wh !== wh) {
      const S = this._vsS = { t, wh, l: 0, r: 0, top: Infinity, bottom: -Infinity };
      for (const n of this.hud?.querySelectorAll('.vs-pause, .vs-pause span, .vs-duel, .vs-team') || []) { // (the pause button's caption too)
        const r = n.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (r.left < window.innerWidth / 2) S.l = Math.max(S.l, r.right); else S.r = Math.max(S.r, window.innerWidth - r.left);
        S.top = Math.min(S.top, r.top); S.bottom = Math.max(S.bottom, r.bottom);
      }
      const q = this.hud?.querySelector('.vs-dlq:not(.hidden)')?.getBoundingClientRect();
      S.q = q?.width ? [q.left, q.top, q.right, q.bottom] : null;
    }
    return this._vsS;
  }

  hudTop() {
    const t = performance.now();
    if (!this._ht || t - this._ht.t > 800) this._ht = { t, y: this.hud?.querySelector('.bh-top')?.getBoundingClientRect().bottom || 0 };
    return this._ht.y;
  }

  // One army's own state: facing, morale, rout, the pace of its orders and of its march.
  updateCorps(c, dt) {
    const a = c.army, f = c.foe;
    if (c.alive <= 0) { c.rout = 0; return; }
    // it wheels to face the main body of the army it is fighting, slowly (slower still when braced)
    if (c.path && !c.rout) { const [hx, hz] = headingAt(c.path.W, c.path.s, 5); c.faceYaw = turnTo(c.faceYaw, Math.atan2(hx, hz), 1.2 * dt); }
    else if (!c.rout) c.faceYaw = turnTo(c.faceYaw, Math.atan2(f.kx - c.cx, f.kz - c.cz), (c.order === 'hold' ? 0.3 : 0.45) * dt);
    // after a drawn path the ranks wheel back, slowly, to face the enemy square on
    if (!c.path && c.wheel) { c.wheel = turnTo(c.wheel, 0, 0.8 * dt); if (Math.abs(c.wheel) < 0.005) c.wheel = 0; }
    // morale steadies once nothing is behind them; let it fall too far and the ranks break and run
    c.press *= Math.exp(-dt / 1.6);
    // a Commander's banner: the men round it recover faster, stand prouder and break later
    const ban = a.cls === 'commander' ? c.auraK || 0 : 0;
    const top = 1 + AURA.commander.cap * ban;
    if (c.shockT > 0) c.shockT -= dt; else if (c.morale < top && !c.rout) c.morale = Math.min(top, c.morale + dt * (0.012 + AURA.commander.regen * ban));
    if (c.rout > 0) { c.rout -= dt; if (c.rout <= 0) this.endRout(c); }
    else if (this.mode === 'fight' && c.morale < ROUT_AT - AURA.commander.rout * ban && c.alive >= 8 && !a.G.dead) this.startRout(c);
    if (c.orderCd > 0) c.orderCd -= dt;
    if (c.retreatCd > 0) c.retreatCd -= dt;
    if (c.order === 'retreat' && !c.rout) {
      if (c.morale < 1.05) c.morale = Math.min(1.05, c.morale + dt * 0.06);
      c.retreatT = (c.retreatT || 0) + dt;
      // the computer falls back to guard a fragile officer (Strategist, Archer): the ranks form up in front of him.
      // A player's army falls back as far as any other, and the officer goes with it (backPost)
      if (a.ai && FRAGILE.has(a.cls) && !a.G.dead) {
        const k = Math.min(1, dt * 0.8);
        c.anchorX += (clamp(a.G.x + c.dir * (4 + c.slotMid * 0.6), -FX_X + 4, FX_X - 4) - c.anchorX) * k;
        c.anchorZ += (a.G.z - c.anchorZ) * k;
      }
      if (c.retreatT > RETREAT_T) {
        this.orderCorps(c, 'hold', true); c.orderCd = 0; this.refreshOrders();
        if (this.versus) this.msg(`${esc(a.gen.name)}'s ${c.T.name.toLowerCase()} have regrouped and brace in place.`);
        else if (c.side === 0 && !a.ai) this.msg(`Your ${c.T.name.toLowerCase()} have regrouped and brace in place.`);
      }
    }
    if (c.path && !c.rout) { if (this.mode === 'fight') this.followPath(c, dt); }
    else if (this.naval && !c.rout && this.mode === 'fight' && (c.order === 'flank' || c.order === 'charge')) {
      // on the water a Flank sails the whole squadron round to come alongside, and a Charge closes to board
      if (c.order === 'flank') this.naval.flankSail(c, dt); else this.march(c, dt);
    } else if (c.wingsOut && !c.rout) {
      // the centre closes to a stand-off in front of the enemy and fixes them there until the wings are round
      const want = f.cx - c.dir * (f.hd + 12 + c.depth);
      const gap = (want - c.anchorX) * c.dir;
      if (gap > 0) c.anchorX += c.dir * Math.min(gap, c.T.speed * c.F.speed * dt);
      c.anchorZ += clamp(f.cz - c.anchorZ, -2 * dt, 2 * dt);
    } else if (c.order === 'advance' && !c.rout && this.mode === 'fight') this.march(c, dt);
    // notice when the army it faces changes orders (used by the AI's counter-read)
    if (f.order !== c.seenOrder || f !== c.seenFoe) { c.seenOrder = f.order; c.seenFoe = f; c.seenT = 0; } else c.seenT += dt;
    // bowmen loose together: a volley every reload, not a trickle
    if (c.T.ranged) {
      c.vol -= dt;
      if ((c.volT -= dt) <= 0) {
        c.volT = c.T.cd;
        c.vol = 0.3;
        if (c.engaged > 5 && this.mode === 'fight') Audio.sfx(c.T.magic ? 'fire' : 'arrow', this.ear(c.cx, c.cz, Math.min(0.7, 0.25 + c.engaged / 80)));
      }
    }
  }

  // Advance: the army walks toward its foe in its ranks, at the pace of its slowest men. Bowmen halt in
  // bowshot; nobody passes the friendly line ahead of them. Men break ranks only for a foe who comes close.
  march(c, dt) {
    const f = c.foe, d = c.dir;
    // (on the water men who cannot reach the foe across it are not yet fighting: the ships go on until they touch)
    if (c.engaged > Math.max(2, c.alive * 0.2) && (!this.naval || this.naval.inContact(c))) {
      // in the fight: the mark stays under the men, so afterwards they re-form where they stand
      const k = Math.min(1, dt * 1.5);
      c.anchorX += (c.cx - d * c.slotMid - c.anchorX) * k;
      c.anchorZ += (c.cz - c.anchorZ) * k;
      return;
    }
    const spd = c.T.speed * 0.92 * c.F.speed * Math.max(0.5, c.morale) * this.groundK(c);
    const stand = c.T.ranged ? c.T.range * 0.7 : -2;
    let want = (f.cx - d * (f.hd + stand)) * d - c.depth;
    const ahead = this.lineAhead(c);
    let tzBeside = null;
    if (ahead && this.naval && c.deck && ahead.deck && !c.deck.fixed && this.naval.inContact(ahead)) {
      // on the water, once the ships ahead are locked with the enemy the line behind comes up beside them to board
      // too (men cannot spill round a ship as they do round a block on land): out to one side, then forward
      const gap = ahead.deck.hw + c.deck.hw + 1.5;
      if (c.navSide == null) {
        const taken = c.army.corps.filter((o) => o !== c && o.navSide != null && o.lineAheadOf === ahead).map((o) => o.navSide);
        const fits = (s) => Math.abs(ahead.anchorZ + s * gap) < FX_Z - 4;
        const pref = c.anchorZ >= ahead.anchorZ ? 1 : -1;
        c.navSide = [pref, -pref].find((s) => fits(s) && !taken.includes(s)) ?? [pref, -pref].find(fits) ?? pref;
        c.lineAheadOf = ahead;
      }
      tzBeside = clamp(ahead.anchorZ + c.navSide * gap, -FX_Z + 4, FX_Z - 4);
      if (Math.abs(c.anchorZ - tzBeside) > 2.5) want = Math.min(want, ahead.anchorX * d + 1 - c.depth - 9.5 - (ahead.ship?.stern || 0));
    } else if (ahead) want = Math.min(want, ahead.anchorX * d + 1 - c.depth - (this.naval ? 9.5 + (ahead.ship?.stern || 0) : 0)); // (on the water the line behind keeps its bow off the stern ahead)
    const p = c.anchorX * d;
    if (want > p) c.anchorX = clamp(d * (p + Math.min(want - p, spd * dt)), -FX_X + 2, FX_X - 2);
    else if ((c.cx - f.cx) * d > f.hd + c.hd + 2) {
      // the foe is behind them (they charged through, went round, or he came round them): about face and
      // close from this side, rear rank leading, instead of standing with their backs to him
      const back = (f.cx + d * (f.hd + stand)) * d - 4;
      if (p > back) c.anchorX = clamp(d * (p - Math.min(p - back, spd * dt)), -FX_X + 2, FX_X - 2);
    }
    // two armies abreast going for the same foe keep their places side by side
    const share = c.army.corps.some((o) => o !== c && o.alive > 0 && o.row === c.row && o.foe === f);
    const tz = tzBeside ?? clamp(f.cz + (share ? c.laneZ * 0.6 : 0), -FX_Z + 8, FX_Z - 8);
    c.anchorZ += clamp(tz - c.anchorZ, -2.5 * dt, 2.5 * dt);
  }

  // The friendly line this army may not pass on the march (it is deployed ahead, in the same lane, and still in order).
  lineAhead(c) {
    let best = null;
    for (const o of c.army.corps) {
      if (o === c || o.row >= c.row || o.alive < 3 || o.rout > 0 || o.path) continue;
      if (o.order !== 'advance' && o.order !== 'hold') continue;
      if ((o.cx - c.cx) * c.dir < 0) continue; // it has fallen behind (rallied after a rout, or was passed): no longer a line ahead
      if (Math.abs(o.anchorZ - c.anchorZ) > (o.width + c.width) / 2 + 2) continue;
      if (!best || o.anchorX * c.dir < best.anchorX * c.dir) best = o;
    }
    return best;
  }

  // The enemy army this one is fighting: the nearest one still standing (it does not swap on a whim). Armies of
  // one side spread over the other's: an army that another of ours is already fighting counts as further off,
  // so a second army goes for one that nobody is fighting yet if it is not much further, rather than all of
  // them falling on one while the rest stand about.
  pickFoe(c) {
    const E = c.army.enemy;
    let best = null, bd = 1e9;
    for (const o of E.corps) {
      if (o.alive <= 0) continue;
      let d = Math.hypot(o.cx - c.cx, (o.cz - c.cz) * 1.3);
      if (o === c.foe) d -= 8;
      if (o.rout > 0) d += 12;
      else for (const m of c.army.corps) if (m !== c && m.foe === o && m.alive >= 8 && !(m.rout > 0) && m.alive >= o.alive * 0.6) d += FOE_SHARED;
      if (d < bd) { bd = d; best = o; }
    }
    return best || E.hq;
  }

  // Where an army stands: the centre of its main body and how far that block spreads across (hw) and
  // along (hd) the field. Wings that are away flanking are left out so they do not stretch the block.
  measure(c) {
    let n = 0, sx = 0, sz = 0, sxx = 0, szz = 0, out = 0, round = 0, kn = 0, kx = 0, kz = 0, an = 0, ax = 0, az = 0;
    for (const u of c.units) if (!u.dead) {
      an++; ax += u.x; az += u.z;
      if (!u.wing) { kn++; kx += u.x; kz += u.z; }
      if (u.fl === 1) { out++; continue; }
      if (u.fl === 2) { round++; continue; }
      n++; sx += u.x; sz += u.z; sxx += u.x * u.x; szz += u.z * u.z;
    }
    const G = c.army.G;
    // the core (centre files) is what the other army turns to face
    if (kn >= 3 && !c.fullFlank) { c.kx = kx / kn; c.kz = kz / kn; } else if (an >= 1) { c.kx = ax / an; c.kz = az / an; } else { c.kx = G.x; c.kz = G.z; }
    // the centre waits at a stand-off while most of the wings are still swinging out; once they are level
    // with the enemy line and turning in behind it, the centre goes in so both blows land together
    c.wingsOut = c.order === 'flank' && !c.fullFlank && out > round;
    if (n < 3) {
      // a handful of men, or a whole army away round the flank: it is wherever they are
      if (an >= 1) { c.cx = ax / an; c.cz = az / an; } else { c.cx = G.x; c.cz = G.z; }
      c.hw = 4; c.hd = 3;
      return;
    }
    c.cx = sx / n; c.cz = sz / n;
    c.hd = Math.max(3, Math.sqrt(Math.max(0, sxx / n - c.cx * c.cx)) * 1.7);
    c.hw = Math.max(4, Math.sqrt(Math.max(0, szz / n - c.cz * c.cz)) * 1.7);
  }

  // The side as one block: everything standing in order (flankers and broken troops left out). This is what
  // a Flank order goes round, and what the officer stands in for when no army is left.
  measureSide(a) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const c of a.corps) {
      if (c.alive < 3 || c.rout > 0 || (c.fullFlank && c.order === 'flank')) continue;
      x0 = Math.min(x0, c.cx - c.hd); x1 = Math.max(x1, c.cx + c.hd); z0 = Math.min(z0, c.cz - c.hw); z1 = Math.max(z1, c.cz + c.hw);
    }
    const G = a.G;
    if (x1 < x0) { a.cx = G.x; a.cz = G.z; a.hd = 3; a.hw = 4; } else { a.cx = (x0 + x1) / 2; a.cz = (z0 + z1) / 2; a.hd = (x1 - x0) / 2; a.hw = (z1 - z0) / 2; }
    const h = a.hq;
    if (h) { h.cx = h.kx = G.x; h.cz = h.kz = G.z; }
  }

  startRout(c) {
    const a = c.army;
    c.rout = ROUT_T;
    c.orderCd = ROUT_T;
    c.press = 0;
    c.queued = null;
    if (c.path) { c.path.mark.finish(0.6); c.path = null; }
    for (const u of c.units) { u.target = null; u.fl = 0; }
    const whole = a.corps.every((o) => o.alive <= 0 || o.rout > 0);
    if (whole) {
      this.hudEls?.msgs.replaceChildren();
      if (this.versus) this.stamp('潰走', `${esc(a.gen.name).toUpperCase()}'S ARMY ROUTS`);
      else this.stamp('潰走', a.side === 0 ? 'YOUR ARMY ROUTS' : 'ENEMY ROUTED', a.side === 0 ? 'lose' : 'win');
      this.say(a.side, 'rout', true);
      this.say(a.enemy.side, 'routing', true);
    } else this.msg(`${a.side === 0 && !this.versus ? 'Your' : `${esc(a.gen.name)}'s`} <b>${c.T.zh[0]} ${c.T.name}</b> break and run!`, a.side === 0 ? 'bad' : 'good');
    Audio.sfx('cry', { vol: whole ? 0.8 : 0.5 });
    Audio.sfx(a.side === 0 ? 'cancel' : 'cheer', { vol: whole ? 0.6 : 0.35 });
    Engine.addShake(whole ? 0.35 : 0.15);
    if (this.plan) this.endPlan();
    this.refreshOrders();
  }

  // The survivors gather again and brace where they stand.
  endRout(c) {
    c.rout = 0;
    c.morale = Math.max(c.morale, 0.84);
    c.shockT = 3;
    if (this.mode !== 'fight' || c.alive === 0) return;
    this.orderCorps(c, 'hold', true);
    c.orderCd = 0;
    this.refreshOrders();
    this.msg(`${esc(c.army.gen.name)}'s ${c.T.name.toLowerCase()} rally and brace.`, c.side === 0 ? 'good' : '');
  }

  // A wing (or a whole army) on a Flank order: first out wide and level with the enemy's front, then in behind them.
  flankPoint(u, c) {
    const e = c.army.enemy, s = u.fs || u.wing || 1, d = c.dir;
    if (e.alive === 0) { u.fl = 3; return [e.G.x, e.G.z]; }
    const side = clamp(e.cz + s * (e.hw + 10), -FX_Z + 3, FX_Z - 3);
    if (u.fl === 1) {
      const wx = e.cx - d * (e.hd + 5);
      const ahead = d * (u.x - wx);
      if (ahead > 2 || (ahead > -4 && Math.abs(u.z - side) < 5)) u.fl = 2;
      else return [wx, side];
    }
    // run down the outside of their line, out of reach, until past the rear rank
    const bx = e.cx + d * (e.hd + 9), bz = side;
    // (an enemy backed against the edge of the field has no rear to reach: turn in from the side instead)
    if (d * (u.x - e.cx) > e.hd + 5 || Math.abs(bx) > FX_X + 6) {
      // behind them: turn in and strike
      u.fl = 3; u.retarget = 0;
      if (!c._flankedMsg && this.mode === 'fight') {
        c._flankedMsg = true;
        const a = c.army;
        this.msg(`<b style="color:${a.fac.color2 || '#fff'}">${esc(a.gen.name)}</b>'s ${c.fullFlank ? c.T.name.toLowerCase() : 'wings'} fall on the enemy rear!`, a.side === 0 ? 'good' : 'bad');
        this.say(a.side, 'flanking', true);
      }
      return this.hunts(c) ? [e.G.x, e.G.z] : [e.cx, e.cz];
    }
    return [bx, bz];
  }

  // 0 = from the front, 1 = from the side, 2 = from behind, relative to the way the target's army is facing.
  // Broken troops running for their lines are always struck in the back.
  // Where a sound sits for the player: panned by where it falls across the screen, and quieter the further it
  // is from the ground the camera looks at (full within 14 m, a third beyond 45 m), so the fight in view is the
  // one that is heard. Returns Audio.sfx options; `vol` is the sound's own level before distance.
  ear(x, z, vol = 1) {
    const c = this.camera;
    if (!c) return { vol, pan: clamp(x / 60, -1, 1) };
    const v = _EAR.set(x, 1, z).applyMatrix4(c.matrixWorldInverse);
    const pan = clamp(v.x / (Math.max(4, -v.z) * 0.7), -1, 1) * 0.85;
    c.getWorldDirection(_EARF);
    const k = _EARF.y < -0.05 ? (c.position.y - 1) / -_EARF.y : 30;
    const fx = c.position.x + _EARF.x * k, fz = c.position.z + _EARF.z * k;
    const d = Math.hypot(x - fx, z - fz);
    const g = d <= 14 ? 1 : d >= 45 ? 0.32 : 1 - 0.68 * (d - 14) / 31;
    return { vol: vol * g, pan };
  }

  // Where a blow on an officer comes from, against the way he faces: 0 front, 1 side, 2 behind.
  genAngle(src, t) {
    if (!src || src.x === undefined || t.yaw === undefined) return 0;
    const dx = src.x - t.x, dz = src.z - t.z, d = Math.hypot(dx, dz);
    if (d < 0.01) return 0;
    const dot = (dx * Math.sin(t.yaw) + dz * Math.cos(t.yaw)) / d;
    return dot < -0.45 ? 2 : dot < 0.25 ? 1 : 0;
  }

  hitAngle(src, t, e) {
    if (!src || src.isGen || t.isGen || src.x === undefined) return 0;
    if (e.rout > 0) return 2;
    const dx = src.x - t.x, dz = src.z - t.z, d = Math.hypot(dx, dz);
    if (d < 0.01) return 0;
    const yaw = t.fl ? t.yaw : e.faceYaw; // detached wings face wherever each man is looking
    const dot = (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d;
    return dot < -0.45 ? 2 : dot < 0.25 ? 1 : 0;
  }

  aiThink(a, dt) {
    a.aiT -= dt;
    if (a.aiT > 0) return;
    a.aiT = 2.2 + Math.random() * 1.5;
    const e = a.enemy;
    const sk = this.cfg.aiSkill ?? 1;
    const changed = [];
    for (const c of a.corps) {
      if (c.alive <= 0 || c.rout > 0 || c.orderCd > 0) continue;
      const o = this.aiOrder(c, sk);
      if (o !== c.order) { this.orderCorps(c, o); c.aiAt = this.time; changed.push(c); }
    }
    // a Strategist or an Archer in danger: the nearest army falls back to guard him
    if (FRAGILE.has(a.cls) && !a.G.dead && this.mode === 'fight') {
      let n = 0;
      const G = a.G;
      // (men come for him: on his trail, or round the flank; the fight at the front line does not count)
      for (const u of e.units) if (!u.dead && (u.target === G || u.wait === G || u.c.order === 'flank') && (u.x - G.x) ** 2 + (u.z - G.z) ** 2 < 144) n++;
      if (!e.G.dead && (e.G.x - G.x) ** 2 + (e.G.z - G.z) ** 2 < 100) n += 4;
      if (n >= 4) {
        const guard = a.corps.filter((c) => c.alive >= 6 && !(c.rout > 0) && !c.T.ranged && c !== a.hunter && c.order !== 'retreat' && !(c.retreatCd > 0) && c.engaged < c.alive * 0.5)
          .sort((p, q) => Math.hypot(p.cx - G.x, p.cz - G.z) - Math.hypot(q.cx - G.x, q.cz - G.z))[0];
        if (guard && chance(Math.min(0.95, 0.5 * sk + a.gs.int / 300))) { this.orderCorps(guard, 'retreat'); guard.aiAt = this.time; this.announceOrders(a, [guard]); }
      }
    }
    // he calls the other officer out when single combat suits him better than the way the day is going
    // (not while his troops are doing the work for him: only when he is losing the field, or sees the other officer hurt)
    if (this.time > 25 && !this.musouActive && this.duelReady(a.side) && e.alive > 0 && a.alive > 0) {
      const losing = a.alive / Math.max(1, a.start) < e.alive / Math.max(1, e.start) - 0.15, hurt = e.G.hp / e.G.maxhp < 0.4;
      if ((losing || hurt) && this.duelWill(a, e) >= 0.6 && chance(0.3 * Math.min(1.3, sk))) { this.requestDuel(a.side); return; }
    }
    if (a.musou >= 100 && !a.G.dead && !this.musouActive) {
      // fire when this officer's own move would land on a worthwhile knot of them, or on their officer
      if (a.cls === 'mage') {
        // a Strategist waits for a great knot of them under his spell, unless the enemy is on him or it has waited long
        a.fullT = (a.fullT ?? this.time);
        const t = aimSpecial(this, a, 30, SPELL_R * 0.8, 12);
        const need = Math.min(16, Math.max(5, Math.ceil(e.alive * 0.45)));
        const pressed = !!this.nearestEnemy(a.G, e, MAGE_FLEE + 2) || a.G.hp < a.G.maxhp * 0.5;
        if (t.found && (t.n >= need || pressed || this.time - a.fullT > 12)) { a.fullT = undefined; this.triggerMusou(a.side); }
        return;
      }
      const [reach, r, gw] = specialAim(a.gen);
      const t = aimSpecial(this, a, reach, r, gw);
      const need = Math.min(8, Math.max(3, Math.ceil(e.alive * 0.4)));
      if (t.found && (t.n >= need || (t.gen && (t.n * 2 >= need || t.d < 12 || e.alive < 8)))) this.triggerMusou(a.side);
    }
  }


  // What an AI officer wants one of his armies to do now. Each army has a part to play: the front line
  // meets the enemy (or stands as a wall), bowmen shoot from behind it, riders in reserve wait for the lines
  // to lock and then go round. Orders are answered (Charge / Hold / Flank) only once the armies are close.
  aiOrder(c, sk) {
    const a = c.army, e = a.enemy, f = c.foe;
    const myK = c.alive / Math.max(1, c.start), eK = f.alive / Math.max(1, f.start);
    const dis = mult(f.type, c.type);
    const others = a.corps.filter((x) => x !== c && x.alive >= 8 && !(x.rout > 0));
    const gap = Math.max(0, Math.hypot(f.cx - c.cx, f.cz - c.cz) - f.hd - c.hd);
    let o = 'advance', urgent = false;
    // the plan for the day, settled once: a wall of shields or spears with bowmen behind it, or a straight attack
    if (a.stance === undefined) {
      const bows = a.corps.some((x) => x.T.ranged && x.alive >= 8), wall = a.corps.some((x) => !x.T.ranged && !x.T.mount && x.row === 0 && x.alive >= 8);
      a.stance = bows && wall && Math.random() < (this.cfg.siege?.side === a.side ? 0.7 : 0.15 + a.gs.int / 260) ? 'wall' : 'attack';
    }
    // the wall stands until the enemy is nearly on it, or declines to come
    if (a.stance === 'wall' && !c.T.ranged && !c.T.mount && c.row === 0 && this.time < 22 && gap > 14 && !this._clashed) o = 'hold';
    const screen = others.some((x) => x.row < c.row && !x.T.ranged);
    if (c.gambit === undefined) c.gambit = !c.T.ranged && Math.random() < (c.T.mount ? (screen ? 0.75 : 0.5) : screen ? 0.15 : 0.18) * (0.5 + a.gs.int / 100) * Math.min(1.3, sk);
    if (screen && !c.T.ranged) {
      // a second line: wait behind the front until the lines lock, then round the flank (or straight in)
      const locked = this._clashed || gap < 20;
      if (locked && c.gambit && c.alive >= 8 && e.alive >= 10 && this.time - (c.flankAt ??= this.time) < 45) o = 'flank';
    } else if (c.gambit && c.alive >= 20 && e.alive >= 10 && f.order !== 'charge' && this.time < 45 && !others.length) o = 'flank'; // alone: the wings go round
    // a Strategist or an Archer behind their line: one army of riders (or of the bold) goes round for him
    if (a.hunter === undefined) {
      // (never the whole of a one-army side: someone has to meet their line)
      const cand = FRAGILE.has(e.cls) && others.length ? a.corps.filter((x) => !x.T.ranged && x.alive >= 10).sort((p, q) => (q.T.mount ? 1 : 0) - (p.T.mount ? 1 : 0) || q.alive - p.alive)[0] : null;
      a.hunter = cand && Math.random() < Math.min(0.95, (0.45 + a.gs.int / 250) * sk) ? cand : null;
      if (a.hunter) a.hunter.hunt = true;
    }
    if (c === a.hunter && !e.G.dead && c.alive >= 8 && this.time > 6 && this.time - (c.flankAt ??= this.time) < 60) o = 'flank';
    if (!c.T.ranged) {
      if (e.G.hp / e.G.maxhp < 0.35 && myK > 0.3 && gap < 40) o = 'charge';
      if (e.alive === 0 && c.alive > 0) { o = 'charge'; urgent = true; }
      if (f.rout > 0 && c.alive > 0 && gap < 40) { o = 'charge'; urgent = true; } // run down a broken enemy
    }
    if (myK < 0.2 && eK > 0.6 && dis > 1.2) { o = 'retreat'; urgent = true; }
    if (c === a.home && a.G.hp / a.G.maxhp < 0.3 && c.alive > 5) { o = 'retreat'; urgent = true; }
    if (o === 'advance' && ORDER_FX[c.order].beats.includes(f.order) && c.order !== 'retreat' && f.alive > 0 && gap < 30) o = c.order; // keep a working counter
    // a clever officer reads your order and answers it: INT sets how soon and how often, difficulty scales both
    const react = (1.2 + (100 - a.gs.int) / 30) / Math.pow(sk, 1.5);
    if (o === 'advance' && !c.T.ranged && gap < 30 && !f.rout && f.alive > 0 && c.seenT > react && Math.random() < Math.min(0.9, (0.2 + a.gs.int / 130) * sk * sk)) {
      let k = ORDER_COUNTER[f.order];
      if (k === 'flank' && c.alive < (others.length ? 8 : 20)) k = 'advance'; // too few to split
      if (k !== 'retreat') o = k;
    }
    if (o === 'retreat' && c.retreatCd > 0 && c.order !== 'retreat') o = 'hold';
    // an order once given is kept for a while: no dithering
    if (o !== c.order && !urgent && this.time - (c.aiAt ?? -99) < 8) o = c.order;
    return o;
  }

  // Is foe t on the ground army c holds? On Hold the line stays where it is: its men step out HOLD_AHEAD metres to meet
  // a foe, turn on one who has come round the side or the back, and go after nobody (`more`: further, for its officer).
  // Without this each man went for the next foe near HIM, and a holding army crept after an enemy that gave way.
  heldBy(c, t, more = 0) {
    const d = c.dir, w = c.wheel || 0, cs = Math.cos(w), sn = Math.sin(w), dx = t.x - c.anchorX - d * c.slotMid, dz = t.z - c.anchorZ;
    const f = d * (dx * cs + dz * sn) + c.slotMid, side = Math.abs(dz * cs - dx * sn);
    return f < c.depth + HOLD_AHEAD + more && f > -8 - more && side < c.wide + 6 + more;
  }

  // `within`: only a foe for whom this is true.
  nearestEnemy(u, enemy, maxR = 999, menOnly = false, within = null) {
    let best = null, bd = maxR * maxR;
    // No man of the enemy can be in reach when even their box (made at the top of the frame, padded for what
    // they move in one) is out of it: skip the search. The answer is the same; the cost is not. Every man looks
    // for a foe in the BATTLE START frame, two hundred searches through a hundred men each, a hitch on a phone.
    const b = enemy.box;
    const dx = b ? Math.max(b.x0 - u.x, 0, u.x - b.x1) : 0, dz = b ? Math.max(b.z0 - u.z, 0, u.z - b.z1) : 0;
    if (!b || dx * dx + dz * dz <= (maxR + BOX_PAD) ** 2) {
      this.scanned += enemy.units.length;
      for (const e of enemy.units) {
        if (e.dead) continue;
        const d = (e.x - u.x) ** 2 + (e.z - u.z) ** 2;
        if (d < bd && (!within || within(e, d))) { bd = d; best = e; }
      }
    }
    if (!enemy.G.dead && !menOnly && (!within || within(enemy.G, 999))) {
      const d = (enemy.G.x - u.x) ** 2 + (enemy.G.z - u.z) ** 2;
      if (d < bd * 1.4) best = enemy.G;
    }
    return best;
  }

  // What a man of army c, on a drawn path, fights: the nearest foe within PATH_REACH who is ahead of him along the
  // road, or one right on him from any side (not while the opening run lasts: see PATH_BREAK).
  pathFoe(u, c, enemy, menOnly) {
    const [hx, hz] = c.path.head, maxR = PATH_REACH, near = c.path.run > 0 ? 0 : PATH_CONTACT * PATH_CONTACT;
    let best = null, bd = maxR * maxR;
    const look = (e) => {
      const dx = e.x - u.x, dz = e.z - u.z, d = dx * dx + dz * dz, dot = dx * hx + dz * hz;
      if (d < bd && (d < near || (dot > 0 && dot * dot > PATH_AHEAD * PATH_AHEAD * d))) { bd = d; best = e; }
    };
    const b = enemy.box;
    const bx = b ? Math.max(b.x0 - u.x, 0, u.x - b.x1) : 0, bz = b ? Math.max(b.z0 - u.z, 0, u.z - b.z1) : 0;
    if (!b || bx * bx + bz * bz <= (maxR + BOX_PAD) ** 2) {
      this.scanned += enemy.units.length;
      for (const e of enemy.units) if (!e.dead) look(e);
    }
    if (!enemy.G.dead && !menOnly) look(enemy.G);
    return best;
  }

  // Whom a man of a holding army may turn on (null: anyone in reach, for bowmen and on the water): a foe on the ground it
  // holds, or a soldier already at arm's length.
  stand(u, c) {
    if (c.order !== 'hold' || c.T.ranged || this.naval) return null;
    const near = (u.range + u.rad + 1.2) ** 2;
    return (t, d2) => d2 < near || this.heldBy(c, t);
  }

  chooseTarget(u, c, menOnly = false) {
    const e = c.army.enemy;
    const o = c.order;
    if (o === 'charge') {
      // smash into whatever is in the way, then drive on for the officer (or, when his share of the army is
      // already on him, into his men)
      const near = this.nearestEnemy(u, e, 9, menOnly);
      if (near) return near;
      return e.G.dead || menOnly ? this.nearestEnemy(u, e, 999, true) || (menOnly ? null : this.nearestEnemy(u, e)) : e.G;
    }
    // on the march the ranks hold until a foe is close (bowmen: in bowshot)
    if (o === 'advance') return this.nearestEnemy(u, e, u.range > 5 ? u.range : AGGRO, menOnly);
    if (o === 'flank') {
      if (u.fl === 3 && !menOnly && this.hunts(c)) return this.nearestEnemy(u, e, 2.5) || e.G;
      return this.nearestEnemy(u, e, 999, menOnly);
    }
    if (o === 'hold') return this.nearestEnemy(u, e, u.range > 5 ? u.range : 8, menOnly, this.stand(u, c));
    return this.nearestEnemy(u, e, u.range > 5 ? u.range * 0.8 : 3, menOnly);
  }

  // Why every man of the side facing army T may go for T's officer at once, or null when the battle has not
  // earned that (then each army sends only its share at him: see ON_GEN).
  allOutOn(T) {
    if (T.G.dead) return null;
    if (this.cfg?.hunt?.side === T.enemy.side) return 'story';
    if (T.sd.peerless ?? PEERLESS.has(T.gen.id)) return 'peerless';
    if (T.alive <= 0) return 'no army'; // (men running from the field are still there to be cut down)
    return null;
  }

  // Riders on a Flank order (or an army the AI has sent hunting) go for a fragile enemy officer once round.
  hunts(c) {
    const T = c.army.enemy;
    return c.order === 'flank' && !T.G.dead && FRAGILE.has(T.cls) && (c.T.mount || c.hunt) && !c.T.ranged;
  }

  // How many men of army c may be going for the enemy officer at once (Infinity when the battle has earned it).
  genRoom(c) {
    const T = c.army.enemy;
    if (this.allOutOn(T)) return Infinity;
    if (this.hunts(c)) return Infinity; // riders sent round for a Strategist or an Archer all go for him
    const share = (c.order === 'charge' ? ON_GEN_CHARGE : ON_GEN) + (T.G.hp < T.G.maxhp * 0.35 ? ON_GEN_HURT : 0) + (FRAGILE.has(T.cls) ? ON_GEN_FRAGILE : 0);
    return Math.max(ON_GEN_MIN, Math.round(share * c.inFight));
  }

  // ----- the press round an officer -----
  // How far from the officer a man stands: in the ring (row 0) at arm's length, in the second row behind a front man.
  ringR(G, u, row) {
    return row ? G.rad + RING_GAP + 2 * (G.ringFront || 0.45) + 0.3 + u.rad : G.rad + u.rad + RING_GAP;
  }

  // The angle a man takes up on his row, seen from the officer (half of it).
  ringHalf(G, u, row) {
    return Math.asin(Math.min(1, (u.rad + RING_ELBOW) / this.ringR(G, u, row)));
  }

  // A soldier has picked an officer to fight. Close in until he is near; then take a place in the ring if there
  // is one, and if not turn on the officer's men, or (when none are near) stand with the ranks behind the ring.
  pressOfficer(u, c) {
    const G = u.target;
    if (u.post?.G === G) {
      // a badly wounded man in the ring falls back behind it, and a fresh one from the circles takes his place
      if (u.hp < u.maxhp * 0.35 && (G.waitN || 0) >= 3 && !u.post.row) {
        this.dropPost(u);
        u.target = null; u.cell = null; u.wait = G; u.restT = this.time + 6;
        return;
      }
      // a man in the second row steps up when a place in front of him falls empty
      if (u.post.row && this.ringRoom(G, u, 0)) { u.post.row = 0; u.post.h = this.ringHalf(G, u, 0); }
      u.wait = null;
      return;
    }
    // still closing: head for him, as far as the back of the ranks already waiting there. (A man who has his
    // place in those ranks keeps it however deep they stand: only the front of them is near enough to step up.)
    const far = Math.hypot(G.x - u.x, G.z - u.z) > G.rad + RING_NEAR;
    if (far && u.wait !== G && Math.hypot((G.waitX ?? G.x) - u.x, (G.waitZ ?? G.z) - u.z) > Math.max(RING_NEAR, (G.waitDepth || 0) + 1.5)) { u.wait = null; return; }
    if (!far && !(u.restT > this.time)) for (const row of [0, 1]) {
      // the second row is for weapons that reach over the man in front
      if (row && u.range + G.rad + u.rad * 0.5 < this.ringR(G, u, 1) + 0.05) break;
      if (!this.ringRoom(G, u, row)) continue;
      if (u.post) this.dropPost(u);
      u.post = { G, u, row, a: Math.atan2(u.x - G.x, u.z - G.z), h: this.ringHalf(G, u, row) };
      (G.ring ||= []).push(u.post);
      u.wait = null;
      return;
    }
    const alt = this.nearestEnemy(u, c.army.enemy, 10, true, this.stand(u, c));
    if (alt) { u.target = alt; u.wait = null; return; }
    u.target = null;
    // told to stand their ground, they go back to their own line; otherwise they wait their turn behind the ring
    if (c.order === 'hold' || c.order === 'retreat') u.wait = null;
    else { if (u.wait !== G) u.cell = null; u.wait = G; }
  }

  // Is there room for this man on a row of the ring?
  ringRoom(G, u, row) {
    let used = row ? 0 : G.ringBlocked || 0;
    if (G.ring) for (const e of G.ring) if (e.row === row && e.u !== u) used += e.h * 2;
    return used + this.ringHalf(G, u, row) * 2 <= Math.PI * 2 * 0.99;
  }

  dropPost(u) {
    const e = u.post;
    if (!e) return;
    u.post = null;
    const L = e.G.ring, i = L ? L.indexOf(e) : -1;
    if (i >= 0) L.splice(i, 1);
  }

  // Keep the ring in order: nobody's place overlaps his neighbour's, and the officer's own men (and the other
  // officer, if they are fighting hand to hand) take up the room they really stand in.
  updateRing(G, a, dt) {
    const L = G.ring ||= [];
    for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.u.dead || e.u.post !== e || e.u.target !== G) { if (e.u.post === e) e.u.post = null; L.splice(i, 1); } }
    if ((G.ringT = (G.ringT || 0) - dt) <= 0) {
      G.ringT = 0.25;
      const F = G.ringFixed = [];
      let blocked = 0, front = 0.45;
      for (const e of L) if (!e.row) front = Math.max(front, e.u.rad);
      G.ringFront = Math.min(front, 0.9);
      const near = (o) => {
        const dx = o.x - G.x, dz = o.z - G.z, d = Math.hypot(dx, dz);
        if (d > G.rad + o.rad * 2 + 0.9 || d < 0.01) return;
        const h = Math.asin(Math.min(1, (o.rad + RING_ELBOW) / Math.max(d, o.rad + RING_ELBOW)));
        F.push({ a: Math.atan2(dx, dz), h, fixed: true });
        blocked += h * 2;
      };
      this.grid.query(G.x, G.z, G.rad + 4, (o) => { if (o !== G && !o.dead && !o.isGen && o.side === G.side && !o.air) near(o); });
      const E = a.enemy.G;
      if (!E.dead) near(E);
      G.ringBlocked = Math.min(blocked, Math.PI * 1.7);
      this.formWaiters(G, a);
    }
    for (const row of [0, 1]) {
      const R = L.filter((e) => e.row === row);
      if (!R.length) continue;
      const all = row ? R : R.concat(G.ringFixed || []);
      if (all.length < 2) continue;
      for (let pass = 0; pass < 3; pass++) {
        all.sort((p, q) => p.a - q.a);
        for (let i = 0; i < all.length; i++) {
          const p = all[i], q = all[(i + 1) % all.length];
          if (p === q || (p.fixed && q.fixed)) continue;
          let gap = q.a - p.a;
          if (i === all.length - 1) gap += Math.PI * 2;
          const over = p.h + q.h - gap;
          if (over <= 0) continue;
          const k = over * 0.5;
          if (p.fixed) q.a += k * 2; else if (q.fixed) p.a -= k * 2; else { p.a -= k; q.a += k; }
        }
        for (const e of all) e.a = ((e.a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      }
    }
  }

  // The men with no place at the officer close round him: they stand in circles a step behind the ring, all the
  // way round, so a lone officer is surrounded rather than queued for. Each circle is shoulder to shoulder when
  // full; the last one is spread evenly round him. Men keep the order they stand in round him, so they walk
  // round the circle to their places and nobody crosses through another; when a place in the ring falls empty
  // the man behind it steps in.
  formWaiters(G, a) {
    const W = [];
    let sig = 0;
    for (const u of a.enemy.units) if (u.wait === G && !u.dead && !u.air) { W.push(u); sig += u.idx * 7 + u.c.i * 1009 + 1; }
    if (!W.length) { G.waitN = 0; G.waitDepth = 0; G.waitSig = 0; return; }
    // The circles are drawn round a mark that stays put while the officer fights on the spot, and is dragged
    // after him only when he moves off: fifty men do not shuffle every time he takes a step.
    if (!G.waitN) { G.waitX = G.x; G.waitZ = G.z; }
    const lx = G.x - G.waitX, lz = G.z - G.waitZ, ll = Math.hypot(lx, lz);
    const SLACK = 0.7;
    if (ll > SLACK) { G.waitX += lx * (1 - SLACK / ll); G.waitZ += lz * (1 - SLACK / ll); }
    // same men as last time: everyone keeps his place
    if (sig === G.waitSig && W.length === G.waitN && this.time - (G.waitAt || 0) < 3) return;
    let mx = 0, mz = 0;
    for (const u of W) { const dx = u.x - G.waitX, dz = u.z - G.waitZ; u._a = Math.atan2(dx, dz); u._d = Math.hypot(dx, dz); mx += dx; mz += dz; }
    // the side most of them stand on (a mounted officer rides out through it)
    const ml = Math.hypot(mx, mz);
    if (ml > 0.01) { G.waitAx = mx / ml; G.waitAz = mz / ml; } else { G.waitAx = -a.dir; G.waitAz = 0; }
    G.waitN = W.length; G.waitSig = sig; G.waitAt = this.time;
    const FILE = 0.3, RANK = 0.4; // room between neighbours on a circle and between circles
    const second = (G.ring || []).some((e) => e.row);
    // first circle: just behind the men in the ring (behind the spears of the second row if there are any),
    // with the slack the mark is allowed to lag the officer by
    let r = G.rad + RING_GAP + 2 * (G.ringFront || 0.45) + (second ? 1.1 : 0) + SLACK + 0.25;
    W.sort((p, q) => p._d - q._d);
    for (let i = 0; i < W.length;) {
      let big = 0, w = 0, n = 0;
      // as many as fit on this circle, nearest men first
      while (i + n < W.length) { const d = W[i + n].rad * 2 + FILE; if (w + d > Math.PI * 2 * (r + Math.max(big, W[i + n].rad))) break; w += d; big = Math.max(big, W[i + n].rad); n++; }
      if (!n) { n = 1; big = W[i].rad; }
      const R = r + big, ring = W.slice(i, i + n).sort((p, q) => p._a - q._a);
      // spread them evenly, turned so that the men move round it as little as they can
      const step = Math.PI * 2 / n;
      let sx = 0, sz = 0;
      ring.forEach((u, j) => { const d = u._a - j * step; sx += Math.sin(d); sz += Math.cos(d); });
      const phi = Math.atan2(sx, sz);
      ring.forEach((u, j) => { const t = phi + j * step; u.cell = [Math.sin(t) * R, Math.cos(t) * R]; });
      i += n;
      r = R + big + RANK;
    }
    G.waitDepth = r;
  }

  slotPos(u, c) {
    if (c.order === 'retreat') return [c.anchorX + c.dir * u.slotX * 0.6, c.anchorZ + u.slotZ * 0.8];
    const w = c.wheel;
    if (!w) return [c.anchorX + c.dir * u.slotX, c.anchorZ + u.slotZ];
    // wheeled (walking a drawn path, or turning back after one): the block turns about its middle
    const ox = c.dir * (u.slotX - c.slotMid), oz = u.slotZ, cs = Math.cos(w), sn = Math.sin(w);
    return [c.anchorX + c.dir * c.slotMid + ox * cs - oz * sn, c.anchorZ + ox * sn + oz * cs];
  }

  updateUnit(u, c, dt) {
    if (u.dead) {
      u.deadT += dt;
      if (u.air) this.airPhys(u, dt);
      if (u.deadT > 7) u.hidden = true;
      return;
    }
    if (u.air) {
      if (u.post) this.dropPost(u); // thrown out of the ring: the man behind steps into his place
      this.airPhys(u, dt);
      return;
    }
    if (u.hitT > 0) u.hitT = Math.max(0, u.hitT - dt * 5);
    if (u.atk >= 0) {
      u.atk += dt / Math.min(0.7, u.cd * 0.7);
      if (u.atk >= 1) u.atk = -1;
    }
    u.cdT -= dt;
    u.retarget -= dt;
    if (this.mode === 'end') {
      u.moving = Math.max(0, u.moving - dt * 3);
      u.cheer = c.side === this.result?.winner;
      u.cheerT = (u.cheerT || 0) + dt;
      return;
    }
    if (u.stun > 0) {
      // reeling from an officer's blow: carried back by it, no step or swing of his own for a moment
      u.stun -= dt;
      const k = Math.exp(-dt * 5);
      u.vx *= k; u.vz *= k;
      u.x = clamp(u.x + u.vx * dt, -FX_X - 10, FX_X + 10);
      u.z = clamp(u.z + u.vz * dt, -FX_Z, FX_Z);
      u.moving = 0.25;
      return;
    }
    const routing = c.rout > 0;
    // wings on the move ignore everything that is not right on top of them
    const wide = !routing && c.order === 'flank' && (u.fl === 1 || u.fl === 2);
    const pin = !routing && c.wingsOut && !u.fl; // the centre fixes the enemy until the wings are round
    const was = u.target || u.wait; // already on the enemy officer: he keeps his place in the count
    if (routing || (u.target && (u.target.dead || u.retarget <= 0))) u.target = null;
    if (!routing && !u.target && u.retarget <= 0) {
      u.retarget = 0.35 + Math.random() * 0.35;
      const e = c.army.enemy;
      const pick = (men) => (c.path ? this.pathFoe(u, c, e, men) : wide ? this.nearestEnemy(u, e, 3.2, men) : pin ? this.nearestEnemy(u, e, u.range > 5 ? u.range : 8, men) : this.chooseTarget(u, c, men));
      let t = pick(false);
      // the officer has as many of this army on him as he is going to get: fight his men instead. (A man already
      // on him keeps at it, unless the army has more on him than it should, as when his men rally from a rout:
      // then those not yet in the ring round him turn back to his men.)
      if (t?.isGen) {
        const room = this.genRoom(c);
        if (was !== t) { if ((c.onGen || 0) < room) c.onGen = (c.onGen || 0) + 1; else t = pick(true); }
        else if ((c.onGen || 0) > room && !u.post) { c.onGen--; t = pick(true) || null; }
      }
      u.target = t;
      if (u.target?.isGen && !c.T.ranged) this.pressOfficer(u, c); else u.wait = null;
    }
    if (u.post && (routing || u.target !== u.post.G)) this.dropPost(u);
    if (u.wait && (routing || u.wait.dead)) u.wait = null;
    if (u.jeering) { u.jeering = false; u.cheer = false; }
    let gx, gz, engage = false, post = null, home = false;
    const t = u.target;
    let spd = u.speed * (this.mire ? (c.T.mount ? this.mire.mount : this.mire.foot) : 1) * (c.order === 'charge' ? 1.15 : 1) * (c.order === 'retreat' ? 0.9 : 1) * (c.path?.run > 0 ? PATH_BREAK : 1) * Math.min(1, c.morale) * c.F.speed * (u.inA === 'rider' ? AURA.rider.speed : u.inA === 'armor' ? AURA.armor.speed : 1) * (u.hexed ? (c.army.cls === 'armor' ? AURA.mage.slowIron : AURA.mage.slow) : 1);
    if (routing) {
      // broken: run for their own lines, backs to the enemy
      gx = u.x - c.dir * 30; gz = u.z + (u.z >= c.foe.cz ? 6 : -6);
      spd = u.speed * 1.2;
    } else if (t) {
      const dx = t.x - u.x, dz = t.z - u.z;
      const d = Math.hypot(dx, dz);
      const reach = u.range + (t.rad || 0.5) + u.rad * 0.5;
      post = u.post;
      if (d <= reach) {
        engage = true;
        gx = u.x; gz = u.z;
        // bowmen on Hold who have been jostled out of their ranks work their way back as they shoot, and bowmen told to fall
        // back shoot over their shoulders as they go: they don't stop for whoever comes into range
        if (c.T.ranged && (c.order === 'retreat' || (c.order === 'hold' && d > 5))) { const s = this.slotPos(u, c); if (Math.hypot(s[0] - u.x, s[1] - u.z) > 2.5) { [gx, gz] = s; home = true; } }
        const to = Math.atan2(dx, dz);
        u.yaw = turnTo(u.yaw, to, (c.T.mount ? 2.4 : 3.4) * dt);
        // must face the foe to strike; bowmen wait for the volley
        if (u.cdT <= 0 && Math.cos(to - u.yaw) > 0.35 && (!c.T.ranged || c.vol > 0)) this.unitAttack(u, c, t, d);
      } else {
        gx = t.x; gz = t.z;
      }
      // a man with a place in the ring keeps to it as the officer moves, whether or not he is in reach yet
      if (post) { const R = this.ringR(t, u, post.row); gx = t.x + Math.sin(post.a) * R; gz = t.z + Math.cos(post.a) * R; }
    } else if (u.wait) {
      // no room at the officer: stand in the ranks behind the ring, eyes on him, and jeer
      const W = u.wait;
      if (u.cell) {
        gx = W.waitX + u.cell[0]; gz = W.waitZ + u.cell[1];
        // a place on the far side of him: go round the circle to it, not through the ring
        const ox = u.x - W.waitX, oz = u.z - W.waitZ, od = Math.hypot(ox, oz);
        const ua = Math.atan2(ox, oz), da = ((Math.atan2(u.cell[0], u.cell[1]) - ua + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        if (Math.abs(da) > 0.5) { const R = Math.max(od, Math.hypot(u.cell[0], u.cell[1])), t = ua + Math.sign(da) * 0.5; gx = W.waitX + Math.sin(t) * R; gz = W.waitZ + Math.cos(t) * R; }
      } else { gx = u.x; gz = u.z; }
      if (Math.hypot(u.vx, u.vz) < 0.8) {
        u.yaw = turnTo(u.yaw, Math.atan2(W.x - u.x, W.z - u.z), 3 * dt);
        if ((u.jeer = (u.jeer ?? rand(0, 9)) - dt) <= 0) u.jeer = rand(6, 14);
        if (u.jeer < 0.9) { u.cheer = u.jeering = true; u.cheerT = (u.cheerT || 0) + dt; }
      }
    } else if (wide) {
      [gx, gz] = this.flankPoint(u, c);
      spd *= 1.25;
    } else {
      [gx, gz] = this.slotPos(u, c);
    }
    let dvx = 0, dvz = 0;
    if (!engage || post || home) {
      const dx = gx - u.x, dz = gz - u.z;
      const d = Math.hypot(dx, dz);
      if (d > (post ? 0.12 : 0.4)) {
        const s = Math.min(spd, d * 2);
        dvx = (dx / d) * s;
        dvz = (dz / d) * s;
      }
    }
    // separation
    const sr = u.rad * 2 + 0.3;
    let sx = 0, sz = 0;
    this.grid.query(u.x, u.z, sr + 1.2, (o) => {
      if (o === u) return;
      const dx = u.x - o.x, dz = u.z - o.z;
      const rr = u.rad + (o.rad || 0.5) + 0.15;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const push = (rr - d) / rr;
        const w = o.side === u.side ? 1 : 1.6;
        sx += (dx / d) * push * w;
        sz += (dz / d) * push * w;
      }
    });
    dvx += sx * 6;
    dvz += sz * 6;
    const k = Math.min(1, dt * 6);
    u.vx += (dvx - u.vx) * k;
    u.vz += (dvz - u.vz) * k;
    u.x = clamp(u.x + u.vx * dt, -FX_X - 10, FX_X + 10);
    u.z = clamp(u.z + u.vz * dt, -FX_Z, FX_Z);
    const v = Math.hypot(u.vx, u.vz);
    u.moving = clamp(v / (u.speed * 0.7), 0, 1);
    u.walk += v * dt * (u.type === 'cavalry' ? 1.6 : u.type === 'beast' ? 0.9 : 2.6);
    // riders and beasts gather momentum at speed: the first blow after a run lands far harder
    if (c.T.mount) u.mom = v > u.speed * 0.7 ? Math.min(1, u.mom + dt * (u.inA === 'rider' ? AURA.rider.mom : 1) / 1.3) : Math.max(0, u.mom - dt * 0.4);
    if (!engage && v > 0.5) u.yaw = angleLerp(u.yaw, Math.atan2(u.vx, u.vz), Math.min(1, dt * 8));
    if (u.type !== 'beast' && v > 3 && Math.random() < dt * (u.type === 'cavalry' ? 2.5 : 0.3)) this.fx.dust(u.x, u.z, 1);
    // feet and hooves wear the grass away where they pass
    if (v > 1 && Math.random() < dt * (c.T.mount ? 2.6 : 1.5)) this.field.tread(u.x, u.z, c.T.mount ? 1.15 : 0.85, c.T.mount ? 0.085 : 0.06);
  }

  airPhys(u, dt) {
    u.vy -= 26 * dt;
    u.y += u.vy * dt;
    u.x += u.vx * dt;
    u.z += u.vz * dt;
    u.vx *= 0.99;
    u.vz *= 0.99;
    if (u.spinV) u.spinA = (u.spinA || 0) + u.spinV * dt;
    if (u.y <= 0) {
      u.y = 0;
      u.air = false;
      u.vx = u.vz = 0;
      u.spinV = 0;
      u.spinA = 0;
      if (this.naval?.landed(u)) return; // into the river
      this.fx.dust(u.x, u.z, 2);
      this.field.churn(u.x, u.z, 1.1);
      if (u.dead) this.field.blood(u.x, u.z);
    }
  }

  unitAttack(u, c, t, d) {
    const T = c.T, a = c.army;
    u.atk = 0;
    if (T.ranged) {
      u.cdT = T.cd * 0.8; // ready again in time for the next volley
      this._blows += 0.3;
      const sp = T.magic ? 16 : 34;
      // (lead him by his own pace, and on the water by his ship's too)
      const tx = t.x + ((t.vx || 0) + (t.deck?.vx || 0)) * (d / sp) + rand(-0.8, 0.8), tz = t.z + ((t.vz || 0) + (t.deck?.vz || 0)) * (d / sp) + rand(-0.8, 0.8);
      this.proj.fire({
        kind: T.magic ? 'orb' : 'arrow', side: c.side, src: u, target: t,
        x0: u.x, y0: 1.6, z0: u.z, x1: tx, y1: t.isGen ? 1.6 : 1.0, z1: tz,
        t: -rand(0, 0.22), dur: Math.max(0.25, d / sp), arc: T.magic ? d * 0.05 : d * 0.16,
        col: T.magic ? [1, 0.75, 0.25] : null,
      });
      return;
    }
    u.cdT = u.cd * rand(0.85, 1.2);
    let base = u.atkV;
    if (u.mom > 0.5 && !t.isGen) {
      // the shock of a charge going home: a heavier blow, and the man struck is thrown back
      base *= 1 + CHARGE_SHOCK * u.mom * (t.c?.order === 'hold' && !this.hitAngle(u, t, t.c) ? 0.25 : 1);
      const k = 5 * u.mom / (d || 1);
      t.vx += (t.x - u.x) * k; t.vz += (t.z - u.z) * k;
      this.fx.dust(t.x, t.z, 2, undefined, 1.2);
      this.field.churn(t.x, t.z, 1.3);
      if (Math.random() < 0.4) Audio.sfx('hit', this.ear(u.x, u.z, 0.6));
    }
    u.mom = 0;
    this._blows++;
    if (Math.random() < 0.3) this.field.tread((u.x + t.x) / 2, (u.z + t.z) / 2, 1.1, 0.1);
    this.dealDamage(u, a, t, base);
    if (!this._clashed && !t.isGen && this.mode === 'fight') {
      // the moment the two lines first meet: a jolt and a shockwave, without slowing the simulation
      this._clashed = true;
      const cx = (u.x + t.x) / 2, cz = (u.z + t.z) / 2;
      this.fx.ring(cx, cz, 1, 13, 0xfff0c8, 0.55, 0.2, 2.5);
      this.fx.sparks(cx, 1.5, cz, 26, [1, 0.85, 0.5], 9);
      this.fx.dust(cx, cz, 10, [0.62, 0.55, 0.44], 2.4);
      Engine.addShake(0.55);
      Engine.punch(0.05);
      Audio.sfx('clash', { vol: 0.8 });
      Audio.sfx('boom', { vol: 0.35 });
      Audio.sfx('charge', { vol: 0.45 });
    }
    if (Math.random() < 0.35) this.fx.sparks((u.x + t.x) / 2, 1.3, (u.z + t.z) / 2, 4);
    // fewer, louder clashes: at 0.35 a blow they blurred into a hiss 15 dB under the rest of the mix
    if (Math.random() < 0.14) Audio.sfx('clash', this.ear(u.x, u.z, 0.9));
  }

  // `a` is the attacking side. The attacker's own army (troop type, formation, order, drill) and the
  // target's decide the blow; an officer fights with the order of the army he rides with.
  dealDamage(src, a, t, base, opts = {}) {
    const e = a.enemy;
    if (t.dead || this.result) return; // nothing lands after the result is decided
    const ac = src?.c || a.home, dc = t.c || e.home;
    if (t.isGen) {
      let m = (src.isGen ? 1 : TROOP_VS_GEN * ORDER_FX[ac.order].atk * ac.drill) * orderMult(ac.order, dc.order);
      if (!src.isGen && !opts.special) m *= (1 - GUARD * Math.min(1, e.alive / Math.max(1, e.start))) * (src.post ? RING_DMG : 1);
      // surrounding an officer pays: the men in the ring behind him strike where he is not looking
      const back = opts.special ? 0 : this.genAngle(src, t);
      if (back) m *= GEN_FLANK_DMG[back];
      // officer against officer, and a musou on an officer: the class edge (a Rider rides down a Strategist...)
      if (src.isGen || opts.special) m *= classEdge(a.cls, e.cls);
      else m *= this.auraBlow(src, t);
      let dmg = base * m * a.buff.atk * a.power * rand(0.85, 1.15) / (e.gs.def * e.buff.def * e.wall);
      // an escape: smoke and the dark hide the fleeing officer, so few blows find him
      if (this.cfg.endure && e.side === this.cfg.endure.side) dmg *= this.cfg.endure.gen ?? ENDURE_GEN;
      if (!src.isGen && !opts.special) {
        // however many soldiers press round an officer, only so many blows a second get through
        if (this.time - (t.mobAt ?? -9) >= 1) { t.mobAt = this.time; t.mob = 0; }
        dmg = Math.min(dmg, Math.max(0, t.maxhp * MOB_CAP * (e.cls === 'armor' ? ARMOR_MOB : 1) - t.mob));
        t.mob += dmg;
      }
      wound(t, dmg);
      t.hitT = 1;
      // a blow from an officer or a special makes him reel back from it (the rig lays the recoil on his spine);
      // the many small blows of a mob do not, or he would shake the whole fight
      if ((src.isGen || opts.special) && dmg > 0) { t.hitK = clamp(0.35 + (dmg / t.maxhp) * 12, 0, 1); t.hitFrom = { x: src.x ?? t.x, z: src.z ?? t.z }; }
      // a Strategist struck loses the thread of his chant
      if (e.cls === 'mage' && !opts.special && dmg > 0) {
        e.musou = Math.max(0, e.musou - CHANT_LOSS[src.isGen ? 1 : 0]);
        if (this.mode === 'fight' && this.time - (e._chantMsg ?? -99) > 12) { e._chantMsg = this.time; this.msg(`${esc(e.gen.name)}'s chant is broken!`, e.side === 0 ? 'bad' : 'good'); }
      }
      if (src.isGen || opts.special) this.floatText(t, Math.round(dmg), src.isGen ? 'gen' : '');
      if (t.hp <= 0) {
        // he falls away from the blow that felled him: turn him a little toward the striker as he goes down (the
        // death clip falls backward), so a cut from the side does not tip him over sideways into the striker
        if (src !== t && src.x != null && (src.x - t.x) ** 2 + (src.z - t.z) ** 2 > 0.01) {
          let d = Math.atan2(src.x - t.x, src.z - t.z) - t.yaw;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          // a blow from behind pitches him forward (the other death clip), so then he turns his back to the striker
          t.fallFwd = Math.abs(d) > Math.PI / 2;
          if (t.fallFwd) d = Math.atan2(Math.sin(d - Math.PI), Math.cos(d - Math.PI));
          t.fallYaw = t.yaw + clamp(d, -1.1, 1.1);
        }
        this.killGeneral(e, a);
      }
      return;
    }
    let m = src.isGen ? 1 : mult(ac.type, dc.type) * ac.F.atk * formMult(ac.form, dc.form) / dc.F.def * ORDER_FX[ac.order].atk;
    // a blow from the side or from behind lands much harder (arrows and spirit fire gain half as much),
    // and a braced line gets nothing from its shields there
    const ang = opts.special ? 0 : this.hitAngle(src, t, dc);
    // (the centre of a flanking army braces to fix the enemy while its wings are away)
    const od = dc.order === 'flank' && !t.wing && !dc.fullFlank ? 1.22 : ORDER_FX[dc.order].def;
    // standing orders: the order cycle applies to officers too (a general charging braced spears is blunted)
    m *= orderMult(ac.order, dc.order) / (ang && od > 1 ? 1 : od);
    const shot = !src.isGen && src.range > 5;
    if (shot && dc.F.arrowDef) m *= dc.F.arrowDef;
    if (shot && ac.ship?.id === 'louchuan' && src.deck === ac.deck) m *= TOWER_SHOT; // loosing down from a tower ship's storeys
    // a man fighting on the enemy's deck has the rail behind him and the whole crew in front: boarding is hard work
    else if (!shot && src.deck && src.deck.side >= 0 && src.deck.side !== src.side && t.deck === src.deck) m *= BOARD_ATK;
    if (shot && ang && dc.type === 'shield' && !ac.T.magic) m *= SHIELD_OPEN; // arrows from the side find the gap behind the shields
    if (!src.isGen) m *= ac.drill * TROOP_DMG * this.auraBlow(src, t);
    if (ang) {
      m *= 1 + (FLANK_DMG[ang] - 1) * (dc.F.flankDef ?? 1) * (ac.F.flankAtk ?? 1) * (shot ? 0.5 : 1);
      if (!dc.rout) dc.press += FLANK_SHOCK[ang];
      if (ang === 2 && Math.random() < 0.1) this.fx.sparks(t.x, 1.3, t.z, 4, [1, 0.35, 0.2], 5);
    }
    let dmg = base * m * a.buff.atk * a.power * rand(0.85, 1.15) / (t.def * e.buff.def * e.wall * (0.6 + dc.morale * 0.4));
    if (opts.special) {
      // one special, one tally (executeSpecial starts it afresh): past the budget its blows wound but do not kill
      if (dmg >= t.hp) { if ((a.spN || 0) >= (a.spCap ?? specialKills(a.gs))) dmg = Math.max(0, t.hp - Math.max(1, t.maxhp * 0.25)); else a.spN = (a.spN || 0) + 1; }
      a.spHit?.add(t);
      if (!dc.rout && dc.alive >= 8) { dc.morale = Math.max(ROUT_AT + 0.08, dc.morale - 0.006); dc.shockT = 2; } // it shakes them, but does not break them by itself
    }
    t.hp -= dmg;
    t.hitT = 1;
    if (t.hp <= 0) this.killUnit(t, e, a, src, ang);
  }

  killUnit(u, army, killer, src, ang = 0) {
    if (u.dead) return;
    const c = u.c;
    u.dead = true;
    u.deadT = 0;
    u.atk = -1;
    if (u.post) this.dropPost(u);
    u.wait = null;
    c.alive--;
    c.hits[ang]++;
    if (ang && !c.rout && this.mode === 'fight') {
      // men cut down from the side or behind shake their whole army (a small one feels each loss more)
      c.morale -= FLANK_SHOCK[ang] * MORALE_HIT * (60 / clamp(c.start, 24, 90)) * Math.min(1.2, c.F.flankDef ?? 1) * (u.inA === 'armor' ? AURA.armor.flank : 1);
      c.shockT = 2.5;
    }
    this.kos[killer.side]++;
    if (src?.isGen && Math.random() < 0.06) this.say(killer.side, 'kill');
    killer.musou = Math.min(100, killer.musou + (src?.isGen ? 1.2 : MUSOU_KILL) * killer.F.musou);
    army.musou = Math.min(100, army.musou + 0.3);
    if (Math.random() < 0.3) Audio.sfx(u.idx % 4 === 0 ? 'die' : 'lamellar', this.ear(u.x, u.z, .52));
    this.fx.blood(u.x, 1.2, u.z);
    if (!u.air) this.field.blood(u.x, u.z);
    if (!this.naval) this.field.drop(u.type, u.x, u.z, army.fac.color); // (on the water the arms go with the ship or the river)
    if (c.alive === 0 && this.mode === 'fight') {
      const last = army.alive === 0;
      this.msg(`${esc(army.gen.name)}'s ${c.T.name.toLowerCase()} have been ${last ? 'routed' : 'wiped out'}!`, army.side === 0 ? 'bad' : 'good');
      if (this.sel === c) this.select(null);
      this.refreshOrders();
      if (last) {
        this.say(army.enemy.side, 'winning', true);
        if (!this.cfg.endure && !army.enemy.G.dead && !army.G.dead && army.enemy.alive === 0) this.events.push({ t: 1.5, fn: () => this.startDuel('mutual') });
      }
    }
  }

  retreatGeneral(army) {
    if (this.result) return;
    const G = army.G;
    G.hp = Math.max(1, G.hp);
    this.msg(`${esc(army.gen.name)} withdraws from the field!`, army.side === 0 ? 'bad' : 'good');
    Audio.sfx(G.gm.mounted ? 'gallop' : 'march', { vol: .73 });
    this.fx.ring(G.x, G.z, 1, 8, army.fac.color, 0.8);
    this.finish(1 - army.side, { retreated: true });
  }

  // Whatever an officer was in the middle of is over: a charge, a spin, a cheer, and what they had been waiting for.
  stillOfficer(G) {
    G.dash = null; G.whirl = 0; G.cheer = false; G.act = null; G.atk = -1;
    G.pressT = 0; G.stuckT = 0;
  }

  // Tag duels: swap the side's active officer for the next partner.
  swapPartner(army, idx) {
    const T = army.tag;
    if (!T || idx === army.tagIdx || T[idx].out) return false;
    const cur = T[army.tagIdx];
    cur.hp = army.G.hp; cur.hurt = army.G.hurt;
    const nxt = T[idx];
    const old = army.G.gm;
    const gm = this.buildOfficer(nxt.gen, army.fac, nxt.gs);
    army.heroAura?.setColor(auraColor(nxt.gen, army.fac));
    gm.root.position.copy(old.root.position);
    this.scene.remove(old.root);
    this.scene.add(gm.root);
    gm.rider.add(army.genFlag);
    freeRig(old.root); // after the banner has changed hands
    army.G.speed = (gm.mounted ? (gm.mount.kind === 'elephant' ? 5.5 : 8.5) : 5.6) * nxt.gs.speed;
    army.G.rad = gm.mounted ? 1.0 : 0.6;
    army.G.gm = gm;
    army.blade?.dispose();
    army.blade = null;
    army.G.gen = nxt.gen;
    army.gen = nxt.gen;
    battleBust(army.gen);
    army.gs = nxt.gs;
    this.setClass(army);
    army.G.hp = nxt.hp; army.G.hurt = !!nxt.hurt;
    army.G.maxhp = nxt.gs.maxhp;
    this.stillOfficer(army.G); // (the charge or the spin was the other one's)
    army.tagIdx = idx;
    this._aloneT = 0;
    const side = this.hudEls.sides[army.side];
    side.querySelector('.bh-por').style.backgroundImage = `url(${portrait(nxt.gen, army.fac, !!nxt.gs.awake)})`;
    side.querySelector('.bh-name').innerHTML = `${classBadge(nxt.gen)}<span class="zh">${esc(nxt.gen.zh || '')}</span><span class="en"> ${esc(nxt.gen.name)}</span> <small>Lv${nxt.gs.lv}</small>${nxt.gs.awake ? AWAKE_MARK : ''}${gearDots(nxt.gs.gear)}`;
    side.querySelector('.bh-name').classList.toggle('awake', !!nxt.gs.awake);
    this.labels[army.side].querySelector('span').textContent = nxt.gen.name;
    const gb = this.labels[army.side].querySelector('.cls');
    if (gb) gb.outerHTML = classBadge(nxt.gen);
    if (army.cmd) this.commandOfficer(army.side, 'auto', true); // (the next officer has had no orders yet)
    closeCommand(this, army.side);
    this.msg(`${esc(nxt.gen.name)} rides in!`, this.versus ? '' : 'good');
    this.fx.ring(army.G.x, army.G.z, 1, 6, army.fac.color, 0.6);
    Audio.sfx(gm.mounted ? 'gallop' : 'brace', { pan: army.side ? .4 : -.4 });
    if (this.versus) {
      // each officer of a team leads one army: the one on the field rides with his own
      for (const c of army.corps) c.own = c.key === idx;
      army.G.target = null;
      vsTeam(this);
    }
    this.renderTag();
    if (this.duel) this.renderSpirit();
    return true;
  }

  // Versus teams: a player calls in another of their officers (the chips under their portrait, js/versus.js).
  // The one on the field rides back with the health he has; the side then waits SWAP_CD before the next change.
  // Returns true when the change was made.
  midMove(a) { return this.musouActive === a || !!a.G.lock || a.G.special >= 0; }
  vsSwap(side, idx) {
    if (!this.versus || this.mode !== 'fight' || this.result || this.dare) return false;
    const a = this.armies[side], T = a.tag;
    if (!T || !T[idx] || idx === a.tagIdx || T[idx].out || a.G.dead) return false;
    // not in the middle of his own move, and not before the last change has settled
    if (this.midMove(a) || this.time < (a.swapAt ?? 0)) { Audio.sfx('cancel', { vol: 0.5, pan: side ? 0.4 : -0.4 }); return false; }
    a.swapAt = this.time + SWAP_CD;
    return this.swapPartner(a, idx);
  }

  // Versus teams: an officer fell in single combat and the next has ridden in. The duel is over; the battle goes on.
  leaveDuel() {
    const D = this.duel;
    if (this.mode !== 'duel' || !D) return;
    this.duelPoseReset(D);
    this.duel = null;
    this.mode = 'fight';
    Engine.timeScale = 1;
    Engine.grade.uniforms.uLetterbox.value = 0;
    this._revealUp = false;
    this.hud.classList.remove('dueling', 'dl-swap', 'dl-swapped');
    this.hud.querySelector('.dl-reveal')?.classList.remove('show');
    this.hudEls.duel.classList.add('hidden');
    this.hudEls.sides[0].classList.remove('dl-you');
    vsDuelPads(this, false);
    for (const a of this.armies) {
      a.spirit = 0;
      a.cheerT = 0;
      a.dareAt = this.time; // nobody calls the next one out at once
      a.G.act = null; a.G.back = false; a.G.target = null;
      for (const u of a.units) { u.cheer = false; u.target = null; u.retarget = 0; }
    }
    this.renderSpirit();
    Audio.music(this.cfg.music || (this.cfg.siege ? 'siege' : 'battle'));
    this.stamp('再戰', 'THE BATTLE GOES ON');
    this.refreshOrders();
  }

  renderTag() {
    const box = this.hudEls?.duel.querySelector('.dl-tag');
    const a = this.armies?.[0];
    if (!box || !a?.tag || this.versus) { if (box) box.innerHTML = ''; return; }
    box.innerHTML = a.tag.map((t, i) => `<button data-i="${i}" class="${i === a.tagIdx ? 'on' : ''} ${t.out ? 'out' : ''}" ${t.out || i === a.tagIdx ? 'disabled' : ''}>
      <span class="p" style="background-image:url(${portrait(t.gen, a.fac)})"></span><span class="n">${esc(t.gen.name)}</span><i><b style="transform:scaleX(${Math.max(0, (i === a.tagIdx ? a.G.hp : t.hp) / t.gs.maxhp)})"></b></i></button>`).join('');
    box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      if (this.duel?.phase !== 'choose') return;
      if (this.swapPartner(a, +b.dataset.i)) Audio.sfx('select');
    }));
  }

  killGeneral(army, killer) {
    const G = army.G;
    if (G.dead) return;
    const fallYaw = G.fallYaw, fallFwd = G.fallFwd;
    G.fallYaw = null;
    G.fallFwd = false; // only a fall uses it: a wounded officer who falls back, or one who retreats, keeps his facing
    if (this.cfg.retreatAt?.side === army.side) { this.retreatGeneral(army); return; }
    if (army.tag) {
      army.tag[army.tagIdx].out = true;
      army.tag[army.tagIdx].hp = 0;
      const next = army.tag.findIndex((t) => !t.out);
      if (next >= 0) {
        if (this.versus) {
          // a duel he lost ends there, and the battle goes on with the next officer; his move, if one was playing,
          // stops with him; his side may change officers again only after a wait
          if (this.mode === 'duel') this.leaveDuel();
          if (this._move?.a === army) this._move.end(true);
          G.special = -1; G.lock = false; G.air = false; G.y = 0; G.vy = 0;
          army.swapAt = this.time + SWAP_CD;
          army.fallen = (army.fallen || 0) + 1;
          Audio.sfx('gong', { vol: .5, rate: .95 });
        }
        this.msg(`${esc(army.gen.name)} falls back, wounded!`, this.versus ? '' : 'bad');
        G.hp = 1;
        this.swapPartner(army, next);
        return;
      }
    }
    G.dead = true;
    G.deadT = 0;
    G.hp = 0;
    G.fallYaw = fallYaw;
    G.fallFwd = fallFwd;
    Audio.sfx('lamellar', { vol: .81, rate: .81, pan: army.side ? .25 : -.25 });
    Audio.sfx('gong', { vol: .62, rate: .91 });
    this.fx.sparks(G.x, 2, G.z, 30, [1, 0.9, 0.6], 9);
    this.fx.ring(G.x, G.z, 1, 10, army.fac.color, 0.8);
    this.slowmo = 1.2;
    if (this.mode === 'fight' || this.mode === 'musou' || this.mode === 'duel' || this.mode === 'intro') this.finish(killer.side, { defeated: true });
  }

  updateGeneral(a, dt) {
    const G = a.G;
    if (G.dead) {
      G.deadT += dt;
      if (G.fallYaw != null && G.deadT < 0.4) G.yaw = angleLerp(G.yaw, G.fallYaw, Math.min(1, dt * 14));
      if (G.air) this.airPhys(G, dt);
      return;
    }
    if (G.hitT > 0) G.hitT = Math.max(0, G.hitT - dt * 4);
    else G.hitK = 0;
    if (G.atk >= 0) { G.atk += dt / 0.6; if (G.atk >= 1) G.atk = -1; }
    if (G.special >= 0) { G.special += dt / 1.0; if (G.special >= 1) G.special = -1; }
    if (G.air) this.airPhys(G, dt); // leaps during super moves
    G.cdT -= dt;
    G.retarget -= dt;
    this.updateRing(G, a, dt);
    // Carry the opening pose through scripted leaps. On landing, finish the officer's own motion.
    const mv = this._move;
    // carried through the air by his own move (a scripted leap, not a fall): he keeps the swing of his spin rather than
    // standing in an idle pose eight metres up
    if (mv?.live && mv.a === a && !G.air && (G.y || 0) > 0.3 && (G.special < 0 || G.special > 0.9)) G.special = 0.9;
    // A move with a roar of its own (Zhang Fei, Cao Cao) lets the roar out first. A weapon follow-through still comes
    // after it if the move has time left (Zhang Fei stood idle for up to a second); a second cheer does not.
    if (mv?.live && mv.a === a && G.cheer) { mv.cheered = true; if (mv.follow === 'Cheering') mv.followed = true; }
    if (mv?.live && mv.a === a && !mv.followed && !G.cheer && !G.air && G.special < 0 && (G.y || 0) <= 0 && mv.endAt - this.time > 0.45) {
      mv.followed = true;
      this.duelAct(G, mv.follow, Math.min(1.12, mv.endAt - this.time));
      mv.pose = G.act;
      if (mv.follow === 'Cheering') Audio.sfx('roar', { vol: 0.7 });
    } else if (mv?.live && mv.a === a && mv.pose && !G.act && !G.cheer && !G.air && G.special < 0 && (G.y || 0) <= 0 && mv.endAt - this.time > 0.6) {
      // a long move (an archer's rain, a storm) outlasts one follow-through: he draws again rather than stand and watch
      this.duelAct(G, mv.follow, Math.min(1.12, mv.endAt - this.time));
      mv.pose = G.act;
    }
    if (this.mode === 'end' || G.lock) {
      G.moving = Math.max(0, G.moving - dt * 3);
      G.dash = null;
      return;
    }
    if (G.dash) { this.rideThrough(G, a, dt); return; }
    if (G.whirl > 0) { G.whirl -= dt; G.yaw += (Math.PI * 2 / 0.42) * dt; }
    // hemmed in: after a moment with the ring closed round him he breaks it open
    G.breakCd = (G.breakCd ?? 3) - dt;
    if (this.mode === 'fight' && !G.air && G.special < 0) {
      let n0 = 0;
      for (const p of G.ring) if (!p.row && (p.u.x - G.x) ** 2 + (p.u.z - G.z) ** 2 < (G.rad + p.u.rad + 2.2) ** 2) n0++;
      const full = Math.PI / Math.asin(Math.min(1, (0.45 + RING_ELBOW) / (G.rad + 0.45 + RING_GAP)));
      G.pressT = n0 >= Math.max(3, (full - (G.ringBlocked || 0) / (Math.PI * 2) * full) * 0.6) ? (G.pressT || 0) + dt : Math.max(0, (G.pressT || 0) - dt * 2);
      if (G.pressT > 1.4 && G.breakCd <= 0) { this.breakRing(G, a); if (G.dash) return; }
    }
    const e = a.enemy;
    const lone = a.alive === 0;
    let gx, gz, engage = false;
    G.lanceCd = (G.lanceCd ?? 3) - dt;
    G.bashCd = (G.bashCd ?? 3) - dt;
    if (a.cls === 'mage' || a.cls === 'archer') [gx, gz, engage] = this.backPost(G, a, dt);
    else if (a.cmd) {
      const go = this.officerByOrder(G, a, dt);
      if (!go) return; // (off on a Lance Charge)
      [gx, gz, engage] = go;
    } else {
      const rider = a.cls === 'rider' && G.gm.mounted;
      if (G.retarget <= 0 || (G.target && G.target.dead)) {
        G.retarget = 0.3;
        G.target = null;
        if (a.order === 'charge' || lone || e.alive === 0) G.target = e.G.dead ? null : e.G;
        // a Rider marks a Strategist or an Archer anywhere near and rides for him
        if (rider && !e.G.dead && FRAGILE.has(e.cls) && a.order !== 'retreat' && a.order !== 'hold' && Math.hypot(e.G.x - G.x, e.G.z - G.z) < 20) G.target = e.G;
        // (while his army holds he keeps to its line as they do; told to hunt, he goes: officerByOrder)
        const h0 = a.home, near = this.nearestEnemy(G, e, a.order === 'retreat' ? 4 : 8, false, h0.alive > 0 && h0.order === 'hold' && !this.naval ? (t) => this.heldBy(h0, t, 3) || Math.hypot(t.x - G.x, t.z - G.z) < 2.4 + (t.rad || 0.5) : null);
        if (near && (!G.target || Math.hypot(near.x - G.x, near.z - G.z) < 3)) G.target = near;
      }
      if (G.target) {
        const t = G.target;
        const d = Math.hypot(t.x - G.x, t.z - G.z);
        // a Rider's Lance Charge: from a few lengths off he gallops straight through them (or into their officer)
        if (rider && this.mode === 'fight' && G.lanceCd <= 0 && d > LANCE_MIN && d < LANCE_MAX && a.order !== 'hold' && a.order !== 'retreat' && this.lanceCharge(G, a, t, d)) return;
        if (d < 2.4 + (t.rad || 0.5)) {
          engage = true;
          if (!(G.whirl > 0)) G.yaw = angleLerp(G.yaw, Math.atan2(t.x - G.x, t.z - G.z), Math.min(1, dt * 8));
          // an Ironclad's Shield Bash: with men packed in front of him he drives the shield into them
          if (a.cls === 'armor' && this.mode === 'fight' && G.bashCd <= 0 && !G.gm.mounted && this.frontCount(G, e, BASH_R - 1) >= 3) this.shieldBash(G, a);
          else if (G.cdT <= 0) this.generalAttack(G, a);
          // (with his army holding he works his way back to its line as he fights)
          const h1 = a.home;
          if (h1.alive > 0 && h1.order === 'hold' && !this.naval && (G.x - h1.anchorX) * a.dir > 5) { gx = h1.anchorX + a.dir * 2; gz = G.z; engage = 'step'; }
        } else { gx = t.x; gz = t.z; }
      } else {
        // command position, by class: a Rider leads the army out in front, an Ironclad walks in its front rank,
        // a Commander rides in the middle of his men under the banner; anyone else with its rear ranks
        const h = a.home;
        const lead = h.order !== 'retreat' && h.order !== 'hold';
        if (h.alive > 0 && !lead) { gx = h.anchorX + a.dir * 2; gz = h.anchorZ; }
        else if (h.alive > 0 && a.cls === 'rider') { gx = h.cx + a.dir * (h.hd + 2.5); gz = h.cz; }
        else if (h.alive > 0 && a.cls === 'armor') { gx = h.cx + a.dir * (h.hd * 0.8); gz = h.cz; }
        else if (h.alive > 0 && a.cls === 'commander') { gx = h.cx; gz = h.cz; }
        else if (h.alive > 0) { gx = h.cx - a.dir * 6; gz = h.cz; }
        else { gx = e.G.x; gz = e.G.z; }
      }
    }
    let vx = 0, vz = 0;
    if (engage !== true && gx !== undefined) {
      const dx = gx - G.x, dz = gz - G.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.8) {
        const s = Math.min(G.speed, d * 1.5);
        vx = (dx / d) * s;
        vz = (dz / d) * s;
      }
    }
    let sx = 0, sz = 0;
    this.grid.query(G.x, G.z, 3, (o) => {
      if (o === G) return;
      const dx = G.x - o.x, dz = G.z - o.z;
      const rr = G.rad + (o.rad || 0.5);
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        sx += (dx / d) * (rr - d);
        sz += (dz / d) * (rr - d);
      }
    });
    const plant = a.cmd === 'hold' || engage === 'step' ? 2 : 5; // (told to stand firm, or at his army's line, he lets no crowd carry him off)
    vx += sx * plant;
    vz += sz * plant;
    const k = Math.min(1, dt * 5);
    G.vx += (vx - G.vx) * k;
    G.vz += (vz - G.vz) * k;
    G.x = clamp(G.x + G.vx * dt, -FX_X - 5, FX_X + 5);
    G.z = clamp(G.z + G.vz * dt, -FX_Z, FX_Z);
    const v = Math.hypot(G.vx, G.vz);
    G.moving = clamp(v / (G.speed * 0.6), 0, 1);
    G.walk += v * dt * (G.gm.mounted ? 1.5 : 2.4);
    G.chant = a.cls === 'mage' && v < 0.8 && this.mode === 'fight';
    if (!engage && v > 0.5) G.yaw = angleLerp(G.yaw, Math.atan2(G.vx, G.vz), Math.min(1, dt * 6));
    if (G.gm.mounted && v > 4 && Math.random() < dt * 4) this.fx.dust(G.x, G.z, 1);
    // a Rider at the gallop trails streaks of his colour; an Ironclad's every step thuds
    if (a.cls === 'rider' && v > 6 && Math.random() < dt * 10) { const c = a.C.color; this.fx.glowTrail(G.x - Math.sin(G.yaw) * 1.2 + rand(-0.4, 0.4), rand(0.8, 2), G.z - Math.cos(G.yaw) * 1.2 + rand(-0.4, 0.4), hex3(c, 1.4), 0.6); }
    if (a.cls === 'armor' && !G.gm.mounted && v > 1) {
      const step = Math.floor(G.walk / 1.6);
      if (step !== G._step) { G._step = step; this.fx.dust(G.x, G.z, 1, undefined, 0.9); if (step % 2 === 0) Audio.sfx('step', this.ear(G.x, G.z, 0.35)); }
    }
  }

  // An officer under an order of their own (將令, js/command.js), if they fight hand to hand. Returns where to go and
  // whether they are at grips ([gx, gz, engage], gx undefined: stay), or null when a Lance Charge has begun.
  officerByOrder(G, a, dt) {
    const e = a.enemy, cmd = a.cmd, F = e.G.dead ? null : e.G, fight = this.mode === 'fight', d0 = a.dir;
    if (G.retarget <= 0 || G.target?.dead) {
      G.retarget = 0.3;
      G.target = cmd === 'hunt' ? F || this.nearestMan(G, e) : cmd === 'ranks' ? this.nearestMan(G, e, F) || F : this.nearestEnemy(G, e, cmd === 'hold' ? 4.5 : 3.2);
      G.near = this.nearestMan(G, e, null, 3.4); // (whoever is in the way)
    }
    const dist = (t) => Math.hypot(t.x - G.x, t.z - G.z), inReach = (t) => t && !t.dead && dist(t) < 2.4 + (t.rad || 0.5);
    const face = (t) => { if (!(G.whirl > 0)) G.yaw = angleLerp(G.yaw, Math.atan2(t.x - G.x, t.z - G.z), Math.min(1, dt * 8)); };
    const strike = (t) => {
      face(t);
      if (a.cls === 'armor' && fight && G.bashCd <= 0 && !G.gm.mounted && this.frontCount(G, e, BASH_R - 1) >= 3) this.shieldBash(G, a);
      else if (G.cdT <= 0) this.generalAttack(G, a);
      return [undefined, undefined, true];
    };
    // held up by the press: after a moment of getting nowhere they turn on whoever is in the way
    const via = (x, z) => {
      G.stuckT = Math.hypot(G.vx, G.vz) < G.speed * 0.3 && G.near ? (G.stuckT || 0) + dt : Math.max(0, (G.stuckT || 0) - dt * 1.5);
      if (inReach(G.near) && G.stuckT > 0.35) return strike(G.near);
      if (inReach(G.near) && G.cdT <= 0) this.generalAttack(G, a); // (a cut at them in passing)
      return [x, z, false];
    };
    const t = G.target;
    if (cmd === 'hunt' || cmd === 'ranks') {
      if (!t) return [undefined, undefined, false];
      const d = dist(t);
      if (a.cls === 'rider' && G.gm.mounted && fight && G.lanceCd <= 0 && d > LANCE_MIN && d < LANCE_MAX && this.lanceCharge(G, a, t, d)) return null;
      return inReach(t) ? strike(t) : via(t.x, t.z);
    }
    let px = a.cmdAt.x, pz = a.cmdAt.z;
    if (cmd === 'back') {
      // behind the rearmost army still standing; with none left, away from their officer
      let h = null;
      for (const c of a.corps) if (c.alive >= 3 && !(c.rout > 0) && (!h || d0 * c.cx < d0 * h.cx)) h = c;
      if (h) { px = h.cx - d0 * (h.hd + 8); pz = h.cz; } else { px = -d0 * (FX_X - 6); pz = F ? G.z + Math.sign(G.z - F.z || 1) * 8 : G.z; }
      px = clamp(px, -FX_X + 2, FX_X - 2); pz = clamp(pz, -FX_Z + 2, FX_Z - 2);
    }
    const off = Math.hypot(px - G.x, pz - G.z);
    if (inReach(t) && (cmd === 'hold' || off < 4 || G.pressT > 0.5)) { strike(t); return cmd === 'hold' && off > 1 ? [px, pz, 'step'] : [undefined, undefined, true]; } // (standing firm: a step back to the spot between blows)
    if (off > (cmd === 'hold' ? 1.4 : 2.5)) return [px, pz, false];
    if (F && Math.hypot(G.vx, G.vz) < 0.8) face(t && !t.dead ? t : F);
    return [undefined, undefined, false];
  }

  // The nearest soldier of the enemy, those beside `shun` (their officer) counted as further off.
  nearestMan(u, enemy, shun = null, maxR = 999) {
    let best = null, bd = maxR;
    for (const m of enemy.units) {
      if (m.dead) continue;
      let d = Math.hypot(m.x - u.x, m.z - u.z);
      if (d >= bd) continue;
      if (shun && (m.x - shun.x) ** 2 + (m.z - shun.z) ** 2 < 36) d += 12;
      if (d < bd) { bd = d; best = m; }
    }
    return best;
  }

  // Foes standing in front of an officer within r metres.
  frontCount(G, e, r) {
    const ax = Math.sin(G.yaw), az = Math.cos(G.yaw);
    let n = 0;
    this.grid.query(G.x, G.z, r + 1, (o) => {
      if (o.side === G.side || o.dead || o.air) return;
      const dx = o.x - G.x, dz = o.z - G.z, d = Math.hypot(dx, dz) || 1;
      if (d <= r + (o.rad || 0.5) && (dx * ax + dz * az) / d > BASH_ARC) n++;
    });
    void e;
    return n;
  }

  // A Rider's Lance Charge: he lowers the lance and gallops straight at them, through the ranks (or into
  // their officer, whom he strikes once at full tilt), and out the far side. Returns false if the way is blocked.
  lanceCharge(G, a, t, d) {
    let ux = (t.x - G.x) / d, uz = (t.z - G.z) / d;
    const len = Math.min(LANCE_MAX + 4, d + (t.isGen ? 1.5 : 6));
    if (Math.abs(G.x + ux * len) > FX_X - 3 || Math.abs(G.z + uz * len) > FX_Z - 3) return false;
    G.lanceCd = LANCE_CD * rand(0.9, 1.15);
    G.dash = { t: 0, len, went: 0, ux, uz, hit: new Set(), col: new THREE.Color(a.C.color).multiplyScalar(1.5), lance: true, foe: t.isGen ? t : null };
    G.yaw = Math.atan2(ux, uz);
    G.atk = 0;
    this.fx.streak(G.x, 1.8, G.z, G.x + ux * len, 1.8, G.z + uz * len, a.C.color, 1.1, 0.45);
    this.fx.dust(G.x, G.z, 5, undefined, 1.5);
    Audio.sfx('gallop', this.ear(G.x, G.z, .98));
    if (t.isGen && this.mode === 'fight') this.floatText(G, a.C.move.zh, 'tech');
    return true;
  }

  // An Ironclad's Shield Bash: he drives the great shield into the men in front of him; they are thrown flat
  // a few paces back and lie stunned, and the next rank has to come on afresh.
  // (a blow already swung lands though the other side's cut-in has begun: it was stopped, and its wait spent for nothing)
  fighting() { return this.mode === 'fight' || this.mode === 'musou'; }
  shieldBash(G, a) {
    const gs = a.gs;
    G.bashCd = BASH_CD * rand(0.9, 1.1);
    G.cdT = 0.9; G.atk = 0;
    const ax = Math.sin(G.yaw), az = Math.cos(G.yaw), col = new THREE.Color(a.C.color);
    this.events.push({ t: 0.18, fn: () => {
      if (G.dead || !this.fighting()) return;
      let n = 0;
      this.grid.query(G.x, G.z, BASH_R + 1.5, (o) => {
        if (o.side === a.side || o.dead || o.air || o.isGen) return;
        const dx = o.x - G.x, dz = o.z - G.z, d = Math.hypot(dx, dz) || 1;
        if (d > BASH_R + (o.rad || 0.5) || (dx * ax + dz * az) / d < BASH_ARC) return;
        n++;
        this.dealDamage(G, a, o, gs.atk * genVsTroop(gs.war) * WHIRL_DMG);
        if (o.dead || o.c?.T.big) return;
        o.stun = BASH_STUN; o.vx = (dx / d * 0.5 + ax * 0.8) * 9; o.vz = (dz / d * 0.5 + az * 0.8) * 9;
      });
      this.fx.slash(G.x + ax * 1.2, 1.1, G.z + az * 1.2, G.yaw, BASH_R, col.clone().multiplyScalar(1.8), Math.PI * 0.75, 0.3, 0);
      this.fx.burst(G.x + ax * 1.4, 1.0, G.z + az * 1.4, ax, az, 16, [col.r * 1.6, col.g * 1.6, col.b * 1.6], 10, 0.6);
      this.fx.dust(G.x + ax * 2, G.z + az * 2, 8, undefined, 1.8);
      this.field.churn(G.x + ax * 1.5, G.z + az * 1.5, 1.6);
      Audio.sfx('quake', this.ear(G.x, G.z, 0.5));
      Audio.sfx('duelGuard', this.ear(G.x, G.z, 0.8));
      if (n) Engine.addShake(0.25);
    } });
  }

  // Where a Strategist or an Archer stands, and whom the Archer shoots: behind the army he rides with, out of
  // reach. The Strategist never strikes and runs from any foe who comes close; the Archer steps back from one
  // and looses at whatever is in bowshot. Returns [gx, gz, engage] (gx undefined: stay where he is).
  backPost(G, a, dt) {
    const e = a.enemy, mage = a.cls === 'mage', d0 = a.dir, cmd = a.cmd || 'auto'; // (an order of their own: js/command.js)
    // he keeps behind the rearmost of his armies still standing (not the one that rides off round the flank)
    let h = a.home;
    for (const c of a.corps) if (c.alive >= 5 && !(c.rout > 0) && (h.alive < 5 || h.rout > 0 || d0 * c.cx < d0 * h.cx)) h = c;
    if (G.retarget <= 0 || G.target?.dead || G.threat?.dead) {
      G.retarget = 0.3;
      G.threat = this.nearestEnemy(G, e, mage ? MAGE_FLEE : ARCHER_KITE);
      G.target = mage ? null : cmd === 'ranks' ? this.nearestMan(G, e, e.G.dead ? null : e.G) : cmd === 'hunt' && !e.G.dead ? e.G : this.nearestEnemy(G, e, ARCHER_RANGE);
      G.mark = !mage || (cmd !== 'hunt' && cmd !== 'ranks') ? null : cmd === 'hunt' && !e.G.dead ? e.G : this.nearestMan(G, e);
      // an Archer looses at a Strategist in bowshot before anyone else
      if (!mage && cmd === 'auto' && !e.G.dead && e.cls === 'mage' && Math.hypot(e.G.x - G.x, e.G.z - G.z) < ARCHER_RANGE) G.target = e.G;
      if (!mage && !G.target && (a.alive === 0 || e.alive === 0) && !e.G.dead) G.target = e.G; // nobody else left: go after the officer
    }
    // sent forward, they go no further than the middle of their foremost army while one is on its way to the enemy: bow and
    // spell work from among their own men, not out in front of them. With the troops told to hold or fall back there is
    // nobody to go with, and once the lines have met there is nobody to wait for: they go as far as they need to.
    const forward = (t) => {
      let lim = Infinity;
      for (const c of a.corps) if (c.alive >= 5 && !(c.rout > 0) && c.order !== 'hold' && c.order !== 'retreat' && c.engaged <= Math.max(3, c.alive * 0.12)) lim = lim === Infinity ? d0 * c.cx : Math.max(lim, d0 * c.cx);
      const gx = d0 * Math.min(d0 * t.x, lim), gz = lim === Infinity || d0 * t.x < lim ? t.z : clamp(t.z, h.cz - 9, h.cz + 9);
      return Math.hypot(gx - G.x, gz - G.z) > 1.4 ? [gx, gz, false] : [undefined, undefined, false];
    };
    const th = G.threat && !G.threat.dead && Math.hypot(G.threat.x - G.x, G.threat.z - G.z) < (mage ? MAGE_FLEE : ARCHER_KITE) + 1.5 ? G.threat : null;
    if (th && cmd !== 'hold' && !(G.pressT > 1)) {
      // away from the foe, and toward his own men if he has any
      let ux = G.x - th.x, uz = G.z - th.z;
      const l = Math.hypot(ux, uz) || 1;
      ux /= l; uz /= l;
      if (h.alive > 0) { const hx = h.cx - G.x, hz = h.cz - G.z, hl = Math.hypot(hx, hz) || 1; ux += hx / hl * 0.6; uz += hz / hl * 0.6; }
      let gx = G.x + ux * 6, gz = G.z + uz * 6;
      if (Math.abs(gx) > FX_X - 2) { gx = clamp(gx, -FX_X + 2, FX_X - 2); gz = G.z + (uz >= 0 ? 6 : -6); } // backed against the edge: slip along it
      if (Math.abs(gz) > FX_Z - 2) { gz = clamp(gz, -FX_Z + 2, FX_Z - 2); gx = G.x + (ux >= 0 ? 6 : -6); }
      if (!mage && G.cdT <= 0) { // an Archer shoots as he steps back: at his mark, or, if that is out of range, at whoever drives him back
        const t0 = G.target;
        if (!t0 || Math.hypot(t0.x - G.x, t0.z - G.z) > ARCHER_RANGE + (t0.rad || 0.5)) G.target = th;
        if (G.target) this.generalAttack(G, a);
        G.target = t0;
      }
      return [clamp(gx, -FX_X + 2, FX_X - 2), gz, false];
    }
    const t = G.target;
    if (t && !mage) {
      const d = Math.hypot(t.x - G.x, t.z - G.z);
      if (d < ARCHER_RANGE + (t.rad || 0.5)) {
        G.yaw = angleLerp(G.yaw, Math.atan2(t.x - G.x, t.z - G.z), Math.min(1, dt * 8));
        if (G.cdT <= 0) this.generalAttack(G, a);
        return [undefined, undefined, true];
      }
      if (t === e.G && (a.alive === 0 || e.alive === 0)) return [t.x, t.z, false];
      if (cmd === 'hunt' || cmd === 'ranks') return forward(t);
    }
    if (G.mark && !G.mark.dead) {
      // a Strategist sent forward stands where the foe is under the hex and within a spell, and no nearer
      const d = Math.hypot(G.mark.x - G.x, G.mark.z - G.z), want = Math.max(MAGE_FLEE + 2, a.auraR * 0.8);
      return d > want + 1 ? forward(G.mark) : [undefined, undefined, false];
    }
    if (cmd === 'hold') return Math.hypot(a.cmdAt.x - G.x, a.cmdAt.z - G.z) > 1.4 ? [a.cmdAt.x, a.cmdAt.z, false] : [undefined, undefined, false];
    if (h.alive <= 0) return [undefined, undefined, false];
    const back = (mage ? MAGE_BACK : ARCHER_BACK) + (cmd === 'back' ? 12 : 0);
    if (cmd !== 'back' && h.order === 'retreat' && !a.ai) return [clamp(h.anchorX - d0 * (back * 0.7 + h.hd * 0.5), -FX_X + 2, FX_X - 2), h.anchorZ, false]; // (back with the army, to behind its new place)
    if (cmd !== 'back' && (h.order === 'retreat' || h.order === 'hold')) {
      // the army braces or falls back round him: he stays where he is unless it has left him behind
      const far = Math.hypot(h.cx - G.x, h.cz - G.z) > back + h.hd + 10;
      return far ? [h.anchorX - d0 * back * 0.5, h.anchorZ, false] : [undefined, undefined, false];
    }
    return [clamp(h.cx - d0 * (back + h.hd * 0.5), -FX_X + 2, FX_X - 2), h.cz, false];
  }

  // Hemmed in, an officer breaks the ring open. On foot he whirls his weapon full circle and throws back every
  // man in reach; mounted he puts his horse through them. Either way the next rank has to close in afresh.
  breakRing(G, a) {
    const gs = a.gs;
    G.breakCd = clamp(8.5 - (gs.war - 60) / 12, 5, 9) * rand(0.9, 1.15);
    G.pressT = 0;
    const col = new THREE.Color(a.fac.color2 || '#ffffff').multiplyScalar(1.6);
    if (a.cls === 'mage') {
      // a Strategist cannot cut his way out: a ward throws the press back a few paces, and he slips away
      G.breakCd = 6;
      const cc = new THREE.Color(a.C.color);
      this.grid.query(G.x, G.z, 5.5, (o) => {
        if (o.side === a.side || o.dead || o.isGen || o.air || o.c?.T.big) return;
        const dx = o.x - G.x, dz = o.z - G.z, d = Math.hypot(dx, dz) || 1;
        o.stun = 0.8; o.vx = dx / d * 8; o.vz = dz / d * 8;
      });
      this.fx.ring(G.x, G.z, 1, 6, cc, 0.5, 0.2, 3);
      this.fx.sparks(G.x, 1.4, G.z, 14, [cc.r * 2, cc.g * 2, cc.b * 2], 8);
      Audio.sfx('whoosh', this.ear(G.x, G.z, 0.6));
      G.retarget = 0;
      return;
    }
    if (a.cls === 'armor' && !G.gm.mounted) {
      // an Ironclad does not whirl: he turns on the thickest of them and drives the shield in
      let ux = 0, uz = 0;
      for (const p of G.ring) { ux += p.u.x - G.x; uz += p.u.z - G.z; }
      if (Math.hypot(ux, uz) > 0.5) G.yaw = Math.atan2(ux, uz);
      this.shieldBash(G, a);
      G.breakCd = Math.min(G.breakCd, BASH_CD);
      return;
    }
    if (G.gm.mounted && G.gm.mount?.kind !== 'elephant' && a.cmd !== 'hold') { // (told to stand firm, he whirls where he stands)
      // told to pull back, straight back; else out toward his own men if he has any; else straight through the ranks waiting on him; else the thin side
      let ux = 0, uz = 0;
      const own = a.corps.find((c) => c.alive >= 3 && !(c.rout > 0));
      if (a.cmd === 'back') ux = -a.dir;
      else if (own && Math.hypot(own.cx - G.x, own.cz - G.z) > 6) { ux = own.cx - G.x; uz = own.cz - G.z; }
      else if (G.waitN >= 5) { ux = G.waitAx; uz = G.waitAz; }
      else { for (const p of G.ring) { ux -= p.u.x - G.x; uz -= p.u.z - G.z; } if (Math.hypot(ux, uz) < 0.5) { ux = Math.sin(G.yaw); uz = Math.cos(G.yaw); } }
      const l = Math.hypot(ux, uz) || 1;
      ux /= l; uz /= l;
      const len = 11;
      if (Math.abs(G.x + ux * len) > FX_X - 3 || Math.abs(G.z + uz * len) > FX_Z - 3) { ux = -ux; uz = -uz; }
      if (Math.abs(G.x + ux * len) > FX_X - 3 || Math.abs(G.z + uz * len) > FX_Z - 3) return; // cornered both ways: stand and fight
      G.dash = { t: 0, len, went: 0, ux, uz, hit: new Set(), col };
      Audio.sfx('gallop', this.ear(G.x, G.z, .74));
      this.fx.dust(G.x, G.z, 6, undefined, 1.6);
      return;
    }
    const reach = 3.0 + 0.7;
    G.atk = 0; G.cdT = 0.95; G.whirl = 0.42;
    this.events.push({ t: 0.16, fn: () => {
      if (G.dead || !this.fighting()) return;
      let n = 0;
      this.grid.query(G.x, G.z, reach + 2, (o) => {
        if (o.side === a.side || o.dead || o.isGen || o.air) return;
        const dx = o.x - G.x, dz = o.z - G.z, d = Math.hypot(dx, dz) || 1;
        if (d > reach + o.rad) return;
        n++;
        if (o.c?.T.big) { this.dealDamage(G, a, o, gs.atk * genVsTroop(gs.war) * WHIRL_DMG); return; }
        // the men at arm's length take the blow and are thrown; the row behind them is driven back a pace
        if (d > G.rad + 1.75 + o.rad) { o.stun = 0.5; o.vx = dx / d * 6; o.vz = dz / d * 6; return; }
        this.dealDamage(G, a, o, gs.atk * genVsTroop(gs.war) * WHIRL_DMG);
        const v = rand(6.5, 9.5);
        o.air = true; o.y = Math.max(o.y || 0, 0.1); o.vy = rand(5, 8); o.vx = dx / d * v; o.vz = dz / d * v;
      });
      this.fx.slash(G.x, 1.5, G.z, G.yaw, reach, col, Math.PI * 2, 0.4, 0);
      this.fx.ring(G.x, G.z, 1, reach + 2, a.fac.color2 || a.fac.color, 0.5, 0.2, 2.2);
      this.fx.dust(G.x, G.z, 8, undefined, 1.8);
      this.field.churn(G.x, G.z, 2.4);
      if (n) { Engine.addShake(0.3); Audio.sfx('slash', this.ear(G.x, G.z, 0.8)); Audio.sfx('hit', this.ear(G.x, G.z, 0.6)); }
    } });
  }

  // A mounted officer's break-out: a short gallop straight through whoever stands in the way. Men in his path
  // are ridden down or thrown aside; he comes out the far side and they have to turn and close with him again.
  rideThrough(G, a, dt) {
    const D = G.dash, gs = a.gs;
    const sp = Math.max(D.lance ? 16 : 13, G.speed * (D.lance ? 2 : 1.7));
    const step = Math.min(sp * dt, D.len - D.went);
    G.x += D.ux * step; G.z += D.uz * step;
    D.went += step; D.t += dt;
    G.vx = D.ux * sp; G.vz = D.uz * sp;
    G.yaw = angleLerp(G.yaw, Math.atan2(D.ux, D.uz), Math.min(1, dt * 14));
    G.moving = 1;
    G.walk += sp * dt * 1.5;
    if (Math.random() < dt * 14) this.fx.dust(G.x, G.z, 2, undefined, 1.3);
    if (Math.random() < dt * 6) this.field.tread(G.x, G.z, 1.3, 0.12);
    let stop = false;
    this.grid.query(G.x, G.z, G.rad + 3, (o) => {
      if (o.side === a.side || o.dead || o.air) return;
      const dx = o.x - G.x, dz = o.z - G.z, d = Math.hypot(dx, dz) || 1;
      if (o.isGen) {
        if (d < G.rad + o.rad + 0.8 && dx * D.ux + dz * D.uz > 0) {
          stop = true;
          // the lance at full tilt: one great blow on the officer he rode for
          if (D.lance && !D.hit.has(o)) {
            D.hit.add(o);
            this.dealDamage(G, a, o, gs.vsGen * GEN_VS_GEN * LANCE_GEN);
            this.fx.flash(o.x, 1.6, o.z, [1.6, 1.2, 0.6], 6, 0.16);
            this.fx.sparks(o.x, 1.6, o.z, 22, [1.6, 1.1, 0.4], 10);
            Engine.addShake(0.45);
            hitStop(this, 0.08);
            Audio.sfx('dPierce', this.ear(G.x, G.z, 0.9));
            if (!o.gm?.mounted) { o.vx = D.ux * 7; o.vz = D.uz * 7; }
          }
        }
        return;
      }
      if (d > G.rad + o.rad + 0.55 || D.hit.has(o)) return;
      D.hit.add(o);
      this.dealDamage(G, a, o, gs.atk * genVsTroop(gs.war) * (D.lance ? LANCE_DMG : TRAMPLE_DMG));
      if (o.c?.T.big) { stop = true; return; } // nobody rides through an elephant
      const side = dx * -D.uz + dz * D.ux >= 0 ? 1 : -1, v = rand(5, 8);
      o.air = true; o.y = Math.max(o.y || 0, 0.1); o.vy = rand(4, 7);
      o.vx = -D.uz * side * v + D.ux * 3; o.vz = D.ux * side * v + D.uz * 3;
      if (D.hit.size % 3 === 1) Audio.sfx('hit', this.ear(G.x, G.z, 0.45));
    });
    if (stop || D.went >= D.len - 0.001 || D.t > 1.6) {
      G.dash = null;
      G.retarget = 0;
      G.cdT = Math.min(G.cdT, 0.25);
      if (D.hit.size > 2) Engine.addShake(0.2);
    }
  }

  generalAttack(G, a) {
    G.cdT = 0.85;
    G.atk = 0;
    const e = a.enemy;
    const gs = a.gs;
    const ax = Math.sin(G.yaw), az = Math.cos(G.yaw);
    const reach = G.gm.mounted ? 3.4 : 3.0;
    let hits = 0;
    const kind = G.gm.weaponKind;
    const archer = a.cls === 'archer';
    if (a.cls === 'mage') { G.cdT = 1; G.atk = -1; return; } // a Strategist never strikes
    if ((kind === 'bow' || archer) && G.target) {
      const t = G.target, d = Math.hypot(t.x - G.x, t.z - G.z);
      if (archer) G.cdT = ARCHER_CD * rand(0.9, 1.1);
      const pw = archer ? gs.atk * genVsTroop(gs.war) * ARCHER_POW : gs.atk;
      if (archer && (G.shotN = (G.shotN || 0) + 1) % PIERCE_EVERY === 0) { this.piercingShot(G, a, t); return; }
      for (let i = 0; i < 3; i++) {
        // three shafts are one blow: against another officer they add up to what a blade would do (vsGen)
        this.proj.fire({ kind: 'arrow', side: a.side, src: G, target: t, x0: G.x, y0: 2.4, z0: G.z, x1: t.x + ((t.vx || 0) + (t.deck?.vx || 0)) * d / 30 + rand(-1, 1), y1: 1.2, z1: t.z + ((t.vz || 0) + (t.deck?.vz || 0)) * d / 30 + rand(-1, 1), t: -i * 0.08, dur: Math.max(0.4, d / 30), arc: 1 + d * 0.1, power: pw, vsGen: gs.vsGen * GEN_VS_GEN / 3 });
      }
      Audio.sfx('arrow', this.ear(G.x, G.z, 0.8));
      return;
    }
    this.events.push({ t: 0.25, fn: () => {
      if (G.dead) return;
      // an officer's sweep cuts down the few men nearest his blade, not everyone in reach
      const cand = [];
      this.grid.query(G.x, G.z, reach + 1, (o) => {
        if (o.side === a.side || o.dead) return;
        const dx = o.x - G.x, dz = o.z - G.z;
        const d = Math.hypot(dx, dz);
        if (d > reach + (o.rad || 0.5)) return;
        if ((dx * ax + dz * az) / (d || 1) < -0.2) return;
        cand.push([o.isGen ? (a.cmd === 'ranks' ? 99 : -1) : d, o, dx, dz, d]); // (told to break the ranks, the officer strikes theirs only when nobody else is in reach)
      });
      cand.sort((p, q) => p[0] - q[0]);
      let men = 0;
      const cap = GEN_SWEEP + (gs.war >= 90 ? 1 : 0);
      for (const [, o, dx, dz, d] of cand) {
        if (o.isGen) { if (men && a.cmd === 'ranks') continue; hits++; this.dealDamage(G, a, o, gs.vsGen * GEN_VS_GEN); continue; }
        if (men >= cap) continue;
        men++; hits++;
        this.dealDamage(G, a, o, gs.atk * genVsTroop(gs.war));
        if (o.dead) { if (Math.random() < 0.6) { o.air = true; o.vy = rand(4, 8); o.vx = dx / (d || 1) * 6; o.vz = dz / (d || 1) * 6; } }
        else if (!o.c?.T.big) { o.stun = 0.45; o.vx = dx / (d || 1) * 6.5; o.vz = dz / (d || 1) * 6.5; } // the blow that does not kill drives him back a pace
      }
      if (hits) {
        this.fx.slash(G.x + ax * 1.2, 1.6, G.z + az * 1.2, G.yaw, reach, new THREE.Color(a.fac.color2 || '#ffffff').multiplyScalar(1.6), Math.PI * 0.9, 0.3, rand(-0.3, 0.3));
        this.fx.sparks(G.x + ax * 1.8, 1.5, G.z + az * 1.8, 6);
        Audio.sfx('slash', this.ear(G.x, G.z, 0.6));
        if (hits > 1) Audio.sfx('hit', { vol: 0.5 });
      }
    } });
  }

  // An Archer's Piercing Shot: one heavy shaft loosed flat along a line, through up to PIERCE_MEN men (and
  // their officer, if he stands in the file). It flies far past the man aimed at.
  piercingShot(G, a, t) {
    const gs = a.gs, e = a.enemy;
    const d0 = Math.hypot(t.x - G.x, t.z - G.z) || 1, ux = (t.x - G.x) / d0, uz = (t.z - G.z) / d0;
    const L = ARCHER_RANGE + 6;
    const hit = [];
    for (let s = 2; s <= L; s += 2) {
      this.grid.query(G.x + ux * s, G.z + uz * s, 2, (o) => {
        if (o.side === a.side || o.dead || hit.some((h) => h[1] === o)) return;
        const dx = o.x - G.x, dz = o.z - G.z, along = dx * ux + dz * uz;
        if (along < 0 || along > L) return;
        if (Math.abs(dx * -uz + dz * ux) < PIERCE_W + (o.rad || 0.5) * 0.5) hit.push([along, o]);
      });
    }
    hit.sort((p, q) => p[0] - q[0]);
    const col = a.C.color, x1 = G.x + ux * L, z1 = G.z + uz * L;
    this.fx.streak(G.x, 2.2, G.z, x1, 1.3, z1, col, 1.3, 0.4);
    this.fx.flash(G.x + ux * 1.2, 2.2, G.z + uz * 1.2, hex3(col, 1.6), 3, 0.1);
    Audio.sfx('arrow', this.ear(G.x, G.z, 1));
    Audio.sfx('whoosh', this.ear(G.x, G.z, 0.7));
    let men = 0;
    for (const [along, o] of hit) {
      if (!o.isGen && men >= PIERCE_MEN) continue;
      if (!o.isGen) men++;
      this.events.push({ t: along / 45, fn: () => {
        if (o.dead || !this.fighting()) return;
        if (o.isGen) this.dealDamage(G, a, o, gs.vsGen * GEN_VS_GEN * 0.9);
        else { this.dealDamage(G, a, o, gs.atk * genVsTroop(gs.war) * ARCHER_POW * PIERCE_POW); if (!o.dead && !o.c?.T.big) { o.stun = 0.35; o.vx = ux * 4; o.vz = uz * 4; } }
        this.fx.sparks(o.x, 1.3, o.z, 5, hex3(col, 1.5), 5);
      } });
    }
    if (men >= 3 && this.mode === 'fight' && this.time - (a._pierceMsg ?? -99) > 6) { a._pierceMsg = this.time; this.floatText(G, a.C.move.zh, 'tech'); }
    void e;
  }

  // A Commander's Rally Call: when men round his banner waver or run, the banner sweeps and they stand again.
  rallyCall(a, dt) {
    const G = a.G;
    if (G.dead) return;
    a.rallyCd = (a.rallyCd ?? 8) - dt;
    if (a.rallyCd > 0) return;
    const R2 = (a.auraR * 1.05) ** 2;
    const shaken = a.corps.filter((c) => c.alive >= 5 && (c.rout > 0 || c.morale < 0.85) && (c.cx - G.x) ** 2 + (c.cz - G.z) ** 2 < R2 * 1.6);
    if (!shaken.length) { a.rallyCd = 1.5; return; }
    a.rallyCd = RALLY_CD;
    for (const c of shaken) {
      if (c.rout > 0) this.endRout(c);
      c.morale = Math.max(c.morale, RALLY_MORALE);
      c.shockT = 0;
      for (const u of c.units) if (!u.dead && (u.x - G.x) ** 2 + (u.z - G.z) ** 2 < R2) { u.cheer = true; this.events.push({ t: rand(0.6, 1.1), fn: () => { u.cheer = false; } }); }
    }
    G.cheer = true;
    this.events.push({ t: 1.2, fn: () => { if (this.mode !== 'end' && this.musouActive !== a) G.cheer = false; } });
    const col = new THREE.Color(a.C.color);
    this.fx.ring(G.x, G.z, 1, a.auraR, col, 0.9, 0.2, 3.2);
    this.fx.ring(G.x, G.z, 0.5, a.auraR * 0.6, 0xffffff, 0.6, 0.25, 2);
    this.fx.flash(G.x, 3.5, G.z, hex3(a.C.color, 1.4), 5, 0.2);
    Audio.sfx('drum', this.ear(G.x, G.z, 0.9));
    Audio.sfx('cheer', this.ear(G.x, G.z, 0.5));
    if (this.mode === 'fight') { this.floatText(G, a.C.move.zh, 'tech'); if (a.side === 0 && this.time - (a._rallyMsg ?? -99) > 30) { a._rallyMsg = this.time; this.msg(`${esc(a.gen.name)} rallies the men round the banner!`, 'good'); } }
  }

  onProjectileHit(p) {
    const a = this.armies?.[p.side];
    if (!a) return;
    const e = a.enemy;
    if (p.kind === 'orb') {
      this.fx.sparks(p.x1, 1, p.z1, 8, [1, 0.6, 0.2], 5);
      this.fx.fireBurst(p.x1, p.z1, 0.25);
      let n = 0;
      this.grid.query(p.x1, p.z1, 2.2, (o) => {
        if (o.side === a.side || o.dead || n > 2) return;
        if (Math.hypot(o.x - p.x1, o.z - p.z1) < 1.8) { n++; this.dealDamage(p.src, a, o, p.src.atkV ?? 10); }
      });
      return;
    }
    if (p.kind === 'special') {
      p.onHit?.(p);
      return;
    }
    let t = p.target;
    if (!t || t.dead || Math.hypot(t.x - p.x1, t.z - p.z1) > 1.6) {
      t = null;
      let bd = 1.2;
      this.grid.query(p.x1, p.z1, 1.5, (o) => {
        if (o.side === a.side || o.dead) return;
        const d = Math.hypot(o.x - p.x1, o.z - p.z1);
        if (d < bd) { bd = d; t = o; }
      });
    }
    // an Ironclad's shield turns arrows: his own from in front, and a share of those that reach his men
    if (t && p.kind === 'arrow' && e.cls === 'armor' && !e.G.dead) {
      const fx = p.x1 - p.x0, fz = p.z1 - p.z0, fl = Math.hypot(fx, fz) || 1;
      let block = 0;
      if (t.isGen && !t.gm?.mounted) block = (fx * Math.sin(t.yaw) + fz * Math.cos(t.yaw)) / fl < -0.2 ? SHIELD_BLOCK : 0;
      else if (!t.isGen && t.inA === 'armor') block = AURA.armor.block;
      if (block && Math.random() < block) {
        this.fx.sparks(t.x, 1.4, t.z, t.isGen ? 7 : 3, [1.3, 1.2, 1], 5);
        if (t.isGen) {
          Audio.sfx('glance', this.ear(t.x, t.z, 0.6));
          if (this.mode === 'fight' && this.time - (t._blockMsg ?? -9) > 2.5) { t._blockMsg = this.time; this.floatText(t, '擋', 'tech'); }
        } else if (Math.random() < 0.15) Audio.sfx('glance', this.ear(t.x, t.z, 0.35));
        return;
      }
    }
    if (t) {
      this.dealDamage(p.src, a, t, t.isGen && p.vsGen !== undefined ? p.vsGen : p.power ?? p.src.atkV ?? 6);
      if (Math.random() < 0.3) Audio.sfx('arrowhit', { vol: 0.5 });
    } else if (Math.random() < 0.2) this.fx.dust(p.x1, p.z1, 1, undefined, 0.5);
    // arrows that found no one stand in the earth; some of those that did, glance off and do the same
    if (p.kind === 'arrow' && (!t || Math.random() < 0.22)) {
      if (!this.naval) this.field.arrow(p.x1, p.z1, p.x1 - p.x0, p.z1 - p.z0);
      else if (!this.naval.walkable(p.x1, p.z1)) this.naval.splash(p.x1, p.z1, 0.3, 3);
    }
    void e;
  }

  // A big label over a general's head: who won the exchange, who took the hit.
  callout(t, big, small, color, cls, other = null, life = 1300) {
    if (!this.hud) return;
    this._quietUntil = Math.max(this._quietUntil || 0, performance.now() / 1000 + life / 1000 - 0.1);
    const d = el('div', 'dcall ' + cls, `<b>${big}</b><i>${small}</i>`);
    d.style.setProperty('--c', color);
    this.hud.appendChild(d);
    const W = window.innerWidth, H = window.innerHeight;
    const v = new THREE.Vector3(t.x, t.cy ?? (t.gm?.height || 2) * 1.25 + 1, t.z).project(this.camera);
    let x = (v.x * 0.5 + 0.5) * W;
    // two call-outs (winner and loser) sit on the outer side of each fighter so they never collide
    let ax = '-50%';
    if (other) {
      const ov = new THREE.Vector3(other.x, 2, other.z).project(this.camera);
      const left = v.x < ov.x || (v.x === ov.x && cls === 'win');
      ax = left ? '-100%' : '0%';
      x += left ? 30 : -30;
    }
    d.style.setProperty('--ax', ax);
    d.style.left = clamp(x, 70, W - 70) + 'px';
    // keep clear of the top HUD bars: the label hangs from its bottom edge, so it needs its own height below them
    const bars = this.hud.querySelector('.bh-top')?.getBoundingClientRect().bottom || H * 0.12;
    d.style.top = Math.max(bars + d.offsetHeight + 4, (-v.y * 0.5 + 0.5) * H) + 'px';
    if (life !== 1300) d.style.animationDuration = life + 'ms';
    setTimeout(() => d.remove(), life);
  }

  floatText(t, val, cls) {
    if (!this.hud || this.floatCount > 14) return;
    this.floatCount = (this.floatCount || 0) + 1;
    const d = el('div', 'ftext ' + cls, String(val));
    this.hud.appendChild(d);
    const v = new THREE.Vector3(t.x, (t.gm?.height || 2) * 1.2 + 0.5, t.z).project(this.camera);
    d.style.left = (v.x * 0.5 + 0.5) * window.innerWidth + rand(-20, 20) + 'px';
    d.style.top = (-v.y * 0.5 + 0.5) * window.innerHeight + 'px';
    setTimeout(() => { d.remove(); this.floatCount--; }, 900);
  }

  // ---------------- musou specials ----------------
  // The player's Musou button. Pressed while the enemy's own move is still playing, the press is remembered and
  // answered the moment that move is over (the button is lit all the while). Pressed with no enemy anywhere the
  // move could land, it is refused and the gauge kept: a move thrown at empty ground is never what was meant.
  pressMusou(side = 0) {
    const a = this.armies?.[side];
    if (!a || (side && !this.versus) || this.dare || this.result || a.musou < 100 || a.G.dead) return;
    // (in Versus a press during the other player's cut-in is remembered too: two thumbs often land together)
    if (this.versus && this.mode === 'musou' && this.musouActive && this.musouActive !== a) { this.musouWish(side); return; }
    if (this.mode !== 'fight') return;
    if (side === 0) this.endPlan();
    closeCommand(this, side);
    if (this.musouActive) { this.musouWish(side); return; }
    this._musouWant[side] = 0;
    if (!selfMove(a.gen)) {
      const [reach, r] = specialAim(a.gen), G = a.G, e = a.enemy;
      let nd = e.G.dead ? Infinity : Math.hypot(e.G.x - G.x, e.G.z - G.z);
      for (const u of e.units) if (!u.dead) nd = Math.min(nd, Math.hypot(u.x - G.x, u.z - G.z));
      if (nd > reach + r + 2) {
        const now = performance.now();
        if (!(now - (a._noReachT || 0) < 1500)) { a._noReachT = now; this.msg(`${esc(a.gen.name)}'s special would strike nothing: the nearest enemy is ${Math.round(nd)} m away.`, 'bad'); }
        Audio.sfx('cancel');
        return;
      }
    }
    if (this.drawMode) this.toggleDraw(false, true); // Musou needs the battle running: it ends a Manual pause
    this.triggerMusou(side);
  }

  /** Is this side's Musou pressed and waiting for another move to end? (its button stays lit) */
  wantsMusou(side) { return this._musouWant[side] > 0; }
  musouWish(side) {
    if (!(this._musouWant[side] > 0)) this._musouOrd[side] = this._musouSeq = (this._musouSeq || 0) + 1; // (a second press keeps its place)
    this._musouWant[side] = 8;
  }

  /** How thick an army's own elephants stand round its officer, 0 to 1: the close-up then looks over their backs. */
  herd(a) {
    let n = 0;
    for (const u of a.units) if (u.c?.T.big && !u.dead && Math.hypot(u.x - a.G.x, u.z - a.G.z) < 11) n++;
    return Math.min(1, n / 4);
  }
  // Does this Musou get the whole show (the long opening, the camera at his shoulder, the close-up on the last blow)?
  // The first an officer calls on in a battle does, and one that can bring the enemy's commander down. The rest are quick
  // ones: the camera stays on the field, so a battle with many of them is not a string of zooms. Settings can make it
  // every time, or never.
  musouBig(a) {
    const key = `${a.side}:${a.gen.id}`, first = !this._musouSeen.has(key), how = closeUpMode();
    this._musouSeen.add(key);
    if (how !== 'first') return how === 'always';
    return first || this.musouFells(a);
  }
  // Can this Musou bring the enemy's commander down? He must be in reach, with less left than one good blow of it takes.
  musouFells(a) {
    const G = a.G, e = a.enemy, E = e.G, gs = a.gs;
    if (E.dead || this.cfg.endure?.side === e.side) return false;
    const [reach, r] = specialAim(a.gen);
    if (Math.hypot(E.x - G.x, E.z - G.z) > Math.max(12, reach) + r * 0.5) return false;
    const blow = (50 + gs.war * 0.6 + gs.int * 0.5) * (a.gen.special?.power || 1) * (gs.awake ? AWAKE_ART.dmg : 1);
    return E.hp < blow * classEdge(a.cls, e.cls) * a.buff.atk * a.power / (e.gs.def * e.buff.def * e.wall);
  }

  triggerMusou(side) {
    const a = this.armies?.[side];
    if (!a || a.musou < 100 || a.G.dead || this.mode !== 'fight' || this.musouActive || this.result) return;
    const G = a.G;
    a.musou = 0;
    this.feats.arts[side]++;
    this.say(side, 'musou', true);
    this.mode = 'musou';
    this.musouActive = a;
    const [opening, follow] = artMotion(a.gen, G.gm.weaponKind);
    G.artClip = opening;
    const hue = artOf(a.gen)?.color ?? a.fac.color;
    if (!REDUCED_MOTION()) {
      flourish(this.fx,G,a.gen,hue,signatureOf(a.gen).arche);
      this.fx.aura(() => ({ x: G.x, z: G.z, y: (G.y || 0) + (G.gm.beast ? 4.26 : G.gm.mounted ? 2.6 : 1.5) }), hue, 1.05);
    }
    if (side === 0) this.signal?.('musou');
    const big = this.musouBig(a), openT = big ? MUSOU_OPEN : QUICK_OPEN;
    G.special = 0;
    G.lock = true;
    Engine.calm = !big;
    Engine.timeScale = big ? 0.12 : 0.25;
    Engine.grade.uniforms.uLetterbox.value = big ? 1 : 0;
    const voice = { sweep: 'crescent', pierce: 'flurry', arrows: 'volley', stampede: 'charge', tornado: 'feint' };
    const kind = a.gen.special?.kind;
    Audio.sfx('signature', { officer: a.gen.id, arche: voice[kind] || kind, pan: a.side ? .22 : -.22 });
    this.climax();
    this.cutIn(a, !big);
    this.fx.ring(G.x, G.z, 1, 7, hue, 0.36, 0.2, 2.6);
    this.drama?.stop();
    this.drama = musouDrama(this, a, hue, artOf(a.gen)?.zh1 || '無', !big);
    // One record per move. Every delayed step of it asks ok() first, so nothing more happens once the caster
    // is down, the battle is decided or a duel has begun; end() puts the officer and the scene back however
    // the move stops (cut = it was interrupted: he drops where he is, and the camera lets go).
    const mv = this._move = {
      a, live: true, follow, hue, big,
      ok: () => mv.live && !!this.armies && !this.result && !G.dead && this.mode !== 'duel',
      end: (cut) => {
        if (!mv.live) return;
        mv.live = false;
        Engine.calm = false;
        if (mv.pose && G.act === mv.pose) G.act = null;
        if (cut) G.special = -1;
        G.lock = false;
        G.cheer = false;
        if (this.musouActive === a) this.musouActive = null;
        if (this.drama?.a === a && !this.drama.released) this.drama.stop();
        if (this.fin?.a === a) this.fin.stop();
        if (!cut) return;
        // (cut down during the cut-in itself: the slow motion and the bars were the move's, and go with it. In a team
        // battle, where the next officer rides in and the fight goes on, they stayed for good.)
        if (this.mode === 'musou' && !this.result) { this.mode = 'fight'; Engine.timeScale = 1; Engine.grade.uniforms.uLetterbox.value = 0; }
        G.vx = G.vz = 0;
        if ((G.y || 0) > 0 && !G.air) { G.air = true; G.vy = Math.min(G.vy || 0, 0); }
        this.superCam = null;
      },
    };
    this.realEvents.push({ t: openT, fn: () => {
      if (!this.armies || !mv.live) return;
      // (had the battle been decided during the cut-in, the slow motion and the bars would be finish()'s by now)
      if (this.mode === 'musou') { this.mode = 'fight'; Engine.timeScale = 1; Engine.grade.uniforms.uLetterbox.value = 0; }
      if (!mv.ok()) { mv.end(true); return; }
      if (this.drama?.a === a) this.drama.release();
      if (big) this.musouSlash(a);
      const ko0 = this.kos[a.side];
      const dur = this.executeSpecial(a, mv) || 2.2;
      mv.endAt = this.time + dur;
      // The last blow (js/musoufin.js): as the art goes quiet he swings once more, and the finish holds the picture.
      const film = big && (a.side === 0 || this.armies[0].ai || !!this.versus);
      mv.busyT = this.time;
      let wound = false, done = false;
      const wind = () => {
        if (wound || REDUCED_MOTION() || !mv.ok() || G.air || (G.y || 0) > 0.05) return;
        wound = true;
        G.cheer = false;
        // (he may have ended the move with his back to them: he strikes at where they stand)
        const [hx, hz] = heading(a, G.x, G.z, Math.sin(G.yaw || 0), Math.cos(G.yaw || 0), 16, 5);
        G.yaw = Math.atan2(hx, hz);
        this.duelAct(G, opening, 0.8);
        mv.pose = G.act;
      };
      const finish = () => {
        if (done) return;
        done = true;
        const close = () => { const ok = mv.ok(); if (ok) this.musouTide(a); mv.end(); if (ok) this.musouTally(a, this.kos[a.side] - ko0); };
        if (!mv.ok()) { close(); return; }
        this.superCam = null;
        this.fin = musouFinish(this, a, { hue, zh: artOf(a.gen)?.zh1 || '無', full: film, arche: signatureOf(a.gen).arche }, close);
      };
      const t0 = this.time;
      mv.tick = () => {
        const left = mv.endAt - this.time, quiet = !mv.pend && this.time - t0 > 1 ? this.time - mv.busyT - QUIET : -9;
        if (quiet > -FIN_LEAD || left < FIN_LEAD) wind();
        if (!done && (quiet > 0 || left <= 0) && (!G.air || left < -0.5)) finish();
      };
    } });
    // keep watch every frame (in real time: battle events stand still during a duel) for the move being cut short
    const watch = () => { if (!mv.live) return; if (mv.ok()) { mv.tick?.(); if (mv.live) this.realEvents.push({ t: 0, fn: watch }); } else mv.end(true); };
    this.realEvents.push({ t: 0, fn: watch });
  }

  // switch to the climax track once the battle turns desperate or a musou erupts (story battles keep their own music)
  climax() {
    if (this._climax || this.cfg.music || this.cfg.duelOnly || this.mode === 'end') return;
    this._climax = true;
    Audio.music('climax');
  }
  // A step of a move, `t` seconds from now, dropped if the move has been cut short. The move's record counts the steps
  // still to come and when the last one ran: the last blow follows once all is quiet (QUIET), not at a fixed time.
  moveStep(mv, ok) {
    return (t, fn) => {
      if (mv) mv.pend = (mv.pend || 0) + 1;
      this.events.push({ t, fn: () => { if (mv) { mv.pend--; mv.busyT = this.time; } if (ok()) fn(); } });
    };
  }

  // Lean the camera in on a super move: fn() returns the [x, z] to watch. A bad or off-field point never reaches the camera.
  focusCam(fn, dur = 2.5, d = 1) {
    let px = 0, pz = 0;
    this.superCam = { t: dur, d, fn: () => {
      const p = fn();
      if (p && Number.isFinite(p[0]) && Number.isFinite(p[1])) { px = clamp(p[0], -FX_X, FX_X); pz = clamp(p[1], -FX_Z, FX_Z); }
      return [px, pz];
    } };
  }

  // Area damage for the kind-based specials. It is supers.js launch() under another name, so every special
  // obeys the same rules: the caster's side is never touched, nothing lands after the result, bodies stay in the field.
  damageArea(a, x, z, r, troopDmg, genDmg, knock = 1, fromX = x, fromZ = z, once = null, max = 1, fade = 0) {
    return launch(this, a, x, z, r, troopDmg, genDmg, { power: knock * 0.85, fx: fromX, fz: fromZ, once, max, fade, juggle: false });
  }

  // Hemmed in when his musou fires: a ring of force bursts from him and throws back everyone pressing him, the
  // nearest cut down, the rest knocked flat, before the move itself. The wider the crowd, the wider the burst.
  musouBurst(a, crowd, tD, gD, col) {
    const G = a.G;
    const R = clamp(4.5 + crowd * 0.1, BURST_R[0], BURST_R[1]);
    const c = col.clone().lerp(new THREE.Color(1, 1, 1), 0.35);
    shockDome(this, G.x, G.z, R + 1, c, 0.6);
    this.fx.ring(G.x, G.z, 1, R + 2, c, 0.7, 0.25, 4);
    this.fx.ring(G.x, G.z, 0.5, R * 0.6, 0xffffff, 0.4, 0.2, 3);
    this.fx.dust(G.x, G.z, 14, undefined, R * 0.3);
    this.fx.sparks(G.x, 1.2, G.z, 40, [c.r * 2, c.g * 2, c.b * 2], 14);
    this.field.churn(G.x, G.z, R * 0.5);
    Engine.addShake(0.8);
    Engine.punch(0.07);
    Audio.sfx('boom', { vol: 0.9 });
    // the men at his elbow take it full; past them it fades with each man it passes through
    launch(this, a, G.x, G.z, R, tD * 0.55, gD * 0.12, { power: 0.6, up: 0.7, once: new Map(), fade: 6 + crowd * 0.2, core: R * 0.55, graze: 0.5, juggle: false });
  }

  // When the move is over: an army that lost a big share of its men to it (cut down or thrown) breaks and runs
  // for a moment; the others are shaken.
  musouTide(a) {
    const hit = a.spHit, alive = a.spAlive;
    if (!hit || !alive || this.result || this.mode !== 'fight') return;
    const n = new Map();
    for (const u of hit) n.set(u.c, (n.get(u.c) || 0) + 1);
    for (const [c, k] of n) {
      const was = alive.get(c) || 0;
      if (was < 8 || c.rout > 0) continue;
      const share = k / was;
      if (share >= TIDE_ROUT && c.alive >= 6 && !c.army.G.dead) { this.startRout(c); c.rout = c.orderCd = TIDE_T; }
      else if (c.alive > 0) { c.morale = Math.max(ROUT_AT + 0.02, c.morale - share * 0.3); c.shockT = 2.5; }
    }
    a.spHit = a.spAlive = null;
  }

  // mv: the move record from triggerMusou (its ok() guards every delayed step). Returns the move's duration, if it has its own.
  executeSpecial(a, mv = null) {
    const d = this.kindSpecial(a, mv);
    const x = this.classMusou(a, mv);
    return d || x ? Math.max(d || 2.2, x) : 0;
  }

  // On top of the officer's own move, his class adds its own: a Strategist's great spell, an Ironclad's iron
  // wall, an Archer's storm of arrows, a Commander's rally round the banner, a Rider's charge. Returns its length.
  classMusou(a, mv) {
    const G = a.G, e = a.enemy, gs = a.gs, C = a.C;
    const ok = mv ? mv.ok : () => !!this.armies && !this.result && !G.dead && this.mode !== 'duel';
    if (!C || !ok()) return 0;
    const ev = this.moveStep(mv, ok);
    const col = new THREE.Color(C.color);
    const inAura = (fn) => { const R2 = a.auraR * a.auraR; for (const u of a.units) if (!u.dead && (u.x - G.x) ** 2 + (u.z - G.z) ** 2 < R2) fn(u); };
    switch (a.cls) {
      case 'mage': {
        // the great spell: rings close in on the thickest knot of the enemy, then the sky falls on it
        const t = aimSpecial(this, a, 30, SPELL_R * 0.8, 12);
        const near = this.nearestEnemy(G, e, 999);
        const x = t.found ? t.x : near ? near.x : G.x + a.dir * 12, z = t.found ? t.z : near ? near.z : G.z;
        const R = SPELL_R * (0.92 + gs.int / 600);
        a.spCap = Math.round((a.spCap ?? specialKills(gs)) * SPELL_KILLS[e.cls === 'armor' ? 1 : 0]);
        const tD = (60 + gs.int * 0.6) * (a.gen.special?.power || 1), gD = (42 + gs.int * 0.55) * (a.gen.special?.power || 1);
        // Let the spell take its colour and movement from this officer. A
        // second full-strength thunderstorm hid the individual choreography.
        const kind = a.gen.special?.kind;
        col.set(artOf(a.gen)?.color ?? C.color);
        this.focusCam(() => [x, z], 2.6, 1.15);
        for (let i = 0; i < 2; i++) ev(i * 0.36, () => { this.fx.ring(x, z, R * (1.15 - i * 0.05), R * 0.15, col, 0.65, 0.25, 1.4); if (i === 0) Audio.sfx('wind', this.ear(x, z, 0.8)); });
        ev(.3, () => {
          if (kind === 'tornado') return;
          if (kind === 'fire') this.fx.fireBurst(x,z,1.4);
          else this.fx.pillar(x,z,kind==='lightning'?17:8,R*.22,col,.82);
        });
        ev(0.95, () => {
          if (kind !== 'tornado') shockDome(this,x,z,R*.83,col,.68);
          this.fx.ring(x, z, 1, R + 3, col, 0.8, 0.25, 2);
          for (let k = 0; k < 5; k++) {
            const ang = k*Math.PI*.4, dx = Math.cos(ang), dz = Math.sin(ang);
            const px = x + dx*R*.57, pz = z + dz*R*.57;
            if (kind === 'lightning') this.fx.lightning(px,pz,24,col);
            else if (kind === 'fire') this.fx.fireBurst(px,pz,.8);
            else if (kind === 'tornado') this.fx.slash(px,1.5+k*.45,pz,ang,3.6,col,2.6,.49,.55);
            else this.fx.burst(px,.8,pz,dx,dz,9,[col.r,col.g,col.b],9,.46);
          }
          this.fx.dust(x, z, 22, undefined, R * 0.35);
          this.field.churn(x, z, R * 0.6);
          this.damageArea(a, x, z, R, tD, gD, 1.3, x, z, new Map(), 1, 0);
          Engine.addShake(1.1);
          Engine.punch(0.09);
          hitStop(this, 0.1);
          Audio.sfx(kind === 'lightning' ? 'thunder' : kind === 'fire' ? 'fire' : 'wind', { vol: .82 });
          Audio.sfx('boom', { vol: 1 });
        });
        return 2; // (the finishing blow follows as the sky clears: at 2.6 he stood idle first)
      }
      case 'armor': {
        // Iron Wall: a ring of shields rises round his aura, the whole side takes far less harm for a while, and
        // the ground in front of him heaves: everyone before him is thrown flat
        a.buff.def = Math.max(a.buff.def, 1.45); a.buff.t = Math.max(a.buff.t, 10);
        a.wallT = 10;
        const ax = Math.sin(G.yaw), az = Math.cos(G.yaw), R = a.auraR;
        const pw = gs.atk * genVsTroop(gs.war) * 0.6;
        ev(0.15, () => { Audio.sfx('gong', { vol: 0.8 }); this.fx.ring(G.x, G.z, 1, R, col, 0.7, 0.2, 3); });
        for (let w = 0; w < 3; w++) ev(0.35 + w * 0.22, () => {
          const d0 = 2 + w * 3.2;
          this.fx.ring(G.x + ax * d0, G.z + az * d0, 0.5, 3.8, col, 0.5, 0.2, 3);
          this.fx.dust(G.x + ax * d0, G.z + az * d0, 10, undefined, 2.2);
          this.field.churn(G.x + ax * d0, G.z + az * d0, 1.8);
          Audio.sfx('quake', this.ear(G.x, G.z, 0.8));
          Engine.addShake(0.4);
          this.grid.query(G.x + ax * d0, G.z + az * d0, 4.5, (o) => {
            if (o.side === a.side || o.dead || o.air || o.isGen) return;
            const dx = o.x - G.x, dz = o.z - G.z, d = Math.hypot(dx, dz) || 1;
            if ((dx * ax + dz * az) / d < 0.25 || d > d0 + 3.2) return;
            this.dealDamage(G, a, o, pw, { special: true });
            if (!o.dead && !o.c?.T.big) { o.stun = Math.max(o.stun || 0, 1.6); o.vx = dx / d * 6; o.vz = dz / d * 6; }
          });
        });
        inAura((u) => { if (Math.random() < 0.25) this.fx.glowTrail(u.x, 1, u.z, [col.r, col.g, col.b], 0.7); });
        return 1.1;
      }
      case 'archer': {
        // Fire Rain: four flights of burning arrows over the thickest knot of them, each landing in fire
        const t = aimSpecial(this, a, 34, 9, 10);
        if (!t.found) return 0;
        const pw = gs.atk * genVsTroop(gs.war) * 0.55;
        this.focusCam(() => [t.x, t.z], 2.2, 1.1);
        for (let w = 0; w < 4; w++) ev(0.25 + w * 0.38, () => {
          for (let k = 0; k < 16; k++) {
            const ang = rand(0, Math.PI * 2), rr = Math.sqrt(Math.random()) * 9;
            const x1 = t.x + Math.cos(ang) * rr, z1 = t.z + Math.sin(ang) * rr, d = Math.hypot(x1 - G.x, z1 - G.z);
            const dur = Math.max(0.5, d / 28);
            this.proj.fire({ kind: 'arrow', side: a.side, src: G, target: null, x0: G.x + rand(-2, 2), y0: 2.4, z0: G.z + rand(-2, 2), x1, y1: 0.9, z1, t: -rand(0, 0.25), dur, arc: 3 + d * 0.15, power: pw, vsGen: gs.vsGen * GEN_VS_GEN / 6 });
            if (k % 4 === 0) ev(dur + 0.1, () => this.fx.fireBurst(x1, z1, 0.5));
          }
          Audio.sfx('arrow', { vol: 0.9 });
          if (w === 1) Audio.sfx('fire', this.ear(t.x, t.z, 0.8));
        });
        return 2.1;
      }
      case 'commander':
        // Royal Host: the banner is raised, a golden light falls on his men; those inside his aura stand fresh,
        // the running ones turn back, and the whole side fights harder for a while
        a.buff.atk = Math.max(a.buff.atk, 1.2); a.buff.t = Math.max(a.buff.t, 12);
        a.rallyCd = 0.5;
        ev(0.2, () => {
          for (const c of a.corps) if (c.alive > 0 && (c.auraK || 0) > 0.15) { if (c.rout > 0 && c.alive >= 6) this.endRout(c); c.morale = Math.max(c.morale, 1 + AURA.commander.cap); c.shockT = 0; }
          inAura((u) => { u.hp = Math.min(u.maxhp, u.hp + u.maxhp * 0.35); u.cheer = true; this.events.push({ t: rand(0.8, 1.4), fn: () => { u.cheer = false; } }); if (Math.random() < 0.25) this.fx.glowTrail(u.x, 1, u.z, [col.r, col.g, col.b], 0.7); });
          this.fx.pillar(G.x, G.z, 22, 2.5, col, 0.9);
          this.fx.ring(G.x, G.z, 1, a.auraR, col, 0.9, 0.2, 3.5);
          this.fx.ring(G.x, G.z, 1, a.auraR * 0.6, 0xffffff, 0.7, 0.25, 2);
          Audio.sfx('horn', { vol: 0.8 });
          Audio.sfx('drum', { vol: 0.7 });
          Audio.sfx('cheer', { vol: 0.6 });
        });
        return 1.2;
      case 'rider': {
        // Thousand Riders: ghost horsemen in his colour sweep a long lane through their ranks beside him, and
        // every rider in his aura is at full gallop
        a.buff.atk = Math.max(a.buff.atk, 1.1); a.buff.t = Math.max(a.buff.t, 8);
        const t = aimSpecial(this, a, 26, 6, 10);
        const near = this.nearestEnemy(G, e, 999);
        const tx = t.found ? t.x : near ? near.x : G.x + a.dir * 12, tz = t.found ? t.z : near ? near.z : G.z;
        const d0 = Math.hypot(tx - G.x, tz - G.z) || 1, ux = (tx - G.x) / d0, uz = (tz - G.z) / d0;
        const L = Math.max(22, d0 + 10), x0 = G.x - ux * 2, z0 = G.z - uz * 2;
        const once = new Map(), tD = gs.atk * genVsTroop(gs.war) * 1.6, gD = gs.vsGen * GEN_VS_GEN * 0.8;
        Audio.sfx('horn', { vol: 0.7 });
        ev(0.1, () => { inAura((u) => { if (u.c.T.mount) u.mom = 1; }); Audio.sfx('charge', { vol: 0.9 }); Audio.sfx('gallop', { vol: .92 }); });
        const N = 8;
        for (let k = 1; k <= N; k++) ev(0.15 + k * 0.09, () => {
          const f = k / N, cx = x0 + ux * L * f, cz = z0 + uz * L * f;
          for (const off of [-2.6, 0, 2.6]) {
            const px = cx - uz * off, pz = cz + ux * off;
            this.fx.streak(px - ux * 4, 1.6, pz - uz * 4, px, 1.6, pz, C.color, 1.3, 0.35);
            this.fx.dust(px, pz, 2, undefined, 1.4);
          }
          this.damageArea(a, cx, cz, 4.2, tD, gD, 1.2, cx - ux * 3, cz - uz * 3, once, 1, 0);
          if (k % 3 === 0) Engine.addShake(0.35);
        });
        return 1.1;
      }
    }
    return 0;
  }

  kindSpecial(a, mv = null) {
    a.spN = 0;
    const G = a.G, e = a.enemy;
    const sp = a.gen.special || { kind: 'sweep', power: 1 };
    const pw = sp.power || 1;
    const gs = a.gs;
    // (an awakened officer's art strikes a step harder and may cut down more: AWAKE_ART)
    const awake = !!gs.awake;
    const tD = (45 + gs.war * 0.35 + gs.int * 0.3) * pw * (awake ? AWAKE_ART.dmg : 1);
    const gD = (50 + gs.war * 0.6 + gs.int * 0.5) * pw * (awake ? AWAKE_ART.dmg : 1);
    const col = SPECIAL_COL[sp.kind] || [1, 1, 1];
    const c3 = new THREE.Color(col[0], col[1], col[2]);
    const ok = mv ? mv.ok : () => !!this.armies && !this.result && !G.dead && this.mode !== 'duel';
    if (!ok()) return 0;
    // Aim at the thickest knot of enemies this move can reach (not at the centre of everything they have, which
    // may be empty ground between two groups). aim.found is false when nobody is in reach: then the move is
    // spent on a short advance toward the nearest of them, or where the caster stands.
    const [reach, aimR, genW] = specialAim(a.gen);
    const aim = aimSpecial(this, a, reach, aimR, genW);
    const ax = G.x, az = G.z, cx = aim.x, cz = aim.z, ux = aim.ux, uz = aim.uz;
    Engine.addShake(0.6);
    Engine.punch(0.06);
    Engine.haptic(40);
    Engine.flashNow(c3, 0.35);
    const ev = this.moveStep(mv, ok);
    // the crowd decides how far it reaches: past the move's own budget, every man pressing him may fall
    let crowd = 0;
    for (const u of e.units) if (!u.dead && !u.air && (u.x - G.x) ** 2 + (u.z - G.z) ** 2 < CROWD_R * CROWD_R) crowd++;
    a.spCap = Math.round(specialKills(gs) * (awake ? AWAKE_ART.kills : 1)) + Math.round(Math.min(60, crowd) * CROWD_KILLS);
    a.spHit = new Set();
    a.spAlive = new Map(e.corps.map((c) => [c, c.alive]));
    if (crowd >= CROWD_MIN) this.musouBurst(a, crowd, tD, gD, c3);
    const sup = artOf(a.gen);
    if (sup) return sup.run({ b: this, a, G, e, cx, cz, aim, tD, gD, ev, ok, awake });
    // generic specials: a heavier hit-stop on the first impact
    ev(0.12, () => hitStop(this, 0.08));
    const once = new Map(); // nobody is struck more often than a move means to
    switch (sp.kind) {
      case 'sweep':
        // four turning cuts around him, each reaching a little further
        G.yaw = Math.atan2(ux, uz);
        for (let i = 0; i < 4; i++) ev(i * 0.28, () => {
          const r = 7.5 + i * 0.8;
          G.atk = 0;
          this.fx.slash(G.x, 1.4, G.z, G.yaw + i * 1.6, r, c3.clone().multiplyScalar(2), Math.PI * 1.8, 0.45, 0);
          this.fx.ring(G.x, G.z, 1, r + 1, c3, 0.5);
          this.damageArea(a, G.x, G.z, r, tD * 0.45, gD * 0.25, 0.8, G.x, G.z, once, 4, 22);
          Audio.sfx('slash');
          Engine.addShake(0.4);
        });
        break;
      case 'pierce':
      case 'dragon': {
        // a straight drive through the thick of them, ending in a burst (pierce carries the officer; dragon sends a spirit)
        const dash = sp.kind === 'pierce';
        const L = aim.found ? clamp(aim.d + 3, 12, 36) : 12;
        const steps = 14;
        const at = (k) => [clamp(ax + ux * L * k, -FX_X, FX_X), clamp(az + uz * L * k, -FX_Z, FX_Z)];
        G.yaw = Math.atan2(ux, uz);
        for (let i = 0; i <= steps; i++) ev(i * 0.05, () => {
          const [px, pz] = at(i / steps);
          const wob = dash ? 0 : Math.sin(i * 0.8) * 3;
          const qx = px - uz * wob, qz = pz + ux * wob;
          if (dash) { G.x = px; G.z = pz; G.moving = 1; G.walk += 1; }
          for (let k = 0; k < 10; k++) this.fx.add.emit({ x: qx + rand(-1, 1), y: 1.5 + rand(-1, 1.5), z: qz + rand(-1, 1), vx: ux * 5 + rand(-2, 2), vy: rand(0, 3), vz: uz * 5 + rand(-2, 2), life: 0.6, size: dash ? 1.4 : 2.4, size1: 0.2, r: col[0] * 3, g: col[1] * 3, b: col[2] * 3, drag: 2 });
          this.damageArea(a, qx, qz, 3, tD * 0.8, gD * 0.6, 1.1, qx - ux * 2, qz - uz * 2, once, 1, 18);
          if (i % 4 === 0) { this.fx.ring(qx, qz, 1, 5, c3, 0.5); Audio.sfx(dash ? 'slash' : 'wind', { vol: 0.7 }); }
        });
        ev(0.75, () => {
          const [ex, ez] = at(1);
          Engine.addShake(0.8);
          this.fx.ring(ex, ez, 2, 12, c3, 0.7, 0.2, 3);
          this.damageArea(a, ex, ez, 5, tD * 0.8, gD * 0.6, 1.3, ex, ez, once, 1, 18);
        });
        break;
      }
      case 'fire': {
        // pillars of flame burst among the enemy around the target (never scattered blind over the field)
        Audio.sfx('fire');
        const spots = [];
        for (let i = 0; i < 6; i++) ev(0.1 + i * 0.2, () => {
          const [fx, fz] = i === 0 && aim.gen && !e.G.dead ? [e.G.x, e.G.z] : strikeSpot(this, a, cx, cz, 8, spots, 5);
          this.fx.pillar(fx, fz, 10, 1.6, 0xff6a1a, 0.8);
          this.fx.fireBurst(fx, fz, 1.6);
          this.fx.ring(fx, fz, 1, 6, 0xff7a2a, 0.6);
          this.damageArea(a, fx, fz, 3, tD * 0.66, gD * 0.71, 0.9, fx, fz, once, 1, 18);
          Engine.addShake(0.35);
          Audio.sfx('fire', { vol: 0.6 });
        });
        break;
      }
      case 'lightning': {
        // a dozen bolts, each on an enemy near the target; every fourth seeks their officer if he is there
        const spots = [];
        for (let i = 0; i < 12; i++) ev(0.08 + i * 0.13, () => {
          const [tx, tz] = i % 4 === 0 && !e.G.dead && Math.hypot(e.G.x - cx, e.G.z - cz) < 12 ? [e.G.x, e.G.z] : strikeSpot(this, a, cx, cz, 10, spots, 3.2);
          this.fx.lightning(tx, tz, 26);
          this.damageArea(a, tx, tz, 2, tD * 0.6, gD * 0.26, 0.7, tx, tz, once, 3, 22);
          Engine.flashNow(0xdaedff, 0.25);
          Engine.addShake(0.3);
          Audio.sfx('thunder', { vol: 0.7 });
        });
        break;
      }
      case 'arrows': {
        // a volley dropped on the men around the target (each shaft is loosed at one of them), three for their officer
        Audio.sfx('arrow');
        const men = e.units.filter((u) => !u.dead && Math.hypot(u.x - cx, u.z - cz) < 10);
        const loose = (t, x, z, power, delay) => this.proj.fire({ kind: 'arrow', side: a.side, src: G, target: t, x0: x - ux * 24 + rand(-3, 3), y0: 26, z0: z - uz * 24 + rand(-3, 3), x1: x, y1: 0.4, z1: z, t: -delay, dur: 0.55, arc: 0, power });
        for (let i = 0; i < 30; i++) {
          const u = men.length ? pick(men) : null;
          // (with no men to aim at the shafts fall in a ring round the target: only the three below are meant for the officer)
          const ang = rand(0, 6.28), rr = rand(3, 9);
          loose(u, u ? u.x + rand(-0.8, 0.8) : clamp(cx + Math.cos(ang) * rr, -FX_X, FX_X), u ? u.z + rand(-0.8, 0.8) : clamp(cz + Math.sin(ang) * rr, -FX_Z, FX_Z), tD * 0.5, rand(0, 1.2));
        }
        if (aim.gen && !e.G.dead) for (let i = 0; i < 3; i++) loose(e.G, e.G.x, e.G.z, gD * 0.3, 0.3 + i * 0.3);
        for (let i = 0; i < 5; i++) ev(0.3 + i * 0.25, () => Audio.sfx('arrowhit', { vol: 0.8 }));
        break;
      }
      case 'tornado': {
        // a whirlwind that runs to the thick of the enemy, then grinds round and round there
        let tx = ax + ux * 3, tz = az + uz * 3, arrived = -1;
        const steps = 30;
        Audio.sfx('wind');
        for (let i = 0; i < steps; i++) ev(i * 0.08, () => {
          const gx = arrived < 0 ? cx : cx + Math.cos((i - arrived) * 0.55) * 2.2, gz = arrived < 0 ? cz : cz + Math.sin((i - arrived) * 0.55) * 2.2;
          const dx = gx - tx, dz = gz - tz, d = Math.hypot(dx, dz);
          if (d < 1.7) { tx = gx; tz = gz; if (arrived < 0) arrived = i; } else { tx += (dx / d) * 1.7; tz += (dz / d) * 1.7; }
          for (let k = 0; k < 14; k++) {
            const h = rand(0, 12), r = 0.6 + h * 0.35;
            const ang = rand(0, 6.28);
            this.fx.smoke.emit({ x: tx + Math.cos(ang) * r, y: h, z: tz + Math.sin(ang) * r, swirl: 7, cx: tx, cz: tz, up: 2, life: 0.7, size: 1.6, size1: 3, r: 0.75, g: 0.8, b: 0.75, a: 0.4 });
          }
          for (let k = 0; k < 4; k++) this.fx.add.emit({ x: tx + rand(-2, 2), y: rand(0, 10), z: tz + rand(-2, 2), swirl: 9, cx: tx, cz: tz, up: 3, life: 0.5, size: 0.8, size1: 0.1, r: col[0] * 3, g: col[1] * 3, b: col[2] * 3 });
          // it catches a man at most twice: the first pass lifts him, the second finishes him
          if (i % 2 === 0) this.damageArea(a, tx, tz, 3.4, tD * 0.34, gD * 0.3, 1.3, tx, tz, once, 2, 40);
        });
        return 2.6;
      }
      case 'quake': {
        // three shocks rolling outward from where he stands; the nearest men take all three
        G.atk = 0;
        for (let i = 0; i < 3; i++) ev(0.15 + i * 0.35, () => {
          const r = 8.5 + i * 2.5;
          this.fx.ring(G.x, G.z, 1, r + 2, 0xffaa55, 0.7, 0.2, 3);
          // the ground bursts under the enemy, not under his own men
          let dust = 0;
          this.grid.query(G.x, G.z, r, (o) => {
            if (o.side === a.side || o.dead || dust >= 26 || Math.hypot(o.x - G.x, o.z - G.z) > r) return;
            dust++;
            this.fx.smoke.emit({ x: o.x + rand(-0.6, 0.6), y: 0.3, z: o.z + rand(-0.6, 0.6), vx: rand(-1.5, 1.5), vy: rand(2, 6), vz: rand(-1.5, 1.5), life: 1, size: 1.2, size1: 2.4, r: 0.45, g: 0.38, b: 0.28, a: 0.6, grav: 8, lit: true });
          });
          for (let k = 0; k < 12; k++) {
            const ang = rand(0, 6.28);
            this.fx.smoke.emit({ x: G.x + Math.cos(ang) * r, y: 0.3, z: G.z + Math.sin(ang) * r, vx: Math.cos(ang) * 3, vy: rand(1, 3), vz: Math.sin(ang) * 3, life: 0.8, size: 1.0, size1: 2, r: 0.45, g: 0.38, b: 0.28, a: 0.4, grav: 8, lit: true });
          }
          this.fx.sparks(G.x, 0.5, G.z, 20, [1, 0.6, 0.3], 12);
          this.damageArea(a, G.x, G.z, r, tD * 0.3, gD * 0.28, 1.4, G.x, G.z, once, 3, 34);
          Engine.addShake(1.0);
          Audio.sfx('quake');
        });
        break;
      }
      case 'rally': {
        a.buff.atk = 1.5 + 0.2 * pw;
        a.buff.def = 1.5 + 0.2 * pw;
        a.buff.t = 18;
        a.morale = 1.15;
        G.hp = Math.min(G.maxhp, G.hp + G.maxhp * 0.15 * pw);
        for (const u of a.units) if (!u.dead) {
          u.hp = Math.min(u.maxhp, u.hp + u.maxhp * 0.5);
          for (let k = 0; k < 2; k++) this.fx.add.emit({ x: u.x + rand(-0.5, 0.5), y: 0.3, z: u.z + rand(-0.5, 0.5), vy: rand(2, 4), life: 1.2, size: 0.8, size1: 0.1, r: 3, g: 2.2, b: 0.6 });
        }
        this.fx.ring(G.x, G.z, 1, 25, 0xffcc55, 1.2, 0.2, 3);
        this.fx.pillar(G.x, G.z, 20, 2.5, 0xffcc44, 1.5);
        Audio.sfx('charge');
        Audio.sfx('levelup');
        this.msg(`${esc(a.gen.name)} rallies the troops! Attack & defence up!`, a.side === 0 ? 'good' : 'bad');
        // a shockwave for some damage too (the move is worth its blessing, not its blast)
        this.damageArea(a, G.x, G.z, 7, tD * 0.5, gD * 0.2, 1.0, G.x, G.z, once, 1, 7);
        break;
      }
      case 'stampede': {
        // a charge of phantom horse straight through the thick of them
        Audio.sfx('horse');
        Audio.sfx('quake');
        const L = aim.found ? clamp(aim.d + 8, 18, 40) : 18;
        const n = Math.ceil(L / 1.6), px = -uz, pz = ux;
        for (let i = 0; i < n; i++) ev(i * 0.07, () => {
          const fx = ax + ux * (3 + i * 1.6), fz = az + uz * (3 + i * 1.6);
          for (let k = -3; k <= 3; k++) {
            const lx = fx + px * (k * 1.7 + rand(-0.5, 0.5)), lz = fz + pz * (k * 1.7 + rand(-0.5, 0.5));
            this.fx.smoke.emit({ x: lx, y: 0.5, z: lz, vx: ux * 6 + rand(-1, 1), vy: rand(1, 3), vz: uz * 6 + rand(-1, 1), life: 1.2, size: 2, size1: 4, r: 0.5, g: 0.42, b: 0.3, a: 0.5, lit: true });
            if (k % 2 === 0) this.fx.add.emit({ x: lx, y: 1.5, z: lz, vx: ux * 10, vz: uz * 10, life: 0.3, size: 2.5, size1: 1, r: col[0] * 2, g: col[1] * 2, b: col[2] * 2 });
          }
          if (i % 2 === 0) for (const k of [-2.5, 2.5]) this.damageArea(a, fx + px * k, fz + pz * k, 3, tD * 0.75, gD * 0.6, 1.2, fx - ux * 3 + px * k, fz - uz * 3 + pz * k, once, 1, 19);
          Engine.addShake(0.3);
        });
        return Math.max(2.2, n * 0.07 + 0.5);
      }
      default:
        this.damageArea(a, G.x, G.z, 7, tD * 0.7, gD * 0.5, 1);
    }
    return 0;
  }

  // ---------------- duel ----------------
  // How likely officer `e` is to take up a challenge from `a` (0..1). He weighs his arm against the
  // challenger's, how hurt each of them is, and how the day is going: a man winning with his troops has no
  // reason to stake it on one fight, the cleverer he is the less; a proud fighter (more WAR than INT) rarely
  // backs down. With no men left he has nothing to lose.
  duelWill(e, a) {
    if (e.alive === 0) return 1;
    if (this.outnumbers(e, a)) return 0;
    const edge = (e.gs.war - a.gs.war) / 10;
    const hurt = e.G.hp / e.G.maxhp - a.G.hp / a.G.maxhp;
    const field = e.alive / Math.max(1, e.start) - a.alive / Math.max(1, a.start);
    const pride = (e.gs.war - e.gs.int) / 200;
    return clamp(0.5 + edge * 0.35 + hurt * 0.6 - field * (0.15 + e.gs.int / 250) + pride, 0.05, 0.95);
  }
  // With far more men than the challenger an officer will not stake the day on one fight: he laughs at it.
  outnumbers(e, a) { return e.alive >= a.alive * 1.5 && e.alive - a.alive >= 15; }
  // An officer says a line of his own (not from the banter tables).
  sayText(side, txt) {
    const a = this.armies?.[side];
    if (!a || !this.bubbles || a.G.dead) return;
    const now = performance.now() / 1000;
    a._sayT = now;
    this._banterAt = Math.max(this._banterAt || 0, now + 3);
    for (const b of this.bubbles) b._until = 0; // he answers the player directly: whoever was speaking gives way
    this.showBubble(side, txt, now);
  }
  duelReady(side) {
    const a = this.armies[side];
    return this.mode === 'fight' && !this.dare && !this.cfg.duelOnly && !this.cfg.endure && !a.G.dead && !a.enemy.G.dead && this.time - (a.dareAt ?? -99) >= DARE_CD;
  }

  // Side `side` challenges the other officer to single combat. A human is asked; an AI officer decides for himself.
  requestDuel(side) {
    if (!this.duelReady(side)) return;
    const a = this.armies[side], e = a.enemy;
    a.dareAt = this.time;
    if (!e.ai) { this.showDare(a); return; }
    this.answerDare(a, chance(this.duelWill(e, a)));
  }

  // The answer to a challenge from side `a`. To refuse costs the refuser's men some heart.
  answerDare(a, accept) {
    const e = a.enemy;
    this.dare = null;
    this.hud.querySelector('.dare-card')?.classList.add('hidden');
    this.hud.classList.remove('daring');
    if (this.versus) vsDareOff(this);
    if (this.mode !== 'fight' || a.G.dead || e.G.dead) return;
    if (this.versus && !accept) {
      // (neither side is "you": the words name the officers)
      if (this.outnumbers(e, a)) {
        this.sayText(e.side, pick(DUEL_SCORN).replace('{n}', a.gen.name));
        this.msg(`${esc(e.gen.name)} laughs off the challenge: that army is far larger.`);
      } else {
        this.msg(`${esc(e.gen.name)} refuses the duel. Those troops waver…`);
        for (const c of e.corps) if (c.alive > 0 && !c.rout) { c.morale = Math.max(ROUT_AT + 0.07, c.morale - 0.15); c.shockT = 3; }
      }
      Audio.sfx('cancel');
      return;
    }
    if (accept) {
      this.msg(`${esc(e.gen.name)}: “I accept your challenge!”`);
      this.startDuel('challenge');
      return;
    }
    if (this.outnumbers(e, a)) {
      // the stronger army has no need of a duel: its officer mocks the challenger and his men lose nothing by it
      this.sayText(e.side, pick(DUEL_SCORN).replace('{n}', a.gen.name));
      this.msg(e.ai ? `${esc(e.gen.name)} laughs at your challenge: his army is far larger than yours.` : `You laugh off ${esc(a.gen.name)}'s challenge. Your army is far larger.`, e.ai ? 'bad' : 'good');
      Audio.sfx('cancel');
      return;
    }
    this.msg(e.ai ? `${esc(e.gen.name)} refuses the duel! Their troops waver…` : `You refuse ${esc(a.gen.name)}'s challenge. Your troops waver…`, e.ai ? 'good' : 'bad');
    for (const c of e.corps) if (c.alive > 0 && !c.rout) { c.morale = Math.max(ROUT_AT + 0.07, c.morale - 0.15); c.shockT = 3; }
    Audio.sfx('cancel');
  }

  // An enemy officer calls the player out: the battle waits for the answer.
  showDare(a) {
    const e = a.enemy, card = this.hud.querySelector('.dare-card');
    if (this.plan) this.endPlan();
    if (this.versus) {
      // the other player answers on their own side of the screen; left unanswered, it counts as refused
      this.dare = { side: a.side, until: performance.now() + VS_DARE_MS, ms: VS_DARE_MS };
      this.hud.classList.add('daring');
      vsDare(this, a, { free: this.outnumbers(e, a) });
      Audio.sfx('horn', { vol: 0.5 });
      return;
    }
    this.dare = { side: a.side };
    const odds = (x, y) => clamp(0.5 + (x.gs.war - y.gs.war) / 40 + (x.G.hp / x.G.maxhp - y.G.hp / y.G.maxhp) * 0.35, 0.1, 0.9);
    const mine = odds(e, a), word = mine >= 0.62 ? ['good', 'The duel favours you'] : mine <= 0.38 ? ['bad', 'The duel favours them'] : ['even', 'An even match'];
    card.innerHTML = `<div class="dc-por" style="background-image:url(${portrait(a.gen, a.fac, !!a.gs?.awake)})"></div>
      <div class="dc-txt"><b><span class="zh">一騎討</span> ${esc(a.gen.name)} challenges you!</b>
      <span>WAR ${Math.round(a.gs.war)} · HP ${Math.round(a.G.hp)} against your WAR ${Math.round(e.gs.war)} · HP ${Math.round(e.G.hp)}. <em class="${word[0]}">${word[1]}.</em></span>
      <small>${this.outnumbers(e, a) ? 'Your army is far larger: you can laugh this off at no cost.' : 'Refuse and your troops lose heart (morale −15).'}</small></div>
      <div class="dc-btns"><button data-d="0">Refuse<kbd>S</kbd></button><button data-d="1" class="go"><span class="zh">戰</span>Accept<kbd>F</kbd></button></div>`;
    card.classList.remove('hidden');
    this.hud.classList.add('daring');
    card.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); Audio.sfx('confirm'); this.answerDare(a, b.dataset.d === '1'); }));
    Audio.sfx('horn', { vol: 0.5 });
  }

  startDuel() {
    if (this.mode !== 'fight' || this.armies.some((a) => a.G.dead)) return;
    this.mode = 'duel';
    if (this.armies.every((x) => x.alive === 0)) this._aloneT = -1; // (the last two have met)
    const [A, Bv] = this.armies;
    const mx = clamp((A.G.x + Bv.G.x) / 2, -FX_X + 24, FX_X - 24), mz = clamp((A.G.z + Bv.G.z) / 2, -FX_Z + 28, FX_Z - 20);
    // Two riders charge past each other; otherwise the champions close in on foot.
    const mounted = !!(A.G.gm.mounted && Bv.G.gm.mounted);
    const s0 = A.G.x <= Bv.G.x ? -1 : 1;
    // mx0 is where the duel began: on foot the marks drift with the fight (the loser is driven back), but never far from it
    this.duel = { mx, mz, mx0: mx, round: 0, phase: 'walk', t: 0, choice: null, ai: null, hist: [], streak: { side: -1, n: 0 }, mounted, R: mounted ? 7 : 3.8, side: [s0, -s0], ev: [], plan: null,
      hp0: this.armies.map((a) => a.G.hp), focus: null, arcs: [null, null], fl: [null, null], hudSwap: false, mem: {}, insight: [false, false], ward: [false, false], sigUsed: 0 };
    this.armies.forEach((a) => { a.spirit = 0; });
    this.renderSpirit();
    // on the water the champions meet on planks laid between the ships, and the men watch from their decks
    if (this.naval) this.naval.duelFloor(mx, mz, this.duel.R);
    // Clear the ground: the fallen sink away, and the surviving troops fall back into two crescents of
    // onlookers on the far side of the field (the camera watches from the near side), facing the champions.
    const clear = mounted ? 17 : 14;
    this.armies.forEach((a, i) => {
      a.G.target = null;
      const sgn = this.duel.side[i];
      const live = a.units.filter((u) => !u.dead);
      // (the men in front, and any elephants behind them in rows of their own: with one herd on the side the whole
      // army stood seven to a row, five metres apart, and the back of it was off the field)
      const beasts = live.filter((u) => u.type === 'beast'), men = live.filter((u) => u.type !== 'beast');
      const wide = Math.max(8, Math.ceil(Math.sqrt(men.length) * 1.9)), gap = a.T.mount ? 2.6 : 1.8, deep = men.length ? Math.ceil(men.length / wide) * gap + 4 : 8;
      const place = (list, perRow, r0, step) => list.forEach((u, k) => {
        const row = Math.floor(k / perRow), col = k % perRow;
        const n = Math.min(perRow, list.length - row * perRow);
        const phi = 0.14 + ((col + 0.5 + (row % 2) * 0.5) / (n + 0.5)) * 1.12; // angle away from the far axis, toward this army's side
        const r = clear + r0 + row * step + rand(-0.3, 0.3);
        if (!this.naval || Math.hypot(u.x - mx, u.z - mz) < clear) {
          u.x = mx + sgn * Math.sin(phi) * r;
          u.z = mz - Math.cos(phi) * r;
          // (on the water a crescent would stand on the river: those men step back along their own decks)
          if (this.naval) this.naval.standAway(u, mx, mz, clear, a.side);
        }
        u.yaw = Math.atan2(mx - u.x, mz - u.z);
        u.y = 0; u.air = false; u.vy = 0; u.spinV = 0;
        u.target = null;
        u.moving = 0;
        u.atk = -1;
        u.hitT = 0;
      });
      place(men, wide, 1.5, gap);
      place(beasts, 7, deep, 5.3);
      for (const u of a.units) if (u.dead) { u.deadT = Math.max(u.deadT, 5.2); u.y = 0; u.air = false; }
    });
    this.proj.clear();
    this.armies.forEach((a, i) => {
      const G = a.G;
      const [hx, hz] = this.duelHome(i);
      if (Math.hypot(G.x - hx, G.z - hz) > 9) { G.x = hx + this.duel.side[i] * 3; G.z = hz + rand(-1.5, 1.5); }
      this.stillOfficer(G);
      G.back = false;
      G.y = 0; G.air = false; G.vy = 0;
    });
    Engine.grade.uniforms.uLetterbox.value = 1;
    if (!this.cfg.duelOnly) this.stamp('一騎討', 'DUEL');
    Audio.music('duel');
    Audio.sfx('gong', { vol: .84, dur: .95 });
    this.hud.classList.add('dueling');
    // the player's own bar carries a "YOU" tab for the whole duel: the bars change ends with the riders
    this.hudEls.sides[0].classList.toggle('dl-you', !this.armies[0].ai && !this.versus);
    this.renderTag();
    this.duelWatch(this.duel);
    this.signal?.('duelStart');
    // (a pair's own words first, then what either would say to this very foe, then an exchange between their natures)
    const own = [0, 1].some((i) => hasOwn(this.armies[i].gen, 'duelStart', this.moment(i), 0));
    this._talk = null;
    if (!this.converse('duel', !own)) {
      this.say(1, 'duelStart', true);
      this.soon(() => this.duel && this.say(0, 'duelStart', true), 1500);
    }
  }

  // Where side i waits between exchanges. Riders keep to their own lane so they pass right hand to right hand.
  duelHome(i) {
    const D = this.duel, s = D.side[i];
    return [D.mx + s * D.R, D.mz + (D.mounted ? s * 0.9 : 0)];
  }

  // The clip a general's weapon uses for a duel move.
  duelClip(gm, move) {
    return swingClip(gm.weaponKind || 'sword', move, gm);
  }

  duelAct(G, name, dur) {
    this._actKey = (this._actKey || 0) + 1;
    G.act = { name, dur, left: dur + 0.05, key: this._actKey };
    if (!G.gm.isRig && !/Hit|Block/.test(name)) G.atk = 0;
  }

  // Value at time t of a keyed track [[t, value, ease], …]; ease shapes the approach to that key.
  duelTrack(K, t) {
    if (!K || !K.length) return 0;
    if (t <= K[0][0]) return K[0][1];
    for (let j = 1; j < K.length; j++) {
      if (t >= K[j][0]) continue;
      const a = K[j - 1], b = K[j], e = b[2];
      let k = (t - a[0]) / Math.max(1e-4, b[0] - a[0]);
      k = e === 'in' ? k * k : e === 'acc' ? 0.5 * k + 0.5 * k * k : e === 'out' ? 1 - (1 - k) * (1 - k) : e === 'lin' ? k : k * k * (3 - 2 * k);
      return a[1] + (b[1] - a[1]) * k;
    }
    return K[K.length - 1][1];
  }

  // Scripted position of side i during an exchange (D.plan), as {x, z, yaw}. Each champion follows a track of
  // x keys laid out by duelResolve. Riders also keep to a lane, get shoved off it, and wheel round at the far end.
  duelPos(i) {
    const D = this.duel, P = D.plan, t = D.t, s = P.side[i];
    const x = this.duelTrack(P.trk[i], t);
    if (!P.mounted) return { x, z: D.mz + this.duelTrack(P.zt?.[i], t), yaw: Math.atan2(-s, 0) };
    const lane = s * 0.9, W = P.wheel[i];
    if (W && t > W.t0) {
      // wheel round in a half circle into the other lane, ending face to face again
      const k = clamp((t - W.t0) / W.dur, 0, 1), ang = k * k * (3 - 2 * k) * Math.PI;
      return { x: W.x - s * 0.9 * Math.sin(ang), z: D.mz + lane * Math.cos(ang), yaw: Math.atan2(-s * Math.cos(ang), -s * Math.sin(ang)) };
    }
    return { x, z: D.mz + lane + s * this.duelTrack(P.shove[i], t), yaw: Math.atan2(-s, 0) };
  }

  // Which side's champion stands on the left of the screen right now (riders change ends after every pass).
  duelLeft() {
    const v = this._dlV || (this._dlV = new THREE.Vector3());
    const [A, Bv] = this.armies;
    const xa = v.set(A.G.x, 1.5, A.G.z).project(this.camera).x, xb = v.set(Bv.G.x, 1.5, Bv.G.z).project(this.camera).x;
    return xa <= xb ? 0 : 1;
  }

  // The officer's body material (Han models), for a whole-body flash. Null for other models.
  duelBodyMat(gm) {
    if (gm._dlMat === undefined) {
      gm._dlMat = null;
      gm.body?.traverse((o) => { if (!gm._dlMat && o.isSkinnedMesh && o.material?.vertexColors && o.material.emissive) gm._dlMat = o.material; });
    }
    return gm._dlMat;
  }

  // Put back whatever an exchange was holding: leaning bodies, flashes and tints, raised guards.
  duelPoseReset(D) {
    if (!this.armies) return;
    this.armies.forEach((a, i) => {
      const gm = a.G.gm;
      gm.root.rotation.x = 0;
      a.G.twist = 0; a.G.turnK = 0; a.G.look = 0; a.G.aimP = null;
      this.duelBodyMat(gm)?.emissive.setRGB(0, 0, 0);
      if (D.fl[i]) { D.fl[i] = null; a.G.flashT = 0; }
      D.arcs[i]?.drop();
      D.arcs[i] = null;
    });
  }

  // Runs once a frame for as long as this duel lasts, and one last time when it is over (a kill, a retreat),
  // so nothing an exchange was holding outlives the duel.
  duelWatch(D) {
    const tick = () => {
      if (!this.armies) return;
      if (this.mode === 'duel' && this.duel === D) this.realEvents.push({ t: 0, fn: tick });
      else this.duelPoseReset(D);
    };
    this.realEvents.push({ t: 0, fn: tick });
  }

  // A brief state on one side's top bar: 'dl-win' lights it, 'dl-hit' shakes it red, 'dl-clash' jolts it.
  duelHudFx(i, cls) {
    const s = this.hudEls?.sides[i];
    if (!s) return;
    s.classList.remove('dl-win', 'dl-hit', 'dl-clash');
    void s.offsetWidth;
    s.classList.add(cls);
  }

  // The strike banner. A clean blow reads "attacker ▶▶▶ victim −damage", written the way the blow travels on
  // screen (mirrored when the attacker is on the right). o: { w, l, dmg, label, sub, fatal } for a blow,
  // { clash: [damage to side 0, damage to side 1] } for a clash.
  duelBanner(o) {
    if (!this.hud) return;
    let b = this._dlBan;
    if (!b || b.parentNode !== this.hud) { b = this._dlBan = el('div', 'dl-strike'); this.hud.appendChild(b); }
    const left = this.duelLeft();
    const who = (a, cls) => `<span class="ds-who ${cls}" style="--fc:${a.fac.color2 || '#fff'}">${a.gen.zh ? `<b>${esc(a.gen.zh)}</b>` : ''}<small>${esc(a.gen.name)}</small></span>`;
    const chev = '<span class="ds-arrow"><i></i><i></i><i></i></span>';
    let html, cls;
    if (o.clash) {
      const L = this.armies[left], Rt = this.armies[1 - left];
      html = `<div class="ds-row">${who(L, 'cl')}<em class="ds-dmg">−${o.clash[left]}</em><span class="ds-x">鬥</span><em class="ds-dmg">−${o.clash[1 - left]}</em>${who(Rt, 'cl')}</div><div class="ds-sub">${o.sub || 'CLASH · both are cut'}</div>`;
      cls = 'clash';
    } else {
      const parts = [who(this.armies[o.w], 'at'), chev, who(this.armies[o.l], 'vi'), `<em class="ds-dmg">−${o.dmg}</em>`];
      const ltr = left === o.w;
      html = `<div class="ds-row">${(ltr ? parts : parts.reverse()).join('')}</div><div class="ds-sub">${o.sub}</div>`;
      cls = (ltr ? 'ltr' : 'rtl') + (o.fatal ? ' fatal' : '');
      b.style.setProperty('--fc', this.armies[o.w].fac.color2 || '#ffd77a');
    }
    b.className = 'dl-strike';
    b.innerHTML = html;
    void b.offsetWidth;
    b.className = 'dl-strike show ' + cls;
    this._quietUntil = Math.max(this._quietUntil || 0, performance.now() / 1000 + (o.fatal ? 2.2 : 1.5));
  }

  updateDuel(dt, rawDt) {
    const D = this.duel;
    const [A, Bv] = this.armies;
    D.t += dt;
    for (const a of this.armies) {
      // the onlookers roar when their champion wins an exchange
      if (a.cheerT > 0) a.cheerT -= dt;
      for (const u of a.units) {
        if (u.dead) { u.deadT += dt; if (u.deadT > 7) u.hidden = true; continue; }
        u.moving = 0;
        u.yaw = angleLerp(u.yaw, Math.atan2(D.mx - u.x, D.mz - u.z), dt * 3);
        u.cheer = a.cheerT > 0 && u.idx % 4 !== 0;
        u.cheerT = (u.cheerT || 0) + dt;
        if (u.atk >= 0) { u.atk += dt; if (u.atk >= 1) u.atk = -1; }
      }
    }
    // the exchange's timed beats (swings, impacts)
    if (D.ev.length) {
      const due = D.ev.filter((e) => D.t >= e.t).sort((p, q) => p.t - q.t);
      D.ev = D.ev.filter((e) => D.t < e.t);
      for (const e of due) { e.fn(); if (this.duel !== D) return; }
    }
    let arrived = true;
    const show = D.phase === 'show' && D.plan, _white = this._dlWhite || (this._dlWhite = new THREE.Color(1.6, 1.5, 1.4));
    this.armies.forEach((a, i) => {
      const G = a.G;
      if (G.atk >= 0) { G.atk += dt / 0.5; if (G.atk >= 1) G.atk = -1; }
      if (G.air) {
        G.vy -= 26 * dt;
        G.y += G.vy * dt;
        if (G.y <= 0) { G.y = 0; G.air = false; G.vy = 0; this.fx.dust(G.x, G.z, 3, undefined, 1); Engine.addShake(0.15); }
      }
      if (G.dead) { G.deadT += dt; G.moving = 0; G.back = false; return; }
      let p;
      if (show) p = this.duelPos(i);
      else {
        const [hx, hz] = this.duelHome(i);
        const dx = hx - G.x, dz = hz - G.z, d = Math.hypot(dx, dz);
        if (d > 0.15) {
          arrived = false;
          const st = Math.min(G.speed * 0.9 * dt, d);
          p = { x: G.x + (dx / d) * st, z: G.z + (dz / d) * st, yaw: d > 1.2 ? Math.atan2(dx, dz) : Math.atan2(-D.side[i], 0) };
        } else p = { x: G.x, z: G.z, yaw: Math.atan2(-D.side[i], 0) };
      }
      const dx = p.x - G.x, dz = p.z - G.z, dist = Math.hypot(dx, dz);
      G.x = p.x;
      G.z = p.z;
      G.yaw = angleLerp(G.yaw, p.yaw, Math.min(1, dt * 12));
      const v = dist / Math.max(dt, 1e-3);
      const top = G.gm.mounted ? 10 : 6;
      G.moving = v > 0.25 ? clamp(v / top, 0.15, 1) : 0;
      G.back = G.moving > 0 && dx * Math.sin(G.yaw) + dz * Math.cos(G.yaw) < 0;
      G.walk += dist * 2;
      // thrown back by a blow, or leaning into one: the whole figure tips (a struck rider's horse rears)
      let lean = 0;
      if (show) for (const L of D.plan.lean[i]) {
        const u = D.t - L.t0;
        if (u < 0) continue;
        const kin = Math.min(1, u / 0.07), kout = clamp((u - L.hold) / L.out, 0, 1);
        lean += L.a * (1 - (1 - kin) * (1 - kin)) * (1 - kout * kout * (3 - 2 * kout)) * (1 + 0.3 * Math.sin(u * 20) * Math.exp(-u * 6));
      }
      const rot = G.gm.root.rotation;
      if (rot.order !== 'YXZ') rot.order = 'YXZ';
      rot.x = lean;
      // the upper body turns to follow the foe through a pass (and over the shoulder once past him)
      let tw = 0, tk = 0, look = 0, aim = null;
      if (show && D.plan.aim) {
        const k = this.duelTrack(D.plan.aim[i], D.t);
        tk = D.plan.turn ? this.duelTrack(D.plan.turn[i], D.t) : 0;
        if (k > 0.001 || tk > 0.001) {
          const F = this.armies[1 - i].G;
          let rel = Math.atan2(F.x - G.x, F.z - G.z) - G.yaw;
          rel = Math.atan2(Math.sin(rel), Math.cos(rel));
          // dead behind, keep turning the way he already turns rather than flip to the other shoulder
          if (Math.abs(rel) > 2.6 && G.twist && Math.sign(rel) !== Math.sign(G.twist)) rel = Math.sign(G.twist) * (2 * Math.PI - Math.abs(rel));
          // a pole arm in the riding thrust lies off to the right of his chest's line: he turns that much further
          // so its point, not his chest, finds the foe (tools/duel-pose-check.mjs measures it)
          // (more for a thrust at the foe ahead, whose line runs across the lane, than for a cut beside him or the thrust back)
          const ahead = (1 - tk) * (1 - smoothstep(0.9, 1.4, Math.abs(rel)));
          const lim = 2.5 + 0.45 * tk, bias = weaponFam(G.gm.weaponKind || 'sword') === 'pole' ? -0.35 - 0.35 * ahead : 0;
          tw = k * clamp(rel + bias, -lim, lim);
          look = tk * clamp(rel - tw, -1.1, 1.1);
          // a thrust at the foe ahead is steered onto him by the rig itself, which measures where the clip holds the
          // weapon (CharRig.aimError); a cut beside him swings across and is left alone, and the thrust back keeps the
          // turn above (it swings round too fast for the rig to follow)
          const thrusting = G.gm.mounted && Math.abs(rel) < 1.1 && tk < 0.3;
          const fp = thrusting ? (F.gm.bones?.chest || F.gm.root).getWorldPosition(_aimV) : null;
          aim = thrusting ? { x: fp.x, z: fp.z, k: k * (1 - smoothstep(0.9, 1.1, Math.abs(rel))) } : null;
        }
      }
      G.aimP = aim;
      const kt = Math.min(1, dt * (16 + 12 * tk));
      G.twist = (G.twist || 0) + (tw - (G.twist || 0)) * kt;
      G.turnK = (G.turnK || 0) + (tk - (G.turnK || 0)) * kt;
      G.look = (G.look || 0) + (look - (G.look || 0)) * kt;
      if (Math.abs(G.twist) < 1e-3) G.twist = 0;
      if (G.turnK < 1e-3) G.turnK = 0;
      if (Math.abs(G.look) < 1e-3) G.look = 0;
      // a raised guard goes where its holder goes
      const arc = D.arcs[i];
      if (arc?.obj) arc.obj.position.set(G.x - D.side[i] * 0.35, (G.gm.beast ? 4.26 : G.gm.mounted ? 2.6 : 1.4) + (G.y || 0), G.z);
      // the flash of a blow: a strong rim and, for whoever was struck, the whole body going red
      const F = D.fl[i];
      if (F) {
        F.t += dt;
        const e = 1 - F.t / F.dur, bm = this.duelBodyMat(G.gm);
        if (e <= 0) { D.fl[i] = null; G.flashT = 0; bm?.emissive.setRGB(0, 0, 0); }
        else {
          G.flashCol = F.col;
          G.flashT = (F.k * e * e) / 2.5 + dt;
          if (bm) {
            bm.emissive.set(F.col);
            if (F.hot && F.t < 0.05) bm.emissive.lerp(_white, 1 - F.t / 0.05);
            bm.emissive.multiplyScalar((F.tint || 0) * e * e);
          }
        }
      }
      if (show) {
        // the aggressor's rush leaves a trail in their colour; a champion driven back skids up dust
        const T = D.plan.trail[i];
        if (T && D.t >= T.t0 && D.t <= T.t1 && dt > 0) {
          const hy = G.gm.mounted ? 2.2 : 0.9;
          for (let n = 0; n < 3; n++) this.fx.glowTrail(G.x - dx * n * 0.33, hy + rand(-0.5, 0.9) + (G.y || 0), G.z, T.col, 0.8);
        }
        for (const S of D.plan.skid[i]) if (D.t >= S.t0 && D.t <= S.t1 && !G.air && Math.random() < dt * 22) this.fx.dust(G.x, G.z, 1, undefined, 0.75);
      }
    });
    if (D.phase === 'walk' && ((arrived && D.t > 0.6) || D.t > 3)) this.duelBeginChoose();
    if (D.phase === 'choose' && this.versus) {
      // both players choose, each on their own pad; neither choice shows until both are in (or the time is up:
      // a player who has not chosen guards)
      const lim = VS_DUEL_T, P = D.vsPick;
      const half = Math.ceil((lim - D.t) * 2);
      if (half <= 3 && half !== D._tk && !(P[0] && P[1])) { D._tk = half; Audio.sfx('tick', { vol: 0.55, rate: 1 + (3 - half) * 0.07 }); }
      if ((P[0] && P[1]) || D.t > lim) {
        D.foeMove = P[1] || 'guard';
        vsDuelPads(this, false);
        this.duelResolve(P[0] || 'guard');
      }
    } else if (D.phase === 'choose') {
      const lim = 4;
      this.hudEls.duel.querySelector('.dl-timer i').style.transform = `scaleX(${1 - D.t / lim})`;
      const half = Math.ceil((lim - D.t) * 2); // wood-block ticks through the last second and a half
      if (half <= 3 && half !== D._tk && !A.ai && !D.choice) { D._tk = half; Audio.sfx('tick', { vol: 0.55, rate: 1 + (3 - half) * 0.07 }); }
      if (A.ai && D.t > 0.9) D.choice = D.myAuto;
      if (D.choice || D.t > lim) this.duelResolve(D.choice || 'guard');
    }
    // the reveal holds through a short stand-off and the approach, then clears for the banner and call-outs at first contact
    if (this._revealUp && D.phase === 'show' && D.t > D.plan.clr - 0.08) {
      this._revealUp = false;
      this.hud.querySelector('.dl-reveal')?.classList.remove('show');
      this._quietUntil = Math.max(this._quietUntil || 0, performance.now() / 1000 + 0.4); // no bubble slips in before the call-outs
    }
    if (D.phase === 'show' && D.t > D.plan.end) {
      if (A.G.dead || Bv.G.dead) return;
      // Versus: two players who never choose (or who only guard) would stand there for good, with the battle's
      // clock stopped. After three such rounds the duel is called off and the battle goes on.
      if (this.versus && D.idle >= VS_DUEL_IDLE) {
        this.leaveDuel();
        this.msg('Neither gives an opening. The duel is called off.');
        return;
      }
      if (D.plan.swap) D.side = D.side.map((s) => -s);
      if (D.plan.mxNext !== null) D.mx = D.plan.mxNext;
      D.plan = null;
      D.round++;
      // a tag partner may have changed who is on horseback: re-form at the new distance first
      const mounted = !!(A.G.gm.mounted && Bv.G.gm.mounted);
      if (mounted !== D.mounted) {
        D.mounted = mounted;
        D.R = mounted ? 7 : 3.8;
        D.phase = 'walk';
        D.t = 0;
        return;
      }
      this.duelBeginChoose();
    }
    // The top bars follow the champions: after riders change ends, the left bar is still the fighter on the left.
    // (Not in Versus: each player's bar stays on their own side of the device, above their own pad.)
    if (D.phase !== 'show') {
      const sw = !this.versus && this.duelLeft() === 1;
      if (sw !== D.hudSwap) {
        D.hudSwap = sw;
        this.hud.classList.toggle('dl-swap', sw);
        this.hud.classList.remove('dl-swapped');
        void this.hud.offsetWidth;
        this.hud.classList.add('dl-swapped');
      }
    }
    void rawDt;
  }

  duelChoose(m, side = 0) {
    if (this.mode !== 'duel' || this.duel.phase !== 'choose' || this.armies[0].ai) return;
    if (this.versus) {
      // one choice each, kept to itself: the same sound whatever was chosen, and no going back on it
      const D = this.duel;
      if (!MOVE[m] || D.vsPick[side] || D.insight[side]) return;
      if (m === 'sig' && (this.armies[side].spirit || 0) < SPIRIT_MAX) return;
      D.vsPick[side] = m;
      Audio.sfx('select', { vol: .76, pan: side ? 0.4 : -0.4 });
      vsDuelPads(this, true);
      return;
    }
    if (side) return;
    if (m === 'sig' && (this.armies[0].spirit || 0) < SPIRIT_MAX) return;
    this.duel.choice = m;
    Audio.sfx(m === 'sig' ? 'dDraw' : 'select', { vol: .76 });
  }

  // Fighting spirit (氣): pips under each officer's health bar, and the player's signature button, lit when full.
  renderSpirit() {
    const e = this.hudEls;
    if (!e || !this.armies) return;
    this.armies.forEach((a, i) => {
      const box = e.sides[i]?.querySelector('.dl-sp');
      if (!box) return;
      const n = Math.min(SPIRIT_MAX, a.spirit || 0), full = n >= SPIRIT_MAX;
      const html = `<b class="zh">氣</b>${Array.from({ length: SPIRIT_MAX }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}${full ? '<em>READY</em>' : ''}`;
      if (box._h !== html) { box._h = html; box.innerHTML = html; box.classList.toggle('full', full); }
    });
    const b = e.duel.querySelector('.dl-btns .sig');
    if (!b) return;
    const A = this.armies[0], sg = signatureOf(A.gen), ready = (A.spirit || 0) >= SPIRIT_MAX;
    b.disabled = !ready;
    if (ready && !this._spiritSignalled) { this._spiritSignalled = true; this.signal?.('spiritReady'); }
    b.classList.toggle('ready', ready);
    const zh = b.querySelector('.zh');
    zh.textContent = sg.zh;
    zh.className = 'zh n' + Math.min(5, [...sg.zh].length);
    b.querySelector('b').textContent = ready ? sg.en : 'Signature';
    b.querySelector('small').innerHTML = ready ? `beats ${handHTML('strike')} Strike, ${handHTML('break')} Break` : `Spirit ${Math.min(SPIRIT_MAX, A.spirit || 0)} of ${SPIRIT_MAX}`;
    b.title = `${sg.en}: ${sg.line}`;
  }

  // Start of a round: the enemy commits to a move now, and your officer's INT decides how well you read it.
  duelBeginChoose() {
    const D = this.duel, [A, Bv] = this.armies;
    D.phase = 'choose';
    D.t = 0;
    D.choice = null;
    D._tk = 0;
    if (this.versus) {
      // two players: nobody's move is chosen for them and nobody is told the other's
      D.foeMove = null;
      // (a side led by the computer chooses for itself, and one with insight needs no choice: its officer reads the other's)
      D.vsPick = this.armies.map((a, i) => (D.insight[i] ? 'guard' : a.ai ? this.duelAI(a, a.enemy, D) : null));
      D.lim = VS_DUEL_T;
      this.renderSpirit();
      vsDuelPads(this, true); // (each player's moves on their own pad, and the question between them: js/versus.js)
      return;
    }
    D.foeMove = this.duelAI(Bv, A, D);
    D.myAuto = A.ai ? this.duelAI(A, Bv, D) : null;
    // a signature move of insight lets the player read this exchange for certain
    D.tellP = D.insight[0] ? 1 : scoutAccuracy(A.gs.int, Bv.gs.int);
    // right with probability tellP, otherwise one of the other moves the foe could make
    const could = (Bv.spirit || 0) >= SPIRIT_MAX ? [...BASIC, 'sig'] : BASIC;
    D.tell = Math.random() < D.tellP ? D.foeMove : pick(could.filter((m) => m !== D.foeMove));
    const box = this.hudEls.duel;
    box.classList.remove('hidden');
    box.classList.toggle('watch', !!A.ai);
    box.querySelector('.dl-q').textContent = A.ai ? 'Watching the duel…' : `Round ${D.round + 1}: choose your move`;
    const st = duelStyle(Bv.gen);
    const last = D.hist.slice(-4).map((h) => MOVE[h.b].zh).join(' ');
    const lead = A.G.hp / A.G.maxhp - Bv.G.hp / Bv.G.maxhp;
    const edge = Math.abs(lead) > 0.18 ? ` · <em>${esc((lead > 0 ? A : Bv).gen.name)} has the upper hand</em>` : '';
    const n = esc(Bv.gen.name);
    const foeSig = (Bv.spirit || 0) >= SPIRIT_MAX ? ` · <em>${n}'s spirit is full: ${esc(signatureOf(Bv.gen).en)} (Guard blunts it)</em>` : '';
    box.querySelector('.dl-read').innerHTML = A.ai ? '' : `<div class="tell"><b>${D.tell === 'sig' ? esc(signatureOf(Bv.gen).zh) : `${MOVE[D.tell].zh}${handHTML(D.tell)}`}</b><span>${MOVE[D.tell].tell(n)}</span></div>
      <div class="rp">${D.insight[0] ? '<em>Insight: you read them for certain</em>' : `<b>${Math.round(D.tellP * 100)}%</b> sure`}</div>
      <div class="sty"><b>${st.zh}</b> ${st.name}: ${st.note}${last ? ` <span>· last: ${last}</span>` : ''}${D.streak.n > 1 ? ` · <em>${esc(this.armies[D.streak.side].gen.name)} on a ${D.streak.n}-win combo</em>` : ''}${edge}${foeSig}</div>`;
    this.renderTag();
    this.renderSpirit();
    if (Math.random() < 0.55) setTimeout(() => this.duel === D && D.phase === 'choose' && this.say(Math.random() < 0.6 ? 1 : 0, 'duelTaunt'), 400);
  }

  // Duel AI (js/duel.js duelAI): the officer's style sets the base odds, clever officers counter the move you use
  // most, a full spirit may be spent on the signature move. `read`: the other side's move, known for certain.
  duelAI(me, foe, D, read = null) {
    const i = me.side;
    return duelPick(duelStyle(me.gen), { int: me.gen.int, hp: me.G.hp / me.G.maxhp, spirit: me.spirit || 0, foeHist: D.hist.map((h) => (i === 0 ? h.b : h.a)), insight: read }, { spirit: foe.spirit || 0 });
  }

  // The big reveal of both moves: who picked what, and who has the advantage. Each card sits on the side of
  // the screen its champion stands on, and the chevrons run from the winner's move to the loser's: the same
  // way the blow is about to travel across the field. A signature move shows its own name.
  duelReveal(pc, ec, O) {
    const R = this.hud?.querySelector('.dl-reveal');
    if (!R) return;
    // the first exchange has the screen: the title of the duel, if a quick player leaves it up, goes
    clearTimeout(this._stampT);
    this.hudEls.stamp.className = 'bh-stamp';
    const arm = this.armies, mv = [pc, ec], w = O.w;
    const li = this.duelLeft(), ri = 1 - li;
    const zh = (i) => (mv[i] === 'sig' ? esc(signatureOf(arm[i].gen).zh) : `${MOVE[mv[i]].zh}${handHTML(mv[i])}`);
    const n = (i) => (mv[i] === 'sig' ? [...signatureOf(arm[i].gen).zh].length : 1);
    const side = (i) => `<div class="rv ${w < 0 ? 'even' : w === i ? 'win' : 'lose'}${mv[i] === 'sig' ? ' sig' : ''}" style="--fc:${arm[i].fac.color2 || '#fff'}"><span class="who">${esc(arm[i].gen.name)}</span><b class="n${n(i)}">${zh(i)}</b><i>${MOVE[mv[i]].en}</i></div>`;
    const top = w >= 0 ? arm[w] : null;
    // (scissors, paper, stone needs no words: only a signature move, whose rule is the game's own, says why)
    const why = O.kind === 'weathered' ? 'Guard holds some back' : O.kind === 'sig' ? `${MOVE.sig.en} beats ${handHTML(mv[1 - w])} ${MOVE[mv[1 - w]].en}` : '';
    const mid = w < 0 ? `<div class="rv-mid"><b>=</b><small>${O.kind === 'sigClash' ? 'SPIRIT AGAINST SPIRIT' : 'EVEN'}</small></div>`
      : `<div class="rv-mid ${w === li ? 'ltr' : 'rtl'}"><span class="ds-arrow"><i></i><i></i><i></i></span>${why ? `<small>${why}</small>` : ''}</div>`;
    const res = O.kind === 'sig' || O.kind === 'weathered' ? `${esc(top.gen.name)} unleashes ${esc(signatureOf(top.gen).en)}!`
      : O.kind === 'sigClash' ? 'Two signature moves collide!'
        : top ? `${esc(top.gen.name)} has the advantage!` : pc === 'guard' ? 'Both hold back. No blow struck' : 'Blades meet. Clash!';
    R.innerHTML = `<div class="rv-row">${side(li)}${mid}${side(ri)}</div>
      <div class="rv-res" style="--fc:${top ? top.fac.color2 || '#fff' : '#fff'}">${res}</div>`;
    R.classList.remove('show', 'mini');
    void R.offsetWidth;
    R.classList.add('show');
    this._revealUp = true;
    // a speech bubble still up from the stand-off gives way to the reveal
    for (const b of this.bubbles || []) b._until = 0;
  }

  // The signature move's card: the officer's portrait, the move's name and the deed it is named for.
  sigCard(army, sg) {
    if (!this.hud) return;
    const c = el('div', 'cutin sig ' + (this.duelLeft() === army.side ? 'l' : 'r'));
    c.style.setProperty('--fc', sg.col || army.fac.color);
    c.innerHTML = `<div class="ci-band"></div><div class="ci-por"></div>
      <div class="ci-txt"><div class="zh">${esc(sg.zh)}</div><div class="en">${esc(sg.en)}</div><div class="who">${esc(army.gen.name)}</div><div class="ci-line">${esc(sg.line)}</div></div>`;
    this.hud.appendChild(c);
    battleBust(army.gen, c.querySelector('.ci-por'), c.classList.contains('l'), !!army.gs?.awake);
    this._quietUntil = Math.max(this._quietUntil || 0, performance.now() / 1000 + 1.6);
    setTimeout(() => c.classList.add('out'), 1150);
    setTimeout(() => c.remove(), 1650);
  }

  // The combo counter: "3 HITS" and the running total, on the striker's side of the screen.
  comboCount(w, n, total) {
    if (!this.hud) return;
    let c = this._dlCombo;
    if (!c || c.parentNode !== this.hud) { c = this._dlCombo = el('div', 'dl-combo'); this.hud.appendChild(c); }
    c.style.setProperty('--fc', this.armies[w].fac.color2 || '#ffd77a');
    c.innerHTML = `<b>${n}</b><span>${n > 1 ? 'HITS' : 'HIT'}</span><em>−${Math.round(total)}</em>`;
    c.className = 'dl-combo';
    void c.offsetWidth;
    c.className = 'dl-combo show ' + (this.duelLeft() === w ? 'l' : 'r') + (n >= 4 ? ' big' : '');
    clearTimeout(this._dlComboT);
    this._dlComboT = setTimeout(() => c.classList.remove('show'), 1500);
  }

  // One exchange. The outcome and the damage are settled here, then played out as a sequence on the duel
  // clock: the loser's move is seen to fail first, then the winner's blow lands as a beat of its own, with
  // one aggressor travelling into a planted victim. Everything about a blow points the same way: the trail
  // of the rush, the streak and chevrons on the ground, the sparks, the knock-back, the banner's arrows.
  // A run of wins becomes a combo string (quick cuts, then the heavy blow); a full spirit can be spent on a
  // signature move; and each kind of exchange has a few choreographies, so the same outcome rarely looks alike.
  duelResolve(pc) {
    const D = this.duel;
    const [A, Bv] = this.armies;
    let ec = D.foeMove || this.duelAI(Bv, A, D);
    // insight (a signature move's effect): that side reads this exchange for certain
    if (D.insight[1]) ec = this.duelAI(Bv, A, D, pc);
    if (D.insight[0] && (A.ai || this.versus)) pc = this.duelAI(A, Bv, D, ec);
    D.insight = [false, false];
    // a signature move needs a full spirit (the AI and the button both check; this is the last word)
    if (pc === 'sig' && (A.spirit || 0) < SPIRIT_MAX) pc = 'strike';
    if (ec === 'sig' && (Bv.spirit || 0) < SPIRIT_MAX) ec = 'strike';
    D.hist.push({ a: pc, b: ec });
    D.idle = pc === 'guard' && ec === 'guard' ? (D.idle || 0) + 1 : 0; // (rounds running in which nobody struck)
    const O = duelOutcome(pc, ec), wSide = O.w;
    this.duelReveal(pc, ec, O);
    // consecutive wins build a combo: longer strings that hit harder
    if (O.kind === 'win' || O.kind === 'sig') D.streak = D.streak.side === wSide ? { side: wSide, n: D.streak.n + 1 } : { side: wSide, n: 1 };
    else D.streak = { side: -1, n: 0 };
    const combo = comboMult(D.streak.n);
    D.phase = 'show';
    D.t = -0.55; // a beat of stand-off while both moves are revealed
    this.hudEls.duel.classList.add('hidden');
    // duels are short and decisive: a clean blow takes roughly a fifth of a champion's life
    const dmgOf = (att, def, mul) => 2.1 * (14 + att.gs.war * 0.9 + att.gs.lv * 2 - def.gs.war * 0.25) * mul * rand(0.9, 1.15);
    const arm = [A, Bv], mv = [pc, ec], S = [...D.side], M = D.mounted, R = D.R;
    const P = { mounted: M, side: S, clr: 0, end: 0, swap: false, mxNext: null, trk: [[], []], zt: [[], []], shove: [[], []], wheel: [null, null], lean: [[], []], trail: [null, null], skid: [[], []], aim: [[], []], turn: [[], []] };
    P.lead = O.kind === 'win' || O.kind === 'sig' || O.kind === 'weathered' ? S[wSide] || 0 : 0;
    D.plan = P;
    D.ev = [];
    D.focus = null;
    for (let i = 0; i < 2; i++) { D.arcs[i]?.drop(); D.arcs[i] = null; }
    const at = (t, fn) => D.ev.push({ t, fn });
    const X = (i, u) => D.mx + S[i] * (R - u); // where side i stands after advancing u from its mark
    const key = (i, t, u, e) => P.trk[i].push([t, X(i, u), e]);
    const zkey = (i, t, dz, e) => { if (!M) P.zt[i].push([t, dz, e]); }; // on foot: a step to the side
    const colOf = (a) => a.fac.color2 || '#ffd77a';
    const rgb = (a) => { const c = new THREE.Color(colOf(a)); return [c.r, c.g, c.b]; };
    const chest = (G) => (G.gm.beast ? 4.36 : G.gm.mounted ? 2.7 : 1.5) + (G.y || 0);
    const act = (i, t, name, dur) => at(t, () => { if (!arm[i].G.dead) this.duelAct(arm[i].G, name, dur); });
    const swing = (i, t, move, dur) => at(t, () => { if (!arm[i].G.dead) this.duelAct(arm[i].G, this.duelClip(arm[i].G.gm, move), dur); });
    const slow = (steps) => { for (const [t, v] of steps) this.realEvents.push({ t, fn: () => { if (this.mode === 'duel' && this.duel === D) Engine.timeScale = v; } }); };
    // spirit changes are shown when the blow lands; `ward` halves the next blow its holder takes
    const spirit = (i, v) => { arm[i].spirit = clamp(v, 0, SPIRIT_MAX); };
    const warded = (l, dmg) => { if (!D.ward[l]) return dmg; D.ward[l] = false; at(0.05, () => this.callout(arm[l].G, '護', 'WARDED', '#cfe6ff', 'even', null, 900)); return dmg * 0.5; };
    // a guard is shown as an arc of light held out in front, raised during the stand-off
    const guard = (i, until) => {
      act(i, -0.42, 'Melee_Block', 0.3);
      act(i, -0.12, 'Melee_Blocking', until + 0.12);
      at(-0.4, () => { const G = arm[i].G; D.arcs[i] = this.fx.guardArc(G.x - S[i] * 0.35, chest(G) - 0.1, G.z, -S[i], colOf(arm[i]), G.gm.mounted ? 1.5 : 1.3); Audio.sfx('brace', { vol: .8, pan: S[i] * .36 }); });
    };
    // the aggressor's rush: a trail in their colour from t0 until the blow lands
    const rush = (i, t0, t1, col) => { P.trail[i] = { t0, t1, col: col || rgb(arm[i]) }; at(t0, () => {
      if (M) Audio.sfx('gallop', { vol: .58, pan: S[i] * .31, rate: 1.22, dur: .72 });
      Audio.sfx('duelDash', { vol: .76, pan: S[i] * .27 });
    }); };
    // riders wheel round at the far end to face each other again from the other side
    const wheel = (i, t0, dur) => { P.wheel[i] = { t0, dur, x: X(i, 2 * R) }; return t0 + dur; };
    // on foot the champions re-form where the exchange left them, so a beaten fighter is driven back across the field
    const regroup = (tr, dur) => {
      const last = (i) => P.trk[i][P.trk[i].length - 1][1];
      const mid = clamp((last(0) + last(1)) / 2, D.mx0 - 5, D.mx0 + 5);
      P.mxNext = mid;
      for (let i = 0; i < 2; i++) {
        P.trk[i].push([tr, last(i)], [tr + dur, mid + S[i] * R]);
        if (P.zt[i].length) P.zt[i].push([tr, this.duelTrack(P.zt[i], tr)], [tr + dur, 0]);
      }
      P.end = tr + dur + 0.05;
    };

    // ---- a clean blow by side w on side l: one direction for everything ----
    const CALL = { strike: ['斬', 'CLEAN HIT!'], break: ['崩', 'GUARD BREAK!'], guard: ['返', 'COUNTER!'], sig: ['氣', 'SIGNATURE!'] };
    // o: { call: [zh, en] (the words for this blow), hits (blows in the string), total (their damage), after () }
    const hit = (w, l, dmg, label, from, o = {}) => {
      const win = arm[w], lose = arm[l], WG = win.G, LG = lose.G;
      if (LG.dead || WG.dead) return;
      const call = o.call || CALL[label];
      const fatal = LG.hp - dmg <= 0;
      // a blow that ends the duel outright (not a tag partner stepping in, nor a scripted retreat)
      const ends = fatal && this.cfg.retreatAt?.side !== l && !(lose.tag && lose.tag.some((t, k) => k !== lose.tagIdx && !t.out));
      wound(LG, dmg);
      LG.hitT = 1;
      const big = label === 'break' || label === 'sig';
      // the way the blow travels along the field (a rider who has passed the foe strikes back the other way)
      const dir = o.dir ?? -S[w];
      const behind = !!o.tech && dir === -S[l]; // struck from behind: pitched forward, not thrown back
      const wc = o.col || colOf(win), col = new THREE.Color(wc);
      const hy = chest(LG), lx = LG.x, lz = LG.z;
      // the path of the blow: a streak in the winner's colour from where the rush began up to their back (drawn
      // behind them, so they stand clear of it), and chevrons on the ground running on to the victim
      const tail = lx - dir * clamp(Math.abs(lx - from), 3.2, 7.5), zb = WG.z - 0.7;
      const hx = WG.x - dir * 0.9;
      if (o.tech) this.duelTechFx(o.tech, WG, LG, wc, true); // a riding blow draws its own line
      else {
        this.fx.streak(tail, chest(WG), zb, hx, chest(WG), zb, col.clone().multiplyScalar(1.25), 1.2, 0.5);
        this.fx.streak(tail, chest(WG), zb, hx, chest(WG), zb, new THREE.Color('#ffffff'), 0.3, 0.36);
        this.fx.arrowTrail(tail, lz + 0.9, lx + dir * 1.4, lz + 0.9, col.clone().multiplyScalar(1.4), 2.6, 1.0);
        // the cut, and everything it throws off flying away from the attacker
        this.fx.slash(lx - dir * 0.2, hy + 0.2, lz, WG.yaw, label === 'sig' ? 2.1 : 1.5, col.clone().multiplyScalar(1.7), Math.PI * 1.0, 0.32, label === 'break' ? Math.PI / 2 : label === 'guard' ? 0.9 : label === 'sig' ? 1.2 : 0.25);
      }
      if (big) {
        this.fx.ring(lx, lz, 0.5, label === 'sig' ? 5.5 : 4, wc, 0.5, 0.2, 1.2);
        this.fx.dust(lx, lz, 4, undefined, 1.1);
        if (label === 'break') Audio.sfx('duelBreak');
      }
      this.fx.flash(lx - dir * 0.5, hy, lz, [1, 0.95, 0.8], fatal ? 2.4 : 1.6, 0.022);
      this.fx.burst(lx, hy, lz, dir, 0, fatal ? 60 : 38, [1, 0.85, 0.5], 16, 0.42);
      this.fx.burst(lx, hy, lz, dir, 0, 18, [1, 0.2, 0.1], 10, 0.6);
      this.fx.spray(lx, hy, lz, dir, 0, fatal ? 22 : 12, 8);
      this.fx.ring(lx, lz, 0.3, 2.4, 0xffffff, 0.3, 0.2, 0.8);
      // the victim: knocked off balance and back, the whole body flashing red; the winner drives through
      if (!LG.gm.mounted) { LG.air = true; LG.vx = LG.vz = 0; LG.vy = fatal ? 7.2 : big ? 6 : 4.6; LG.y = Math.max(LG.y || 0, 0.05); }
      this.duelAct(LG, pick(HIT_CLIPS), 0.75);
      D.fl[l] = { col: '#ff2414', t: 0, dur: 0.45, k: 7, tint: 0.6, hot: true };
      D.fl[w] = { col: '#ffd36a', t: 0, dur: 0.3, k: 1.2, tint: 0 };
      P.lean[l].push({ t0: D.t, a: LG.gm.mounted ? (behind ? 0.26 : -0.3) : -0.42, hold: 0.5, out: 0.3 });
      if (!WG.gm.mounted) P.lean[w].push({ t0: D.t, a: 0.17, hold: 0.32, out: 0.3 });
      P.skid[l].push({ t0: D.t + 0.05, t1: D.t + 0.5 });
      D.focus = { a: w, v: l, dir, until: Engine.time + (ends ? 1.9 : 1.05) };
      Engine.flashNow(wc, fatal ? 0.26 : label === 'sig' ? 0.18 : 0.09);
      Engine.addShake(fatal ? 1.1 : big ? 0.85 : 0.6);
      Engine.punch(fatal ? 0.09 : big ? 0.06 : 0.04);
      if (fatal) Engine.haptic([30, 40, 60]);
      // Resolve the sound from the actual outcome, on the same beat as the damage.
      const guarded = O.kind === 'weathered', pan = S[l] * .31;
      const contact = guarded ? 'duelGuard' : o.sfx || (label === 'break' ? 'dChop' : label === 'sig' ? 'dSweep' : 'duelHit');
      Audio.sfx(contact, { pan, vol: big ? .93 : 1, rate: guarded ? .86 : 1 });
      if (ends || (big && !guarded)) Audio.sfx('finishingHit', { vol: ends ? .98 : .75, pan: pan * .52 });
      else Audio.sfx('hide', { vol: guarded ? .37 : .53, rate: guarded ? 1.22 : 1.08 });
      if (ends) Audio.sfx('boom', { vol: .43 });
      // text and HUD: the banner's arrows run the way the blow went; the winner's bar lights, the loser's shakes
      const n = Math.round(dmg), hits = o.hits || 1, total = Math.round(o.total ?? dmg);
      this.callout(WG, call[0], '', wc, 'win', LG);
      this.callout(LG, `−${n}`, '', '#ff5a4a', 'lose', WG);
      if (hits > 1) this.comboCount(w, hits, total);
      this.duelBanner({ w, l, dmg: total, fatal: ends, sub: ends ? '<b>決着</b> THE FINISHING BLOW' : `<b>${esc(call[0])}</b> ${esc(call[1])}${hits > 1 ? ` · ${hits}-HIT COMBO` : ''}` });
      this.duelHudFx(w, 'dl-win');
      this.duelHudFx(l, 'dl-hit');
      this.renderSpirit();
      win.cheerT = 1.7;
      if (win.alive > 3 && !fatal && (big || hits >= 3)) {
        this.realEvents.push({ t: .24, fn: () => {
          if (this.duel === D && D.phase === 'show') Audio.sfx('cheer', { vol: .48, pan: S[w] * .4 });
        } });
      }
      this.say(w, 'duelWin', true);
      this.soon(() => this.armies && this.say(l, 'duelHit', true), 650);
      // freeze on contact, then slow motion while the victim is driven back; a killing blow hangs longer
      Engine.timeScale = 0.03;
      slow(ends ? [[0.2, 0.3], [0.8, 0.6], [1.2, 1]] : [[0.12, 0.22], [0.52, 0.6], [0.62, 1]]);
      o.after?.(fatal);
      // the fallen are still being thrown back when they go down (or a tag partner steps in)
      if (fatal) at(D.t + 0.36, () => {
        if (LG.dead) return;
        this.duelPoseReset(D);
        P.lean[l].length = 0;
        if (LG.air) { LG.vx = dir * 5; LG.vz = 0; }
        this.killGeneral(lose, win);
      });
    };
    // A quick cut early in a combo string: smaller sparks, a stagger, a hit counter. It never kills: a cut that
    // would is held back and its damage carried into the heavy blow that ends the string.
    let carry = 0;
    const jab = (w, l, dmg, nth, total, col, tilt = 0) => {
      const WG = arm[w].G, LG = arm[l].G;
      if (LG.dead || WG.dead) return;
      const d = Math.max(0, Math.min(dmg, LG.hp - 1));
      carry += dmg - d;
      wound(LG, d);
      LG.hitT = 1;
      const dir = -S[w], hy = chest(LG), c = new THREE.Color(col || colOf(arm[w]));
      this.fx.slash(LG.x - dir * 0.15, hy + rand(-0.2, 0.4), LG.z, WG.yaw + rand(-0.4, 0.4), 1.25, c.clone().multiplyScalar(1.6), Math.PI * 0.85, 0.24, tilt || rand(-0.9, 0.9));
      this.fx.sparks(LG.x - dir * 0.3, hy, LG.z, 16, [1, 0.9, 0.6], 8);
      this.fx.burst(LG.x, hy, LG.z, dir, 0, 12, [1, 0.25, 0.12], 8, 0.6);
      this.duelAct(LG, pick(HIT_CLIPS), 0.4);
      D.fl[l] = { col: '#ff3a24', t: 0, dur: 0.35, k: 4, tint: 0.45, hot: true };
      P.lean[l].push({ t0: D.t, a: LG.gm.mounted ? -0.12 : -0.2, hold: 0.12, out: 0.15 });
      this.comboCount(w, nth, total);
      this.callout(LG, `−${Math.round(d)}`, '', '#ff7a6a', 'lose', WG, 700);
      Engine.addShake(0.28);
      Audio.sfx(O.kind === 'weathered' ? 'duelGuard' : 'duelHit', { vol: .61, rate: 1 + nth * .046, pan: S[l] * .3 });
      Engine.timeScale = 0.12;
      slow([[0.05, 1]]);
    };
    // ---- riders: a pass at the gallop (js/duel.js RIDE_TECH, RIDES) ----
    // One of the quick blows of a riding string: its own look and sound, a stagger, the hit counter, a moment's
    // hit-stop. Like a cut on foot it never kills (what would is carried into the heavy blow).
    const beat = (w, l, dmg, nth, total, T, col) => {
      const WG = arm[w].G, LG = arm[l].G;
      if (LG.dead || WG.dead) return;
      const d = Math.max(0, Math.min(dmg, LG.hp - 1));
      carry += dmg - d;
      wound(LG, d);
      LG.hitT = 1;
      const wc = col || colOf(arm[w]);
      this.duelTechFx(T.fx, WG, LG, wc, false);
      this.duelAct(LG, pick(HIT_CLIPS), 0.38);
      D.fl[l] = { col: '#ff3a24', t: 0, dur: 0.32, k: 4, tint: 0.45, hot: true };
      const behind = Math.sign(LG.x - WG.x) === -S[l];
      P.lean[l].push({ t0: D.t, a: behind ? 0.12 : T.fx === 'chop' ? -0.16 : -0.11, hold: 0.1, out: 0.16 });
      this.comboCount(w, nth, total);
      this.callout(LG, `−${Math.round(d)}`, '', '#ff7a6a', 'lose', WG, 650);
      Engine.addShake(T.fx === 'chop' || T.fx === 'butt' ? 0.34 : 0.26);
      Audio.sfx(O.kind === 'weathered' ? 'duelGuard' : T.sfx, { vol: .7, rate: 1 + Math.min(4, nth) * 0.04, pan: S[l] * 0.3 });
      Engine.timeScale = 0.1;
      slow([[0.06, 1]]);
    };
    // Riders w and l gallop at each other and w lands a string of riding blows (techs, one per part of the
    // damage): thrusts at reach as the horses close, a cut as they pass, a blow thrown back once past. Each blow
    // lands where its technique reaches (RIDE_TECH d), the rider's upper body turning to follow the foe through
    // the pass. o: { t0 (w sets off), ta (first blow, if fixed), ul (how far l gets), lead ([{ d, fn(t) }]: moments
    // before the first blow, such as a parry), label, col, sig (spin into the heavy blow), hit (for hit()), lSwing }.
    // Lays out both riders' tracks to the far end and the wheel round; returns the times of the blows.
    const ride = (w, l, parts, techs, o = {}) => {
      const n = parts.length, total = parts.reduce((a, b) => a + b, 0), T = techs.map((k) => RIDE_TECH[k]);
      const lead = o.lead || [];
      // where each moment falls: the field distance to the foe, never closer together than 0.55 m
      const ds = [];
      for (const L of lead) ds.push(ds.length ? Math.min(L.d, ds[ds.length - 1] - 0.55) : L.d);
      // a thrust lands where the weapon reaches across the lane between the riders: a pole arm from about two
      // horse lengths, a sword closer (RIDE_TECH d is the pole arm's reach at the old spacing, which fell metres short)
      const pole = weaponFam(arm[w].G.gm.weaponKind || 'sword') === 'pole';
      const reachD = (t) => (t.swing === 'stab' && t.d > 1 ? 1 + (t.d - 1) * (pole ? 0.45 : 0.35) : t.d);
      for (const t of T) { const d = reachD(t); ds.push(ds.length ? Math.min(d, ds[ds.length - 1] - 0.55) : d); }
      const ul = Math.max(o.ul ?? 3.0, 0.9 - ds[ds.length - 1]); // the loser rides on far enough to be passed
      const uAt = (d) => 2 * R - ul - d;
      const t0 = o.t0 ?? 0.06;
      const tb = [o.ta ?? t0 + Math.max(0.6, (1.5 * uAt(ds[0])) / 9)];
      for (let k = 1; k < ds.length; k++) tb.push(tb[k - 1] + Math.max(0.14, (ds[k - 1] - ds[k]) / (ds[k] > 1 ? 5.5 : 7)));
      // 回馬槍: he rides on past the foe as if in flight, eyes front, glances back over his shoulder, then twists
      // round in the saddle and drives the spear back into the man chasing him; it needs a beat to read
      const backLast = n > 1 && T[n - 1].fx === 'back';
      if (backLast) tb[tb.length - 1] = Math.max(tb[tb.length - 1], tb[tb.length - 2] + 0.55);
      const tf = tb[tb.length - 1], ta = tb[lead.length];
      // the winner: the charge, steady through the blows, on to the far end and round
      key(w, t0, 0);
      key(w, tb[0], uAt(ds[0]), 'acc');
      for (let k = 1; k < ds.length; k++) key(w, tb[k], uAt(ds[k]), 'lin');
      const tw = tf + Math.max(0.5, (2 * R - uAt(ds[ds.length - 1])) / 5);
      key(w, tw, 2 * R, 'out');
      // the loser: rides at the winner, is checked by the blows, then carries on past and round
      key(l, o.lt0 ?? 0.02, 0);
      key(l, tb[0], ul, 'acc');
      key(l, tf, ul + 0.45, 'lin');
      key(l, tf + 0.4, ul + 1.1, 'out');
      const tl = tf + 0.4 + Math.max(0.6, (2 * R - ul - 1.1) / 7);
      key(l, tl, 2 * R, 'in');
      // the upper body follows the foe through the pass (the winner fully, the loser half turning to look)
      if (backLast) {
        const tp = tb[tb.length - 2], g = tf - tp;
        P.aim[w].push([tb[0] - 0.3, 0], [tb[0] - 0.08, 1], [tp + 0.06, 1], [tp + 0.35 * g, 0.12], [tp + 0.6 * g, 0.12], [tf - 0.06, 1, 'out'], [tf + 0.3, 1], [tf + 0.75, 0]);
        P.turn[w].push([tp + 0.3 * g, 0], [tp + 0.5 * g, 0.45], [tp + 0.6 * g, 0.45], [tf - 0.08, 1, 'out'], [tf + 0.32, 1], [tf + 0.8, 0]);
      } else P.aim[w].push([tb[0] - 0.3, 0], [tb[0] - 0.08, 1], [tf + 0.12, 1], [tf + 0.5, 0]);
      P.aim[l].push([tb[0] - 0.2, 0], [tb[0], 0.4], [tf, 0.4], [tf + 0.5, 0]);
      // knocked off the line: pulled in by a hook, flung out by the heavy blow
      const sh = P.shove[l];
      sh.push([0, 0]);
      T.forEach((t, j) => { if (t.fx === 'hook' && j < n - 1) { const th = tb[lead.length + j]; sh.push([th, 0], [th + 0.16, -0.55, 'out']); } });
      sh.push([tf, sh[sh.length - 1][1]], [tf + 0.3, 1.3, 'out'], [tf + 1.0, 0]);
      // the moments before the first blow, then the blows
      lead.forEach((L, j) => at(tb[j], () => L.fn(tb[j])));
      if (o.lSwing) swing(l, Math.max(0.05, ta - 0.5), o.lSwing, 0.9);
      const wk = arm[w].G.gm.weaponKind || 'sword';
      T.forEach((t, j) => {
        const tt = tb[lead.length + j], heavy = j === n - 1;
        const lw = t.fx === 'back' ? 0.3 : t.swing === 'stab' ? (heavy ? 0.22 : 0.13) : heavy ? 0.28 : 0.2;
        if (t.fx === 'back' && backLast) at(tt - 0.16, () => { if (this.mode === 'duel' && this.duel === D) { Engine.timeScale = 0.4; slow([[0.16, 1]]); } });
        const clip = heavy && o.sig && t.swing !== 'stab' ? techClip(wk, 'spin') : techClip(wk, t.swing);
        at(tt - lw, () => {
          if (arm[w].G.dead) return;
          this.duelAct(arm[w].G, clip, heavy ? 0.5 : 0.3);
          Audio.sfx('slash', { vol: heavy ? 0.5 : 0.3, rate: t.swing === 'stab' ? 1.35 : 1 });
        });
        o.each?.(j, tt);
        if (!heavy) at(tt, () => beat(w, l, parts[j], j + 1, parts.slice(0, j + 1).reduce((a, b) => a + b, 0), t, o.col));
        else at(tt, () => {
          const WG = arm[w].G, LG = arm[l].G, extra = carry;
          carry = 0;
          hit(w, l, parts[j] + extra, o.label || 'strike', WG.x, { ...o.hit, hits: n, total, tech: t.fx, sfx: t.sfx, dir: Math.sign(LG.x - WG.x) || -S[w], call: o.hit?.call || [t.zh, t.en.toUpperCase() + '!'] });
        });
      });
      P.end = Math.max(wheel(w, tw, 0.8), wheel(l, tl, 0.7)) + 0.05;
      P.swap = true;
      return { tb, tf, ta, ul };
    };
    // Side w advances on a planted side l and lands a string of blows (parts, the last one the heavy blow). On foot
    // the first lands at ta and the rest follow every `gap` while w presses l back; riders trade the quick cuts on
    // the approach and the heavy blow at ta, as they pass. Returns the time of the heavy blow.
    const chain = (w, l, parts, ta, uw, ul, label, o = {}) => {
      const n = parts.length, total = parts.reduce((s, v) => s + v, 0);
      const gap = o.gap || (M ? 0.12 : 0.2), push = o.push ?? 0.25;
      const tAt = (j) => (M ? ta - (n - 1 - j) * gap : ta + j * gap);
      for (let j = 0; j < n - 1; j++) {
        const t = tAt(j);
        if (!M && j > 0) { key(w, t, uw + push * j); key(l, t, ul - push * j); }
        swing(w, t - 0.16, j % 2 ? 'break' : 'strike', 0.32);
        at(t, () => jab(w, l, parts[j], j + 1, parts.slice(0, j + 1).reduce((s, v) => s + v, 0), o.col, o.tilt?.(j)));
        o.each?.(j, t);
      }
      const tf = tAt(n - 1);
      if (!M && n > 1) { key(w, tf, uw + push * (n - 1)); key(l, tf, ul - push * (n - 1)); }
      swing(w, tf - (label === 'break' || label === 'sig' ? 0.3 : 0.25), label === 'sig' ? o.final || 'spin' : label === 'guard' ? 'strike' : label, label === 'break' ? 0.6 : 0.5);
      at(tf, () => { const extra = carry; carry = 0; hit(w, l, parts[n - 1] + extra, label, X(w, 0), { ...o.hit, hits: n, total }); });
      return { tf, uw: uw + (M ? 0 : push * (n - 1)), ul: ul - (M ? 0 : push * (n - 1)) };
    };
    const fatalOf = (l, total) => arm[l].G.hp - total <= 0;
    const gapFoot = 2.2 + (A.G.gm.mounted ? 1.1 : 0) + (Bv.G.gm.mounted ? 1.1 : 0); // weapon reach on foot

    if (O.kind === 'guard2') {
      // ---- both guard: two raised guards and nothing happens. A wary half-step, or the two circle each other ----
      const v = M ? 'wary' : pickVariant(D.mem, 'guard2');
      for (let i = 0; i < 2; i++) {
        guard(i, 0.75);
        key(i, 0, 0); key(i, 0.3, 0.35); key(i, 0.5, 0.35); key(i, 0.85, 0);
        if (v === 'circle') { const s = i ? -1 : 1; zkey(i, 0, 0); zkey(i, 0.45, 0.9 * s); zkey(i, 0.85, 0); }
      }
      at(0.25, () => Audio.sfx('tick', { vol: 0.4, rate: 0.8 }));
      at(0.62, () => { for (let i = 0; i < 2; i++) { D.arcs[i]?.drop(); D.arcs[i] = null; } });
      P.clr = 0.85; // the reveal ("Both hold back") stays up: there is nothing else to say
      P.end = 0.95;
    } else if (O.kind === 'clash' || O.kind === 'sigClash') {
      // ---- clash: both come in together, the blades meet in the middle, both are thrown back alike. Sometimes
      // the blades bind and the two strain against each other before they spring apart. Two signature moves
      // meeting is the same collision, far louder, and it costs both their spirit. ----
      const big = O.kind === 'sigClash', sg = big ? [signatureOf(A.gen), signatureOf(Bv.gen)] : null;
      if (big) D.sigUsed = (D.sigUsed || 0) + 2;
      const d = big ? [dmgOf(Bv, A, sg[1].mul * 0.5), dmgOf(A, Bv, sg[0].mul * 0.5)] : [dmgOf(Bv, A, 0.3), dmgOf(A, Bv, 0.3)]; // damage to side 0, to side 1
      d[0] = warded(0, d[0]); d[1] = warded(1, d[1]);
      const bind = !M && (big || pickVariant(D.mem, 'clash') === 'bind');
      const hold = bind ? 0.42 : 0;
      const gap = M ? 0 : 2.4 + (A.G.gm.mounted ? 1.1 : 0) + (Bv.G.gm.mounted ? 1.1 : 0);
      const ti = M ? 0.75 : 0.52, um = (2 * R - gap) / 2;
      if (big) {
        at(0, () => {
          this.sigCard(arm[this.duelLeft()], sg[this.duelLeft()]);
          Audio.sfx('twinCall');
        });
        at(0.02, () => { this.sigCard(arm[1 - this.duelLeft()], sg[1 - this.duelLeft()]); });
        at(0, () => { Engine.timeScale = 0.05; slow([[1.2, 1]]); for (let i = 0; i < 2; i++) this.sigAura(arm[i], sg[i]); });
      }
      for (let i = 0; i < 2; i++) {
        key(i, M ? 0 : 0.05, 0);
        key(i, ti, um, M ? 'acc' : 'in');
        swing(i, ti - (M ? 0.28 : 0.25), big ? 'spin' : mv[i], 0.5);
        if (big) rush(i, 0.05, ti, (() => { const c = new THREE.Color(sg[i].col); return [c.r, c.g, c.b]; })());
        if (M) {
          key(i, ti + 0.7, 2 * R, 'out');
          P.shove[i] = [[ti, 0], [ti + 0.3, 0.55, 'out'], [ti + 0.75, 0]];
          P.end = wheel(i, ti + 0.7, 1.0) + 0.15;
        } else {
          if (bind) { key(i, ti + hold, um + 0.15); act(i, ti + 0.05, 'Melee_Block_Hit', hold); }
          key(i, ti + hold + 0.4, um - (big ? 2.4 : 1.5), 'out');
        }
      }
      if (!M) regroup(ti + hold + 0.5, 0.5);
      P.swap = M;
      P.clr = ti;
      if (bind) {
        // the blades lock: sparks grind out of the bind while both lean in
        for (let k = 0; k < 5; k++) at(ti + 0.04 + k * (hold / 5), () => {
          const x = (A.G.x + Bv.G.x) / 2, z = (A.G.z + Bv.G.z) / 2, y = (chest(A.G) + chest(Bv.G)) / 2;
          this.fx.sparks(x, y, z, 14, [1, 0.85, 0.5], 9);
          Audio.sfx('edge', { vol: .34, rate: .84 + k * .09, dur: .075, pan: k % 2 ? .2 : -.2 });
        });
        at(ti + 0.02, () => { for (let i = 0; i < 2; i++) P.lean[i].push({ t0: D.t, a: 0.12, hold: hold - 0.05, out: 0.1 }); });
      }
      at(ti + hold, () => {
        if (A.G.dead || Bv.G.dead) return;
        const had = arm.map((a) => a.G.hp / (a.G.maxhp || 1));
        wound(A.G, d[0]); wound(Bv.G, d[1]);
        if (big) { spirit(0, 0); spirit(1, 0); } else { spirit(0, (A.spirit || 0) + SPIRIT_GAIN.clash); spirit(1, (Bv.spirit || 0) + SPIRIT_GAIN.clash); }
        this.renderSpirit();
        const x = (A.G.x + Bv.G.x) / 2, z = (A.G.z + Bv.G.z) / 2, y = (chest(A.G) + chest(Bv.G)) / 2;
        this.fx.flash(x, y, z, [1, 0.95, 0.75], big ? 3 : 1.8, 0.03);
        this.fx.sparks(x, y, z, big ? 90 : 44, [1, 0.9, 0.6], big ? 15 : 11);
        this.fx.ring(x, z, 0.5, big ? 8 : 4.5, '#ffe0a0', 0.45, 0.2, 1.4);
        this.fx.slash(x, y, z, 0, 1.4, new THREE.Color('#fff2c0').multiplyScalar(1.6), Math.PI * 2, 0.3, Math.PI / 2);
        if (big) { this.fx.ring(x, z, 0.6, 7, sg[0].col, 0.5, 0.18, 1.8); this.fx.ring(x, z, 0.4, 5, sg[1].col, 0.45, 0.16, 1.5); this.fx.dust(x, z, 8, undefined, 1.4); Audio.sfx('finishingHit', { rate: .91 }); }
        for (let i = 0; i < 2; i++) {
          const G = arm[i].G;
          this.duelAct(G, i ? 'Hit_A' : 'Hit_B', 0.5);
          D.fl[i] = { col: '#fff2c8', t: 0, dur: 0.4, k: 2.2, tint: 0.12 };
          P.lean[i].push({ t0: D.t, a: G.gm.mounted ? -0.14 : -0.24, hold: 0.25, out: 0.3 });
          if (!M) P.skid[i].push({ t0: D.t + 0.05, t1: D.t + 0.4 });
          this.duelHudFx(i, 'dl-clash');
        }
        this.callout({ x, z, gm: A.G.gm }, '鬥', '', '#ffe9b0', 'even');
        this.duelBanner({ clash: d.map((v) => Math.round(v)), sub: big ? 'SPIRIT AGAINST SPIRIT · both are cut' : null });
        D.focus = { x, until: Engine.time + 0.7 };
        Engine.flashNow('#fff3d0', big ? 0.24 : 0.14);
        Engine.addShake(big ? 1.0 : 0.55);
        Audio.sfx('duelGuard', { vol: .87 });
        if (!big) Audio.sfx('hide', { vol: .67, rate: 1.12 });
        if (Math.random() < 0.6) this.say(Math.random() < 0.5 ? 0 : 1, 'duelClash');
        Engine.timeScale = 0.04;
        slow([[0.08, 0.35], [0.3, 1]]);
        // (both brought down by one clash: the one who had less left falls, and the other is on their feet, barely)
        const both = A.G.hp <= 0 && Bv.G.hp <= 0, dead = both ? (had[0] < had[1] || (had[0] === had[1] && Math.random() < 0.5) ? 0 : 1) : A.G.hp <= 0 ? 0 : Bv.G.hp <= 0 ? 1 : -1;
        if (both) arm[1 - dead].G.hp = 1;
        if (dead >= 0) at(D.t + 0.3, () => { if (!arm[dead].G.dead) { this.duelPoseReset(D); this.killGeneral(arm[dead], arm[1 - dead]); } });
      });
    } else if (O.kind === 'sig' || O.kind === 'weathered') {
      this.duelSignature(wSide, O.kind === 'weathered', { D, P, arm, mv, S, M, R, at, X, key, zkey, act, swing, slow, guard, rush, wheel, regroup, chain, ride, hit, spirit, warded, dmgOf, rgb, chest, gapFoot, combo });
    } else {
      const w = wSide, l = 1 - w, wc = mv[w];
      const mul = wc === 'strike' ? 1.15 : wc === 'break' ? 0.9 : 0.8;
      const war = arm[w].gs.war;
      const dmg = warded(l, dmgOf(arm[w], arm[l], mul) * combo);
      const parts = splitHits(dmg, comboHits(D.streak.n, war));
      const fatal = fatalOf(l, dmg);
      spirit(w, (arm[w].spirit || 0) + SPIRIT_GAIN.win);
      spirit(l, (arm[l].spirit || 0) + SPIRIT_GAIN.lose);
      const gap = gapFoot;
      let ti;
      if (M) {
        // ---- riders: the pass. Strike: the loser is still heaving up a heavy blow as the quicker rider's string
        // lands. Break: the loser rides in behind a raised guard, and the first blow breaks it. Guard: the loser's
        // thrust glances off the guard as the horses meet, and the counter string follows from the passing on. ----
        const T = rideString(arm[w].G.gm.weaponKind || 'sword', parts.length, { kind: wc === 'guard' ? 'counter' : 'win', mem: arm[w].G.gm });
        if (wc === 'guard') {
          const parry = (t1) => {
            const WG = arm[w].G, LG = arm[l].G;
            if (WG.dead || LG.dead) return;
            const px = (WG.x + LG.x) / 2, py = (chest(WG) + chest(LG)) / 2, pz = (WG.z + LG.z) / 2;
            D.arcs[w]?.flash();
            this.duelAct(WG, 'Melee_Block_Hit', 0.3);
            this.fx.flash(px, py, pz, [0.9, 0.95, 1], 1, 0.05);
            this.fx.burst(px, py, pz, -S[w], 0, 24, [0.9, 0.95, 1], 11, 0.7);
            this.callout({ x: px, cy: py + 1.3, z: pz }, '彈', 'BLOCKED', '#dfe8f5', 'fail', null, 520);
            Audio.sfx('duelParry');
            this.duelAct(LG, 'Hit_B', 0.42);
            D.fl[l] = { col: '#ffffff', t: 0, dur: 0.35, k: 3.5, tint: 0.2 };
            P.lean[l].push({ t0: D.t, a: -0.14, hold: 0.2, out: 0.2 });
            this.duelHudFx(w, 'dl-win');
            Engine.addShake(0.3);
            Engine.timeScale = 0.05;
            slow([[0.07, 1]]);
            at(t1 + 0.1, () => { D.arcs[w]?.drop(); D.arcs[w] = null; });
          };
          const r = ride(w, l, parts, T, { label: 'guard', ul: 3.4, lead: [{ d: 2.6, fn: parry }] });
          guard(w, r.tb[0]);
          swing(l, r.tb[0] - 0.25, 'strike', 0.46);
          rush(w, r.tb[0] + 0.05, r.ta);
          P.clr = r.tb[0] - 0.2;
        } else {
          const brk = wc === 'break';
          const r = ride(w, l, parts, T, { label: wc, lSwing: brk ? null : 'break' });
          if (brk) { guard(l, r.ta); at(r.ta, () => { D.arcs[l]?.shatter(-S[w]); D.arcs[l] = null; }); }
          rush(w, 0.06, r.ta);
          P.clr = r.ta - 0.25;
        }
      } else if (wc !== 'guard') {
        // ---- Strike beats Break / Break beats Guard: the loser is caught where they stand ----
        // Strike: the loser is still heaving a heavy blow up when the quicker blade arrives (a straight lunge, or
        // the winner slips in from the side). Break: the loser stands behind a raised guard, and the winner comes
        // down through it (a leap, a spinning cut, or a low shoulder-first bash).
        const brk = wc === 'break';
        const v = M ? (brk ? 'leap' : 'lunge') : pickVariant(D.mem, brk ? 'break' : 'strike');
        ti = M ? 0.8 : brk ? (v === 'bash' ? 0.6 : 0.72) : v === 'sidestep' ? 0.56 : 0.5;
        const ul = brk ? 0 : M ? 1.5 : 0.8; // how far the loser gets
        key(l, 0, 0);
        if (brk) guard(l, ti + (parts.length - 1) * 0.2);
        else { key(l, ti, ul, 'lin'); swing(l, ti - 0.45, 'break', 1.05); }
        const reach = M ? 2.9 : gap, uw = 2 * R - ul - reach;
        key(w, 0.06, 0);
        if (brk && !M && !arm[w].G.gm.mounted && v === 'leap') {
          // run in, then leap and bring the weapon down
          const tl = 0.26;
          key(w, tl, uw * 0.5, 'in');
          key(w, ti, uw, 'lin');
          at(tl, () => { const G = arm[w].G; G.air = true; G.vx = G.vz = 0; G.vy = 13 * (ti - tl); G.y = Math.max(G.y || 0, 0.05); });
        } else key(w, ti, uw, M ? 'acc' : v === 'bash' ? 'acc' : 'in');
        if (v === 'sidestep') {
          // the loser's heavy blow comes down on empty ground: the winner slipped aside and cuts in from the flank
          const s = Math.random() < 0.5 ? 1 : -1;
          zkey(w, 0.06, 0); zkey(w, ti * 0.55, 1.1 * s, 'out'); zkey(w, ti, 0.45 * s, 'in');
          at(ti - 0.12, () => { const G = arm[l].G; this.fx.streak(G.x, chest(G) + 0.6, G.z, G.x - S[l] * 1.6, 0.4, G.z, new THREE.Color('#ffffff'), 0.25, 0.25); Audio.sfx('whoosh', { vol: 0.5 }); });
        }
        if (v === 'spin') {
          // a whirling approach: the weapon goes round twice before it bites
          at(ti - 0.42, () => { const G = arm[w].G; this.fx.slash(G.x, chest(G), G.z, 0, 1.7, new THREE.Color(colOf(arm[w])).multiplyScalar(1.4), Math.PI * 2, 0.35, 0); Audio.sfx('whoosh', { vol: 0.6 }); });
          swing(w, ti - 0.5, 'spin', 0.45);
        }
        if (v === 'bash') for (let k = 0; k < 4; k++) at(0.1 + k * 0.12, () => { const G = arm[w].G; this.fx.dust(G.x, G.z, 2, undefined, 0.9); });
        rush(w, 0.06, ti);
        if (brk) at(ti, () => { D.arcs[l]?.shatter(-S[w]); D.arcs[l] = null; });
        const c = chain(w, l, parts, ti, uw, ul, wc, {});
        const tf = c.tf;
        const kb = M ? 2.4 : (brk ? 3.4 : 3.0) + (fatal ? 1.4 : 0) + (v === 'bash' ? 0.8 : 0);
        key(l, tf + (M ? 0 : 0.001), c.ul);
        key(l, tf + (M ? 0.4 : 0.48), c.ul - kb, 'out');
        if (M) {
          // the winner rides on through; the loser, shoved off their line, follows across afterwards
          key(w, tf + 0.7, 2 * R, 'out');
          P.shove[l] = [[tf, 0], [tf + 0.3, 1.3, 'out'], [tf + 1.0, 0]];
          wheel(w, tf + 0.7, 0.8);
          key(l, tf + 1.25, 2 * R);
          P.end = wheel(l, tf + 1.25, 0.7) + 0.05;
        } else {
          key(w, tf + 0.22, c.uw + 0.4, 'out');
          regroup(tf + (brk ? 0.72 : 0.8), 0.6);
        }
        P.clr = ti;
      } else {
        // ---- Guard beats Strike: the loser's attack is seen to fail on the guard (a parry), or to cut only air
        // as the winner slips aside; then the counter lands ----
        const v = M ? 'riposte' : pickVariant(D.mem, 'counter');
        const t1 = M ? 0.72 : 0.44; // the parry
        ti = t1 + (M ? 0.4 : 0.42); // the counter
        const reach = M ? 3.1 : gap, ul = 2 * R - reach, rec = M ? 1.3 : 1.2;
        if (v === 'riposte') guard(w, t1 + 0.1);
        else act(w, -0.3, 'Melee_Blocking', 0.4);
        key(w, 0, 0);
        key(l, 0.05, 0);
        key(l, t1, ul, 'in');
        swing(l, t1 - 0.25, 'strike', 0.46);
        const s = Math.random() < 0.5 ? 1 : -1;
        if (v === 'slip') { zkey(w, t1 - 0.2, 0); zkey(w, t1, 1.0 * s, 'out'); zkey(w, ti, 0.3 * s, 'in'); }
        at(t1, () => {
          const WG = arm[w].G, LG = arm[l].G;
          if (WG.dead || LG.dead) return;
          const px = WG.x - S[w] * 1.0, py = chest(WG);
          if (v === 'riposte') {
            D.arcs[w]?.flash();
            this.duelAct(WG, 'Melee_Block_Hit', 0.3);
            // the blow glances off: sparks spit back at the attacker, who is thrown off balance
            this.fx.flash(px, py, WG.z, [0.9, 0.95, 1], 1, 0.05);
            this.fx.burst(px, py, WG.z, -S[w], 0, 24, [0.9, 0.95, 1], 11, 0.7);
            D.fl[w] = { col: colOf(arm[w]), t: 0, dur: 0.4, k: 3, tint: 0 };
            this.callout({ x: px, cy: py + 1.3, z: WG.z }, '彈', 'BLOCKED', '#dfe8f5', 'fail', null, 520);
            Audio.sfx('duelParry');
          } else {
            // nothing there: the cut whistles through the space the winner left
            this.fx.streak(LG.x, chest(LG), LG.z, LG.x - S[l] * 2.4, 0.5, LG.z, new THREE.Color('#e8f0ff'), 0.35, 0.3);
            this.callout({ x: px, cy: py + 1.3, z: WG.z }, '空', 'MISSED', '#dfe8f5', 'fail', null, 520);
            Audio.sfx('evade', { pan: S[l] * .37 });
          }
          this.duelAct(LG, 'Hit_B', 0.42);
          D.fl[l] = { col: '#ffffff', t: 0, dur: 0.35, k: 3.5, tint: 0.2 };
          P.lean[l].push({ t0: D.t, a: LG.gm.mounted ? -0.14 : -0.2, hold: 0.2, out: 0.2 });
          this.duelHudFx(w, 'dl-win');
          Engine.addShake(0.3);
          Engine.timeScale = 0.05;
          slow([[0.07, 1]]);
        });
        key(l, t1 + 0.24, ul - rec, 'out');
        if (M) P.shove[l] = [[t1, 0], [t1 + 0.25, 0.45, 'out'], [ti, 0.45], [ti + 0.3, 1.5, 'out'], [ti + 0.95, 0]];
        at(t1 + 0.1, () => { D.arcs[w]?.drop(); D.arcs[w] = null; });
        key(w, t1 + 0.16, 0);
        const uw = M ? rec + 0.4 : rec + 0.25;
        key(w, ti, uw, 'in');
        rush(w, t1 + 0.16, ti);
        key(l, ti, ul - rec);
        const c = chain(w, l, parts, ti, uw, ul - rec, 'guard', {});
        const tf = c.tf;
        const kb = M ? 2.4 : 2.8 + (fatal ? 1.4 : 0);
        key(l, tf + (M ? 0.4 : 0.46), c.ul - kb, 'out');
        if (M) {
          key(w, tf + 0.9, 2 * R, 'out');
          wheel(w, tf + 0.9, 0.75);
          key(l, tf + 1.05, 2 * R);
          P.end = Math.max(tf + 1.65, wheel(l, tf + 1.05, 0.6)) + 0.05;
        } else {
          key(w, tf + 0.2, c.uw + 0.3, 'out');
          regroup(tf + 0.68, 0.6);
        }
        P.clr = t1;
      }
      P.swap = M;
    }
    // no speech bubble until the exchange has been seen and its call-outs have gone
    this._quietUntil = Math.max(this._quietUntil || 0, performance.now() / 1000 + 0.55 + P.clr + 0.9);
  }

  // The look of one riding blow (js/duel.js RIDE_TECH fx) by WG on LG, drawn along the line between them:
  // a thrust is a line of light through the foe and out beyond, a sweep a flat arc, a chop an arc from above,
  // a hook an arc that drags back toward the rider, a butt strike a short blunt flash, and the thrust back
  // (回馬槍) a long line running back through the foe with a burst out of the far side. heavy: the last blow.
  duelTechFx(kind, WG, LG, col, heavy) {
    const c = new THREE.Color(col), hot = c.clone().multiplyScalar(heavy ? 2.1 : 1.6), white = new THREE.Color('#fff6e0');
    const ch = (G) => (G.gm.beast ? 4.36 : G.gm.mounted ? 2.7 : 1.5) + (G.y || 0);
    const wx = WG.x, wy = ch(WG), wz = WG.z, lx = LG.x, ly = ch(LG), lz = LG.z;
    let vx = lx - wx, vz = lz - wz;
    const L = Math.hypot(vx, vz) || 1;
    vx /= L; vz /= L;
    const yaw = Math.atan2(vx, vz), k = heavy ? 1.3 : 1;
    switch (kind) {
      case 'thrust':
      case 'back': {
        const out = (kind === 'back' ? 2.4 : 1.6) * k;
        const x0 = wx + vx * 0.7, z0 = wz + vz * 0.7, x1 = lx + vx * out, z1 = lz + vz * out;
        this.fx.streak(x0, wy + 0.1, z0, x1, ly, z1, hot, heavy ? 1.0 : 0.6, heavy ? 0.3 : 0.2);
        this.fx.streak(x0, wy + 0.1, z0, x1, ly, z1, white, heavy ? 0.3 : 0.18, heavy ? 0.22 : 0.15);
        this.fx.burst(lx + vx * 0.3, ly, lz + vz * 0.3, vx, vz, heavy ? 34 : 16, [1, 0.88, 0.6], heavy ? 15 : 11, 0.3);
        if (kind === 'back') {
          this.fx.ring(lx, lz, 0.4, heavy ? 3.4 : 2.2, col, 0.35, 0.2, 1.4);
          // the turn itself: the spear sweeping round behind him, and his horse's hooves biting as he twists
          this.fx.slash(wx, wy + 0.15, wz, yaw, 1.25 * k, white, Math.PI * 0.75, 0.22, 0.3);
          this.fx.dust(wx, wz, heavy ? 3 : 2, undefined, 0.8);
        }
        break;
      }
      case 'sweep':
        this.fx.slash(lx, ly + 0.1, lz, yaw, 1.9 * k, hot, Math.PI * 1.15, heavy ? 0.32 : 0.24, 0.12);
        this.fx.sparks(lx, ly, lz, heavy ? 22 : 12, [1, 0.9, 0.6], 9);
        break;
      case 'chop':
        this.fx.slash(lx, ly + 0.35, lz, yaw, 1.7 * k, hot, Math.PI * 0.9, heavy ? 0.32 : 0.24, Math.PI / 2);
        this.fx.burst(lx, ly, lz, vx, vz, heavy ? 26 : 14, [1, 0.85, 0.5], 10, 0.6);
        this.fx.dust(lx, lz, heavy ? 4 : 2, undefined, 1);
        break;
      case 'hook':
        this.fx.slash(lx, ly, lz, yaw + Math.PI, 1.4 * k, hot, Math.PI * 0.8, 0.3, -0.7);
        this.fx.burst(lx, ly, lz, -vx, -vz, heavy ? 24 : 14, [1, 0.9, 0.6], 9, 0.5);
        break;
      case 'butt':
        this.fx.flash(lx - vx * 0.3, ly, lz - vz * 0.3, [1, 0.96, 0.85], heavy ? 2 : 1.3, 0.05);
        this.fx.burst(lx, ly, lz, vx, vz, heavy ? 20 : 10, [1, 0.95, 0.8], 8, 0.7);
        this.fx.dust(lx, lz, 2, undefined, 0.9);
        break;
    }
  }

  // The charge-up before a signature move: light gathers on the officer in the move's colour.
  sigAura(army, sg) {
    const G = army.G, col = sg.col || army.fac.color2 || '#ffd77a';
    if (!REDUCED_MOTION()) flourish(this.fx,G,army.gen,col,sg.arche);
    // on the real clock, so it plays out during the freeze, follows the officer and is gone before the charge
    this.fx.aura(() => ({ x: G.x, z: G.z, y: (G.gm.beast ? 4.26 : G.gm.mounted ? 2.5 : 1.3) + (G.y || 0) }), col, 1.05);
    const D = this.duel;
    if (D) D.fl[army.side] = { col, t: 0, dur: 0.4, k: 2.5, tint: 0.15 };
  }

  // A signature move by side w (js/duel.js signatureOf): the card, the charge-up, the move's own opening (a
  // flying crescent, a falling sword of light, a roar, a leap, a blur of cuts, a string of arrows, a feint, a
  // headlong charge or a serpent of light), then its string of blows, the last of them the heavy one. Against a
  // Guard (weathered) every blow lands on the guard and much of the damage is held back.
  duelSignature(w, weathered, c) {
    const { D, P, arm, S, M, R, at, X, key, zkey, act, swing, slow, guard, rush, wheel, regroup, chain, ride, spirit, warded, dmgOf, chest, gapFoot } = c;
    const l = 1 - w, win = arm[w], lose = arm[l], sg = signatureOf(win.gen);
    const col = new THREE.Color(sg.col), crgb = [col.r, col.g, col.b];
    const share = weathered ? (sg.effect === 'pierce' ? WEATHER_PIERCE : WEATHER) : 1;
    const dmg = warded(l, dmgOf(win, lose, sg.mul) * share);
    const parts = splitHits(dmg, sg.hits);
    const fatal = lose.G.hp - dmg <= 0;
    spirit(w, 0);
    spirit(l, (lose.spirit || 0) + (weathered ? SPIRIT_GAIN.weather : SPIRIT_GAIN.lose));
    D.sigUsed = (D.sigUsed || 0) + 1;
    this.signal?.('duelSignature');
    // the card goes up as the stand-off ends; the clock all but stops while it is read, and light gathers
    at(0, () => {
      if (win.G.dead) return;
      this.sigCard(win, sg);
      this.sigAura(win, sg);
      const [opening] = artMotion(win.gen,win.G.gm.weaponKind);
      this.duelAct(win.G, opening, .9);
      Audio.sfx('signature', { officer: win.gen.id, arche: sg.arche, pan: S[w] * .28 });
      Engine.timeScale = 0.05;
      slow([[1.15, 1]]);
      Engine.flashNow(sg.col, 0.12);
    });
    const LGx = () => lose.G.x, dir = -S[w];
    const ul = 0, reach = M ? 2.9 : gapFoot;
    // the loser: guarding (and the guard takes the blows) or caught mid-move, rocked by the opening
    key(l, 0, 0);
    if (weathered) guard(l, 2.2);
    else if (c.mv[l] === 'strike' || c.mv[l] === 'break') swing(l, 0.08, c.mv[l] === 'break' ? 'break' : 'strike', 0.9);
    // the opening, by kind; `ta` is when the first of the move's blows lands
    let ta = M ? 0.95 : 0.62, approach = M ? 'acc' : 'in', t0 = 0.12;
    const ghost = (t) => at(t, () => { const G = win.G; for (let k = 0; k < 4; k++) this.fx.glowTrail(G.x + rand(-0.4, 0.4), chest(G) + rand(-1, 0.8), G.z + rand(-0.4, 0.4), crgb, 1.2); });
    if (!REDUCED_MOTION()) at(.1, () => {
      const G = win.G, F = lose.G;
      if (['xiaoqiao','daqiao','diaochan','caiwenji','zhenji'].includes(win.gen.id)) petals(this.fx,G.x,G.z,sg.col,.62);
      else if (sg.arche === 'flurry' || sg.arche === 'charge') piercingWind(this.fx,G.x,G.z,F.x,F.z,chest(G),sg.col,.53,.46);
      else if (sg.arche === 'roar' || ['guanyu','machao','sunjian'].includes(win.gen.id)) {
        const y = chest(G), head = win.gen.id === 'guanyu' ? 'dragon' : win.gen.id === 'mifang' ? 'bird' : 'beast';
        dragonSpirit(this,[[G.x,y,G.z],[(G.x+F.x)/2,y+1.35,G.z+.4],[F.x,y,F.z]],sg.col,{head,radius:.46,life:.72});
      }
    });
    switch (sg.arche) {
      case 'crescent':
        // a moon blade leaves the weapon and flies ahead of the officer; it strikes first
        at(0.1, () => { const G = win.G; crescentWave(this, G.x + dir * 0.6, G.z, dir, 0, sg.col, { w: 3.6, h: G.gm.mounted ? 4 : 2.6, speed: 22, life: 0.42 });
          Audio.sfx('windcut', { vol: .94, rate: .89, pan: S[w] * .28 });
          Audio.sfx('edge', { vol: .42, rate: .82, pan: S[l] * .21, dur: .26 });
        });
        ta = M ? 0.95 : 0.66;
        break;
      case 'heaven': {
        // up into the air, and the officer comes down cleaving onto the foe
        // (on horseback the blade falls with the last blow instead: see below)
        if (!M) at(0.08, () => { const G = win.G; G.air = true; G.vx = G.vz = 0; G.vy = 9.5; G.y = Math.max(G.y || 0, 0.05); });
        if (!M) at(0.1, () => Audio.sfx('whoosh', { vol: 0.7, rate: 0.8 }));
        if (!M) at(0.4, () => { const F = lose.G; this.fx.slash(F.x, 2.2, F.z, F.yaw || 0, 2.2, new THREE.Color(sg.col).multiplyScalar(2), Math.PI * 0.9, 0.28, Math.PI / 2); });
        if (!M) at(0.42, () => { const G = lose.G; this.fx.dust(G.x, G.z, 6, undefined, 1.2); this.fx.ring(G.x, G.z, 0.5, 6, sg.col, 0.5, 0.2, 2); Engine.addShake(0.9); Audio.sfx('drum', { vol: 0.9, rate: 0.85 }); Audio.sfx('dChop', { vol: 0.8 }); });
        ta = M ? 1.0 : 0.78; t0 = 0.3;
        break;
      }
      case 'roar':
        // a shout that shakes the ground: two rings roll out and the foe reels
        act(w, 0.04, 'Cheering', 0.45);
        for (const t of [0.1, 0.26]) at(t, () => { const G = win.G; roarRing(this, G.x, G.z, dir, 0, sg.col, { speed: 18, life: 0.5, r0: 0.8, r1: 3.6 }); Audio.sfx('roar', { vol: 0.7 }); Engine.addShake(0.35); });
        at(0.4, () => { if (!lose.G.dead) { this.duelAct(lose.G, 'Hit_B', 0.5); P.lean[l].push({ t0: D.t, a: -0.22, hold: 0.25, out: 0.2 }); } });
        ta = M ? 1.0 : 0.72; t0 = 0.35;
        break;
      case 'quake':
        // a leap that comes down with the ground splitting under the foe
        if (!M) at(0.18, () => { const G = win.G; G.air = true; G.vx = G.vz = 0; G.vy = 11; G.y = Math.max(G.y || 0, 0.05); });
        if (!M) at(0.62, () => { const G = lose.G; this.fx.ring(G.x, G.z, 0.6, 6.5, sg.col, 0.6, 0.2, 2.4); this.fx.dust(G.x, G.z, 10, undefined, 1.6); this.field?.churn?.(G.x, G.z, 3); Engine.addShake(1.0); Audio.sfx('quake', { vol: 0.8 }); });
        ta = M ? 0.92 : 0.66; approach = 'lin'; t0 = 0.18;
        break;
      case 'flurry':
        // the officer blurs: afterimages, then a storm of quick cuts
        ghost(0.1); ghost(0.22); ghost(0.34);
        ta = M ? 0.9 : 0.5;
        break;
      case 'volley': {
        // a step back, a string of glowing arrows, then the blade
        act(w, 0.05, win.G.gm.weaponKind === 'bow' ? 'Ranged_Bow_Release' : 'Ranged_Magic_Shoot', 0.4);
        if (!M) key(w, 0.12, -0.6, 'out');
        const shots = Math.min(3, Math.max(1, parts.length - 1));
        for (let k = 0; k < shots; k++) at(0.16 + k * 0.1, () => {
          const G = win.G, F = lose.G;
          this.fx.streak(G.x + dir * 0.5, chest(G), G.z + rand(-0.3, 0.3), F.x - dir * 0.2, chest(F) + rand(-0.3, 0.3), F.z, col.clone().multiplyScalar(1.8), 0.35, 0.3);
          Audio.sfx('arrow', { vol: 0.6 });
        });
        ta = M ? 1.0 : 0.62; t0 = 0.3;
        break;
      }
      case 'feint': {
        // an afterimage steps in and draws the foe's cut; the real blade comes from the side
        const s = Math.random() < 0.5 ? 1 : -1;
        ghost(0.08);
        at(0.3, () => { const F = lose.G; if (!F.dead) { this.duelAct(F, this.duelClip(F.gm, 'strike'), 0.4); this.fx.streak(F.x, chest(F), F.z, F.x - S[l] * 2.2, 0.5, F.z, new THREE.Color('#e8f0ff'), 0.3, 0.25); Audio.sfx('evade', { pan: S[l] * .31 }); } });
        zkey(w, 0.1, 0); zkey(w, 0.36, 1.3 * s, 'out'); zkey(w, 0.62, 0.4 * s, 'in');
        ta = M ? 0.95 : 0.62;
        break;
      }
      case 'charge':
        // a headlong rush that drives the foe back across the field
        for (let k = 0; k < 6; k++) at(0.08 + k * 0.08, () => { const G = win.G; this.fx.dust(G.x, G.z, 2, undefined, 1); });
        at(0.1, () => { const G = win.G; this.fx.arrowTrail(G.x, G.z + 0.9, G.x + dir * 2 * R, G.z + 0.9, col.clone().multiplyScalar(1.4), 3, 0.9); Audio.sfx('hide', { vol: .68, rate: .82 }); });
        ta = M ? 0.85 : 0.52; approach = 'acc';
        break;
      case 'dragon': {
        // a serpent of light coils out ahead of the thrust and strikes first
        at(0.08, () => {
          const G = win.G, F = lose.G, y = chest(G);
          const pts = [];
          for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push([G.x + (F.x - G.x) * u, y + Math.sin(u * Math.PI) * 1.6 + Math.sin(u * 9) * 0.3, G.z + Math.sin(u * Math.PI * 2) * 1.2]); }
          dragonSpirit(this, pts, sg.col, { life: 0.55, radius: 0.35, tail: 0.5 });
          Audio.sfx('dragon', { vol: 0.7 });
        });
        ta = M ? 0.95 : 0.62;
        break;
      }
    }
    const hitO = {
      call: [sg.zh, (weathered ? sg.en + ' · GUARD HOLDS' : sg.en).toUpperCase()], col: sg.col,
      after: (dead) => {
        if (weathered) { D.arcs[l]?.shatter(-S[w]); D.arcs[l] = null; }
        if (!dead) this.sigEffect(w, sg, dmg);
        // a ring of force along the ground, never a dome or column of light that would hang over the fighters
        if (sg.arche === 'heaven' || sg.arche === 'quake') { const F = lose.G; this.fx.ring(F.x, F.z, 0.5, M ? 4.2 : 3.4, sg.col, 0.45, 0.16, 1.6); this.fx.dust(F.x, F.z, 5, undefined, 1.1); }
      },
    };
    const each = weathered ? (j, t) => at(t, () => D.arcs[l]?.flash()) : null;
    if (M) {
      // ---- on horseback: the move's own string of riding blows (js/duel.js SIG_RIDE), in its colour ----
      const T = rideString(win.G.gm.weaponKind || 'sword', parts.length, { name: SIG_RIDE[sg.arche] || 'returning' });
      const r = ride(w, l, parts, T, { t0, label: 'sig', col: sg.col, sig: true, hit: hitO, each, ul: weathered ? 3.0 : 3.2 });
      rush(w, t0, r.tf, crgb);
      // the last blow cleaves down from on high (the heavens), or the ground splits under the foe (a quake)
      if (sg.arche === 'heaven') at(r.tf, () => { const F = lose.G; this.fx.slash(F.x, 3.1 + (F.y || 0), F.z, F.yaw || 0, 2.4, new THREE.Color(sg.col).multiplyScalar(2), Math.PI * 0.9, 0.3, Math.PI / 2); this.fx.dust(F.x, F.z, 6, undefined, 1.3); });
      if (sg.arche === 'quake') at(r.tf, () => { const F = lose.G; this.fx.ring(F.x, F.z, 0.6, 6.5, sg.col, 0.6, 0.2, 2.4); this.fx.dust(F.x, F.z, 10, undefined, 1.6); this.field?.churn?.(F.x, F.z, 3); Audio.sfx('quake', { vol: 0.7 }); });
    } else {
      const uw = 2 * R - ul - reach;
      key(w, 0.06, sg.arche === 'volley' ? -0.6 : 0);
      if (sg.arche === 'volley') key(w, t0, -0.6);
      key(w, ta, uw, approach);
      rush(w, t0, ta, crgb);
      // the blows: on a guard each one lands on the arc of light, which breaks on the last
      const o = { col: sg.col, final: 'spin', gap: sg.arche === 'flurry' ? 0.13 : 0.17, push: weathered ? 0.12 : 0.22, tilt: (j) => (j % 2 ? 0.9 : -0.9), each, hit: hitO };
      const cc = chain(w, l, parts, ta, uw, ul, 'sig', o);
      const tf = cc.tf;
      const kb = (weathered ? 2.2 : sg.arche === 'charge' ? 4.6 : 3.4) + (fatal ? 1.4 : 0);
      key(l, tf + 0.5, cc.ul - kb, 'out');
      key(w, tf + 0.24, cc.uw + 0.4, 'out');
      regroup(tf + 0.85, 0.6);
    }
    // the reveal clears as the card goes up
    P.clr = 0;
    void X; void act; void zkey; void LGx;
  }

  // What a signature move leaves behind (js/duel.js EFFECTS), shown as a call-out just after the heavy blow.
  sigEffect(w, sg, dealt) {
    const D = this.duel, win = this.armies[w], lose = this.armies[1 - w];
    if (!D || !sg.effect) return;
    let big = '', small = '', c = sg.col;
    if (sg.effect === 'drain') { lose.spirit = Math.max(0, (lose.spirit || 0) - 2); big = '氣散'; small = 'SPIRIT SHAKEN'; c = '#c8b0ff'; }
    else if (sg.effect === 'heal') { const h = Math.round(Math.min(win.G.maxhp - win.G.hp, dealt * 0.22)); if (h > 0) { win.G.hp += h; big = `+${h}`; small = 'RECOVERS'; c = '#7fe0a0'; } }
    else if (sg.effect === 'insight') { D.insight[w] = true; big = '看破'; small = 'INSIGHT'; c = '#b9d4ff'; }
    else if (sg.effect === 'momentum') { if (D.streak.side === w) D.streak.n += 1; else D.streak = { side: w, n: 2 }; big = '勢'; small = 'MOMENTUM'; c = '#ffd36a'; }
    else if (sg.effect === 'ward') { D.ward[w] = true; big = '護'; small = 'WARDED'; c = '#cfe6ff'; }
    else if (sg.effect === 'pierce') return; // its work is done in the damage
    if (!big) return;
    this.realEvents.push({ t: 0.55, fn: () => { if (this.duel === D && this.armies) { this.callout(sg.effect === 'drain' ? lose.G : win.G, big, small, c, 'even', null, 1100); this.renderSpirit(); } } });
    void SIG_EFFECTS;
  }

  // A boss officer's second wind (cfg.boss = { side, at, zh, en, line, atk, def, secs, heal }). The first time his
  // health falls to `at` of the whole he rallies: some health back, a full gauge, and for `secs` his whole side
  // strikes harder and takes less; armies of his that were running stand again. Once per battle.
  // cfg.hero is the same thing for the player's own officer (Xiahou Dun and the arrow at Xiaopei).
  bossWatch(B) {
    const a = this.armies[B.side], G = a.G;
    if (a.bossUp || G.dead || this.musouActive || G.hp / G.maxhp > (B.at ?? 0.5)) return;
    a.bossUp = true;
    G.hp = Math.min(G.maxhp, G.hp + G.maxhp * (B.heal ?? 0.15));
    a.musou = 100;
    a.buff.atk = Math.max(a.buff.atk, B.atk ?? 1.25);
    a.buff.def = Math.max(a.buff.def, B.def ?? 1.15);
    a.buff.t = Math.max(a.buff.t, B.secs ?? 25);
    for (const c of a.corps) { c.morale = Math.max(c.morale, 0.9); if (c.rout > 0 && c.alive > 0) this.endRout(c); }
    this.stamp(B.zh || '奮起', B.en || 'SECOND WIND', a.side === 0 ? 'win' : 'lose');
    if (B.line) this.soon(() => this.armies && this.mode === 'fight' && this.sayText(a.side, B.line), 1950); // (once the title has gone)
    Audio.sfx('roar', { vol: 0.6 });
    Engine.flash(a.fac.color2 || '#ffffff', 0.22, 0.004);
    this.fx.ring(G.x, G.z, 1, 10, a.fac.color2 || a.fac.color, 0.3, 0.25, 5);
    this.climax();
  }

  // ---------------- end ----------------
  onTimeout() {
    if (this.cfg.endure) { // the column held until the way out cleared
      this.stamp(this.cfg.endure.zh || '脫出', this.cfg.endure.en || 'BROKE OUT', this.cfg.endure.side === 0 ? 'win' : 'lose');
      this.finish(this.cfg.endure.side, { timeout: true, escaped: true });
      return;
    }
    const { winner, even, holds } = this.clockGoesTo();
    this.stamp('時間切', 'TIME UP');
    // Versus: a dead-even field is nobody's (the campaign gives it to the left, which is the player; here both are)
    this.finish(winner, { timeout: true, held: holds, draw: this.versus && !this.cfg.siege && even });
  }

  // Whose the field would be if the clock ran out now: six parts men, four parts the officer's health.
  clockGoesTo() {
    const [A, Bv] = this.armies;
    // (a team: every officer counts, the fallen for nothing and those waiting for the health they left with)
    const fit = (a) => (a.tag ? a.tag.reduce((n, t, i) => n + (t.out ? 0 : Math.max(0, i === a.tagIdx ? a.G.hp : t.hp) / t.gs.maxhp), 0) / a.tag.length : a.G.hp / a.G.maxhp);
    const sc = (a) => a.alive / Math.max(1, a.start) * 0.6 + fit(a) * 0.4;
    const even = Math.abs(sc(A) - sc(Bv)) < 1e-6, siege = this.cfg.siege;
    // a wall held until time runs out is held. Between two players that would be too much (most rounds end on
    // the clock), so there the gate's holder wins only a clock that is dead even. Warlords on the campaign map
    // (cfg.walls, js/lords.js) fight for a real town with real walls: there the campaign's rule stands.
    const holds = !!siege && (!this.versus || even || !!this.cfg.walls);
    return { winner: holds ? siege.side : sc(A) >= sc(Bv) ? 0 : 1, even: even && !holds, holds };
  }

  // What is left of each side, as the campaign counts it.
  tally() {
    return this.armies.map((a) => {
      const left = (c) => this.menOf(c);
      return {
        troops: a.corps.filter((c) => c.own).reduce((n, c) => n + left(c), 0), hp: Math.max(0, Math.round(a.G.hp)), dead: a.G.dead, musou: Math.round(a.musou), kos: this.kos[a.side],
        corps: a.corps.map((c) => ({ key: c.key, type: c.homeType || c.type, gen: c.leader?.id || null, troops: left(c), start: c.real })),
        // every man of the side, and (a team) each officer: who stood at the end, and with how much health
        men: a.corps.reduce((n, c) => n + left(c), 0), lead: a.gen.id,
        team: a.tag ? a.tag.map((t, i) => ({ id: t.gen.id, hp: Math.max(0, Math.round(i === a.tagIdx ? a.G.hp : t.hp)), maxhp: t.gs.maxhp, out: !!t.out || (i === a.tagIdx && a.G.dead) })) : null,
      };
    });
  }

  finish(winner, info = {}) {
    if (this.result) return;
    if (this.withdrawPrompt?.open) this.withdrawPrompt.close();
    const draw = !!info.draw;
    if (info.defeated) {
      this.feats.artKO = this.musouActive === this.armies[winner] || this.fin?.a === this.armies[winner];
      if (this.mode === 'duel' && this.duel) this.feats.duel = { won: winner, clean: this.armies[winner].G.hp >= this.duel.hp0[winner] - 0.5 };
    }
    this.result = { winner: draw ? -1 : winner, ...info };
    this.mode = 'end';
    this.duel = null;
    this._musouWant = [0, 0];
    this._musouSeen = new Set();
    if (this.plan) this.endPlan();
    this.dropStroke();
    for (const a of this.armies) for (const c of a.corps) if (c.path) { c.path.mark.finish(1); c.path = null; }
    if (this.drawMode) this.toggleDraw(false, true);
    if (this.dare) { this.dare = null; this.hud?.querySelector('.dare-card')?.classList.add('hidden'); this.hud?.classList.remove('daring'); }
    this.hudEls?.duel.classList.add('hidden');
    this.hud?.classList.remove('dueling');
    Engine.grade.uniforms.uLetterbox.value = 0.6;
    Engine.timeScale = info.defeated ? 0.25 : 1;
    this.realEvents.push({ t: info.defeated ? 1.2 : 0.3, fn: () => { Engine.timeScale = 1; } });
    const playerWon = winner === 0;
    const spectate = (this.armies[0].ai && this.armies[1].ai) || this.versus; // nobody's victory or defeat: the winner is named
    // won by a player whose officer took no damage: a ceremony takes the stamp's place (js/flawless.js)
    // (getting away is no victory in the field: the stamp says ESCAPED)
    const whole = !draw && !info.withdraw && !info.escaped && !this.armies[winner].ai && (info.whole ?? unhurt(this.armies[winner]));
    const at = info.timeout ? 2.2 : 1.0;
    const over = () => {
      if (!this.armies) return;
      const out = {
        winner: draw ? -1 : winner, draw, feats: this.feats,
        timeout: !!info.timeout, held: !!info.held, withdraw: !!info.withdraw, defeated: !!info.defeated, retreated: !!info.retreated, escaped: !!info.escaped,
        // survivors are counted back up to campaign numbers; `troops` is the commander's own men, `corps` every army
        sides: this.tally(),
      };
      if (whole) out.sides[winner].whole = true;
      this.leave(out);
    };
    if (!draw) {
      this.say(winner, 'victory', true);
      this.soon(() => this.armies && this.say(1 - winner, 'defeat', true), 1400);
    }
    this.realEvents.push({ t: at, fn: () => {
      if (!this.armies) return;
      if (whole) flawlessRite(this, winner, this.cfg.flawless?.(winner), over); // (it ends the battle when it is tapped away)
      else if (draw) this.stamp('平手', 'DRAW');
      else if (spectate) this.stamp('決着', `${esc(this.armies[winner].gen.name)} WINS`);
      else if (info.withdraw) this.stamp('撤退', 'WITHDRAWN', 'lose');
      else if (info.escaped) this.stamp(this.cfg.endure?.zh || '脫出', playerWon ? this.cfg.endure?.en || 'ESCAPED' : 'THEY GOT AWAY', playerWon ? 'win' : 'lose');
      else this.stamp(playerWon ? '勝利' : '敗北', playerWon ? 'VICTORY' : 'DEFEAT', playerWon ? 'win' : 'lose');
      Audio.music(playerWon || spectate ? 'victory' : 'defeat');
      if (!draw && !whole) Audio.sfx(playerWon || this.versus ? 'victory' : 'defeat');
      if (!draw && this.armies[winner].alive > 3) Audio.sfx('cheer', { vol: 0.6 });
    } });
    if (!whole) this.realEvents.push({ t: 4.2, fn: over });
  }

  // The field is left with `out`. The screen goes dark first (cfg.curtain), with the winners still on the field: taken away
  // before that, they were seen to vanish, and an empty field faded out.
  leave(out) {
    const on = this.armies;
    const go = () => {
      if (!on || this.armies !== on) return; // (dropped in the meantime: App.abandon)
      const res = this.resolve;
      Engine.grade.uniforms.uLetterbox.value = 0;
      this.cleanup();
      Audio.ambience(null);
      res?.(out);
    };
    if (this.cfg.curtain) this.cfg.curtain().then(go, go); else go();
  }

  // Versus: the match is called off from the pause card. Nobody wins, and it ends there and then.
  vsEnd() {
    if (!this.versus || !this.armies || this.result) return;
    this.result = { winner: -1, ended: true };
    this.mode = 'end';
    this._move?.end?.(true);
    this.leave({ winner: -1, ended: true, sides: this.tally() }); // (on the campaign map it is settled from here: js/lords.js)
  }

  // The battle is dropped where it stands, and whoever waits for its outcome is never told (App.abandon).
  halt() {
    if (!this.armies) return;
    this.result = { winner: -1, ended: true };
    this.mode = 'end';
    this.resolve = null;
    this._move?.end?.(true);
    Engine.grade.uniforms.uLetterbox.value = 0;
    this.cleanup();
    Audio.ambience(null);
  }

  // ---------------- visuals & camera ----------------
  updateRanks() {
    const camera = this.camera;
    camera.updateMatrixWorld();
    const vp = (this._vp ||= new THREE.Matrix4()).multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const view = (this._view ||= new THREE.Frustum()).setFromProjectionMatrix(vp);
    const crowded = this.armies[0].start + this.armies[1].start >= 110;
    const px = camera.projectionMatrix.elements[5] * window.innerHeight * .84;
    const threshold = Engine.qualityName === 'high' ? 32 : Engine.qualityName === 'medium' ? 44 : 54;
    for (const a of this.armies) for (const c of a.corps) {
      const dx = camera.position.x-c.cx, dz = camera.position.z-c.cz;
      const dist = Math.sqrt(dx*dx + dz*dz + camera.position.y**2);
      // Hysteresis prevents the geometry popping back and forth as the camera tracks the line.
      c.distant = (crowded || c.T.big) && px * (c.T.big ? 1.7 : 1) < dist * threshold * (c.distant ? 1.16 : 1);
      c.mesh.update(c.units, Engine.time, view, c.distant);
    }
  }

  updateVisuals(dt) {
    const t = Engine.time;
    this.naval?.draw(dt);
    // Duel tracks, hit stops and animation mixers must share one clock.
    this.poseTime += dt;
    for (const a of this.armies) {
      const G = a.G;
      G.gm.root.position.set(G.x, G.y || 0, G.z);
      G.gm.root.rotation.y = G.yaw;
      if (G.act && (G.act.left -= dt) <= 0) G.act = null;
      animateGeneral(G.gm, { gait: true, moving: G.moving, walk: G.walk, atk: G.atk, special: G.special, artClip: G.artClip, dead: G.dead, deadT: G.deadT, fallFwd: G.fallFwd, act: G.act, back: G.back, twist: G.twist, turn: G.turnK, look: G.look, aim: this.mode === 'duel' ? G.aimP : null, hit: this.mode !== 'duel' && G.hitK && G.hitT > 0 ? { k: G.hitK, t: G.hitT, x: G.hitFrom.x, z: G.hitFrom.z } : null, chant: G.chant && !G.dead, cheer: (G.cheer && !G.dead) || (this.mode === 'end' && this.result?.winner === a.side && !G.dead) }, this.poseTime);
      const art = this._move?.live && this._move.a === a ? this._move : null;
      // Keep standards out of the space between the duel camera and the officer.
      if (a.genFlag) a.genFlag.visible = !G.dead && this.mode !== 'duel' && !art;
      const swing = (this.mode === 'duel' || art || (G.gm.gearHue && this.mode === 'fight')) && !G.dead && G.gm.bladePoints &&
        G.gm.cur.name?.includes('_Attack_') && !REDUCED_MOTION();
      if (swing && !a.blade) a.blade = new BladeTrail(this.scene);
      if (a.blade && (swing || a.blade.count)) {
        a.blade.update(G.gm, swing, this.poseTime, art?.hue ?? G.gm.gearHue ?? a.fac.color2 ?? a.fac.color);
      }
      if (a.heroAura) {
        // in a duel only the ground sigil and a few embers stay: a column of light around a rider reads as a stuck effect up close
        const inDuel = this.mode === 'duel';
        const I = G.dead ? 0 : inDuel || this.fin?.a === a ? 0.45 : (G.special ?? -1) >= 0 || this.musouActive === a ? 1.8 : a.musou >= 100 ? 1.2 : (a.gs.awake ? 0.95 : 0.6) + (a.musou / 100) * (a.gs.awake ? 0.2 : 0.35);
        // (the embers keep their size against the officer: fixed in pixels, they hid him in a white ball on a small screen)
        a.heroAura.u.uPx.value = Math.min(1, (Engine.renderer?.domElement?.height || 900) / 900);
        a.heroAura.update(t, G.x, G.y || 0, G.z, I, !!G.gm.mounted, !inDuel && this.fin?.a !== a);
        a.heroAura.group.visible = !G.dead || a.heroAura.u.uI.value > 0.02;
        if (G.gm.rim) {
          const R = G.gm.rim;
          R._base ||= R.uRimColor.value.clone();
          if (G.flashT > 0) {
            G.flashT -= dt;
            R.uRimColor.value.set(G.flashCol);
            R.uRimK.value = 1.2 + 2.5 * Math.max(0, G.flashT);
          } else {
            R.uRimColor.value.copy(R._base);
            R.uRimK.value = G.dead ? 0 : 0.25 + Math.min(1.5, I) * 0.35 + (a.gs.awake ? 0.22 : 0);
          }
        }
      }
      a.aura.position.set(G.x, 0.06, G.z);
      a.aura.visible = !G.dead;
      a.aura.material.opacity = 0.55 + Math.sin(t * 4) * 0.2 + (a.musou >= 100 ? 0.4 : 0);
      a.aura.rotation.z += dt;
      // the class aura: the circle his men gain by standing in (brighter on the player's side, pulsing when the musou is full)
      const full = a.musou >= 100;
      const rk = G.dead || this.mode === 'duel' || this.cfg.duelOnly ? 0 : (a.side === 0 ? 0.74 : 0.58) + (full ? 0.16 + Math.sin(t * 5) * 0.12 : 0);
      a._rk = (a._rk ?? 0) + (rk - (a._rk ?? 0)) * Math.min(1, dt * 4);
      a.ring.update(G.x, G.z, a.auraR, a._rk, t * (a.cls === 'mage' ? -0.2 : 0.12));
      a.kit?.update(t, dt, G.x, G.z, a.musou / 100, !G.dead && this.mode !== 'duel', a.auraR, a.wallT > 0);
      if (a.musou >= 100 && !G.dead && Math.random() < 0.5) this.fx.glowTrail(G.x + rand(-0.8, 0.8), rand(0.5, 3), G.z + rand(-0.8, 0.8), SPECIAL_COL[a.gen.special?.kind] || [1, 0.8, 0.3], 0.7);
      if (a.buff.t > 0 && Math.random() < 0.3) {
        const u = a.units[Math.floor(Math.random() * a.units.length)];
        if (u && !u.dead) this.fx.glowTrail(u.x, 0.5, u.z, [1, 0.8, 0.3], 0.5);
      }
      // carried banners
      for (const c of a.corps) for (const f of c.flags) {
        let u = c.units[f.unit];
        if (!u || u.dead) {
          const alt = c.units.find((x) => !x.dead);
          if (alt) { f.unit = alt.idx; u = alt; }
        }
        if (u && !u.dead) {
          f.obj.visible = !f.off; // (off: it would hang in front of the last blow, js/musoufin.js)
          f.obj.position.set(u.x - Math.sin(u.yaw) * 0.3, (u.y || 0) + (c.T.id === 'beast' ? 5.5 : c.T.mount ? 3.4 : 2.7), u.z - Math.cos(u.yaw) * 0.3);
          f.obj.rotation.y = u.yaw + Math.PI / 2;
        } else f.obj.visible = false;
      }
    }
    if (this.slowmo > 0) this.slowmo -= dt;
    const fl = Engine.grade.uniforms.uFlash;
    fl.value = Math.max(0, fl.value - dt * 1.8);
  }

  // ---------------- camera ----------------
  // The field camera is one rig that looks down the field from the near side. A frame {x, z, s, tilt} says
  // where it stands: s scales its height and distance together, tilt (0..1) raises it toward a map-like
  // view for planning. The director below decides the frame; the player can take it over at any time.
  camRig(f) {
    const ph = this._portrait ? 1.25 : 1, pd = this._portrait ? 1.2 : 1, t = f.tilt || 0;
    return { px: f.x, py: lerp(13.2, 30, t) * f.s * ph, pz: f.z + lerp(36, 23, t) * f.s * pd, tx: f.x, ty: 1.5, tz: f.z - 3 * f.s };
  }

  // where a point on the ground would appear (in -1..1 screen units) from rig r; false if it is behind the lens
  camNdc(r, X, Z, out) {
    const fy = r.ty - r.py, fz = r.tz - r.pz, fl = Math.hypot(fy, fz), ay = fy / fl, az = fz / fl;
    const vx = X - r.px, vy = -r.py, vz = Z - r.pz;
    const d = vy * ay + vz * az;
    if (d < 0.5) { out[0] = 0; out[1] = -9; return false; }
    out[0] = vx / (d * this._th * this._asp);
    out[1] = (vy * -az + vz * ay) / (d * this._th);
    return true;
  }

  // The part of the screen the HUD leaves free, in -1..1 units: the action is framed inside it.
  camSafe() {
    const now = performance.now();
    if (this._safe && now - this._safe.at < 600) return this._safe;
    const w = window.innerWidth, h = window.innerHeight;
    const S = { l: -0.9, r: 0.9, top: 0.5, bot: -0.55, at: now };
    if (this.hud) {
      const t = this.hud.querySelector('.bh-top')?.getBoundingClientRect();
      if (t?.height) S.top = 1 - 2 * clamp((t.bottom + 10) / h, 0.1, 0.36);
      const o = this.hud.querySelector('.bh-orders')?.getBoundingClientRect();
      const ch = w > h ? this.hud.querySelector('.bh-corps')?.getBoundingClientRect() : null;
      let ot = Math.min(o?.height ? o.top : h, ch?.height ? ch.top : h);
      if (this.versus && this.hudLayout?.pads) ot = Math.min(...this.hudLayout.pads.map((p) => p.box.y)) * (this.hudLayout.k || 1);
      if (ot < h) S.bot = -1 + 2 * clamp((h - ot + 12) / h, 0.08, w > h ? 0.4 : 0.26);
      const card = this.plan && this.hud.querySelector('.plan-card')?.getBoundingClientRect();
      if (card?.height) {
        if (card.left > w * 0.35) S.r = Math.min(S.r, -1 + 2 * (card.left - 12) / w); // a panel down the right side
        else S.bot = Math.max(S.bot, -1 + 2 * clamp((h - card.top + 12) / h, 0.1, 0.5)); // a sheet across the bottom
      }
    }
    return (this._safe = S);
  }

  // The frame that shows ground box B (padded) inside the free part of the screen, as close as the limits allow.
  camFit(B, tilt, pad, S, smin, smax, keepX) {
    const cx = (B.x0 + B.x1) / 2, hx = (B.x1 - B.x0) / 2 + pad, zA = B.z0 - pad * 0.7, zB = B.z1 + pad * 0.7;
    const midY = (S.top + S.bot) / 2, midX = (S.l + S.r) / 2, halfX = (S.r - S.l) / 2;
    const f = { x: 0, z: 0, s: 1, tilt }, o = [0, 0];
    const place = (sc) => {
      f.s = sc; f.x = 0;
      // stand where the box sits in the middle of the free band, top to bottom
      let lo = zA - 160 * sc, hi = zB + 160 * sc, yA = 0, yB = 0, r;
      for (let i = 0; i < 16; i++) {
        f.z = (lo + hi) / 2;
        r = this.camRig(f);
        this.camNdc(r, 0, zA, o); yA = o[1];
        this.camNdc(r, 0, zB, o); yB = o[1];
        if ((yA + yB) / 2 > midY) hi = f.z; else lo = f.z;
      }
      this.camNdc(r, hx, zB, o);
      return yB >= S.bot && yA <= S.top && o[0] <= halfX;
    };
    let lo = smin, hi = smax;
    if (place(lo)) hi = lo;
    else for (let i = 0; i < 11; i++) { const m = (lo + hi) / 2; if (place(m)) hi = m; else lo = m; }
    const ok = place(hi);
    this.camNdc(this.camRig(f), 1, (zA + zB) / 2, o);
    const perM = Math.max(1e-4, o[0]); // screen units per metre across, at the middle of the box
    let mx = cx;
    if (!ok && keepX !== undefined) {
      // the box is wider than the widest view (a phone held upright): stay with the player's own troops
      const reach = Math.max(4, halfX / perM - 16);
      mx = clamp(cx, keepX - reach, keepX + reach);
    }
    // slide sideways so the box is centred in the free band, not on the whole screen
    f.x = mx - midX / perM;
    return f;
  }

  // does frame f still show box B? (with a little slack, so it is not redone for a step either way)
  camHolds(f, B, S) {
    const r = this.camRig(f), o = [0, 0];
    for (const x of [B.x0, B.x1]) {
      this.camNdc(r, x, B.z1, o);
      if (o[0] < S.l - 0.07 || o[0] > S.r + 0.07 || o[1] < S.bot - 0.1) return false;
      this.camNdc(r, x, B.z0, o);
      if (o[0] < S.l - 0.07 || o[0] > S.r + 0.07 || o[1] > S.top + 0.2) return false;
    }
    return true;
  }

  // What the picture has to hold. It is anchored on the player's officer: the clash around him is kept at a
  // size you can read, and anything that would stretch the view too far (a wing circling wide, men streaming
  // away in a rout, survivors rallying at the far end) is left to the map in the corner. Until the lines
  // first meet, both armies are the picture.
  camSubjects() {
    const [A, E] = this.armies;
    const B = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
    const add = (x, z, rx, rz) => { if (x - rx < B.x0) B.x0 = x - rx; if (x + rx > B.x1) B.x1 = x + rx; if (z - rz < B.z0) B.z0 = z - rz; if (z + rz > B.z1) B.z1 = z + rz; };
    const body = (c) => c.cx !== undefined && c.alive >= 3 && !(c.rout > 0);
    const h = A.home, eh = E.home;
    // the picture hangs on the army you have picked; otherwise on wherever your armies are fighting
    const sel = this.sel && body(this.sel) ? this.sel : null;
    let fn = 0, fx = 0, fz = 0;
    // (Versus: the picture hangs on the fighting of both sides alike, and before it on the ground between them)
    for (const c of this.versus ? [...A.corps, ...E.corps] : A.corps) if (body(c) && c.engaged > 2 && !(c.fullFlank && c.order === 'flank')) { fn += c.alive; fx += c.cx * c.alive; fz += c.cz * c.alive; }
    const mid = () => {
      const P = [A, E].map((a) => (!a.G.dead ? a.G : body(a.home) ? { x: a.home.cx, z: a.home.cz } : null)).filter(Boolean);
      return P.length ? { x: P.reduce((n, p) => n + p.x, 0) / P.length, z: P.reduce((n, p) => n + p.z, 0) / P.length } : { x: 0, z: 0 };
    };
    const anc = this.versus ? (fn ? { x: fx / fn, z: fz / fn } : mid())
      : sel ? { x: sel.cx, z: sel.cz } : fn ? { x: fx / fn, z: fz / fn } : !A.G.dead ? A.G : body(h) ? { x: h.cx, z: h.cz } : !E.G.dead ? E.G : { x: eh.cx ?? 0, z: eh.cz ?? 0 };
    const seen = this._camIn || (this._camIn = {});
    const near = (x, z, key, r = 38) => {
      if (!this._clashed) return true;
      // (a little slack between coming into the picture and leaving it, so nothing flickers at the edge)
      return (seen[key] = Math.hypot(x - anc.x, (z - anc.z) * 1.5) < (seen[key] ? r + 8 : r));
    };
    add(anc.x, anc.z, 3, 3);
    for (const a of this.armies) {
      const own = this.versus ? 46 : a.side === 0 ? 50 : 38; // how far off this side stays in the picture
      if (!a.G.dead && near(a.G.x, a.G.z, 'g' + a.side, own)) add(a.G.x, a.G.z, 2.5, 2.5);
      for (const c of a.corps) {
        if (!body(c)) continue;
        const k = a.side + '.' + c.i, r = own; // your own armies stay in the picture from further off
        if (c.fullFlank && c.order === 'flank') { if (near(c.cx, c.cz, 'f' + k, r)) add(c.cx, c.cz, 3, 3); continue; } // away round the flank: just where it is
        if (near(c.cx, c.cz, 'b' + k, r)) add(c.cx, c.cz, Math.min(c.hd, 14), Math.min(c.hw, 14));
        const n = [0, 0], sx = [0, 0], sz = [0, 0];
        for (const u of c.units) if (!u.dead && (u.fl === 1 || u.fl === 2)) { const w = u.wing > 0 ? 1 : 0; n[w]++; sx[w] += u.x; sz[w] += u.z; }
        for (let w = 0; w < 2; w++) if (n[w] >= 2 && near(sx[w] / n[w], sz[w] / n[w], 'w' + k + w)) add(sx[w] / n[w], sz[w] / n[w], 3, 3);
      }
    }
    B.z0 = Math.max(B.z0, anc.z - 30); B.z1 = Math.min(B.z1, anc.z + 22);
    B.ax = anc.x;
    return B;
  }

  /** Is the camera at a caster's shoulder now (a full Musou, not a quick one)? */
  moveShot() {
    const M = this._move;
    return !!(M?.live && M.big && this.mode === 'fight' && !this.result && !this.camState.manual && !REDUCED_MOTION() && (M.a.side === 0 || this.armies[0].ai || this.versus));
  }
  /** Which way something that flies along pts ([x, y, z] each) in `life` seconds will cross the screen, against the ground
   *  behind it: -1 left, 1 right. The camera is taken from where it stands now to where the move is bringing it. */
  crosses(pts, life = 1) {
    const c = this.camState, asp = this._asp || 1.6, th = this._th || 0.36;
    const now = { px: c.x, pz: c.z, tx: c.tx, tz: c.tz };
    let then = now;
    if (this.moveShot()) {
      // (the same camera, settled on what it is following: with ux and uz left out, moveCam takes the aim at once)
      const M = this._move, G = M.a.G, [fx, fz] = this.superCam ? this.superCam.fn() : [G.x, G.z];
      then = moveCam({ side: M.cam?.side, phi: M.cam?.phi, t: M.cam?.t }, G, fx, fz, this._portrait, th, asp, life * 0.5, this.herd(M.a));
    }
    const mix = (a, b, k) => a + (b - a) * k, C = { px: 0, pz: 0, tx: 0, tz: 0 };
    const seen = (p) => { const fx = C.tx - C.px, fz = C.tz - C.pz, L = Math.hypot(fx, fz) || 1, dx = p[0] - C.px, dz = p[2] - C.pz, d = (dx * fx + dz * fz) / L; return d < 1 ? null : (dz * fx - dx * fz) / L / d / (th * asp); };
    let sum = 0, all = 0;
    for (let i = 1; i < pts.length; i++) {
      const k = 1 - Math.exp(-2.2 * life * (i - 0.5) / (pts.length - 1));
      for (const q in C) C[q] = mix(now[q], then[q], k);
      const a = seen(pts[i - 1]), b = seen(pts[i]);
      if (a === null || b === null) continue;
      all += b - a;
      if (Math.abs(a) < 1.2 || Math.abs(b) < 1.2) sum += clamp(b, -1.4, 1.4) - clamp(a, -1.4, 1.4);
    }
    return (sum || all) < 0 ? -1 : 1;
  }

  updateCamera(dt) {
    const c = this.camState;
    const [A, Bv] = this.armies || [];
    if (!A) return;
    const portrait = this._portrait = window.innerHeight > window.innerWidth;
    this.camera.fov = portrait ? 62 : 40;
    this._th = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this._asp = this.camera.aspect || 1.6;
    const smin = portrait ? 0.8 : 0.75, smax = portrait ? 2.5 : 2.0;
    let px, py, pz, tx, ty, tz, k = 2.2, director = false;
    if (this.mode === 'intro' && this.cfg.duelOnly) {
      // two men and no armies: one is shown as he speaks, then the other, each from low in front of him. (The pull back
      // over both armies left two riders far apart on an empty field, one of them off the screen.)
      const p = Math.min(1, this.introT / this.introLen), i = p < 0.5 ? 0 : 1, q = p < 0.5 ? p * 2 : p * 2 - 1;
      const G = this.armies[i].G, dir = this.armies[i].dir, big = G.gm.beast ? 4 : G.gm.mounted ? 2.2 : 0;
      const ang = 0.95 - 0.35 * q, dist = (portrait ? 9 : 7) + big - 0.8 * q, hy = chestY(G);
      px = G.x + dir * Math.cos(ang) * dist; pz = G.z + Math.sin(ang) * dist; py = Math.max(1.2, hy * 0.7);
      tx = G.x + dir * 0.6; ty = hy + dist * this._th * (portrait ? 0.12 : 0.3); tz = G.z; // (he stands under the lines of speech)
      k = 6;
      if (this._introCut !== i) { this._introCut = i; c.x = px; c.y = py; c.z = pz; c.tx = tx; c.ty = ty; c.tz = tz; }
    } else if (this.mode === 'intro') {
      // from the player's officer out to the opening view of both armies
      const p = Math.min(1, this.introT / this.introLen);
      const e = p * p * (3 - 2 * p);
      const B0 = this.camSubjects();
      const r = this.camRig(c.fr || (c.fr = this.camFit(B0, 0, 5, this.camSafe(), smin, smax, B0.ax)));
      px = lerp(A.G.x - 14, r.px, e); py = lerp(5, r.py, e); pz = lerp(14, r.pz, e);
      tx = lerp(A.G.x + 10, r.tx, e); ty = lerp(2.5, r.ty, e); tz = lerp(0, r.tz, e);
      k = 3;
    } else if (this.mode === 'musou' && this.musouActive && this._move?.big && (this.musouActive.side === 0 || A.ai || this.versus)) {
      // The close-up belongs to the musou you call yourself, the first time he uses it (musouBig); the enemy's is announced by its banner alone.
      // It snaps in low in front of him, looking up, and swings slowly round him as the power gathers. When the
      // banner arrives across the lower part of the screen, the frame tilts so that he stands above it.
      const G = this.musouActive.G, side = this.musouActive.dir || 1;
      const t = this.drama?.a === this.musouActive ? this.drama.t : MUSOU_OPEN;
      const e = 1 - Math.pow(1 - clamp(t / MUSOU_OPEN, 0, 1), 2);
      const big = G.gm.beast ? 4 : G.gm.mounted ? 1.4 : 0;
      const herd = this.herd(this.musouActive);
      const ang = 1.0 + 0.55 * e, dist = (portrait ? 10 : 8) - 1.8 * e + big + herd * 5;
      const hy = chestY(G);
      px = G.x + side * Math.cos(ang) * dist; pz = G.z + Math.sin(ang) * dist; py = Math.max(1.1, hy * 0.5 + 0.35 + big * 0.2) + herd * 7;
      // clear of the banner: on a wide screen it runs low, so aim below him and he rises into the top of the frame;
      // on an upright one it runs high, so he sinks into the lower half
      const lift = clamp((t - BAND_IN + 0.1) / 0.3, 0, 1) * dist * this._th * (portrait ? -0.3 : 0.36);
      tx = G.x + side * 0.4; ty = hy + 0.2 - lift; tz = G.z;
      k = t < 0.22 ? 14 : 5;
    } else if (this.fin?.cam) {
      // the last blow of a Musou: a cut to a close-up from below (hidden by the impact frames), pushing in slowly
      ({ px, py, pz, tx, ty, tz } = finCam(this.fin, portrait, this._th, this._asp));
      k = 9;
      if (!this.fin.cut) { this.fin.cut = true; c.x = px; c.y = py; c.z = pz; c.tx = tx; c.ty = ty; c.tz = tz; }
    } else if (this.moveShot()) {
      // while the move runs: low behind his shoulder, looking along the aim
      const M = this._move, G = M.a.G;
      if (this.superCam && this.superCam.t > 0) this.superCam.t -= dt;
      const [fx, fz] = this.superCam ? this.superCam.fn() : [G.x, G.z];
      ({ px, py, pz, tx, ty, tz } = moveCam(M.cam || (M.cam = {}), G, fx, fz, portrait, this._th, this._asp, dt, this.herd(M.a)));
      k = 5;
      c.fr = null;
    } else if (this.mode === 'duel' && this.duel) {
      // Side-on. Between exchanges the frame holds both champions at their marks. When a blow lands it closes
      // on the pair and leans toward whoever was struck, leaving room on that side for them to be driven
      // back. It eases in during the freeze and out again as they re-form: never a cut.
      const D = this.duel, F = D.focus && Engine.time < D.focus.until ? D.focus : null;
      let lo = Math.min(A.G.x, Bv.G.x), hi = Math.max(A.G.x, Bv.G.x);
      let pad = portrait ? (D.mounted ? 1.5 : 1) : D.mounted ? 3 : 2.25, dmin = 10;
      if (F && F.v !== undefined) {
        const far = this.armies[F.v].G.x + F.dir * (portrait ? 1.2 : 2.2);
        lo = Math.min(lo, far); hi = Math.max(hi, far);
        pad = portrait ? 0.9 : 1.5; dmin = D.mounted ? 10 : 8;
      } else if (F) { pad = portrait ? 0.9 : 1.6; dmin = D.mounted ? 10.5 : 8; }
      else if (hi - lo < 2 * D.R) { const m = (lo + hi) / 2; lo = m - D.R; hi = m + D.R; }
      const elephant = A.G.gm.beast || Bv.G.gm.beast;
      if (elephant) { dmin = Math.max(dmin, 4.45 / this._th); pad += .85; }
      const dist = clamp(((hi - lo) / 2 + pad) / (this._th * this._asp) * 1.05, dmin, portrait ? 44 : 30);
      // A low tracking arc through the approach, then ease back to the two-shot.
      const progress = D.phase === 'show' && !REDUCED_MOTION() ? clamp((D.t + 0.4) / (D.plan.end + 0.4), 0, 1) : 0;
      const arc = Math.sin(progress * Math.PI);
      const orb = (portrait ? 0.6 : 0.12) + Math.sin(Engine.time * 0.15) * 0.12 +
        (D.plan?.lead || 0) * arc * (portrait ? 0.08 : 0.23);
      const cx = (lo + hi) / 2;
      px = cx + Math.sin(orb) * dist; py = 2.4 + dist * 0.17 - arc * (D.mounted ? 0.95 : 0.72); pz = D.mz + Math.cos(orb) * dist;
      // on a landscape phone the fighters stand a little higher in the frame, clear of the banner under their feet
      tx = cx; ty = elephant ? 3.08 : portrait ? 2.1 : D.mounted ? 2.2 : 1.7; tz = D.mz;
      // during an exchange it keeps up with riders galloping through to the far end
      k = F ? 7 : D.phase === 'show' ? 5 : 3;
    } else {
      director = true;
      const S = this.camSafe();
      const alive = [A, Bv].filter((a) => !a.G.dead);
      const around = (x, z, rx, rz) => ({ x0: x - rx, x1: x + rx, z0: z - rz, z1: z + rz });
      let want, tau = 0.5;
      if (this.superCam && this.superCam.t > 0) this.superCam.t -= dt;
      if (this.result && alive.length === 1) {
        // the fight is over: close on the victor
        want = this.camFit(around(alive[0].G.x, alive[0].G.z, 6, 4), 0, 0, S, 0.58, 0.58);
      } else if (this.plan && c.planView && this.plan.box) {
        // an order is being considered: rise for a clear view of everything it touches
        want = this.camFit(this.plan.box, 0.6, 4, S, smin, smax + 0.8);
        tau = 0.4;
      } else if (c.manual && c.man) {
        // the player's own framing stays exactly where they left it
        want = c.man;
        want.tilt = this.plan ? 0.6 : 0;
        tau = 0.16;
      } else if (this.superCam && this.superCam.t > 0 && (this.mode === 'fight' || this.mode === 'musou') && !(this._move?.live && !this._move.big)) {
        // a super move: lean in on it, from the same angle (a quick one is watched from where the camera stands)
        const [fx, fz] = this.superCam.fn();
        const sc = 0.62 * this.superCam.d;
        want = this.camFit(around(fx, fz, 8, 5), 0, 0, S, sc, sc);
        tau = 0.35;
        c.fr = null; // re-frame from scratch afterwards
      } else {
        // The director. It settles on a frame and leaves it alone while the action stays comfortably inside.
        // When something is about to leave the picture it follows at once; when the frame has merely grown
        // loose or lopsided it waits a moment, then eases over at a speed set by how far off it is.
        const B = this.camSubjects();
        const fit = this.camFit(B, 0, 5, S, smin, smax, B.ax);
        const t = c.fr || (c.fr = { ...fit });
        const err = Math.max(Math.abs(fit.x - t.x) / (6.5 * t.s), Math.abs(fit.z - t.z) / (9 * t.s), Math.abs(Math.log(fit.s / t.s)) / 0.2);
        const out = !this.camHolds(t, B, S);
        c.hold = out ? c.hold + dt * 6 : err > 1 ? c.hold + dt : 0;
        if (!c.chase && c.hold > 1.6) c.chase = true;
        if (c.chase) {
          const q = clamp(err, 0.3, 2.5) * (out ? 2.5 : 1);
          const step = (v, to, max) => v + clamp(to - v, -max, max);
          t.x = step(t.x, fit.x, 5 * t.s * q * dt);
          t.z = step(t.z, fit.z, 4 * t.s * q * dt);
          t.s *= Math.exp(clamp(Math.log(fit.s / t.s), -0.07 * q * dt, 0.2 * q * dt)); // pulls back quickly, closes in slowly
          if (err < 0.12 && !out) { c.chase = false; c.hold = 0; }
        }
        t.tilt = 0;
        want = t;
      }
      // ease toward the wanted frame (no sudden starts or stops)
      const u = c.cur || (c.cur = { x: want.x, z: want.z, s: want.s, tilt: want.tilt || 0 });
      const damp = (key, to, log) => {
        const om = 2 / tau, x = om * dt, ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
        const cv = log ? Math.log(u[key]) : u[key], tv = log ? Math.log(to) : to;
        const ch = cv - tv, tmp = (c.vel[key] + om * ch) * dt;
        c.vel[key] = (c.vel[key] - om * tmp) * ex;
        const nv = tv + (ch + tmp) * ex;
        u[key] = log ? Math.exp(nv) : nv;
      };
      damp('x', want.x); damp('z', want.z); damp('s', want.s, true); damp('tilt', want.tilt || 0);
      const r = this.camRig(u);
      px = r.px; py = r.py; pz = r.pz; tx = r.tx; ty = r.ty; tz = r.tz;
    }
    if (director) {
      // coming back from a close-up (musou, duel, the opening) the view cross-fades over a second from where
      // the camera was; after that the director's own easing is all the smoothing there is
      if (!c.dir) { c.dir = true; c.from = { x: c.x, y: c.y, z: c.z, tx: c.tx, ty: c.ty, tz: c.tz }; c.blend = 1; }
      let e = 1;
      if (c.blend > 0) { c.blend -= dt / 1.1; const w = clamp(1 - c.blend, 0, 1); e = w * w * (3 - 2 * w); }
      const F = c.from;
      c.x = lerp(F.x, px, e); c.y = lerp(F.y, py, e); c.z = lerp(F.z, pz, e);
      c.tx = lerp(F.tx, tx, e); c.ty = lerp(F.ty, ty, e); c.tz = lerp(F.tz, tz, e);
    } else {
      c.dir = false;
      const kk = 1 - Math.exp(-k * dt);
      c.x += (px - c.x) * kk; c.y += (py - c.y) * kk; c.z += (pz - c.z) * kk;
      c.tx += (tx - c.tx) * kk; c.ty += (ty - c.ty) * kk; c.tz += (tz - c.tz) * kk;
    }
    this.camera.position.set(c.x, c.y, c.z);
    this.camera.lookAt(c.tx, c.ty, c.tz);
    this.camera.updateProjectionMatrix();
    this.fitShadows(c);
    this.fitHaze(c, dt);
  }

  // The shadow map covers only what the camera is looking at, so every soldier keeps a crisp shadow up close
  // and the whole field is still covered from far away. The centre moves in whole texels, counted along the shadow
  // map's own two sides (they are not the field's: the sun stands at an angle to it), so edges do not crawl.
  fitShadows(c) {
    const sun = this.sun, sc = sun.shadow.camera;
    const dist = Math.hypot(c.x - c.tx, c.y - c.ty, c.z - c.tz);
    const hx = clamp(dist * (this._portrait ? 1.0 : 1.35), 26, 115), hy = clamp(dist * 1.05, 22, 84);
    const q = Math.pow(2, Math.round(Math.log2(hx / 26) * 3) / 3); // change size in steps, not every frame
    const HX = Math.min(115, 26 * q), HY = Math.min(84, HX * (hy / hx));
    if (Math.abs(sc.right - HX) > 0.01 || Math.abs(sc.top - HY) > 0.01) {
      sc.left = -HX; sc.right = HX; sc.top = HY; sc.bottom = -HY;
      sc.updateProjectionMatrix();
    }
    const S = this._sunDir ||= new THREE.Vector3(0, 1, 0), X = this._shX ||= new THREE.Vector3(), Y = this._shY ||= new THREE.Vector3();
    X.set(S.z, 0, -S.x); // (up crossed with the light's direction: three's lookAt)
    if (X.lengthSq() < 1e-8) X.set(1, 0, 0); else X.normalize();
    Y.crossVectors(S, X);
    const tx = (2 * HX) / sun.shadow.mapSize.x, ty = (2 * HY) / sun.shadow.mapSize.y, P = this._shP ||= new THREE.Vector3();
    P.set(c.tx, 0, c.tz - dist * 0.12);
    const u = Math.round(P.dot(X) / tx) * tx, v = Math.round(P.dot(Y) / ty) * ty, w = P.dot(S);
    sun.target.position.set(0, 0, 0).addScaledVector(X, u).addScaledVector(Y, v).addScaledVector(S, w);
    sun.position.copy(sun.target.position).addScaledVector(S, 150);
    this.field.shade(tx);
  }

  // Distance haze: far trees and hills fade toward the sky colour, and the air thickens with dust as the
  // fighting goes on.
  fitHaze(c, dt) {
    const fog = this.scene.fog, p = this.timePreset;
    if (!fog || !p) return;
    const dist = Math.hypot(c.x - c.tx, c.y - c.ty, c.z - c.tz);
    const dusty = clamp(this.battleDust || 0, 0, 1);
    const k = Math.min(1, dt * 1.5);
    fog.near += (dist * 1.32 + 23 - dusty * 12 - fog.near) * k;
    fog.far += (Math.max(dist*1.7 + 80, (p.fogFar || 950)*.58 - dusty*96) - fog.far) * k;
    this._fogC ||= new THREE.Color(); this._dustC ||= new THREE.Color();
    this._dustC.set('#a8926c');
    // (dust is lit by the hour: at full brightness it made the hills of a night battle glow brown against a darker sky)
    if (p.air) this._dustC.setRGB(this._dustC.r * p.air[0], this._dustC.g * p.air[1], this._dustC.b * p.air[2]);
    fog.color.copy(this._fogC.set(p.fog)).lerp(this._dustC, dusty * 0.3);
  }

  // Gestures from main. The first drag or pinch hands the camera to the player, and it stays theirs
  // until they press "Auto camera": the view never wanders back on its own.
  camGrab() {
    const c = this.camState;
    if (!c || this.versus || (this.mode !== 'fight' && this.mode !== 'end')) return null;
    if (!c.manual || !c.man) {
      const u = c.cur || c.fr;
      if (!u) return null;
      c.man = { x: u.x, z: u.z, s: u.s, tilt: 0 };
      c.manual = true;
      this.hud?.classList.add('mancam');
    }
    c.planView = false;
    return c.man;
  }
  camAuto() {
    const c = this.camState;
    if (!c) return;
    c.manual = false; c.man = null; c.fr = null; c.chase = false; c.hold = 0;
    if (this.plan) c.planView = true;
    this.hud?.classList.remove('mancam');
  }
  onDrag(dx, dy = 0, x, y, n = 1) {
    if (this.stroke) {
      if (n < 2 && x !== undefined) { this.strokeTo(x, y); return; }
      this.dropStroke(); // a second finger: the camera, not a path
    }
    const m = this.camGrab();
    if (!m) return;
    const k = 60 * m.s / Math.max(320, window.innerWidth) * (this._portrait ? 0.8 : 1);
    m.x = clamp(m.x - dx * k, -FX_X - 10, FX_X + 10);
    m.z = clamp(m.z - dy * k * 2.2, -FX_Z - 20, FX_Z + 40);
  }
  onPinch(sc) {
    const m = this.camGrab();
    if (m) m.s = clamp(m.s / sc, 0.4, 3.2);
  }
  // look at a point on the field (tapped on the map in the corner)
  lookAt(x, z) {
    const m = this.camGrab();
    if (!m) return;
    m.x = clamp(x, -FX_X, FX_X);
    m.z = z + 5 * m.s;
  }

  // The whole field at a glance: every soldier a dot, officers ringed, wings easy to follow.
  drawMap() {
    const cv = this._map || (this._map = this.hud?.querySelector('.bh-map'));
    if (!cv) return;
    const g = this._mapG || (this._mapG = cv.getContext('2d'));
    const W = cv.width, H = cv.height;
    // frame everything still on its feet (never tighter than 80 m across), eased so the view does not jump
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    const see = (o) => { if (o.x < x0) x0 = o.x; if (o.x > x1) x1 = o.x; if (o.z < z0) z0 = o.z; if (o.z > z1) z1 = o.z; };
    for (const a of this.armies) { for (const u of a.units) if (!u.dead) see(u); if (!a.G.dead) see(a.G); }
    if (x1 < x0) { x0 = z0 = -10; x1 = z1 = 10; }
    let hw = Math.max(40, (x1 - x0) / 2 + 12), hh = Math.max(22, (z1 - z0) / 2 + 10);
    if (hw / hh < W / H) hw = hh * W / H; else hh = hw * H / W;
    const V = this._mapV || (this._mapV = { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, hw });
    V.cx += ((x0 + x1) / 2 - V.cx) * 0.2; V.cz += ((z0 + z1) / 2 - V.cz) * 0.2; V.hw += (hw - V.hw) * 0.2;
    V.hh = V.hw * H / W;
    const X = (x) => (x - V.cx + V.hw) / (2 * V.hw) * W, Z = (z) => (z - V.cz + V.hh) / (2 * V.hh) * H;
    g.clearRect(0, 0, W, H);
    // edge of the field
    g.strokeStyle = 'rgba(214,176,90,.35)';
    g.lineWidth = 1;
    g.strokeRect(X(-FX_X - 10), Z(-FX_Z), X(FX_X + 10) - X(-FX_X - 10), Z(FX_Z) - Z(-FX_Z));
    const ds = clamp(W / (2 * V.hw) * 1.5, 2.5, 5);
    for (const a of this.armies) for (const c of a.corps) {
      g.fillStyle = a.side === 0 ? (this.sel === c ? '#ffe08a' : c === this.p2Corps() ? COOP_SIDE.color2 : '#7fc4ff') : '#ff7a66';
      g.globalAlpha = c.rout > 0 ? 0.55 : 1;
      for (const u of c.units) if (!u.dead) g.fillRect(X(u.x) - ds / 2, Z(u.z) - ds / 2, ds, ds);
      g.globalAlpha = 1;
    }
    g.font = 'bold 13px serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const a of this.armies) {
      for (const c of a.corps) {
        if (c.alive < 3 || c.rout) continue;
        // a bar across each army's front: get behind it and your blows land in their backs
        if (!(c.fullFlank && c.order === 'flank')) {
          const fx = Math.sin(c.faceYaw), fz = Math.cos(c.faceYaw), d = c.hd + 3, w = c.hw + 2;
          const px = c.cx + fx * d, pz = c.cz + fz * d;
          g.beginPath();
          g.moveTo(X(px - fz * w), Z(pz + fx * w));
          g.lineTo(X(px + fz * w), Z(pz - fx * w));
          g.strokeStyle = a.side === 0 ? 'rgba(160,215,255,.9)' : 'rgba(255,170,150,.9)';
          g.lineWidth = 2;
          g.stroke();
        }
        if (a.corps.length > 1) {
          // which army is which
          g.lineWidth = 3;
          g.strokeStyle = 'rgba(10,6,4,.85)';
          g.strokeText(c.T.zh[0], X(c.cx), Z(c.cz));
          g.fillStyle = '#fff';
          g.fillText(c.T.zh[0], X(c.cx), Z(c.cz));
        }
      }
      if (a.G.dead) continue;
      g.beginPath();
      g.arc(X(a.G.x), Z(a.G.z), 5, 0, Math.PI * 2);
      g.fillStyle = a.side === 0 ? '#2f8fe0' : '#e0402f';
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = '#fff';
      g.stroke();
    }
    // the part of the field on screen
    const c = this.camState;
    if (c?.cur && (this.mode === 'fight' || this.mode === 'end')) {
      const S = this.camSafe(), r = this.camRig(c.cur), o = [0, 0];
      // walk the free band's corners out onto the ground (the far edge is cut at the back of the field)
      const hit = (nx, ny) => {
        const fy = r.ty - r.py, fz = r.tz - r.pz, fl = Math.hypot(fy, fz), ay = fy / fl, az = fz / fl;
        // ray = forward + right * nx * th * asp + up * ny * th
        const dx = nx * this._th * this._asp, dy = ay + ny * this._th * -az, dz = az + ny * this._th * ay;
        let t = dy < -1e-3 ? -r.py / dy : 1e4;
        if (r.pz + dz * t < -FX_Z - 12) t = (-FX_Z - 12 - r.pz) / dz;
        return [r.px + dx * t, r.pz + dz * t];
      };
      const P = [hit(S.l, S.bot), hit(S.r, S.bot), hit(S.r, S.top), hit(S.l, S.top)];
      g.beginPath();
      P.forEach((q, i) => (i ? g.lineTo(X(q[0]), Z(q[1])) : g.moveTo(X(q[0]), Z(q[1]))));
      g.closePath();
      g.strokeStyle = c.manual ? 'rgba(255,216,102,.9)' : 'rgba(255,240,200,.5)';
      g.lineWidth = c.manual ? 1.5 : 1;
      g.stroke();
    }
  }
}
