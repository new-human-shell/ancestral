import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const [executable, ...extraArgs] = process.argv.slice(2);
if (!executable) throw new Error('Pass the packaged Ancestral executable and any Electron test flags.');
const dir = await mkdtemp(path.join(tmpdir(), 'ancestral-desktop-smoke-'));
const profile = path.join(dir, 'profile');
const data = path.join(dir, 'family');
await mkdir(data);
await writeFile(
  path.join(data, 'family.json'),
  JSON.stringify({
    version: 1,
    profile: { id: 'self', name: 'Desktop smoke test' },
    members: [],
    projects: [],
    settings: {},
    drafts: {},
    heartStart: { version: 1, people: {} },
  }),
);
const child = spawn(
  path.resolve(executable),
  [
    '--remote-debugging-address=127.0.0.1',
    '--remote-debugging-port=0',
    '--user-data-dir=' + profile,
    ...extraArgs,
  ],
  { env: { ...process.env, ANCESTRAL_HOME: data }, stdio: ['ignore', 'ignore', 'pipe'] },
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
    return pages.find((p) => p.type === 'page' && p.url.endsWith('/index.html'));
  }, 'local terminal page');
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
  const waitText = (text) =>
    until(async () => {
      const lines = await evaluate(
        "typeof terminal !== 'undefined' && Array.from({length:terminal.rows},(_,i)=>terminal.buffer.active.getLine(i)?.translateToString(true)).join('\\n')",
      );
      return typeof lines === 'string' && lines.includes(text);
    }, text);
  await waitText('Farm lane');
  const key = async (key,code,text) => {
    await call('Input.dispatchKeyEvent',{ type:'keyDown',key,code,text });
    await call('Input.dispatchKeyEvent',{ type:'keyUp',key,code });
  };
  await key(' ','Space',' ');
  await waitText('Step outside');
  await key(' ','Space',' ');
  await waitText('Farm lane');
  await key('m','KeyM','m');
  await waitText('The homestead');
  await waitText('Desktop smoke test');
  assert.equal(await evaluate('typeof window.require'), 'undefined');
  const point = await evaluate(`(() => {
    const rect = document.querySelector('.xterm-screen').getBoundingClientRect();
    return {x:rect.x + 8.5 * rect.width / terminal.cols, y:rect.y + 5.5 * rect.height / terminal.rows};
  })()`);
  await call('Input.dispatchMouseEvent', {
    ...point,
    type: 'mousePressed',
    button: 'left',
    buttons: 1,
    clickCount: 1,
  });
  await call('Input.dispatchMouseEvent', {
    ...point,
    type: 'mouseReleased',
    button: 'left',
    buttons: 0,
    clickCount: 1,
  });
  await waitText('Add family');
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'q', code: 'KeyQ', text: 'q' });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'q', code: 'KeyQ' });
  await waitText('The homestead');
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: '5', code: 'Digit5', text: '5' });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: '5', code: 'Digit5' });
  await waitText('Export family backup');
  const oldColumns = await evaluate('terminal.cols');
  await evaluate("document.querySelector('#terminal').style.width='560px'");
  await until(async () => (await evaluate('terminal.cols')) !== oldColumns, 'terminal resize');
  await waitText('Export family backup');
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'q', code: 'KeyQ', text: 'q' });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'q', code: 'KeyQ' });
  await waitText('The homestead');
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'q', code: 'KeyQ', text: 'q' }).catch(
    () => {},
  );
  await waitText('Farm lane');
  await key('q','KeyQ','q').catch(()=>{});
  // A clean TUI exit must also dismiss the window.
  const result = await Promise.race([exit, sleep(5000, null, { ref: false })]);
  assert.deepEqual(result, [0, null]);
  console.log('Packaged desktop opened, navigated, resized and closed through its native terminal.');
} finally {
  socket?.close();
  if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  await exit;
  await rm(dir, { recursive: true, force: true, maxRetries: 6, retryDelay: 120 });
}
