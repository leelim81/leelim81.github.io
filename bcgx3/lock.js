// The password page. The site's text, code, and data are stored encrypted in v/. This script asks for the
// password, derives the key, and opens the site in place. After that, a request for an encrypted file
// (a script, a data file, the PDF) is answered from its decrypted copy, so the site itself needs no changes.
//
// The derived key stays in this browser, so you type the password once on each device. All sites share it.
(() => {
  const cfg = JSON.parse(document.getElementById("lock-config").textContent);
  const SAVED = "site-lock.v1";
  const base = new URL("./", document.baseURI);
  const net = window.fetch.bind(window);
  const $ = (id) => document.getElementById(id);
  const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const unhex = (text) => new Uint8Array((text.match(/../g) || []).map((x) => parseInt(x, 16)));

  const store = {
    get: () => { try { return localStorage.getItem(SAVED); } catch { return null; } },
    set: (v) => { try { localStorage.setItem(SAVED, v); } catch { /* private window: ask again next time */ } },
    clear: () => { try { localStorage.removeItem(SAVED); } catch { /* nothing was kept */ } },
  };

  let key = null;
  const load = (raw) => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);

  async function derive(password) {
    const from = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unhex(cfg.salt), iterations: cfg.rounds }, from, 256));
  }

  // A sealed file is 12 bytes of nonce, then AES-GCM over the gzipped content.
  async function unseal(buf) {
    const zipped = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(buf, 0, 12) }, key, new Uint8Array(buf, 12));
    return new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }

  async function read(name, init) {
    const res = await net(new URL(`v/${name}`, base), init);
    if (!res.ok) throw Object.assign(new Error(`status ${res.status}`), { status: res.status });
    return unseal(await res.arrayBuffer());
  }

  function start(site) {
    const find = (input) => {
      let url;
      try { url = new URL(typeof input === "string" ? input : input.url || input.href, document.baseURI); } catch { return null; }
      if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return null;
      const path = decodeURIComponent(url.pathname.slice(base.pathname.length));
      return Object.hasOwn(site.files, path) ? site.files[path] : null;
    };

    window.fetch = async (input, init) => {
      const file = find(input);
      if (!file) return net(input, init);
      try {
        const { signal, cache } = init || {};
        return new Response(await read(file.name, { signal, cache }), { status: 200, headers: { "content-type": file.type } });
      } catch (err) {
        if (err.status) return new Response(null, { status: err.status });
        throw err;
      }
    };

    // Links to an encrypted file, such as the PDF, open its decrypted copy.
    const copies = new Map();
    const copy = (file) => {
      if (!copies.has(file.name)) {
        const made = { url: null, done: read(file.name).then((buf) => (made.url = URL.createObjectURL(new Blob([buf], { type: file.type })))) };
        made.done.catch(() => copies.delete(file.name));
        copies.set(file.name, made);
      }
      return copies.get(file.name);
    };
    document.addEventListener("click", (e) => {
      const link = e.target.closest?.("a[href]");
      const file = link && find(link.href);
      if (!file) return;
      const made = copy(file);
      if (made.url) {
        const { href, rel } = link;
        link.href = made.url;
        link.rel = "";
        setTimeout(() => { link.href = href; link.rel = rel; }, 0);
        return;
      }
      e.preventDefault();
      made.done.then((url) => {
        const a = Object.assign(document.createElement("a"), { href: url, target: link.target, download: link.download });
        if (!link.hasAttribute("download")) a.removeAttribute("download");
        a.click();
      }).catch(() => {});
    }, true);
    for (const path of site.early) copy(site.files[path]).done.catch(() => {});
  }

  async function enter() {
    const site = JSON.parse(new TextDecoder().decode(await read(cfg.index)));
    start(site);
    const code = await read(site.files[site.entry].name);
    $("lock-style")?.remove();
    document.title = site.title;
    const icon = document.querySelector('link[rel="icon"]');
    if (icon && site.icon) icon.href = site.icon;
    document.body.className = "";
    document.body.innerHTML = site.body;
    document.querySelector(".foot p")?.append(" ", Object.assign(document.createElement("button"), {
      type: "button", id: "lock-again", className: "link-btn", textContent: "Lock this device", onclick: () => { store.clear(); location.reload(); },
    }));
    // locking in one tab locks the others
    addEventListener("storage", (e) => { if (e.key === SAVED && !e.newValue) location.reload(); });
    await import(URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
    // once the service worker is in control, pass it the two files that load before it does, for use offline
    navigator.serviceWorker?.ready.then(async () => {
      for (let i = 0; i < 20 && !navigator.serviceWorker.controller; i++) await new Promise((r) => setTimeout(r, 250));
      if (navigator.serviceWorker.controller) for (const url of [`v/${cfg.index}`, cfg.script]) net(new URL(url, base)).catch(() => {});
    }).catch(() => {});
  }

  function say(text) { $("lock-msg").textContent = text; }
  const wrong = (err) => err?.name === "OperationError";

  async function main() {
    if (!window.crypto?.subtle || typeof DecompressionStream === "undefined") {
      document.body.className = "is-locked";
      say("This browser is too old to open the page. Update it, or use another one.");
      return;
    }
    const saved = store.get();
    if (saved) {
      try {
        key = await load(unhex(saved));
        await enter();
        return;
      } catch (err) {
        if (wrong(err)) store.clear(); // the password has changed since
        else {
          document.body.className = "is-locked";
          say("The page did not load. Check your connection, then reload.");
          throw err;
        }
      }
    }
    document.body.className = "is-locked";
    $("lock-password").focus();
    $("lock-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const field = $("lock-password");
      const button = $("lock-open");
      if (!field.value) return say("Enter the password.");
      button.disabled = true;
      say("Opening");
      try {
        const raw = await derive(field.value);
        key = await load(raw);
        await read(cfg.index); // fails here if the password is wrong
        store.set(hex(raw));
        await enter();
      } catch (err) {
        if (!$("lock-open")) throw err;
        button.disabled = false;
        say(wrong(err) ? "That password is not right. Try again." : "The page did not load. Check your connection, then try again.");
        field.select();
      }
    });
  }
  main();
})();
