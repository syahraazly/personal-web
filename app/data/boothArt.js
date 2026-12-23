// retromatics photo booth: image → ASCII conversion and the strip renderer.
// Everything here runs in the browser; photos never leave the visitor's device.
import { paintStroke } from './drawboard';

const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";

// The 16 characters a stored frame may use (the server and database check this set),
// with each glyph's measured ink coverage in the bold monospace font, normalised to 0–1.
// Tones are matched to coverage rather than list position, because the list is not evenly
// spaced: "i" is inkier than "+", and "8" lighter than "0". Stored frames are bright-dense
// (a bright pixel gets an inky glyph); light films invert by coverage when drawing.
const GLYPHS = [[' ', 0], ['.', .115], [',', .176], [':', .23], [';', .298], ['+', .435], ['L', .559], ['i', .58],
  ['t', .595], ['x', .599], ['f', .604], ['C', .658], ['G', .843], ['8', .883], ['0', .946], ['@', 1]];
const LEVELS = 64;
const nearestGlyph = level => GLYPHS.reduce((best, glyph) => (Math.abs(glyph[1] - level) < Math.abs(best[1] - level) ? glyph : best))[0];
const TONE = Array.from({ length: LEVELS }, (_, i) => nearestGlyph(i / (LEVELS - 1)));
const COVERAGE = Object.fromEntries(GLYPHS);
const INVERSE = Object.fromEntries(GLYPHS.map(([char, cover]) => [char, nearestGlyph(1 - cover)]));
const glyphFor = level => TONE[Math.round(Math.min(1, Math.max(0, level)) * (LEVELS - 1))];

export const ASCII = { cols: 72, rows: 32 };

export const FILMS = [
  { id: 'lily', label: 'Lily', paper: '#f4b6cf', frame: '#2a1823', ink: '#eda6c5', text: '#2a1823', light: false },
  { id: 'leaf', label: 'Leaf', paper: '#cfdcc6', frame: '#1d2a1f', ink: '#a9d1a1', text: '#1d2a1f', light: false },
  { id: 'paper', label: 'Paper', paper: '#f8f0dc', frame: '#fffdf9', ink: '#2b2228', text: '#2b2228', light: true }
];

export const DOODLE_INKS = [
  { label: 'Ink', value: '#2b2228' },
  { label: 'White', value: '#ffffff' },
  { label: 'Blush', value: '#eda6c5' },
  { label: 'Rose', value: '#a3386a' },
  { label: 'Gold', value: '#d9a441' }
];

export const STRIP = { width: 960, margin: 52, gap: 34, frameHeight: 642, footer: 300 };
STRIP.frameWidth = STRIP.width - STRIP.margin * 2;
STRIP.height = STRIP.margin + 4 * STRIP.frameHeight + 3 * STRIP.gap + STRIP.footer;

export const frameRect = index => ({
  x: STRIP.margin,
  y: STRIP.margin + index * (STRIP.frameHeight + STRIP.gap),
  w: STRIP.frameWidth,
  h: STRIP.frameHeight
});

export const COUNTDOWN_DIGITS = {
  3: ['@@@@@@ ', '     @@', '  @@@@ ', '     @@', '@@@@@@ '],
  2: [' @@@@@ ', '@@   @@', '   @@@ ', ' @@@   ', '@@@@@@@'],
  1: ['  @@   ', '@@@@   ', '  @@   ', '  @@   ', '@@@@@@ ']
};

// Each glyph cell is sampled from a 3×3 block of pixels, which averages out sensor noise.
const SUPERSAMPLE = 3;

// Created on first use: this module is also imported by server-rendered pages.
let samplerCtx = null;
function sampler() {
  if (!samplerCtx) {
    const canvas = document.createElement('canvas');
    canvas.width = ASCII.cols * SUPERSAMPLE;
    canvas.height = ASCII.rows * SUPERSAMPLE;
    samplerCtx = canvas.getContext('2d', { willReadFrequently: true });
  }
  return samplerCtx;
}

