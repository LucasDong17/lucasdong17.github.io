let cachedKey = '';
let expiresAt = 0;

export async function getKey(forceRefresh = false) {
  if (!forceRefresh && cachedKey && Date.now() < expiresAt - 60_000) return cachedKey;
  const { KEYGEN_URL, KEYGEN_TOKEN } = process.env;
  if (!KEYGEN_URL || !KEYGEN_TOKEN) throw new Error('The AI is not connected. Add KEYGEN_URL and KEYGEN_TOKEN to the server settings.');
  const response = await fetch(`${KEYGEN_URL.replace(/\/$/, '')}/api/lookup-key`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEYGEN_TOKEN}` },
    signal: AbortSignal.timeout(10_000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || typeof data.apiKey !== 'string' || !data.apiKey) {
    if (data?.error?.fix) console.error(`MindDo key service: ${data.error.fix}`);
    throw new Error(data?.error?.message || 'The AI key service is unavailable.');
  }
  cachedKey = data.apiKey;
  expiresAt = Date.parse(data.expiresAt) || Date.now() + 5 * 60_000;
  return cachedKey;
}
