'use strict';

const bridge = window.ancestralTerminal;
const terminal = new Terminal({
  fontFamily: '"DejaVu Sans Mono", "Liberation Mono", monospace',
  fontSize: 16,
  cursorBlink: true,
  scrollback: 1000,
  allowProposedApi: false,
  theme: { background: '#101010', foreground: '#e5e5e5' },
});
const fit = new FitAddon.FitAddon();
terminal.loadAddon(fit);
terminal.open(document.querySelector('#terminal'));
fit.fit();
bridge.onData((data) => terminal.write(data));
bridge.onError((message) => {
  terminal.options.disableStdin = true;
  terminal.writeln('\r\n' + message.replace(/[\x00-\x1f\x7f]/g, ' '));
});
terminal.onData((data) => bridge.input(data));
terminal.onResize(({ cols, rows }) => bridge.resize(cols, rows));
terminal.attachCustomKeyEventHandler((event) => {
  if (event.type !== 'keydown' || !event.ctrlKey || !event.shiftKey || event.altKey || event.metaKey)
    return true;
  if (event.code === 'KeyC' && terminal.hasSelection()) {
    bridge.copy(terminal.getSelection());
    return false;
  }
  if (event.code === 'KeyV') {
    bridge.paste();
    return false;
  }
  return true;
});
new ResizeObserver(() => fit.fit()).observe(document.querySelector('#terminal'));
terminal.focus();
bridge.start(terminal.cols, terminal.rows);