// Centre-crop the source to the frame's 4:3 shape, then for each glyph cell:
// 1. average a 3×3 block of pixels into one luminance value;
// 2. lift the contrast with a blend of a 1–99% level stretch and histogram equalisation,
//    so dim or backlit webcam faces still separate from the background;
// 3. sharpen with an unsharp mask so eyes, hair and outlines stay crisp at 72×32;
// 4. pick the glyph whose ink coverage matches the tone.
export function toAscii(source, sourceWidth, sourceHeight, mirror = false) {
  const ctx = sampler();
  const { cols, rows } = ASCII;
  const pw = cols * SUPERSAMPLE, ph = rows * SUPERSAMPLE;
  const aspect = STRIP.frameWidth / STRIP.frameHeight;
  let sw = sourceWidth;
  let sh = sourceWidth / aspect;
  if (sh > sourceHeight) { sh = sourceHeight; sw = sourceHeight * aspect; }
  const sx = (sourceWidth - sw) / 2;
  const sy = (sourceHeight - sh) / 2;
  ctx.save();
  ctx.clearRect(0, 0, pw, ph);
  if (mirror) { ctx.translate(pw, 0); ctx.scale(-1, 1); }
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, pw, ph);
  ctx.restore();
  const { data } = ctx.getImageData(0, 0, pw, ph);

  const cells = cols * rows;
  const light = new Float32Array(cells);
  for (let py = 0; py < ph; py++) {
    const row = (py / SUPERSAMPLE) | 0;
    for (let px = 0; px < pw; px++) {
      const i = (py * pw + px) * 4;
      light[row * cols + ((px / SUPERSAMPLE) | 0)] += data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722;
    }
  }
  const perCell = 255 * SUPERSAMPLE * SUPERSAMPLE;
  for (let i = 0; i < cells; i++) light[i] /= perCell;

  const sorted = Float32Array.from(light).sort();
  const low = sorted[Math.floor(cells * .01)];
  const high = sorted[Math.floor(cells * .99)];
  const span = Math.max(.06, high - low);
  const tone = new Float32Array(cells);
  for (let i = 0; i < cells; i++) {
    const stretched = Math.min(1, Math.max(0, (light[i] - low) / span));
    // Equalised rank: the share of cells darker than this one.
    let lo = 0, hi = cells;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] < light[i]) lo = mid + 1; else hi = mid; }
    tone[i] = .55 * stretched + .45 * (lo / cells);
  }

  const lines = [];
  for (let row = 0; row < rows; row++) {
    let line = '';
    for (let col = 0; col < cols; col++) {
      let sum = 0, count = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const r = row + dy, c = col + dx;
          if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
          sum += tone[r * cols + c];
          count++;
        }
      }
      const value = tone[row * cols + col];
      const sharp = value + .85 * (value - sum / count);
      line += glyphFor(Math.pow(Math.min(1, Math.max(0, sharp)), .92));
    }
    lines.push(line);
  }
  return lines.join('\n');
}

// The idle viewfinder: a camera lens drawn in rings of glyphs (barrel, glass, pupil) with a
// small highlight, so the booth looks switched on before anyone sits down. Cells are about
// 0.6 as wide as they are tall, so x distances are scaled to keep the lens round.
let lens = null;
export function lensAscii() {
  if (lens) return lens;
  const { cols, rows } = ASCII;
  const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
  const lines = [];
  for (let row = 0; row < rows; row++) {
    let line = '';
    for (let col = 0; col < cols; col++) {
      const dx = (col - cx) * .59 / (rows / 2), dy = (row - cy) / (rows / 2);
      const d = Math.hypot(dx, dy);
      const glint = Math.hypot(dx + .22, dy + .3) < .07;
      line += glint ? '@'
        : d < .2 ? ' '
        : d < .26 ? '0'
        : d < .52 ? glyphFor(.12 + (d - .26) * 1.4)
        : d < .58 ? '8'
        : d < .63 ? ':'
        : d < .74 ? 'C'
        : d < .78 ? '.'
        : ' ';
    }
    lines.push(line);
  }
  lens = lines.join('\n');
  return lens;
}

function invert(text) {
  let out = '';
  for (const char of text) out += INVERSE[char] ?? char;
  return out;
}

// Monospace advance width as a fraction of the font size, measured once.
let glyphRatio = null;
function measureGlyph(ctx) {
  if (glyphRatio) return glyphRatio;
  ctx.save();
  ctx.font = `700 100px ${MONO}`;
  glyphRatio = ctx.measureText('M').width / 100;
  ctx.restore();
  return glyphRatio;
}

