// Presentation only. A chapter can rename a move without changing its rules.
// Every opening is paired with a recovery or a second attack on the original rig.
import { tr } from './lang.js';
const beats = {
  chengyi: ['stab','chop'], liangxing:['sweep','spin'], yanxing:['chop','stab'],
  niujin:['chop','spin'], lvchang:['spin','chop'], mifang:['raise','sweep'], fushiren:['sweep','stab'],
  caopi:['sweep','stab'], simayi:['cast','send'], zhenji:['raise','cast'],
  dianwei:['spin','chop'], caochun:['stab','chop'], xuchu:['chop','spin'],
  huaxiong:['chop','sweep'], machao:['stab','spin'], pangde:['sweep','chop'],
  zhangliao:['spin','stab'], gaoshun:['chop','stab'], lulingqi:['spin','chop'],
  diaochan:['cast','sweep'], zhugeliang:['raise','send'], yueying:['raise','send'],
  guanping:['chop','sweep'], weiyan:['spin','chop'], xingcai:['sweep','stab'],
  sunce:['spin','sweep'], sunshangxiang:['sweep','spin'], taishici:['chop','sweep'],
  zhouyu:['raise','send'], zhurong:['sweep','spin'], zhangjiao:['cast','raise'],
  daqiao:['cast','send'], xiaoqiao:['raise','sweep'], caiwenji:['cast','raise'],
  ganning:['spin','chop'], menghuo:['chop','spin'], wutugu:['chop','sweep']
};
const magic = {raise:'Ranged_Magic_Raise',cast:'Ranged_Magic_Spellcasting',send:'Ranged_Magic_Shoot'};
export function choreography(id, weapon, clip) {
  return beats[id]?.map(move=>magic[move] || clip(weapon,move));
}

// Duel captions stay brief enough for the spirit button on a phone.
const titles = {
  sunce:'Little Conqueror', yueying:'Crossbow Storm', huangzhong:'Hundred Arrows',
  menghuo:'Southern Stampede', pangde:'Coffin Oath', gongsunzan:'White Riders',
  zhangxiu:'Northern Spear', chunyuqiong:'Western Garden', caochun:'Tiger Riders',
  lusu:'River Alliance', yangqiu:'Horse Archers', niujin:'Three Hundred',
  lianshi:'Silk Tempest', sunshangxiang:'Whirling Rings'
};
const verse = {
  chengyi:'Ten lords rode east. I will ride home.', liangxing:'The river hides the sound of hooves.',
  yanxing:'Even half a lance will serve.', yangqiu:'Ride with the wind. Loose on the turn.',
  niujin:'Three hundred riders against six thousand.', lvchang:'Xiangyang stands while I draw breath.',
  mifang:'Hold the stores. The army depends on us.', fushiren:'I alone hold this gate.'
};
const forms = {
  chengyi:'charge', liangxing:'feint', yanxing:'flurry', yangqiu:'volley',
  niujin:'charge', lvchang:'quake', mifang:'roar', fushiren:'crescent',
  guanping:'crescent', xingcai:'charge', machao:'charge',
  huangzhong:'volley', zhaoyun:'dragon', pangde:'heaven', jiangwei:'dragon',
  zhangjiao:'heaven', taishici:'flurry', sunshangxiang:'flurry', weiyan:'roar'
};
const colors = {
  chengyi:'#63f6cb', liangxing:'#92dfff', yanxing:'#e8ff88', yangqiu:'#ffb85b',
  niujin:'#729bff', lvchang:'#69d8ff', mifang:'#ffd078', fushiren:'#74e7a4',
  caopi:'#9fe8ff',simayi:'#c091ff',zhenji:'#bdafff',xiaoqiao:'#ff98ae',
  daqiao:'#ffd7e2',caiwenji:'#dbb5ff',machao:'#ffda87',pangde:'#b5c9ff'
};
const byKind = {stampede:'charge', arrows:'volley', quake:'quake', dragon:'dragon', lightning:'heaven', tornado:'feint'};
export function officerTechnique(gen, technique, palette) {
  const {id,special,quote} = gen;
  const arche = forms[id] || byKind[special.kind] || technique.arche;
  // (the first sentence of what he says, cut from the language it is read in)
  const said = tr(quote || ''), short = (said.match(/^.{5,58}?[.!?](?= |$)/) || said.match(/^.{3,26}?[。！？]/))?.[0];
  return { ...technique, id, own:true, arche, en:titles[id] || special.name,
    zh:special.zh, col:colors[id] || palette[arche], line:verse[id] || short || technique.line };
}
