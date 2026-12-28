'use strict';

const { app, BrowserWindow, clipboard, ipcMain, Menu, session } = require('electron');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const pty = require('node-pty');

const page = pathToFileURL(path.join(__dirname, 'index.html')).href;
let window;
let terminal;

function isWindow(event) {
  return (
    window &&
    event.sender === window.webContents &&
    event.senderFrame === window.webContents.mainFrame &&
    event.senderFrame.url === page
  );
}

function size(value) {
  if (!Array.isArray(value) || value.length !== 2) return null;
  const [cols, rows] = value;
  if (!Number.isInteger(cols) || !Number.isInteger(rows)) return null;
  return [Math.min(600, Math.max(2, cols)), Math.min(250, Math.max(2, rows))];
}

function nativeBinary() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'ancestral')
    : path.join(__dirname, '..', 'ancestral');
}

function stopTerminal() {
  if (!terminal) return;
  const child = terminal;
  terminal = null;
  try {
    child.kill();
  } catch {
    /* The executable may already have exited. */
  }
}

ipcMain.on('terminal:start', (event, dimensions) => {
  const cells = size(dimensions);
  if (!isWindow(event) || !cells || terminal) return;
  const target = event.sender;
  try {
    const child = pty.spawn(nativeBinary(), [], {
      name: 'xterm-256color',
      cols: cells[0],
      rows: cells[1],
      cwd: app.getPath('home'),
      env: { ...process.env, TERM: 'xterm-256color', COLORTERM: 'truecolor' },
    });
    terminal = child;
    child.onData((data) => {
      if (!target.isDestroyed()) target.send('terminal:data', data);
    });
    child.onExit(({ exitCode, signal }) => {
      if (terminal !== child) return;
      terminal = null;
      if (exitCode === 0 && !signal) {
        if (window && !window.isDestroyed()) window.close();
      } else if (!target.isDestroyed()) {
        target.send(
          'terminal:error',
          'Ancestral exited with ' + (signal ? 'signal ' + signal : 'status ' + exitCode) + '.',
        );
      }
    });
  } catch (err) {
    target.send('terminal:error', 'Could not start the Ancestral executable. ' + err.message);
  }
});
ipcMain.on('terminal:input', (event, data) => {
  if (isWindow(event) && terminal && typeof data === 'string' && data.length <= 1048576)
    terminal.write(data);
});
ipcMain.on('terminal:resize', (event, dimensions) => {
  const cells = size(dimensions);
  if (isWindow(event) && terminal && cells) terminal.resize(cells[0], cells[1]);
});
ipcMain.on('terminal:copy', (event, selection) => {
  if (isWindow(event) && typeof selection === 'string' && selection.length <= 1048576)
    clipboard.writeText(selection);
});
ipcMain.on('terminal:paste', (event) => {
  if (isWindow(event)) event.sender.paste();
});

app.whenReady().then(() => {
  if (process.argv.includes('--world')) {
    const url = 'https://ld0.org/yhwh/ios/ancestral/#family-keys';
    console.log(url);
    require('electron').shell.openExternal(url).catch(() => {
      console.error('Open the address above to join the shared world.');
    }).finally(() => app.quit());
    return;
  }
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) =>
    callback(false),
  );
  window = new BrowserWindow({
    title: 'Ancestral',
    icon: path.join(__dirname, 'icon.png'),
    width: 920,
    height: 640,
    minWidth: 640,
    minHeight: 400,
    backgroundColor: '#101010',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (url !== page) event.preventDefault();
  });
  window.webContents.on('did-start-loading', stopTerminal);
  window.webContents.on('render-process-gone', stopTerminal);
  window.on('closed', () => {
    stopTerminal();
    window = null;
  });
  window.loadURL(page);
});
app.on('window-all-closed', () => app.quit());
