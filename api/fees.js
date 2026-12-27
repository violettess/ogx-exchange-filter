// POST /api/fees  {ids: [...]}  -> { fees: {id: rupiah}, error }
// The host's project fee for applicants from AIESEC Indonesia. Projects whose fee is unknown are left out.
// Header: x-aiesec-token (falls back to AIESEC_TOKEN).
import { fetchProjectFees, serverToken } from '../lib/core.js';
import { sendJson as send, readJson } from '../lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST' });
  const { ids } = await readJson(req);
  if (!Array.isArray(ids) || ids.length > 200) return send(res, 400, { error: 'Send up to 200 project ids.' });
  const token = String(req.headers['x-aiesec-token'] || '').trim() || serverToken();
  try { send(res, 200, await fetchProjectFees(token, ids)); }
  catch (e) { send(res, 400, { error: e.message }); }
}
