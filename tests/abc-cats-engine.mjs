/* node --test tests/abc-cats-engine.mjs */
import assert from 'node:assert/strict';
import test from 'node:test';
globalThis.window={};
await import('../app/src/main/assets/abc-cats-engine.js');
const E=window.ABCCatEngine;
const copy=s=>JSON.parse(JSON.stringify(s));
const resume=s=>E.restore(copy(E.save(s)));
const legal=s=>s.rows.flatMap((_,i)=>s.rows.flatMap((_,j)=>E.count(s,i,j)?[[i,j]]:[]));
function check(s){
  const counts=Array(s.colors).fill(0);
  for(const c of s.homes)counts[c]+=6;
  for(let i=0;i<s.rows.length;i++){
    const row=s.rows[i],hidden=s.hidden[i];
    assert.ok(row.length<=6);
    assert.ok(hidden===0||hidden>0&&hidden<row.length&&row[hidden]!==row[hidden-1]);
    for(const c of row)counts[c]++;
  }
  assert.equal(counts.length,s.colors);
  assert.ok(counts.every(n=>n===6));
  assert.equal(s.homes.length+s.queue.length,s.colors);
  assert.equal(new Set([...s.homes,...s.queue]).size,s.colors);
  assert.equal(s.won,s.homes.length===s.colors);
}
function step(s){
  const {from,to,undo}=E.hint(s);
  assert.ok(!undo);
  const n=E.count(s,from,to);
  assert.ok(n>0);
  assert.ok(n<=s.rows[from].length-s.hidden[from]);
  const result=E.move(s,from,to);
  assert.equal(result.count,n);
  if(result.home)assert.equal(s.rows[to].length,0);
  return result;
}
test('the two left and three right perches match the supplied first board',()=>{
  const s=E.create();
  assert.deepEqual(s.rows,[[1,2,2],[0,0,0],[2,1,2,2,2],[1,1,1,1],[0,0,0]]);
  assert.deepEqual(E.hint(s),{from:1,to:4});
  assert.equal(E.count(s,0,2),1); // Only one seat remains on the right.
  assert.equal(E.canUndo(s),false);
  assert.equal(E.undo(s),false);
  for(const [a,b] of [[0,0],[0,1],[0,3],[1,2],[-1,1],[1,77],['1',4],[1,1.5]]){
    assert.equal(E.count(s,a,b),0);
    assert.equal(E.move(s,a,b),null);
  }
  assert.deepEqual(s,E.create());
  assert.deepEqual(step(s),{from:1,to:4,color:0,count:3,home:true});
  assert.deepEqual(s.homes,[0]);
  assert.deepEqual(s.queue,[1,2]);
  assert.equal(E.canUndo(s),true);
  assert.equal(E.count(s,1,0),0);
  assert.equal(E.count(s,2,0),3);
  step(s);
  assert.equal(E.count(s,0,1),5);
  assert.equal(E.count(s,2,0),0);
  assert.equal(E.undo(s),true);
  assert.equal(E.undo(s),true);
  assert.deepEqual(s,E.create());
  while(!s.won)step(s);
  assert.equal(s.moves,5);
  assert.deepEqual(s.homes,[0,2,1]);
  assert.equal(E.hint(s),null);
  assert.equal(E.move(s,0,1),null);
  assert.equal(E.add(s),false);
  assert.deepEqual(resume(s),s);
  assert.ok(E.restart(s));
  assert.deepEqual(s,E.create());
});
test('compact replay restores mystery reveals, completed homes and undo after relaunch',()=>{
  // A pinned board protects version 1 replay against accidental generator changes.
  let s=E.create(8);
  assert.deepEqual(s.rows.map(r=>r.join('')),['02333','3040','4240','043224','211111','13204','']);
  assert.deepEqual(s.hidden,[0,0,0,1,0,0,0]);
  const snapshots=[copy(s)];
  while(!s.won){
    check(s);
    step(s);
    const opened=resume(s);
    assert.deepEqual(opened,s);
    s=opened;snapshots.push(copy(s));
  }
  assert.ok(s.hidden.every(n=>n===0));
  snapshots.pop();
  while(snapshots.length){
    assert.equal(E.undo(s),true);
    assert.deepEqual(s,snapshots.pop());
  }
  const saved=E.save(s);
  for(const turns of [[-1],[0],[1.2],['1'],[169],null,{},[15,0],Array(20001).fill(0)])
    assert.deepEqual(E.restore({...saved,turns}),s);
  assert.deepEqual(E.restore(null),E.create());
  assert.deepEqual(E.restore({level:-1}),E.create());
  assert.deepEqual(E.restore({...saved,v:2,turns:[15]}),s);
});
test('one extra perch stays available through relaunch and undo',()=>{
  const s=E.create(25);
  assert.equal(s.rows.length,12);
  step(s);
  const before=copy(s);
  assert.equal(E.add(s),true);
  assert.equal(E.add(s),false);
  assert.equal(s.rows.length,13);
  const i=s.rows.findIndex(r=>r.length);
  assert.ok(E.move(s,i,12));
  const opened=resume(s);
  assert.deepEqual(opened,s);
  assert.ok(E.undo(opened));
  assert.deepEqual(opened.rows,[...before.rows,[]]);
  assert.ok(E.undo(opened));
  assert.equal(opened.rows.length,13);
  assert.equal(opened.moves,0);
  E.restart(opened);
  assert.deepEqual(opened,E.create(25));
});
test('hints solve alternative routes and can walk back from dead ends',()=>{
  let detours=0,dead=0,clipped=0;
  for(let i=100;i<500;i++){
    let s=E.create(i);
    for(let j=0;j<15&&!s.won;j++){
      const options=legal(s);
      if(!options.length){dead++;break;}
      const [a,b]=options[(i*j*97+j+3*i)%options.length];
      const n=E.count(s,a,b),r=s.rows[a];
      if(r.length>n&&r[r.length-n-1]===r[r.length-1])clipped++;
      assert.ok(E.move(s,a,b));
      check(s);
    }
    const opened=resume(s);
    assert.deepEqual(opened,s);
    s=opened;
    if(!s.won&&!E.hint(s).undo)detours++;
    for(let turn=0;turn<150&&!s.won;turn++){
      const h=E.hint(s);
      if(h.undo)assert.ok(E.undo(s));
      else step(s);
      check(s);
    }
    assert.ok(s.won,'Recovery at level '+i);
  }
  assert.ok(detours>300);
  assert.ok(dead>0&&clipped>0);
});
test('12,000 unique starts and large seeds solve with no undo or extra perch',t=>{
  const boards=new Set();
  let moves=0;
  for(const level of [...Array.from({length:12000},(_,i)=>i+1),2**32,2**32+1,Number.MAX_SAFE_INTEGER]){
    const s=E.create(level);
    check(s);
    assert.ok(s.colors>=3&&s.colors<=10&&s.rows.length<=12);
    boards.add(JSON.stringify(s.rows));
    while(!s.won){
      step(s);
      assert.ok(s.moves<=60);
      for(const c of s.hidden)assert.ok(c>=0);
    }
    assert.ok(s.rows.every(r=>!r.length));
    assert.ok(s.hidden.every(n=>n===0));
    assert.equal(s.extra,false);
    check(s);
    if(level<=12000)moves+=s.moves;
    if(level===12000)assert.equal(boards.size,12000);
  }
  t.diagnostic(moves+' transfers through the first 12,000 levels');
});
