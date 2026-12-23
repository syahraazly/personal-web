// Syahramatics photo booth: image → ASCII conversion and the strip renderer.
// Everything here runs in the browser; photos never leave the visitor's device.
import { paintStroke } from './drawboard';

const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";

// Brightness ramp from empty to dense. Stored ASCII always uses this order (bright
// pixel → dense glyph); light films flip it when drawing so faces stay readable.
const RAMP = ' .,:;i+xtfLCG08@';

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

// Created on first use: this module is also imported by server-rendered pages.
let samplerCtx = null;
function sampler() {
  if (!samplerCtx) {
    const canvas = document.createElement('canvas');
    canvas.width = ASCII.cols;
    canvas.height = ASCII.rows;
    samplerCtx = canvas.getContext('2d', { willReadFrequently: true });
  }
  return samplerCtx;
}

// Centre-crop the source to the frame's 4:3 shape, sample one pixel per glyph cell,
// stretch the levels so dim webcams still read, and map brightness to the ramp.
export function toAscii(source, sourceWidth, sourceHeight, mirror = false) {
  const samplerCtx = sampler();
  const aspect = STRIP.frameWidth / STRIP.frameHeight;
  let sw = sourceWidth;
  let sh = sourceWidth / aspect;
  if (sh > sourceHeight) { sh = sourceHeight; sw = sourceHeight * aspect; }
  const sx = (sourceWidth - sw) / 2;
  const sy = (sourceHeight - sh) / 2;
  samplerCtx.save();
  samplerCtx.clearRect(0, 0, ASCII.cols, ASCII.rows);
  if (mirror) { samplerCtx.translate(ASCII.cols, 0); samplerCtx.scale(-1, 1); }
  samplerCtx.drawImage(source, sx, sy, sw, sh, 0, 0, ASCII.cols, ASCII.rows);
  samplerCtx.restore();
  const { data } = samplerCtx.getImageData(0, 0, ASCII.cols, ASCII.rows);
  const light = new Float32Array(ASCII.cols * ASCII.rows);
  for (let i = 0; i < light.length; i++) {
    light[i] = (data[i * 4] * .299 + data[i * 4 + 1] * .587 + data[i * 4 + 2] * .114) / 255;
  }
  const sorted = Array.from(light).sort((a, b) => a - b);
  const low = sorted[Math.floor(sorted.length * .02)];
  const high = sorted[Math.floor(sorted.length * .98)];
  const span = Math.max(.08, high - low);
  const lines = [];
  for (let row = 0; row < ASCII.rows; row++) {
    let line = '';
    for (let col = 0; col < ASCII.cols; col++) {
      const level = Math.min(1, Math.max(0, (light[row * ASCII.cols + col] - low) / span));
      line += RAMP[Math.round(Math.pow(level, .85) * (RAMP.length - 1))];
    }
    lines.push(line);
  }
  return lines.join('\n');
}

function invert(text) {
  let out = '';
  for (const char of text) {
    const index = RAMP.indexOf(char);
    out += index < 0 ? char : RAMP[RAMP.length - 1 - index];
  }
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
  const lines = (film.light ? invert(text) : text).split('\n');
  lines.forEach((line, row) => ctx.fillText(line, rect.x, rect.y + (row + .5) * cellH));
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
  ctx.fillStyle = film.text;
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 64px ${MONO}`;
  ctx.fillText('syahramatics', STRIP.margin, top + 130);
  ctx.font = `400 34px ${MONO}`;
  ctx.fillText(date, STRIP.margin, top + 184);
  const qrSize = 150;
  const qrX = STRIP.width - STRIP.margin - qrSize;
  const qrY = STRIP.height - STRIP.margin - qrSize;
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
