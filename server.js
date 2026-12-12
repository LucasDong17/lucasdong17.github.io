import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCoachAnswer, getVerifiedFact } from './openai-helper.js';
import { getKey } from './keygen.js';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const env = await loadEnv(join(ROOT, '.env'));
for (const name of ['KEYGEN_URL', 'KEYGEN_TOKEN']) if (!process.env[name] && env[name]) process.env[name] = env[name];
const PORT = Number(env.PORT || 3000);
const MODEL = 'gpt-5.6-luna';
const BRIEF = await readFile(join(ROOT, 'BRIEF.md'), 'utf8');
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml' };

const server = http.createServer(async (request, response) => {
  try {
    if (request.method === 'POST' && request.url === '/api/coach') return await handleCoach(request, response);
    if (request.method !== 'GET') return json(response, 405, { message: 'Method not allowed.' });

    const urlPath = request.url === '/' ? '/index.html' : decodeURIComponent(request.url.split('?')[0]);
    const safePath = normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
    const filePath = join(ROOT, safePath);
    if (!filePath.startsWith(ROOT)) return json(response, 403, { message: 'Forbidden.' });
    const contents = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(contents);
  } catch (error) {
    if (error.code === 'ENOENT') return json(response, 404, { message: 'Not found.' });
    json(response, 500, { message: 'Something went wrong.' });
  }
});

async function handleCoach(request, response) {
  const body = await readJson(request);
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';
  const bot = ['math', 'stress', 'planner', 'chat', 'roleplay'].includes(body.bot) ? body.bot : 'stress';
  const image = typeof body.image === 'string' && /^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(body.image) && body.image.length <= 6_000_000 ? body.image : '';
  const history = Array.isArray(body.history) ? body.history.slice(-8).flatMap(item => {
    const role = item?.role === 'assistant' ? 'assistant' : item?.role === 'user' ? 'user' : null;
    const content = typeof item?.content === 'string' ? item.content.trim().slice(0, 1000) : '';
    return role && content ? [{ role, content }] : [];
  }) : [];
  if (!message) return json(response, 400, { message: 'Ask the coach a short question.' });
  try {
    const options = { model: MODEL, brief: BRIEF, message, history, image, bot };
    let answer;
    try { answer = await getCoachAnswer({ ...options, apiKey: !image && getVerifiedFact(message) ? '' : await getKey() }); }
    catch (error) {
      if (error.status !== 401) throw error;
      answer = await getCoachAnswer({ ...options, apiKey: await getKey(true) });
    }
    json(response, 200, { answer });
  } catch (error) {
    json(response, 502, { message: error.message || 'Please check the internet connection, then try again.' });
  }
}

async function readJson(request) {
  let raw = '';
  for await (const chunk of request) {
    raw += chunk;
    if (raw.length > 6_500_000) throw new Error('Request too large');
  }
  try { return JSON.parse(raw || '{}'); } catch { return {}; }
}

async function loadEnv(path) {
  try {
    const text = await readFile(path, 'utf8');
    return Object.fromEntries(text.split(/\r?\n/).filter(line => line.trim() && !line.trim().startsWith('#') && line.includes('=')).map(line => {
      const index = line.indexOf('=');
      const key = line.slice(0, index).trim();
      const value = line.slice(index + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
      return [key, value];
    }));
  } catch { return {}; }
}

function json(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

server.listen(PORT, '::', () => {
  console.log(`School's Helper is running at http://localhost:${PORT}`);
  if (!process.env.KEYGEN_URL || !process.env.KEYGEN_TOKEN) console.log('AI is in setup mode: add KEYGEN_URL and KEYGEN_TOKEN to .env and restart.');
});
