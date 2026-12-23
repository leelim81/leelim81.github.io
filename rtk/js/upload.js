// A picture painted on a 2D canvas and handed to the graphics chip, kept clean on Apple's browsers.
//
// A canvas holds its colours multiplied by their transparency. WebKit (Safari, and every browser on an iPad or an
// iPhone) dithers a soft edge by a step or so in each of red, green, and blue, and divides by the transparency on the
// way to WebGL without a limit: white at 101 of 100 comes out as 257, which a byte keeps as 1. Each colour does this by
// itself, and the clouds over the map were full of rainbow specks (seen on the owner's iPad, December 23).
// getImageData does the same division with a limit, and its result goes to WebGL as it is, so there a canvas is read
// first. Elsewhere nothing changes.
const UA = typeof navigator === 'undefined' ? '' : navigator.userAgent;
export const WEBKIT = /AppleWebKit\//.test(UA) && !/Chrome\/|Chromium\/|Android/.test(UA); // (Chrome on an iPad says CriOS)

const isCanvas = (x) => (typeof HTMLCanvasElement !== 'undefined' && x instanceof HTMLCanvasElement) || (typeof OffscreenCanvas !== 'undefined' && x instanceof OffscreenCanvas);

export function cleanUploads(gl, on = WEBKIT) {
  if (!on || !gl || gl.cleanUploads) return;
  gl.cleanUploads = true;
  for (const name of ['texImage2D', 'texSubImage2D']) {
    const plain = gl[name];
    gl[name] = function (...a) {
      const i = a.length - 1, c = a[i];
      if (isCanvas(c) && c.width && c.height && !gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL)) {
        try { const g = c.getContext('2d'); if (g) a[i] = g.getImageData(0, 0, c.width, c.height); } catch (e) { /* a canvas that may not be read, or one drawn by WebGL: as it is */ }
      }
      return plain.apply(gl, a);
    };
  }
}
