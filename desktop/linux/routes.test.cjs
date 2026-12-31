const assert = require('node:assert/strict');
const { game, route, page, external } = require('../electron/routes.cjs');
const get = name => route(game.href + name, 'GET');
assert.ok(page(game.href + '#family-keys'));
assert.ok(!page('https://elsewhere.example/'));
assert.equal(get(''), 'index.html');
assert.equal(get('homestead.js?v=1'), 'homestead.js');
assert.equal(get('six-music/main.opus'), 'six-music/main.opus');
assert.equal(get('ancestral-checkpoint.json?latest'), 'network');
for (const name of ['../key', '%2e%2e/key', '%2fetc/passwd', 'sw.js', 'api/together', '.env'])
  assert.equal(get(name), null);
assert.equal(route(game.href + 'api/together','POST'), 'network');
assert.equal(route(game.origin + '/api/ancestral/v1/inbox','POST'), 'network');
assert.equal(route(game.href + 'app.js','POST'), null);
assert.ok(external('https://ld0.org/ancestral/download'));
assert.ok(!external('file:///tmp/no'));
assert.ok(!external('javascript:alert(1)'));
