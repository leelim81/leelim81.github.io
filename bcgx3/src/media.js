// Speech, recording, and the clipboard. Each one degrades quietly when the browser lacks it.
import { h, icon, toast } from "./dom.js";

let speaking = null;

export function stopSpeaking() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  if (speaking) speaking.classList.remove("is-on");
  speaking = null;
}

export function speak(text, button) {
  if (!("speechSynthesis" in window)) return;
  const wasOn = button && button === speaking;
  stopSpeaking();
  if (wasOn) return;
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1;
  u.lang = "en-GB";
  u.onend = u.onerror = () => {
    if (button) button.classList.remove("is-on");
    if (speaking === button) speaking = null;
  };
  if (button) {
    button.classList.add("is-on");
    speaking = button;
  }
  window.speechSynthesis.speak(u);
}

export function listenButton(text) {
  if (!("speechSynthesis" in window)) return null;
  const b = h("button", { class: "btn btn-small", type: "button", "aria-label": "Listen to the question" }, icon("speak"), "Listen");
  b.addEventListener("click", () => speak(text, b));
  return b;
}

// A record button with playback. The recording stays in memory and is dropped when you leave the page.
export function recorder() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return null;
  const label = h("span", null, "Record my answer");
  const button = h("button", { class: "btn btn-small", type: "button" }, icon("mic"), label);
  const player = h("audio", { controls: true, hidden: true });
  const wrap = h("div", { class: "recorder" }, button, player);
  let rec = null;
  let stream = null;
  let url = null;

  const stop = () => {
    if (rec && rec.state !== "inactive") rec.stop();
  };
  button.addEventListener("click", async () => {
    if (rec && rec.state === "recording") return stop();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      toast("The microphone is blocked. Allow it in the browser to record.");
      return undefined;
    }
    const chunks = [];
    rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || "audio/webm" }));
      player.src = url;
      player.hidden = false;
      button.classList.remove("is-on");
      label.textContent = "Record again";
    };
    rec.start();
    button.classList.add("is-on");
    label.textContent = "Stop recording";
    return undefined;
  });
  wrap.cleanup = () => {
    stop();
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (url) URL.revokeObjectURL(url);
  };
  return wrap;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = h("textarea", { style: "position:fixed;top:0;left:0;opacity:0" });
    area.value = text;
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}
