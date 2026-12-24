'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ancestralTerminal', {
  start: (cols, rows) => ipcRenderer.send('terminal:start', [cols, rows]),
  resize: (cols, rows) => ipcRenderer.send('terminal:resize', [cols, rows]),
  input: (data) => ipcRenderer.send('terminal:input', data),
  copy: (text) => ipcRenderer.send('terminal:copy', text),
  paste: () => ipcRenderer.send('terminal:paste'),
  onData: (handler) => ipcRenderer.on('terminal:data', (_, data) => handler(data)),
  onError: (handler) => ipcRenderer.on('terminal:error', (_, message) => handler(message)),
});
