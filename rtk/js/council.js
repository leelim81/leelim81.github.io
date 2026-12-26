// Read-only proposals. The same rules that process orders price the cards, including partial levies.
// No inspecting hidden officers, rolling search odds or changing the campaign until the player acts.
import { CITY, GEN, ADJ, DRILL, WALL_DEF } from './game.js';
import { roleId, FOOD_PER_FARM, GOLD_PER_MARKET, REWARD_GOLD, BANQUET_GOLD, TRADE, CONSCRIPT_GOLD } from './economy.js';
import { maxTroops, AWAKE_LV } from './troops.js';
import { did, RELIEF, LAW } from './repute.js';

export const signed = n => (n < 0 ? '−' : '+') + Math.abs(Math.round(n));
export function outlook(game) {
  const {food} = game.s, ec = game.economy();
  const weeks = ec.net < 0 ? Math.floor(food / -ec.net) : Infinity;
  const note = weeks === Infinity ? 'Food stores are stable.' : weeks === 0 ?
    'Short by ' + Math.abs(food + ec.net) + ' food next week. Secure supplies to prevent desertion.' :
    'Food for about ' + weeks + (weeks === 1 ? ' week' : ' weeks') + ' at current strength.';
  return { ...ec, weeks, note };
}

export function proposals(game) {
  const s = game.s, p = s.player, ec = outlook(game);
  const cities = game.citiesOf(p), officers = game.gensOf(p);
  const civic = [], military = [], court = [], trade = [];
  const N = game.repute(), pc = x => Math.round(x*100); // what the player's name does for each order: a tag on its card
  function add(list, key, zh, title, target, benefit, gold, priority, reason = '', free = false, name = []) {
    const cost = [!free && '1 order', gold && gold + ' gold'].filter(Boolean).join(' · ') || 'No order';
    const disabled = reason || (!free && !s.orders ? 'No orders left' : s.gold < gold ? 'Need ' + (gold - s.gold) + ' more gold' : '');
    list.push({key, zh, title, target, benefit, gold, cost, priority, disabled, name: reason ? [] : name.filter(Boolean)});
  }
  for (const c of cities) {
    const y = game.cityYield(c);
    const frontier = ADJ[c].some(n => s.cities[n].owner && game.hostile(p,s.cities[n].owner) && game.roadOpen(c,n,p));
    for (const k of ['farm','market','fort']) {
      const b = game.buildInfo(c,k);
      const delta = k === 'farm' ? FOOD_PER_FARM : GOLD_PER_MARKET;
      const change = k === 'fort' ? 'Siege defence ' + Math.round(b.lv * WALL_DEF*100) + '% → ' + Math.round((b.lv+1)*WALL_DEF*100) + '%. Heal the garrison.' :
        '+' + delta + (k === 'farm' ? ' food' : ' gold') + ' per week' + (y.cut ? ' once supplied.' : '.');
      const priority = k === 'farm' ? (ec.net < 0 ? 82 : 25) : k === 'market' ? (ec.net >= 0 ? 71 : 39) : (frontier ? 57 : 20);
      add(civic,k,{farm:'農',market:'市',fort:'城'}[k],{farm:'Expand farms',market:'Open markets',fort:'Fortify walls'}[k],c,
        b.full ? 'Fully developed.' : change,b.cost,(y.cut && k !== 'fort' ? 0 : priority) - b.cost/100,b.full ? 'Maximum level' : '',false,
        [k === 'farm' && N.v && did('virtue','Harvests +' + pc(N.harvest) + '%'), k === 'market' && N.d && did('dread','Taxes +' + pc(N.tax) + '%'), k === 'fort' && b.saved > 0 && did('dread','−' + b.saved + ' gold')]);
    }
    const lev = game.conscriptInfo(c);
    add(civic,'levy','徵','Raise troops',c,lev.need ? '+' + lev.men + (lev.men === 1 ? ' troop' : ' troops') + ' now. Upkeep rises with troop count.' : 'Every unit is at full strength.',
      lev.need && !lev.men ? CONSCRIPT_GOLD : lev.cost,ec.weeks < 2 ? 0 : (frontier ? 90 : 63),lev.cut ? 'Supply cut' : !lev.need ? 'No recruits needed' : '',false,[lev.extra > 0 && did('dread','+' + lev.extra + (lev.extra === 1 ? ' man' : ' men'))]);
    const market = ['metro','market'].includes(roleId(CITY[c]));
    add(civic,'search','探','Search',c,market ? 'Seek officers and rare treasures in the markets.' : 'Look for officers, volunteers or treasure.',0,market ? 66 : 52,'',false,[N.v && did('virtue','+' + pc(N.search) + '% to find an officer')]);
  }
  for (const id of officers) {
    const st=game.st(id);
    const more = maxTroops(GEN[id],{...st,medals:(st.medals||0)+1}) - game.maxTroops(id);
    const loyalty = Math.min(15 + N.medal,100 - Math.round(st.loyalty));
    const ready = game.awakeReady(id);
    const boost = '+' + Math.round((DRILL-1)*100) + '% troop attack next battle.';
    const cap = Math.min(st.lv < AWAKE_LV ? AWAKE_LV - 1 : 40, st.uncapped ? 40 : GEN[id].capLv || 40);
    const need = 80 + st.lv*30 - st.xp;
    const gain = st.lv >= cap ? Math.max(0,Math.min(need - 1, game.trainingXp(id))) : game.trainingXp(id);
    const capped = gain === 0;
    const training = ready ? 'Awakens after battle. ' : capped ? '' : gain >= need ? 'Reach level ' + (st.lv + 1) + '. ' : '+' + (Math.floor(st.xp + gain) - Math.floor(st.xp)) + ' XP. ';
    add(military,'train','練','Train',id, training + (st.drilled ? 'Attack bonus already active.' : boost),
      0,st.drilled ? 0 : 68 + Math.min(10,st.troops/10),st.drilled && capped ? 'Ready for battle' : '',false,
      [N.d && !capped && did('dread','XP +' + pc(N.drill) + '%'), N.d && !game.isRuler(id) && did('dread','−' + N.strain + ' loyalty',true)]);
    add(military,'reward','賞','Award a medal',id, [loyalty && '+'+loyalty+' loyalty',more && '+'+more+' troops and capacity'].filter(Boolean).join(' · ') || 'At maximum loyalty and command.',
      REWARD_GOLD, !game.isRuler(id) && st.loyalty < 55 ? 92 : 38,!more && !loyalty ? 'At maximum' : '',false,[N.v && loyalty > 15 && did('virtue','+' + (loyalty - 15) + ' loyalty'), N.d && did('dread', N.d === 4 ? 'No envy' : 'Less envy')]);
  }
  const guests = officers.filter(id=>!game.isRuler(id));
  const injured = guests.filter(id=>game.st(id).hp < game.stats(id).maxhp);
  const low = guests.filter(id=>game.st(id).loyalty < 60);
  add(court,'feast','宴','Hold a banquet','', 'Heal officers and raise loyalty by 5, or 10 below 50. Excludes the ruler.',BANQUET_GOLD,
    injured.length>1 || low.length>1 ? 94 : 28, !injured.length && guests.every(id=>game.st(id).loyalty >= 100) ? 'No benefit' : '',false,[N.v && did('virtue','+' + N.feast + ' each'), N.d && did('dread','−' + N.d + ' each',true)]);
  // the two orders that shape the name itself (js/repute.js)
  add(court,'relief','賑','Feed the people','','Open the granaries to the hungry. Once a week.',0,0,game.nameWhy('relief'),false,[did('virtue','+' + RELIEF.virtue), s.rep.dread > 0 && did('dread','−' + -RELIEF.dread,true)]);
  court.at(-1).cost = '1 order · ' + RELIEF.food + ' food';
  add(court,'law','法','Enforce the law','','One rule for all, and no excuses. Once a week.',0,0,game.nameWhy('law'),false,[did('dread','+' + LAW.dread), did('virtue','−' + -LAW.virtue,true)]);
  const held = game.captivesOf(p).length, all = game.treasures(), items = s.treasury.length;
  add(court,'prison','俘','Captives','',held+' held. Hear their cases and decide their fate.',0,49,!held ? 'No captives' : '',true);
  court.at(-1).cost='Review';
  add(court,'treasure','寶','Treasury','',`In store: ${items} · Carried: ${all.length - items}. Give a treasure to an officer, or move it to another.`,0,items ? 56 : 0,!all.length ? 'No treasures' : '',true);
  add(trade,'buy','糧','Buy grain','', '+'+TRADE.buy.food+' food now.', -TRADE.buy.gold,ec.weeks===0 ? 110 : ec.weeks===1 ? 98 : 0,'',true);
  add(trade,'sell','金','Sell grain','', '+'+TRADE.sell.gold+' gold now.',0,0,s.food < -TRADE.sell.food ? 'Not enough food' : '',true);
  trade[1].cost = -TRADE.sell.food + ' food';
  // Offer a mix of immediate and lasting moves. Ties favour the cheapest investment.
  const best = [];
  for (const a of [...trade,...military,...civic,...court].filter(x=>!x.disabled && x.priority>0).sort((a,b)=>b.priority-a.priority)) {
    if (best.some(x=>x.key===a.key)) continue;
    best.push(a);
    if (best.length===3) break;
  }
  return {cities,officers,ec,trade,civic,military,court,best};
}
