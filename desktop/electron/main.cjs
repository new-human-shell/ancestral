'use strict';

const { app, BrowserWindow, dialog, Menu, net, session, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { game, page, route, external } = require('./routes.cjs');

const local = path.join(__dirname, 'game');
const bundle = require('node:fs').existsSync(path.join(local, 'ancestral-checkpoint.json'))
  ? local : path.join(process.resourcesPath, 'game');
const version = require(path.join(bundle, 'ancestral-checkpoint.json')).version;
let win;

async function launch() {
  Menu.setApplicationMenu(null);
  const profile = session.fromPartition('persist:ancestral-game');
  // Keep the production origin in a dedicated partition so the regular API,
  // websocket, identity and saves work unchanged. No listening server, preload
  // or Node API in the renderer. Static resources all come from one build.
  profile.protocol.handle('https', async request => {
    const target = route(request.url, request.method);
    if (target === 'network') {
      try {
        return await net.fetch(request, { bypassCustomProtocolHandlers: true });
      } catch { return Response.error(); }
    }
    if (!target) return new Response('Not found', { status: 404 });
    try {
      const file = pathToFileURL(path.join(bundle, target));
      const range = request.headers.get('range');
      return await net.fetch(file.href, range ? { headers: { Range: range } } : {});
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });

  const trusted = contents => contents && contents === win?.webContents && page(contents.getURL());
  const prompts = { media: 'use your camera or microphone', geolocation: 'read your location',
    'clipboard-read': 'read the clipboard', notifications: 'show notifications' };
  const automatic = new Set(['fullscreen', 'clipboard-sanitized-write', 'pointerLock']);
  profile.setPermissionCheckHandler((contents, permission, origin) =>
    !!(trusted(contents) && (origin === game.origin || origin === game.origin + '/') && automatic.has(permission)));
  profile.setPermissionRequestHandler(async (contents, permission, callback, details) => {
    if (!trusted(contents) || !details.isMainFrame) return callback(false);
    if (automatic.has(permission)) return callback(true);
    if (!Object.hasOwn(prompts, permission)) return callback(false);
    try {
      const answer = await dialog.showMessageBox(win, {
        type: 'question', message: 'Allow Ancestral to ' + prompts[permission] + '?',
        buttons: ['Cancel', 'Allow once'], defaultId: 0, cancelId: 0,
      });
      callback(!!trusted(contents) && answer.response === 1);
    } catch { callback(false); }
  });
  // The recorder includes only this game and its menus, never other apps.
  profile.setDisplayMediaRequestHandler((request, callback) => {
    const ok = request.userGesture && request.frame && request.frame === win?.webContents.mainFrame &&
      page(request.frame.url) && request.videoRequested && !request.audioRequested;
    callback(ok ? { video: request.frame } : null);
  });
  win = new BrowserWindow({
    title: 'Ancestral', icon: path.join(__dirname, 'icon.png'),
    width: 1280, height: 800, minWidth: 640, minHeight: 400,
    show: false, backgroundColor: '#354936',
    webPreferences: { session: profile, contextIsolation: true, sandbox: true,
      nodeIntegration: false, webSecurity: true, navigateOnDragDrop: false },
  });
  const contents = win.webContents;
  contents.setUserAgent(contents.getUserAgent() + ' AncestralLinux/' + version);
  const open = url => {
    if (trusted(contents) && external(url)) shell.openExternal(url).catch(() => {});
  };
  contents.setWindowOpenHandler(({ url }) => {
    open(url);
    return { action: 'deny' };
  });
  contents.on('will-navigate', (event, url) => {
    if (page(url)) return;
    event.preventDefault();
    open(url);
  });
  contents.on('will-redirect', (event, url) => { if (!page(url)) event.preventDefault(); });
  contents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.isAutoRepeat || input.alt || input.meta || input.shift) return;
    if (input.key === 'F11' && !input.control) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    } else if (input.control && ['q','w'].includes(input.key.toLowerCase())) {
      event.preventDefault();
      win.close();
    }
  });
  win.once('ready-to-show', () => {
    if (process.argv.includes('--fullscreen')) win.setFullScreen(true);
    else if (!process.argv.includes('--windowed')) win.maximize();
    win.show();
  });
  win.on('closed', () => { win = null; });
  await win.loadURL(game.href + (process.argv.includes('--world') ? '#family-keys' : ''));
}

if (process.argv.includes('--version')) {
  console.log('Ancestral ' + version);
  app.quit();
} else if (!app.commandLine.hasSwitch('user-data-dir') && !app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {
    if (win?.isMinimized()) win.restore();
    win?.focus();
  });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(launch).catch(error => {
    console.error(error);
    app.exit(1);
  });
}
