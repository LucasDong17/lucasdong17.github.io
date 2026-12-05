import { readFile } from 'node:fs/promises';
import { getCoachAnswer } from '../openai-helper.js';

const brief = readFile(new URL('../BRIEF.md', import.meta.url), 'utf8');

async function getKey() {
  const { KEYGEN_URL, KEYGEN_TOKEN } = process.env;
  if (!KEYGEN_URL || !KEYGEN_TOKEN) throw new Error('Key service is not configured.');
  const response = await fetch(KEYGEN_URL, {
    headers: { Authorization: `Bearer ${KEYGEN_TOKEN}` },
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('Key service did not provide a key.');
  const data = await response.json();
  const key = data.key ?? data.apiKey ?? data.api_key;
  if (typeof key !== 'string' || !key.trim()) throw new Error('Key service returned no key.');
  return key.trim();
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') return response.status(405).json({ message: 'Method not allowed.' });
  const body = request.body && typeof request.body === 'object' ? request.body : {};
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';
  const bot = ['math', 'stress', 'planner', 'chat', 'roleplay'].includes(body.bot) ? body.bot : 'stress';
  const image = typeof body.image === 'string' && /^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(body.image) && body.image.length <= 6_000_000 ? body.image : '';
  const history = Array.isArray(body.history) ? body.history.slice(-8).flatMap(item => {
    const role = item?.role === 'assistant' ? 'assistant' : item?.role === 'user' ? 'user' : null;
    const content = typeof item?.content === 'string' ? item.content.trim().slice(0, 1000) : '';
    return role && content ? [{ role, content }] : [];
  }) : [];
  if (!message) return response.status(400).json({ message: 'Ask the coach a short question.' });
  try {
    const answer = await getCoachAnswer({ apiKey: await getKey(), model: 'gpt-5-mini', brief: await brief, message, history, image, bot });
    return response.status(200).json({ answer });
  } catch {
    return response.status(502).json({ message: 'The live coach is unavailable. Please try again in a moment.' });
  }
}
