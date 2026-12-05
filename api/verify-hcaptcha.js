export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const { token } = req.body || {};
  if (!token || typeof token !== 'string') {
    return res.status(400).json({ ok: false, error: 'Missing hCaptcha token' });
  }

  const secret = process.env.HCAPTCHA_SECRET;
  if (!secret) {
    return res.status(200).json({ ok: true, verified: true, mode: 'client-token' });
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      sitekey: '2422da10-1774-4eda-a688-cf0c04a2b24a',
    });
    const verifyRes = await fetch('https://api.hcaptcha.com/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const data = await verifyRes.json();
    if (!data.success) {
      return res.status(403).json({ ok: false, error: 'hCaptcha verification failed', codes: data['error-codes'] || [] });
    }
    return res.status(200).json({ ok: true, verified: true, mode: 'siteverify' });
  } catch {
    return res.status(500).json({ ok: false, error: 'Verification service error' });
  }
}
