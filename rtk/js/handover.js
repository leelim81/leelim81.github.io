// Saves that follow the game to a new address. A browser keeps a site's saves under the site's address, so a player who
// came from the old one would find an empty game. The page left at the old address (tools/moved.html) opens the game here
// with "#bring" and hands over what it holds: every "rtk." entry, straight from one page to the other in the same browser.
// Nothing is sent to a server, and nothing is taken from a page of any other address.
import { tr } from './lang.js';

const OLD = ['https://leelim81.github.io'];
const HERE = /^(127\.0\.0\.1|localhost)$/; // (tools/moved-check.cjs: two ports of one machine)
const from = (origin) => { try { return OLD.includes(origin) || (HERE.test(location.hostname) && HERE.test(new URL(origin).hostname)); } catch (e) { return false; } };
const own = () => Object.keys(localStorage).filter((k) => k.startsWith('rtk.'));

/** Before anything of the game reads the storage. True: the page is being loaded again with the saves in place. */
export async function bringSaves() {
  if (location.hash !== '#bring') return false;
  history.replaceState(null, '', location.pathname + location.search);
  const old = window.opener;
  if (!old) return false;
  const data = await new Promise((res) => {
    const on = (e) => { if (e.source === old && from(e.origin) && e.data?.rtk === 'saves') { removeEventListener('message', on); res({ ...e.data.data }); } };
    addEventListener('message', on);
    setTimeout(() => { removeEventListener('message', on); res(null); }, 8000);
    old.postMessage({ rtk: 'ready' }, '*'); // (says only that the game is here)
  });
  const all = Object.entries(data || {}).filter(([k, v]) => k.startsWith('rtk.') && typeof v === 'string');
  const say = (r) => old.postMessage({ rtk: r }, '*');
  if (!all.length) { say('none'); return false; }
  try {
    const played = own().some((k) => /^rtk\.(save|progress|profile)/.test(k));
    if (played && !window.confirm(tr('Your saves from the old address are here. Use them in place of the game on this device?'))) { say('kept'); return false; }
    for (const k of own()) localStorage.removeItem(k);
    for (const [k, v] of all) localStorage.setItem(k, v);
  } catch (e) { say('failed'); return false; } // (storage refused or full)
  say('taken');
  location.reload();
  return true;
}
