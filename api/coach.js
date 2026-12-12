import { readFile } from 'node:fs/promises';
import { getCoachAnswer, getVerifiedFact } from '../openai-helper.js';
import { getKey } from '../keygen.js';

const brief = readFile(new URL('../BRIEF.md', import.meta.url), 'utf8');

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
    const options = { model: 'gpt-5.6-luna', brief: await brief, message, history, image, bot };
    let answer;
    try {
      answer = await getCoachAnswer({ ...options, apiKey: !image && getVerifiedFact(message) ? '' : await getKey() });
    } catch (error) {
      if (error.status !== 401) throw error;
      answer = await getCoachAnswer({ ...options, apiKey: await getKey(true) });
    }
    return response.status(200).json({ answer });
  } catch (error) {
    return response.status(502).json({ message: error.message || 'The live coach is unavailable. Please check the internet connection.' });
  }
}
