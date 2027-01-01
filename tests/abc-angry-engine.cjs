// Run with node tests/abc-angry-engine.cjs. Uses the exact offline physics bundle.
const assert = require('node:assert/strict');
global.window = global;
global.Matter = require('../app/src/main/assets/abc-matter.js');
require('../app/src/main/assets/abc-angry-engine.js');
const E = AngryStage;
const {Body} = Matter;
function release(stage, v, member = 6) {
  assert.ok(stage.launch(member, v));
  assert.deepEqual(stage.ball.position, E.pouch(v));
  assert.equal(stage.amplify(), false);
  for (let i = 0; stage.ball.pulling && i < 20; i++) stage.tick();
  assert.deepEqual(stage.ball.position, E.start);
  assert.equal(stage.ball.pulling, false);
}

// The first dotted arc must agree with gravity, and the guide has to
// stop at a shelf or the floor, even when aiming through it at a goal.
for (let i = 0; i < E.levels.length; i++) {
  const stage = E.create(i);
  const goal = stage.targets()[0];
  const v = E.aim(goal.position);
  const end = E.guide(v, stage.items).at(-1);
  assert.ok(end.end);
  release(stage, v, goal.member);
  for (let n = 1; n < 260 && !stage.contact; n++) {
    const before = stage.targets().length;
    stage.tick();
    const p = stage.ball.position;
    if (stage.contact) {
      assert.ok(Math.hypot(p.x - end.x, p.y - end.y) < 11, 'guide within one step');
    } else {
      const predicted = E.at(v, n * E.dt);
      assert.ok(Math.hypot(p.x - predicted.x, p.y - predicted.y) < .001);
      assert.equal(stage.targets().length, before, 'no proximity-only clears');
    }
  }
  assert.ok(stage.contact);

  // Firing over the rafters must not make any tower self-destruct.
  const idle = E.create(i);
  const positions = idle.items.map(b => ({...b.position}));
  release(idle, {x:740, y:-826});
  for (let n = 0; n < 730 && idle.ball; n++) idle.tick();
  assert.ok(!idle.ball);
  assert.equal(idle.items.length, positions.length);
  idle.items.forEach(({position:p,wear}, j) => {
    assert.ok(Math.hypot(p.x - positions[j].x, p.y - positions[j].y) < 1);
    assert.equal(wear, 0);
  });
}

// Isolate a vertical column above the set and strike it with a controlled
// normal speed and an independent velocity parallel to the face.
function strike(kind, normal, tangent = 0, offset = 0) {
  const stage = E.create(kind === 'stone' ? 3 : 0);
  const piece = stage.items.find(b => b.label === kind && b.h > b.w);
  Body.setPosition(piece, {x:348, y:-240});
  release(stage, {x:100, y:0});
  Body.setPosition(stage.ball, {x:piece.bounds.min.x - E.radius - .1, y:piece.position.y + offset});
  Body.setVelocity(stage.ball, {x:normal / 60, y:tangent / 60});
  stage.tick();
  assert.ok(stage.contact);
  return {
    broken:!stage.items.includes(piece), wear:piece.wear,
    speed:piece.velocity.x, spin:Math.abs(piece.angularVelocity),
    chunks:stage.items.filter(b => b.life)
  };
}
const glance = strike('wood', 68, 600);
const nick = strike('wood', 235);
const split = strike('wood', 410);
const stone = strike('stone', 410);
assert.ok(!glance.broken && glance.wear < nick.wear);
assert.ok(nick.wear > 0 && !nick.broken);
assert.ok(strike('glass', 235).broken);
assert.ok(split.broken && !stone.broken && stone.speed < split.speed);
assert.ok(strike('wood', 235, 0, 27).spin > nick.spin + .01);
assert.equal(split.chunks.length, 2);
assert.ok(split.chunks.every(b => b.velocity.x > 0));
assert.ok(strike('stone', 720).broken);