export function paintFrame(ctx, rect, text, film) {
  ctx.fillStyle = film.frame;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  const cellW = rect.w / ASCII.cols;
  const cellH = rect.h / ASCII.rows;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  ctx.fillStyle = film.ink;
  if (!text) {
    // A blank frame for drawing: the same faint dot grid as the drawboard paper.
    ctx.globalAlpha = .28;
    for (let row = 0; row < ASCII.rows; row += 2) {
      for (let col = 0; col < ASCII.cols; col += 3) {
        ctx.fillRect(rect.x + (col + .5) * cellW - 1.5, rect.y + (row + .5) * cellH - 1.5, 3, 3);
      }
    }
    ctx.restore();
    return;
  }
  const fontSize = Math.min(cellH * 1.05, cellW / measureGlyph(ctx));
  ctx.font = `700 ${fontSize}px ${MONO}`;
  ctx.textBaseline = 'middle';
  // Two passes: faint glyphs (the sparse end of the ramp) slightly dimmer than the inky
  // ones, which gives the frame depth without drawing every character on its own.
  const lines = (film.light ? invert(text) : text).split('\n');
  const faint = char => char !== ' ' && COVERAGE[char] !== undefined && COVERAGE[char] < .32;
  lines.forEach((line, row) => {
    const y = rect.y + (row + .5) * cellH;
    let dim = '', strong = '';
    for (const char of line) {
      const isFaint = faint(char);
      dim += isFaint ? char : ' ';
      strong += isFaint ? ' ' : char;
    }
    ctx.globalAlpha = .62;
    ctx.fillText(dim, rect.x, y);
    ctx.globalAlpha = 1;
    ctx.fillText(strong, rect.x, y);
  });
  ctx.restore();
}

let qrImage = null;
export function loadQr() {
  if (qrImage) return qrImage;
  qrImage = new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = '/qr-syahraazly.svg';
  });
  return qrImage;
}

export function formatStripDate(date = new Date()) {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Frames and footer only; doodles are drawn on top by the caller so they can be undone.
export function paintStrip(ctx, { frames, film, date, qr }) {
  ctx.fillStyle = film.paper;
  ctx.fillRect(0, 0, STRIP.width, STRIP.height);
  frames.forEach((text, index) => paintFrame(ctx, frameRect(index), text, film));
  const top = STRIP.height - STRIP.footer;
  const qrSize = 150;
  const qrX = STRIP.width - STRIP.margin - qrSize;
  const qrY = STRIP.height - STRIP.margin - qrSize;
  // The name is the loud part, the signature the quiet one; both shrink if they would run
  // into the QR code.
  const room = qrX - 32 - STRIP.margin;
  const fit = (text, size, weight) => {
    ctx.font = `${weight} ${size}px ${MONO}`;
    const width = ctx.measureText(text).width;
    if (width > room) ctx.font = `${weight} ${Math.floor(size * room / width)}px ${MONO}`;
  };
  ctx.fillStyle = film.text;
  ctx.textBaseline = 'alphabetic';
  fit('retromatics', 72, 700);
  ctx.fillText('retromatics', STRIP.margin, top + 112);
  ctx.globalAlpha = .72;
  fit('by syahraazly', 28, 400);
  ctx.fillText('by syahraazly', STRIP.margin + 4, top + 152);
  ctx.globalAlpha = 1;
  fit(date, 30, 400);
  ctx.fillText(date, STRIP.margin, top + 204);
  if (qr) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qr, qrX, qrY, qrSize, qrSize);
    ctx.imageSmoothingEnabled = true;
  }
}

export function paintDoodles(ctx, strokes) {
  strokes.forEach(stroke => paintStroke(ctx, stroke));
}

// One hung print: its ASCII frame (or blank frame) plus the doodle, in frame coordinates.
export function paintBoothPrint(canvas, print) {
  const film = FILMS.find(item => item.id === print.film) || FILMS[0];
  const scale = canvas.width / STRIP.frameWidth;
  const ctx = canvas.getContext('2d');
  paintFrame(ctx, { x: 0, y: 0, w: canvas.width, h: canvas.height }, print.ascii, film);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, canvas.width, canvas.height);
  ctx.clip();
  (print.doodle || []).forEach(stroke => paintStroke(ctx, { p: 0, ...stroke }, scale));
  ctx.restore();
}

// Doodle strokes that touch a frame, moved into that frame's coordinates.
export function strokesForFrame(strokes, index) {
  const rect = frameRect(index);
  const touches = d => {
    for (let i = 0; i < d.length; i += 2) {
      if (d[i] >= rect.x && d[i] <= rect.x + rect.w && d[i + 1] >= rect.y && d[i + 1] <= rect.y + rect.h) return true;
    }
    return false;
  };
  return strokes
    .filter(stroke => touches(stroke.d))
    .map(stroke => ({ c: stroke.c, s: stroke.s, d: stroke.d.map((n, i) => n - (i % 2 ? rect.y : rect.x)) }));
}
