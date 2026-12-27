// How a sentence names a treasure (content/treasures.js, js/data.js ITEMS): with "the" or without, and one thing or several.
// A horse has a name of its own, and so have a few of the weapons: no "the" before it. And some of these are more than one thing.
const BARE = new Set(['Red Hare', 'Dilu', 'Shadow Runner', 'Flying Lightning', 'Jade Lion', 'Sky Piercer', 'Purple Lightning', 'White Rainbow', 'Mountain Splitter']);
const MANY = new Set(['Twin Swords', 'Twin Iron Halberds', 'Brocade Sail Bells', 'Flying Knives', 'Pearls of the South Sea', 'Three Strategies', 'Six Secret Teachings', 'Two Cups, Sealed', 'Annals of Zuo']);
const bare = (name) => BARE.has(name) || /^[A-Z][\w' ]*'s /.test(name);
/** "the Imperial Seal", but "Red Hare": how a sentence of the interface names a treasure. (Such a sentence never makes it the subject: some are plural.) */
export const the = (name) => (bare(name) ? name : `the ${name}`);
// Spoken lines have {item} in every place of a sentence ("my {item}", "{item} is gone"): the article and the verb follow the name.
const OF = /(?:(?:^|[^\w'])(?:the|my|your|our|his|her|its|their|this|these|those|a|an|no|one|own|old|same|any|every|(?:loved|at) that)|\}'s)\s+$/i;
const PLURAL = { is: 'are', was: 'were', has: 'have', goes: 'go', belongs: 'belong', "isn't": "aren't", "wasn't": "weren't", "hasn't": "haven't", comes: 'come', makes: 'make', stays: 'stay', looks: 'look' };
export function inWords(line, name) {
  return line.replace(/\{item\}('s)?( (?:is|was|has|goes|belongs|isn't|wasn't|hasn't|comes|makes|stays|looks)\b)?/g, (all, s, verb, at) => {
    const before = line.slice(0, at), start = !before || /[.!?]["”]?\s+(?:\.\.\.)?$|^["“]$|^\.\.\.$/.test(before), many = MANY.has(name);
    const it = OF.test(before) || bare(name) ? name : `${start ? 'The' : 'the'} ${name}`;
    return it + (s ? (many ? (/^ (?:gone|back|here|there|mine|yours|safe|home|not)\b/.test(line.slice(at + all.length)) ? ' are' : "'") : s) : '') + (verb ? (many ? ` ${PLURAL[verb.trim()]}` : verb) : '');
  });
}
