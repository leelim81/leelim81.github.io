'use strict';
const movie = document.querySelector('video');
const watch = document.querySelector('.watch');
const full = document.querySelector('.full');
const notice = document.querySelector('.notice');
const mobile = movie.src;
const type = 'video/mp4; codecs="avc1.640029, mp4a.40.2"';
const chunks = [1747411,6210210,6430138,6819183,7027881,3803149];
const cache = new Map();
const hd = window.MediaSource?.isTypeSupported(type) && !navigator.connection?.saveData;

// Each part begins on an independently decodable fragment. Keep the fetched
// bytes around so a viewer can save the original without downloading it twice.
function part(n) {
  if (!cache.has(n)) {
    const work = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 18000);
      try {
        const response = await fetch('luoyang-' + n + '.m4s', {signal:controller.signal});
        if (!response.ok) throw Error('Stream unavailable');
        const data = await response.arrayBuffer();
        if (data.byteLength !== chunks[n]) throw Error('Incomplete fragment');
        return data;
      } finally { clearTimeout(timer); }
    })().catch(error => {cache.delete(n); throw error;});
    cache.set(n,work);
  }
  return cache.get(n);
}
async function append(source) {
  const buffer = source.addSourceBuffer(type);
  source.duration = 52.967;
  for (let n = 0; n < chunks.length; ++n) {
    const bytes = await part(n);
    if (source.readyState !== 'open') return;
    await new Promise((resolve,reject) => {
      buffer.addEventListener('updateend',resolve,{once:true});
      buffer.addEventListener('error',reject,{once:true});
      buffer.appendBuffer(bytes);
    });
  }
  if (source.readyState === 'open') source.endOfStream();
}
let usingHD = false;
function play() {
  movie.play().catch(error => {
    if (error.name === 'NotAllowedError') notice.textContent = 'Tap play to start the trailer.';
  });
}
function fallback() {
  if (!usingHD) return;
  usingHD = false;
  const resume = !movie.paused || movie.currentTime === 0;
  const position = movie.currentTime;
  URL.revokeObjectURL(movie.src);
  movie.src = mobile;
  if (position > 0) movie.currentTime = position;
  if (resume) play();
}
movie.addEventListener('error', () => {
  if (usingHD) fallback();
  else notice.textContent = 'Playback unavailable. Use the MP4 link below to watch the trailer.';
});
movie.controls = false;
watch.hidden = false;
watch.addEventListener('click', () => {
  watch.hidden = true;
  movie.controls = true;
  if (hd) {
    const source = new MediaSource();
    source.addEventListener('sourceopen',() => append(source).catch(fallback),{once:true});
    usingHD = true;
    movie.src = URL.createObjectURL(source);
  }
  play();
});
movie.addEventListener('playing', () => {notice.textContent = '';});
full.hidden = false;
full.addEventListener('click',async () => {
  const label = full.textContent;
  full.disabled = true;
  try {
    const bytes = [];
    for (let n=0; n<chunks.length; ++n) {
      full.textContent = 'Preparing HD · ' + (n+1) + ' / ' + chunks.length;
      bytes.push(await part(n));
    }
    const file = document.createElement('a');
    file.href = URL.createObjectURL(new Blob(bytes,{type:'video/mp4'}));
    file.download = 'Three-Kingdoms-Force-The-Road-to-Luoyang.mp4';
    document.body.append(file);
    file.click();
    file.remove();
    setTimeout(() => URL.revokeObjectURL(file.href),60000);
  } catch {
    notice.textContent = 'Unable to download HD. Try again or use the smaller MP4.';
  } finally {
    full.disabled = false;
    full.textContent = label;
  }
});
if (location.hash === '#credits') document.querySelector('details').open = true;
