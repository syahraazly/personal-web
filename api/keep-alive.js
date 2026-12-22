// Daily Vercel Cron target (see "crons" in vercel.json). One tiny read keeps the free
// Supabase project from being paused after a week without database activity.
module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ ok: false });
  }
  const url = process.env.VUE_APP_SUPABASE_URL;
  const key = process.env.VUE_APP_SUPABASE_KEY;
  if (!url || !key) return res.status(500).json({ ok: false, error: 'Supabase is not configured' });
  try {
    const response = await fetch(`${url}/rest/v1/drawings?select=id&limit=1`, { headers: { apikey: key } });
    return res.status(response.ok ? 200 : 502).json({ ok: response.ok, status: response.status });
  } catch (error) {
    return res.status(502).json({ ok: false, error: error.message });
  }
};
