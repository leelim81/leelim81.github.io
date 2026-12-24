// Lock and unlock the practice sites.
//
//   LOCK_PASSWORD=... node bcgx-lock/lock.mjs open    restore the readable sources, to work on them
//   LOCK_PASSWORD=... node bcgx-lock/lock.mjs close   encrypt them again, before you commit
//   LOCK_PASSWORD=<new> node bcgx-lock/lock.mjs close --new-password   while open, to change the password
//
// "close" writes three kinds of files: <site>/v/*.bin (what the pages load), <site>/index.html (the password page),
// and bcgx-lock/source.bin (the sources, tests, and notes). It then removes the readable copies.
import { createCipheriv, createDecipheriv, createHash, createHmac, pbkdf2Sync, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const ROUNDS = 1_000_000;
const TYPES = { js: "text/javascript", json: "application/json", pdf: "application/pdf", html: "text/html" };

// plain: files that stay readable. They hold styles, fonts, and the code that runs Python, and none of the content.
// sealed: files that a page loads, encrypted one by one.
const SITES = {
  bcgx: { plain: [/^css\//, /^py\//, /^pyodide-worker\.js$/], sealed: [/^js\/app\.js$/, /^questions\//, /^cheatsheet\.(json|pdf)$/, /^cheatsheet-print\.html$/] },
  bcgx2: { plain: [/^css\//, /^fonts\//, /^py\//, /^py-worker\.js$/], sealed: [/^js\/app\.js$/, /^content\//, /^cheatsheet\.pdf$/] },
  bcgx3: { plain: [/^css\//, /^fonts\//], sealed: [/^js\/app\.js$/, /^cheatsheet\.pdf$/] },
  bcgx4: { plain: [/^css\//, /^fonts\//], sealed: [/^js\/app\.js$/, /^cheatsheet\.pdf$/] },
};
const OURS = /^(v\/|lock\.js$|\.gitignore$)/; // written by this script, or needed in both states
const SKIP = new Set(["node_modules", "__pycache__", ".git"]);
const any = (rules, path) => rules.some((r) => r.test(path));
const sha = (buf) => createHash("sha256").update(buf).digest("hex");

const password = process.env.LOCK_PASSWORD;
const [action, flag] = process.argv.slice(2);
if (!password || !["open", "close"].includes(action)) {
  console.error("Usage: LOCK_PASSWORD=... node bcgx-lock/lock.mjs open|close [--new-password]");
  process.exit(2);
}

const saltFile = join(here, "salt.txt");
if (flag === "--new-password" || !existsSync(saltFile)) writeFileSync(saltFile, randomBytes(16).toString("hex") + "\n");
const salt = readFileSync(saltFile, "utf8").trim();
const key = pbkdf2Sync(password.normalize("NFKC"), Buffer.from(salt, "hex"), ROUNDS, 32, "sha256");
const nonceKey = createHmac("sha256", key).update("nonce").digest();

// The nonce comes from the content, so a file that did not change encrypts to the same bytes.
function seal(label, content) {
  const body = gzipSync(content, { level: 9 });
  body[9] = 255; // the byte that names the operating system: fixed, so every machine writes the same file
  const iv = createHmac("sha256", nonceKey).update(label + "\0").update(body).digest().subarray(0, 12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  return Buffer.concat([iv, c.update(body), c.final(), c.getAuthTag()]);
}
function unseal(buf) {
  const d = createDecipheriv("aes-256-gcm", key, buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(-16));
  return gunzipSync(Buffer.concat([d.update(buf.subarray(12, -16)), d.final()]));
}

function walk(dir, prefix = "") {
  return readdirSync(dir).sort().flatMap((name) => {
    if (SKIP.has(name) || name.endsWith(".pyc")) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path, `${prefix}${name}/`) : [prefix + name];
  });
}
const isLocked = (site) => readFileSync(join(root, site, "index.html"), "utf8").includes('id="lock-config"');
const sourceFile = join(here, "source.bin");

function open() {
  let tar;
  try {
    tar = unseal(readFileSync(sourceFile));
  } catch {
    console.error("That password does not open the sources.");
    process.exit(1);
  }
  execFileSync("tar", ["-xf", "-", "-C", root], { input: tar });
  console.log(`Restored the sources of ${Object.keys(SITES).join(", ")}. Run "close" before you commit.`);
}

function lockPage(html, cfg) {
  const head = html.slice(0, html.indexOf("</head>"))
    .replace(/<title>[^<]*<\/title>/, "<title>Locked</title>")
    .replace(/<meta name="(description|robots)"[^>]*>\n?/g, "")
    .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='5' fill='%23ffe94a'/%3E%3C/svg%3E">`)
    .replace(/<meta charset="utf-8">/i, '<meta charset="utf-8">\n<meta name="robots" content="noindex, nofollow, noarchive">');
  return `${head}${readFileSync(join(here, "page.html"), "utf8").replace("__CONFIG__", JSON.stringify(cfg)).replace("__SCRIPT__", cfg.script)}`;
}

function close() {
  const locked = Object.keys(SITES).filter(isLocked);
  if (locked.length) {
    console.error(`${locked.join(", ")}: already locked. Run "open" first.`);
    process.exit(1);
  }
  const script = readFileSync(join(here, "lock.js"));
  const scriptUrl = `lock.js?v=${sha(script).slice(0, 10)}`;
  const files = {};
  for (const site of Object.keys(SITES)) files[site] = walk(join(root, site)).filter((p) => !OURS.test(p));

  // the sources, checked before anything readable is removed
  const keep = Object.entries(files).flatMap(([site, list]) => list.filter((p) => !any(SITES[site].plain, p)).map((p) => `${site}/${p}`));
  const listing = join(mkdtempSync(join(tmpdir(), "lock-")), "files");
  writeFileSync(listing, keep.join("\n"));
  const tar = execFileSync("tar", ["--sort=name", "--mtime=2000-01-01", "--owner=0", "--group=0", "--numeric-owner", "-cf", "-", "-C", root, "-T", listing], { maxBuffer: 1 << 28 });
  const sealed = seal("source", tar);
  if (sha(unseal(sealed)) !== sha(tar)) throw new Error("the sources did not survive the round trip");
  writeFileSync(sourceFile, sealed);

  for (const [site, rules] of Object.entries(SITES)) {
    const dir = join(root, site);
    const html = readFileSync(join(dir, "index.html"), "utf8");
    rmSync(join(dir, "v"), { recursive: true, force: true });
    mkdirSync(join(dir, "v"));
    const map = {};
    for (const path of files[site].filter((p) => any(rules.sealed, p))) {
      const out = seal(`${site}/${path}`, readFileSync(join(dir, path)));
      const name = `${sha(out).slice(0, 16)}.bin`;
      writeFileSync(join(dir, "v", name), out);
      map[path] = { name, type: TYPES[path.split(".").pop()] || "application/octet-stream" };
    }
    const body = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[^>]*src="js\/app\.js[^>]*><\/script>/, "").replace(/<noscript>.*?<\/noscript>/s, "").trim();
    const title = html.match(/<title>([^<]*)<\/title>/)[1];
    const icon = html.match(/<link rel="icon" href="([^"]*)"/)?.[1];
    const index = seal(`${site}/index`, JSON.stringify({ title, icon, body, entry: "js/app.js", early: ["cheatsheet.pdf"], files: map }));
    const indexName = `${sha(index).slice(0, 16)}.bin`;
    writeFileSync(join(dir, "v", indexName), index);
    writeFileSync(join(dir, "lock.js"), script);
    const sw = join(dir, "sw.js");
    if (existsSync(sw)) {
      // sites with a list of files to keep offline: name the encrypted ones in it
      let text = readFileSync(sw, "utf8");
      const list = text.match(/const FILES = (\[.*?\]);/);
      if (list) {
        const now = JSON.parse(list[1]).map((f) => (map[f.split("?")[0]] ? `v/${map[f.split("?")[0]].name}` : f)).concat(`v/${indexName}`, scriptUrl);
        text = text.replace(list[0], `const FILES = ${JSON.stringify(now)};`).replace(/const CACHE = "([a-z]+)-[^"]*";/, (_, s) => `const CACHE = "${s}-${sha(JSON.stringify(now)).slice(0, 10)}";`);
        writeFileSync(sw, text);
      }
    }
    writeFileSync(join(dir, "index.html"), lockPage(html, { salt, rounds: ROUNDS, index: indexName, script: scriptUrl }));
    for (const path of files[site]) if (!any(rules.plain, path) && !["index.html", "sw.js"].includes(path)) rmSync(join(dir, path));
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory() && name !== "node_modules" && !walk(path).length) rmSync(path, { recursive: true });
    }
    console.log(`${site}: ${Object.keys(map).length} files encrypted, readable: ${walk(dir).filter((p) => !p.startsWith("v/") && !p.startsWith("fonts/")).join(", ")}`);
  }
  console.log(`sources: ${keep.length} files in source.bin (${(sealed.length / 1048576).toFixed(1)} MB)`);
}

if (action === "open") open();
else close();
