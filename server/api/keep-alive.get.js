import { defineEventHandler, getRequestHeader, setResponseStatus } from 'h3';

// Daily Vercel Cron target (see "crons" in vercel.json). One tiny read keeps the free
// Supabase project from being paused after a week without database activity.
export default defineEventHandler(async event => {
  const secret = process.env.CRON_SECRET;
  if (secret && getRequestHeader(event, 'authorization') !== `Bearer ${secret}`) {
    setResponseStatus(event, 401);
    return { ok: false };
  }
  const url = process.env.VUE_APP_SUPABASE_URL;
  const key = process.env.VUE_APP_SUPABASE_KEY;
  if (!url || !key) {
    setResponseStatus(event, 500);
    return { ok: false, error: 'Supabase is not configured' };
  }
  try {
    const response = await fetch(`${url}/rest/v1/drawings?select=id&limit=1`, { headers: { apikey: key } });
    setResponseStatus(event, response.ok ? 200 : 502);
    return { ok: response.ok, status: response.status };
  } catch (error) {
    setResponseStatus(event, 502);
    return { ok: false, error: error.message };
  }
});
