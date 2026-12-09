import http from 'node:http';

const APPS = process.env.APPS_URL || 'https://script.google.com/macros/s/AKfycbymLSnuzjqA3pQKz1HqZCHLdJxpEDjnUpc-YuGJGZ1xy085VxxFYsvRSxO5diwb1Kf0/exec';
const PORT = process.env.PORT || 10000;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type,authorization',
  'access-control-max-age': '86400',
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }
  if (req.method === 'GET' || req.method === 'HEAD') {
    res.writeHead(200, { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    return res.end(JSON.stringify({ ok: true, v: 1, name: 'horus-ai', mode: 'forward' }));
  }
  try {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 115000);
    const r = await fetch(APPS, {
      method: 'POST',
      headers: { 'content-type': req.headers['content-type'] || 'text/plain;charset=utf-8' },
      body: body.length ? body : undefined,
      redirect: 'follow',
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    const buf = Buffer.from(await r.arrayBuffer());
    res.writeHead(r.status, {
      ...CORS,
      'content-type': r.headers.get('content-type') || 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    });
    res.end(buf);
  } catch (e) {
    const msg = String((e && e.message) || e);
    res.writeHead(502, { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ status: 502, error: msg }));
  }
});

server.listen(PORT, '0.0.0.0', () => console.log('horus proxy up on ' + PORT));
