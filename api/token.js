// GET  /api/token            -> { hasServerToken, demo }
// POST /api/token {token}    -> checks the token against AIESEC and says how much it can see
import { countVisible, serverToken, TOKEN_RE } from '../lib/core.js';

import { sendJson as send, readJson } from '../lib/http.js';

export default async function handler(req, res) {
  if (req.method === 'GET') return send(res, 200, { hasServerToken: !!serverToken(), demo: process.env.DEMO === '1' });
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST' });
  const token = String((await readJson(req)).token || '').trim().replace(/^Bearer\s+/i, '');
  if (!TOKEN_RE.test(token)) return send(res, 400, { error: 'That does not look right. Copy the whole text next to "authorization" and paste it again.' });
  let total;
  try { total = await countVisible(token); } catch (e) { return send(res, 400, { error: e.message }); }
  if (!total) return send(res, 400, { error: 'That code does not show any projects. Please copy it again from aiesec.org/search.' });
  send(res, 200, { ok: true, total });
}
