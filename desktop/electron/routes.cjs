'use strict';

const game = new URL('https://ld0.org/yhwh/ios/ancestral/');

const creator = new Set([
  'https://ld0.org/ancestral/tubes/v4/Chandelier-Yahweh.mp4',
  'https://ld0.org/ancestral/tubes/v5/Chandelier-Yahweh-V2.mp4',
  'https://ld0.org/ancestral/tubes/v12/Chandelier-Yahweh-V3.mp4',
  'https://ld0.org/ancestral/tubes/v4/Take-Me-to-Church-Yahweh.mp4',
  'https://ld0.org/ancestral/tubes/v5/Take-Me-to-Church-Yahweh-V2.mp4',
  'https://ld0.org/ancestral/tubes/v12/Take-Me-to-Church-Yahweh-V3.mp4',
  'https://ld0.org/ancestral/tubes/v6/Bound-2-Yahweh.mp4',
  'https://ld0.org/ancestral/tubes/v7/Milk-and-Honey-Yahweh.mp4',
  'https://ld0.org/ancestral/tubes/v15/Milk-and-Honey-Yahweh-V2.mp4',
  'https://ld0.org/ancestral/tubes/v19/Milk-and-Honey-Yahweh-V3.mp4',
  'https://ld0.org/ancestral/tubes/v20/Milk-and-Honey-Yahweh-V4.mp4',
  'https://ld0.org/ancestral/tubes/v7/100-Years-Yahweh.mp4',
  'https://ld0.org/ancestral/tubes/v15/100-Years-Yahweh-V2.mp4',
  'https://ld0.org/ancestral/tubes/v8/Elastic-Heart-Yahweh.mp4',
  'https://ld0.org/ancestral/tubes/v11/Elastic-Heart-YHWH-Abraham-V2.mp4',
  'https://ld0.org/ancestral/tubes/v9/From-Gods-Perspective-YHWH.mp4',
  'https://ld0.org/ancestral/tubes/v14/My-Eyes.mp4',
  'https://ld0.org/ancestral/tubes/v18/My-Eyes-V2.mp4',
  'https://ld0.org/ancestral/tubes/v10/I-Drink-Your-Milkshake-YHWH.mp4',
  'https://ld0.org/ancestral/tubes/v16/I-Drink-Your-Milkshake-YHWH-V2.mp4',
]);

function page(url) {
  try {
    const u = new URL(url);
    return u.origin === game.origin && (u.pathname === game.pathname || u.pathname === game.pathname + 'index.html');
  } catch { return false; }
}

// Preserve the browser API origin. Never substitute another version of an
// absent game file, even when the machine is online.
function route(url, method) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || u.username || u.password) return null;
  if (u.origin !== game.origin) return 'network'; // remote media and weather, subject to CSP
  if (['GET', 'HEAD'].includes(method) && creator.has(u.href)) return 'network';
  if (method === 'GET' && /^\/bts-house\/score\/v1\/[0-5]\.mp3$/.test(u.pathname)) return 'network';
  if (method === 'POST' && (u.pathname === game.pathname + 'api/together' ||
      /^\/api\/ancestral\/v1\/(claim|peer|inbox|thread|send)$/.test(u.pathname))) return 'network';
  if (method !== 'GET' || !u.pathname.startsWith(game.pathname)) return null;
  const name = u.pathname.slice(game.pathname.length) || 'index.html';
  if (name === 'ancestral-checkpoint.json' && u.search === '?latest') return 'network';
  if (name.startsWith('api/') || name === 'network' || name === 'sw.js' ||
      !name.split('/').every(part => /^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/.test(part))) return null;
  return name;
}

function external(url) {
  try {
    const u = new URL(url);
    if (u.username || u.password || /[\r\n\0]/.test(url)) return false;
    return ['https:', 'mailto:', 'tel:', 'sms:'].includes(u.protocol);
  } catch { return false; }
}

module.exports = { game, page, route, external };
