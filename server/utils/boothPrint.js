// Validation and storage for one finished booth print ("Hang it"). Only the chosen ASCII
// frame and its doodle arrive here; original photos never do. The database repeats the
// important limits, so this is the first of two checks. Kept free of Nuxt/h3 so it can be
// tested on its own.
import crypto from 'node:crypto';

export const MAX_BODY = 64 * 1024;
const COLS = 72;
const ROWS = 32;
const FRAME = { width: 856, height: 642 };
const ASCII_CHARS = /^[ .,:;i+xtfLCG08@]*$/;
const FILMS = ['lily', 'leaf', 'paper'];
const INKS = ['#2b2228', '#ffffff', '#eda6c5', '#a3386a', '#d9a441'];
const MAX_STROKES = 300;
const MAX_POINTS = 20000;
const RETRY = 'Could not hang it right now. Try again in a moment.';

function cleanName(value) {
  if (typeof value !== 'string') return '';
  // Strip control characters a visitor could paste into their name.
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
}

function validAscii(value) {
  if (value === null) return true;
  if (typeof value !== 'string') return false;
  const lines = value.split('\n');
  return lines.length === ROWS && lines.every(line => line.length === COLS && ASCII_CHARS.test(line));
}

function cleanDoodle(value) {
  if (!Array.isArray(value) || value.length > MAX_STROKES) return null;
  let points = 0;
  const strokes = [];
  for (const stroke of value) {
    if (!stroke || !INKS.includes(stroke.c) || !Number.isFinite(stroke.s) || stroke.s < 1 || stroke.s > 40) return null;
    if (!Array.isArray(stroke.d) || stroke.d.length < 2 || stroke.d.length % 2) return null;
    points += stroke.d.length / 2;
    if (points > MAX_POINTS) return null;
    // Strokes may start just outside the frame; anything far away is not a doodle.
    const inBounds = stroke.d.every((n, i) => Number.isInteger(n)
      && n >= -200 && n <= (i % 2 ? FRAME.height : FRAME.width) + 200);
    if (!inBounds) return null;
    strokes.push({ c: stroke.c, s: Math.round(stroke.s), d: stroke.d });
  }
  return strokes;
}

export function senderHash(ip) {
  const salt = process.env.IP_HASH_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return crypto.createHash('sha256').update(salt + (ip || 'unknown')).digest('hex');
}

// Returns { status, body } for the response.
export async function hangBoothPrint({ body, ip, contentLength = 0 }) {
  const fail = (status, error, extra = {}) => ({ status, body: { ok: false, error, ...extra } });
  if (Number(contentLength) > MAX_BODY) return fail(413, 'That print is too large.');
  const url = process.env.VUE_APP_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return fail(503, 'Hanging prints is not set up yet.');

  if (typeof body === 'string') {
    if (body.length > MAX_BODY) return fail(413, 'That print is too large.');
    try { body = JSON.parse(body); } catch (error) { return fail(400, 'Could not read that print.'); }
  }
  if (!body || typeof body !== 'object') return fail(400, 'Could not read that print.');

  const name = cleanName(body.name);
  if (name.length < 1 || name.length > 28) return fail(400, 'Add a name of up to 28 characters.');
  if (!FILMS.includes(body.film)) return fail(400, 'Pick a film.');
  if (!validAscii(body.ascii ?? null)) return fail(400, 'That photo could not be read.');
  const doodle = cleanDoodle(body.doodle ?? []);
  if (!doodle) return fail(400, 'That doodle is too large.');
  if (!['private', 'public'].includes(body.visibility)) return fail(400, 'Choose who can see it.');
  if (body.ascii == null && !doodle.length) return fail(400, 'Draw something in that frame first.');

  try {
    const response = await fetch(`${url}/rest/v1/booth_prints`, {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ name, film: body.film, ascii: body.ascii ?? null, doodle, visibility: body.visibility, ip_hash: senderHash(ip) })
    });
    if (response.ok) return { status: 201, body: { ok: true } };
    const detail = await response.json().catch(() => ({}));
    if (detail.message === 'rate_limited') return fail(429, 'You have hung a few already. Try again in a little while.');
    if (detail.message === 'busy') return fail(429, 'The line is busy right now. Try again in a minute.');
    // Keep the full reason in the server logs; the visitor only sees the database error code.
    console.error('booth_prints insert failed', response.status, detail.code, detail.message, detail.hint);
    return fail(502, RETRY, { code: detail.code || `http_${response.status}` });
  } catch (error) {
    console.error('booth_prints insert threw', error.message);
    return fail(502, RETRY, { code: 'network' });
  }
}
