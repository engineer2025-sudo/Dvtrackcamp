const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('./server');

let server;
let baseUrl;

test.before(async () => {
  server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

test('serves homepage with safe content and security headers', async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.equal(response.headers.get('access-control-allow-origin'), null);
  assert.match(response.headers.get('content-security-policy'), /default-src 'self'/);
  assert.match(response.headers.get('content-security-policy'), /object-src 'none'/);
  assert.match(await response.text(), /Ready for/);
});

test('sends HSTS only in production mode', async () => {
  const original = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const response = await fetch(baseUrl);
    assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000');
  } finally {
    if (original === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = original;
  }
});

test('health route returns only service status', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, service: 'dv-track-xc-camp' });
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('rate limits repeated health checks', async () => {
  let lastResponse;
  for (let count = 0; count < 121; count += 1) {
    lastResponse = await fetch(`${baseUrl}/api/health`);
  }
  assert.equal(lastResponse.status, 429);
  assert.equal(lastResponse.headers.get('retry-after'), '60');
});

test('serves existing pages and poster assets', async () => {
  for (const [url, type] of [
    ['/team.html', /text\/html/],
    ['/assets/arnav-kochar.jpg', /image\/jpeg/],
    ['/assets/DV-Track-XC-Camp-Poster.pdf', /application\/pdf/],
  ]) {
    const response = await fetch(`${baseUrl}${url}`);
    assert.equal(response.status, 200, url);
    assert.match(response.headers.get('content-type'), type, url);
  }
});

test('does not expose server source or traverse outside the site', async () => {
  for (const url of ['/server.js', '/package.json', '/%2e%2e/package.json']) {
    const response = await fetch(`${baseUrl}${url}`);
    assert.equal(response.status, 404, url);
  }
});

test('rejects unsupported methods', async () => {
  const response = await fetch(baseUrl, { method: 'POST' });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET, HEAD');
});
