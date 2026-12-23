// Which edition is running, and where. The full game, or the demo: the first two chapters of the Chronicle and
// Quick battle, with the rest shown and marked as the full game's. The desktop app says which (window.desktop,
// from desktop/preload.cjs); a web build can say with <meta name="edition" content="demo">; ?demo in the
// address tries the demo in a browser.
const fromPage = () => {
  try {
    if (/[?&]demo\b/.test(globalThis.location?.search || '')) return 'demo';
    return globalThis.document?.querySelector('meta[name=edition]')?.content || null;
  } catch (e) { return null; }
};
export const DESKTOP = !!globalThis.desktop;
export const EDITION = globalThis.desktop?.edition || fromPage() || 'full';
export const DEMO = EDITION === 'demo';
// chapters of the Path of Wei the demo plays
export const DEMO_CHAPTERS = 2;
export const inDemo = (chapter, path = 'wei') => !DEMO || (path === 'wei' && (chapter || 1) <= DEMO_CHAPTERS);

// Steam, through the desktop app; on the web these do nothing
export const canOpenStore = () => !!globalThis.desktop?.store;
export const openStore = () => { try { globalThis.desktop?.openStore?.(); } catch (e) { /* no store */ } };
// Achievement ids (set the same ids up in Steamworks): CHAPTER_1 ... CHAPTER_9 for each chapter of Wei cleared,
// WU_1 ... and SHU_1 ... for those of the other paths,
// PATH_OF_WEI, PATH_OF_WU and PATH_OF_SHU for the last one of each.
export const achieve = (id) => { try { globalThis.desktop?.achieve?.(id); } catch (e) { /* no Steam */ } };