// Pulse, landing and debris can damage a prop only once per launch.
// The matching member clears it immediately. Anyone can finish a crack.
for (const member of [6, 0]) {
  const hits = [];
  const stage = E.create(0,(kind,p,id)=>hits.push([kind,id]));
  const goal = stage.targets()[0];
  release(stage, E.aim(goal.position), member);
  for (let n = 0; n < 120 && stage.ball.position.x < 486; n++) stage.tick();
  assert.ok(stage.amplify());
  assert.ok(!stage.amplify());
  assert.ok(stage.items.includes(goal));
  stage.tick();
  assert.ok(stage.items.includes(goal));
  for (let n = 0; n < 730 && stage.ball; n++) stage.tick();
  assert.ok(!stage.ball);
  assert.equal(stage.shots, 1);
  assert.equal(stage.targets().length, member===6 ? 0 : 1);
  assert.deepEqual(hits.filter(([k])=>k==='target'||k==='crack'),[[member===6?'target':'crack',6]]);
  if(member!==6){
    assert.equal(goal.wear,.5);
    release(stage,E.aim(goal.position),1);
    for(let n=0;n<730&&stage.ball;n++){
      const p=stage.ball.position;
      if(Math.hypot(p.x-goal.position.x,p.y-goal.position.y)<99)stage.amplify();
      stage.tick();
    }
    assert.equal(stage.targets().length,0);
    assert.deepEqual(hits.filter(([k])=>k==='target'),[['target',6]]);
  }
}
// Give every thrower the identical collision against every fresh prop.
for (let id=0; id<7; id++) {
  for (let thrower=0; thrower<7; thrower++) {
    const hits=[];
    const stage = E.create(11,(kind,p,member,info)=>{
      if(kind==='target')hits.push([member,info.smash,info.range]);
    });
    const goal = stage.targets().find(t=>t.member===id);
    Body.setPosition(goal,{x:335,y:-350});
    assert.equal(E.hitsNeeded(goal,thrower),id===thrower?1:2);
    release(stage,{x:100,y:0},thrower);
    Body.setPosition(stage.ball,{x:goal.bounds.min.x-E.radius-.1,y:goal.position.y});
    Body.setVelocity(stage.ball,{x:10,y:0});
    stage.tick();
    assert.ok(stage.contact);
    assert.equal(stage.targets().includes(goal),id!==thrower);
    assert.deepEqual(hits,id===thrower?[[id,true,360]]:[]);
    if(id!==thrower){
      assert.equal(goal.wear,.5);
      assert.equal(E.hitsNeeded(goal,thrower),1);
    }
  }
}
// Isolate two props just beyond ordinary blast range. Retire the note
// away from the second one so only the expanding front can touch it.
for (const [thrower,second,roster,remaining] of [
  [6,6,undefined,0], [0,6,undefined,2], [6,5,undefined,1],
  [6,6,[0,1,2,3,4,5,6],1], [0,6,[0,1,2,3,4,5,6],2]
]) {
  const fixture=E.levels.push(['Pair',1,[400,[],6],[684,[],second]])-1;
  const stage=E.create(fixture,undefined,roster);
  E.levels.pop();
  release(stage,{x:100,y:0},thrower);
  Body.setPosition(stage.ball,{x:371-E.radius-.1,y:-29});
  Body.setVelocity(stage.ball,{x:10,y:0});
  stage.tick();
  assert.ok(stage.contact);
  assert.ok(stage.targets().length>=1,'the wave takes time to travel');
  Body.setPosition(stage.ball,{x:900,y:-300});
  for(let n=0;n<730&&stage.ball;n++)stage.tick();
  assert.equal(stage.shots,1);
  assert.equal(stage.targets().length,remaining);
}
assert.equal(E.levels.length, 24);
console.log('PASS 24 stable sets, trajectory, contact, spin, material thresholds, debris, 49 prop matchups, second hits and selective waves');
