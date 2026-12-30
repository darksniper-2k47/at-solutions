// POST /api/login  { password }  ->  { token }
// The token is just the password echoed back; every write call re-checks it
// server-side. Good enough for a one-person shop admin page.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { password } = req.body || {};
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    return res.status(500).json({ error: 'ADMIN_PASSWORD is not set in Vercel.' });
  }

  if (!password || password !== expected) {
    return res.status(401).json({ error: 'Wrong password.' });
  }

  return res.status(200).json({ token: password });
}
