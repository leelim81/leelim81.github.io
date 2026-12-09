// A task's folder in the Python worker, and the kernels that run in it.
// The folder lasts for the visit. A new worker starts empty, so every call sets the folder up again first.
import { op, rt } from "./runtime.js";

export function taskEnv({ slot, data, extra }) {
  let gen = -1;
  let ready = null;
  const fresh = new Set();

  async function setup(reset = false) {
    const d = await data();
    const res = await op("setup", { slot, files: d.inputs, hidden: d.hidden, extra: extra(), reset });
    if (res.fresh) for (const fn of fresh) fn(res);
    return res;
  }

  // Before each call: set the folder up if this worker has not seen it.
  async function ensure() {
    if (gen !== rt.gen || !ready) {
      gen = rt.gen;
      ready = setup().catch((err) => {
        ready = null;
        throw err;
      });
    }
    await ready;
    // the worker may have restarted while the setup was on its way
    if (gen !== rt.gen) return ensure();
  }

  const call = async (name, args, onEvent) => {
    await ensure();
    return op(name, { slot, ...args }, onEvent);
  };

  return {
    slot,
    root: "/work/" + slot,
    ensure,
    // Put the task folder back the way it started, and restart every kernel in it.
    async reset() {
      gen = rt.gen;
      ready = setup(true);
      return ready;
    },
    onFresh(fn) {
      fresh.add(fn);
      return () => fresh.delete(fn);
    },
    exec: (kid, code, count, onEvent) => call("cell", { kid, code, count }, onEvent),
    restart: (kid) => call("kreset", { kid }),
    complete: (kid, text) => call("complete", { kid, text }),
    grade: (grader) => call("grade", { grader }),
    tree: () => call("tree", {}),
    read: (path) => call("read", { path }),
    write: (path, text) => call("write", { path, text }),
    writeBytes: (path, b64) => call("write", { path, b64 }),
    fsop: (action, path, to) => call("fsop", { action, path, to }),
    term: (cwd, line, onEvent) => call("term", { cwd, line }, onEvent),
    repl: (key, cwd, src, onEvent) => call("repl", { key, cwd, src }, onEvent),
    replEnd: (key) => op("replEnd", { key }),
  };
}
