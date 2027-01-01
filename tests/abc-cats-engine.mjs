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
  const counts=Array(10).fill(0);
  const expected=Array(10).fill(0);
  for(const c of s.queue)expected[c]+=6;
  for(const c of s.chairs)if(c!==null)counts[c]++;
  assert.equal(s.sleep.length,s.rows.length);
  assert.equal(s.hidden.length,s.rows.length);
  assert.deepEqual(s.sleep.filter(c=>c!==null).sort(),s.advanced?[...s.homes].sort():[]);
  for(let i=0;i<s.rows.length;i++){
    const row=s.rows[i],hidden=s.hidden[i];
    if(s.sleep[i]!==null||s.locked===i)assert.equal(row.length,0);
    assert.ok(row.length<=6);
    assert.ok(hidden===0||hidden>0&&hidden<row.length&&row[hidden]!==row[hidden-1]);
    for(const c of row)counts[c]++;
  }
  assert.deepEqual(counts,expected);
  assert.equal(s.homes.length+s.queue.length,s.colors);
  assert.equal(new Set([...s.homes,...s.queue]).size,Math.min(10,s.colors));
  assert.equal(s.won,s.homes.length===s.colors);
}
function step(s){
  const {from,to,undo}=E.hint(s);
  assert.ok(!undo);
  const n=E.count(s,from,to);
  assert.ok(n>0);
  assert.ok(n<=E.stack(s,from).length-(s.hidden[from]||0));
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
test('a live version 1 level 88 still replays and upgrades on restart',()=>{
  const saved={v:1,level:88,extra:false,turns:[30,104,21,15,1]};
  const s=E.restore(saved);
  assert.equal(s.advanced,false);
  assert.deepEqual(s.rows.map(r=>r.join('')),['4072','50000','012633','','344444','731117','16622','255555','717766','6233']);
  assert.deepEqual(E.save(s),saved);
  assert.ok(E.undo(s));
  assert.ok(E.restart(s));
  assert.deepEqual(s,E.create(88));
});
test('progression introduces chairs, a bonus perch and duplicate families gradually',()=>{
  for(const [level,chairs,unlocked,groups,perches] of [[26,1,1,9,11],[34,2,2,10,12],
    [42,2,2,10,13],[50,3,3,10,13],[58,4,3,10,13],[62,4,3,11,14],[69,4,3,12,15],[76,4,3,13,16]]){
    const s=E.create(level);
    assert.equal(s.chairs.length,chairs);
    assert.equal(s.unlockedChairs,unlocked);
    assert.equal(s.colors,groups);
    assert.equal(s.rows.length,perches);
    assert.equal(s.locked>=0,level>=42);
    assert.equal(E.count(s,0,23),0);
    assert.equal(E.seat(s),level>=58);
    assert.equal(E.unlock(s),level>=42);
    check(s);
  }
});
test('the fifth move on 88 matches the pictured board; no purchases required',()=>{
  let s=E.create(88);
  const original=copy(s);
  for(let i=0;i<5;i++)step(s);
  assert.deepEqual(s.chairs,[7,null,null,null]);
  assert.equal(s.locked,10);
  assert.equal(s.unlockedChairs,3);
  assert.deepEqual(s.rows.map((r,i)=>s.sleep[i]===null?r.join(''):String(s.sleep[i]).repeat(6)),
    ['27100','9222','555555','666666','28888','73899','48','3333',
      '444444','33333','','11111','777777','744444','370000','273999']);
  assert.deepEqual(s.hidden,[2,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1]);
  assert.deepEqual(s.queue.slice(0,2),[3,1]);
  assert.deepEqual(E.hint(s),{from:6,to:21});
  for(const to of [2,3,8,10,12,20,23,24])assert.equal(E.move(s,6,to),null);
  while(!s.won){
    check(s);
    step(s);
    const loaded=resume(s);
    assert.deepEqual(loaded,s);
    s=loaded;
  }
  check(s);
  assert.equal(s.homes.length,13);
  assert.equal(s.locked,10);
  assert.equal(s.extra,false);
  assert.equal(E.seat(s),false);
  assert.equal(E.unlock(s),false);
  assert.equal(E.shuffle(s),false);
  while(E.undo(s))check(s);
  assert.deepEqual(s,original);
});
test('individual chair transfers, paid slots and undo survive relaunch and restart',()=>{
  const s=E.create(88);
  assert.equal(E.count(s,0,20),1);
  assert.ok(E.move(s,0,20));
  assert.deepEqual(s.rows[0],[2,7,1,0]);
  assert.equal(E.count(s,0,20),0);
  assert.ok(E.seat(s));
  assert.ok(E.move(s,20,23));
  assert.ok(E.unlock(s));
  assert.ok(E.move(s,23,10));
  assert.ok(E.add(s));
  assert.ok(E.move(s,10,16));
  assert.equal(E.unlock(s)||E.seat(s)||E.add(s),false);
  check(s);
  const opened=resume(s);
  assert.deepEqual(opened,s);
  while(E.undo(opened))check(opened);
  E.restart(s);
  assert.equal(s.unlockedChairs,4);
  assert.equal(s.locked,-1);
  assert.equal(s.extra,true);
  assert.deepEqual(s,opened);
  assert.deepEqual(resume(s),s);
});
test('shuffle redeals only active cats, even before a later purchase',()=>{
  const s=E.create(88);
  for(let i=0;i<5;i++)step(s);
  const before=copy(s);
  assert.ok(E.shuffle(s));
  assert.deepEqual(before.sleep,s.sleep);
  assert.deepEqual(before.homes,s.homes);
  assert.deepEqual(before.queue,s.queue);
  assert.deepEqual(s.chairs,[null,null,null,null]);
  assert.ok(E.add(s)&&E.seat(s)&&E.unlock(s));
  assert.deepEqual(s,resume(s));
  const loaded=resume(s);
  assert.ok(E.undo(loaded));
  assert.deepEqual(loaded.rows,[...before.rows,[]]);
  assert.deepEqual(loaded.chairs,before.chairs);
  assert.deepEqual(loaded,resume(loaded));
  while(!s.won){check(s);step(s);}
  for(let i=26;i<=250;i++){
    const board=E.create(i);
    while(board.queue.length>1+i%board.colors)step(board);
    const snapshot=copy(board);
    assert.ok(E.shuffle(board));
    const mixed=resume(board);
    assert.deepEqual(mixed,board);
    assert.ok(E.undo(board));
    assert.deepEqual(board,snapshot);
    while(!mixed.won){check(mixed);step(mixed);}
  }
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
    assert.ok(s.colors>=3&&s.colors<=13&&s.rows.length<=16);
    boards.add(JSON.stringify(s.rows));
    while(!s.won){
      step(s);
      assert.ok(s.moves<=65);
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
