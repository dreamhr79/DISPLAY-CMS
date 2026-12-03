'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { mkdtemp, readFile, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { randomBytes } = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');

async function main() {
  const root = join(__dirname, '..');
  const dataDir = await mkdtemp(join(tmpdir(), 'display-cpanel-'));
  const base = 'http://127.0.0.1:3101';
  const server = spawn(process.execPath, ['app.js'], {
    cwd: root,
    env: { ...process.env, PATH: dataDir, DATA_DIR: dataDir, APP_URL: base, PORT: '3101' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const exited = once(server, 'exit');
  let log = '';
  for (const stream of [server.stdout, server.stderr]) {
    stream.on('data', chunk => { log += chunk; });
  }

  async function request(path, options) {
    const response = await fetch(base + path, { signal: AbortSignal.timeout(10000), ...options });
    assert.ok(response.ok, `${path}: ${response.status} ${response.statusText}`);
    return response;
  }

  try {
    let ready;
    for (let attempt = 0; attempt < 60 && server.exitCode === null; attempt++) {
      ready = await fetch(base + '/api/status', { signal: AbortSignal.timeout(1000) }).catch(() => null);
      if (ready?.ok) break;
      await delay(500);
    }
    assert.ok(ready?.ok, 'Server did not start');
    assert.equal((await ready.json()).status, 'ok');
    await request('/app');

    const socket = new WebSocket(base.replace('http:', 'ws:') + '/socket.io/?EIO=4&transport=websocket');
    try {
      const [frame] = await once(socket, 'message', { signal: AbortSignal.timeout(5000) });
      assert.match(frame.data, /^0\{/);
    } finally {
      socket.close();
    }

    const registration = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'installer@example.test',
        password: randomBytes(24).toString('base64url') + 'A1!',
      }),
    });
    const { token } = await registration.json();
    assert.ok(token);
    const headers = { Authorization: 'Bearer ' + token };
    const fixtures = join(root, 'engine/server/test/fixtures/media');
    const video = await readFile(join(fixtures, 'clip-3s.webm'));
    const form = new FormData();
    form.set('file', new Blob([video], { type: 'video/webm' }), 'cpanel-check.webm');
    const uploaded = await (await request('/api/content', { method: 'POST', headers, body: form })).json();
    const item = uploaded.items?.[0] ?? uploaded[0] ?? uploaded.content ?? uploaded;
    assert.ok(item.id, 'Upload returned a content ID');
    const library = await (await request('/api/content', { headers })).json();
    assert.ok(JSON.stringify(library).includes(item.id), 'Uploaded content is in the library');
    console.log('cPanel entry point, WebSocket handshake and video upload without FFmpeg passed.');
  } catch (error) {
    console.error(log.slice(-8000));
    throw error;
  } finally {
    if (server.exitCode === null) server.kill();
    await exited;
    await rm(dataDir, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
