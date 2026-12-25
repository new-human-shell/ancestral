'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ancestralTerminal', {
  start: (cols, rows) => ipcRenderer.send('terminal:start', [cols, rows]),
  resize: (cols, rows) => ipcRenderer.send('terminal:resize', [cols, rows]),
  input: (data) => {
    if (typeof data !== 'string') return;
    // A large xterm paste can arrive as one string. Keep each PTY write independently UTF-8 encodable.
    for (let start = 0; start < data.length;) {
      let end = Math.min(start + 65536, data.length);
      const next = data.charCodeAt(end);
      if (next >= 0xdc00 && next <= 0xdfff) end--;
      ipcRenderer.send('terminal:input', data.slice(start, end));
      start = end;
    }
  },
  copy: (text) => ipcRenderer.send('terminal:copy', text),
  paste: () => ipcRenderer.send('terminal:paste'),
  onData: (handler) => ipcRenderer.on('terminal:data', (_, data) => handler(data)),
  onError: (handler) => ipcRenderer.on('terminal:error', (_, message) => handler(message)),
});
