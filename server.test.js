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
  assert.match(await response.text(), /Ready for/);
});

test('health route returns only service status', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, service: 'dv-track-xc-camp' });
  assert.equal(response.headers.get('cache-control'), 'no-store');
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
