import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const [executable, ...extraArgs] = process.argv.slice(2);
if (!executable) throw new Error('Pass the packaged Ancestral executable and any Electron test flags.');
const dir = await mkdtemp(path.join(tmpdir(), 'ancestral-desktop-smoke-'));
const profile = path.join(dir, 'profile');
const child = spawn(
  path.resolve(executable),
  [
    '--remote-debugging-address=127.0.0.1',
    '--remote-debugging-port=0',
    '--user-data-dir=' + profile,
    '--host-resolver-rules=MAP * ~NOTFOUND',
    ...extraArgs,
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
);
let stderr = '';
child.stderr.on('data', (data) => {
  stderr = (stderr + data).slice(-3000);
});
const exit = once(child, 'exit');
let socket;
const deadline = Date.now() + 45000;
async function until(probe, description) {
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null)
      throw new Error('Exited before ' + description + '\n' + stderr);
    const result = await probe();
    if (result) return result;
    await sleep(70);
  }
  throw new Error('Timed out waiting for ' + description + '\n' + stderr);
}

try {
  const port = await until(async () => {
    try {
      return (await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0];
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }, 'window startup');
  const page = await until(async () => {
    const pages = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    return pages.find((p) => p.type === 'page' && p.url === 'https://ld0.org/yhwh/ios/ancestral/');
  }, 'packaged game');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await once(socket, 'open');
  const pending = new Map();
  let id = 0;
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const callback = pending.get(message.id);
    if (callback) {
      pending.delete(message.id);
      callback(message);
    }
  });
  socket.addEventListener('close', () => {
    for (const callback of pending.values()) callback({ error: { message: 'The window closed.' } });
    pending.clear();
  });
  function call(method, params) {
    return new Promise((resolve, reject) => {
      if (socket.readyState !== WebSocket.OPEN) {
        reject(new Error('The window closed.'));
        return;
      }
      pending.set(++id, (msg) =>
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result),
      );
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const result = await call('Runtime.evaluate', { expression, returnByValue: true });
    if (result.exceptionDetails)
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  }
  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  await until(() => evaluate("!!document.querySelector('.invite-entry') && !!window.FarmDesktop?.enabled"), 'sign-in');
  assert.equal(await evaluate('typeof window.require'), 'undefined');
  assert.equal(await evaluate('AncestralNative.linux'), true);
  assert.equal(await evaluate('window.isSecureContext'), true);
  // A private disposable profile and the same offline fixture as the web tests.
  await call('Page.enable');
  await call('Page.addScriptToEvaluateOnNewDocument', {source: `
    (() => {
    const read = window.fetch.bind(window);
    window.fetch = (url, options) => {
      const u = new URL(url, location.href);
      if (u.pathname.endsWith('/api/together')) return Promise.resolve(Response.json({
        linked: true, as: 'b'.repeat(32), entries: [], code:'0000000000000000', seq: 0
      }));
      if (u.search === '?latest') return Promise.resolve(Response.json({version:'999.0.0'}));
      if (u.origin !== location.origin) return Promise.reject(new TypeError('offline'));
      return read(url, options);
    };
    })();
  `});
  await evaluate(`(() => {
    localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
    localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
    return true;
  })()`);
  await call('Page.reload');
  await until(async () => {
    try { return await evaluate("!!window.FarmGame?.isOpen() && !!document.querySelector('#desktop-keys')"); }
    catch { return false; } // The sign-in page is being replaced.
  }, 'offline world');
  const key = async (key, code) => {
    await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
  };
  assert.ok(await evaluate("document.querySelector('#farm-canvas').getBoundingClientRect().height > 650"));
  await key('p','KeyP');
  await until(() => evaluate("!!document.querySelector('dialog[open] .pocket-main')"), 'phone');
  await evaluate(`(() => {
    const original = window.fetch;
    window.fetch = (url, options) => String(url).endsWith('ancestral-checkpoint.json?latest')
      ? Promise.resolve(Response.json({version:'999.0.0'})) : original(url, options);
    document.querySelector('dialog[open] .pocket-main [data-app=updates]').click();
  })()`);
  await sleep(450);
  const updates = await evaluate("document.querySelector('dialog[open]')?.innerText");
  console.log('Linux updates screen', updates);
  assert.ok(await evaluate("!!document.querySelector('[data-choice=linux-downloads]')"), updates);
  assert.equal(await evaluate('typeof window.process'), 'undefined');
  console.log('Packaged Linux game passed offline startup, sign-in, keyboard, phone and updates.');
  await call('Browser.close').catch(() => {});
} finally {
  socket?.close();
  await Promise.race([exit, sleep(1500, null, { ref: false })]);
  if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  await exit;
  await rm(dir, { recursive: true, force: true, maxRetries: 6, retryDelay: 120 });
}
