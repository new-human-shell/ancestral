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
for (const film of ['v6/Bound-2-Yahweh.mp4', 'v7/Milk-and-Honey-Yahweh.mp4', 'v7/100-Years-Yahweh.mp4',
                    'v15/Milk-and-Honey-Yahweh-V2.mp4', 'v19/Milk-and-Honey-Yahweh-V3.mp4',
                    'v20/Milk-and-Honey-Yahweh-V4.mp4', 'v15/100-Years-Yahweh-V2.mp4',
                    'v8/Elastic-Heart-Yahweh.mp4', 'v11/Elastic-Heart-YHWH-Abraham-V2.mp4', 'v9/From-Gods-Perspective-YHWH.mp4',
                    'v10/I-Drink-Your-Milkshake-YHWH.mp4', 'v16/I-Drink-Your-Milkshake-YHWH-V2.mp4', 'v14/My-Eyes.mp4', 'v18/My-Eyes-V2.mp4',
                    'v12/Chandelier-Yahweh-V3.mp4', 'v12/Take-Me-to-Church-Yahweh-V3.mp4']) {
  const premiere = game.origin + '/ancestral/tubes/' + film;
  for (const method of ['GET', 'HEAD']) assert.equal(route(premiere, method), 'network');
  assert.equal(route(premiere, 'POST'), null);
  assert.equal(route(premiere + '?preview', 'GET'), null);
  assert.equal(route(premiere.replace(/v\d+\//, 'v5/'), 'GET'), null);
}
assert.ok(external('https://ld0.org/ancestral/download'));
assert.ok(!external('file:///tmp/no'));
assert.ok(!external('javascript:alert(1)'));
