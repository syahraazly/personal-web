// Drawboard storage (Supabase REST) and the stroke renderer shared by the board and gallery.
// A drawing is { paper, strokes: [{ p: pen index, c: colour, s: size, d: [x, y, x, y, ...] }] }
// in BOARD coordinates, so every view can redraw it at any scale.

const url = process.env.VUE_APP_SUPABASE_URL;
const key = process.env.VUE_APP_SUPABASE_KEY;

export const drawboardReady = Boolean(url && key);

export const BOARD = { width: 1600, height: 1000 };
export const MAX_POINTS = 60000;

export const PAPERS = [
  { label: 'Paper', fill: '#fbeff4', dot: '#e3c3d2' },
  { label: 'White', fill: '#ffffff' },
  { label: 'Cream', fill: '#f8f0dc' }
];

export const PENS = [
  { label: 'Pen', icon: 'mdi-pen', scale: 1, alpha: 1 },
  { label: 'Marker', icon: 'mdi-marker', scale: 2.2, alpha: .9 },
  { label: 'Highlighter', icon: 'mdi-format-color-highlight', scale: 4, alpha: .35 },
  { label: 'Eraser', icon: 'mdi-eraser', scale: 3, alpha: 1, erase: true }
];

export const INKS = [
  { label: 'Ink', value: '#2b2228' },
  { label: 'Rose', value: '#a3386a' },
  { label: 'Blush', value: '#eda6c5' },
  { label: 'Red', value: '#c8423a' },
  { label: 'Gold', value: '#d9a441' },
  { label: 'Leaf', value: '#4f7a52' },
  { label: 'Sky', value: '#3d6fa8' },
  { label: 'White', value: '#ffffff' }
];

export function paintPaper(ctx, paperIndex, scale = 1) {
  const paper = PAPERS[paperIndex] || PAPERS[0];
  const { width, height } = ctx.canvas;
  ctx.fillStyle = paper.fill;
  ctx.fillRect(0, 0, width, height);
  if (!paper.dot) return;
  const gap = 40 * scale;
  ctx.fillStyle = paper.dot;
  for (let y = gap / 2; y < height; y += gap) {
    for (let x = gap / 2; x < width; x += gap) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(.6, 2 * scale), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function paintStroke(ctx, stroke, scale = 1) {
  const pen = PENS[stroke.p] || PENS[0];
  const d = stroke.d;
  ctx.save();
  ctx.globalCompositeOperation = pen.erase ? 'destination-out' : 'source-over';
  ctx.globalAlpha = pen.alpha;
  ctx.strokeStyle = ctx.fillStyle = stroke.c;
  ctx.lineWidth = stroke.s * pen.scale * scale;
  ctx.lineCap = ctx.lineJoin = 'round';
  if (d.length <= 2) {
    ctx.beginPath();
    ctx.arc(d[0] * scale, d[1] * scale, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Curve through segment midpoints so fast strokes stay smooth.
    ctx.beginPath();
    ctx.moveTo(d[0] * scale, d[1] * scale);
    for (let i = 2; i < d.length - 2; i += 2) {
      ctx.quadraticCurveTo(d[i] * scale, d[i + 1] * scale,
        (d[i] + d[i + 2]) / 2 * scale, (d[i + 1] + d[i + 3]) / 2 * scale);
    }
    ctx.lineTo(d[d.length - 2] * scale, d[d.length - 1] * scale);
    ctx.stroke();
  }
  ctx.restore();
}

// Paper and ink are composed separately so the eraser never cuts through the paper.
export function renderDrawing(canvas, drawing) {
  const scale = canvas.width / BOARD.width;
  const ink = document.createElement('canvas');
  ink.width = canvas.width;
  ink.height = canvas.height;
  const inkCtx = ink.getContext('2d');
  drawing.strokes.forEach(stroke => paintStroke(inkCtx, stroke, scale));
  const ctx = canvas.getContext('2d');
  paintPaper(ctx, drawing.paper, scale);
  ctx.drawImage(ink, 0, 0);
}

async function request(path, options = {}) {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: key, 'Content-Type': 'application/json', ...options.headers }
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(body?.message || `Request failed (${response.status})`);
  return body;
}

export const listDrawings = (offset, limit) =>
  request(`drawings?select=id,created_at,name,paper,strokes&order=created_at.desc&offset=${offset}&limit=${limit}`);

export const postDrawing = drawing =>
  request('drawings', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(drawing) });

export const reportDrawing = id =>
  request('rpc/report_drawing', { method: 'POST', body: JSON.stringify({ drawing_id: id }) });

// Booth prints Syahra approved for the site. If the table is not set up yet the
// line still shows drawings, so a failed read counts as "none".
export const listBoothPrints = (offset, limit) =>
  request(`booth_prints?select=id,created_at,name,film,ascii,doodle&order=created_at.desc&offset=${offset}&limit=${limit}`)
    .catch(() => []);

// Hanging goes through /api/hang, which validates the print and stores it server-side.
export async function hangPrint(print) {
  const response = await fetch('/api/hang', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(print)
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Could not hang it right now. Try again in a moment.');
}
