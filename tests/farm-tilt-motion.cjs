/* Sample actual shoe trajectories between contacts, including the transition
   back across the center seam. No browser, audio, calendar or network needed. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=path.resolve(__dirname,'../app/src/main/assets/farm-tilt-motion.js');
const env={window:{}};
vm.runInNewContext(fs.readFileSync(file,'utf8'),env,{filename:file});
const {bpm,beats,pose}=env.window.FarmTiltMotion;
const tempos=[150,160,166.5,145,145];
assert.equal(beats,20);

function show(songIndex,doubles,side=0){
  const state={songIndex,doubles,attempt:songIndex+1},dt=15/bpm(state);
  const sample=t=>pose(state,t*dt,side);
  const seen=new Set(),phrases=new Set();
  let previous,high=0,low=100,maxRun=0,crosses=0,jumps=0;
  for(let section=0;section<4;section++){
    let hits=0,run=0,last=0,repeats=0,phrase='';
    for(let i=0;i<beats*4*8;i++){
      const t=section*beats*4+i/8;
      const p=sample(t),{left,right,hip}=p;
      assert.ok(Math.abs(p.beat-t/4)<1e-5);
      assert.ok([p.lean,p.twist,p.swing].every(v=>v>=-1&&v<=1));
      assert.ok(hip.z>=17&&hip.z<=24);
      assert.ok(Math.hypot(left.x-right.x,1.5*(left.y-right.y))>6,'shoes overlap');
      assert.equal(p.jump,!left.contact&&!right.contact);
      if(p.jump)assert.equal(left.z,right.z);
      if(previous){
        assert.ok(Math.hypot(hip.x-previous.hip.x,hip.y-previous.hip.y)<3,'pelvis skipped a transfer');
        if(!previous.jump&&p.jump)jumps++;
      }
      let mask=0;
      for(const [name,k] of [['left',-1],['right',1]]){
        const shoe=p[name],{x,y,z,tile,contact,pulse}=shoe;
        const j=tile.index%4;
        assert.equal(tile.x,(tile.index<4?145:195)+[-15,0,0,15][j]);
        assert.equal(tile.y,116+[0,-10,10,0][j]);
        // The rig has two 12px bones. Depth projects to 2/3 of its length.
        assert.ok(Math.hypot(x-hip.x-3*k,1.5*(y-hip.y),hip.z-z-2)<=24,'leg beyond reach');
        assert.ok(z>=0&&z<6&&pulse>=0&&pulse<=1);
        assert.equal(contact,z===0);
        if(!contact){assert.equal(pulse,0);continue;}
        assert.ok(Math.abs(x-tile.x)<=4&&Math.abs(y-tile.y)<=3);
        if(previous?.[name].contact){
          assert.equal(x,previous[name].x,'shoe slid while planted');
          assert.equal(y,previous[name].y,'shoe slid while planted');
        }
        if(pulse>.999){
          assert.equal(i%8,0,'contact off the beat grid');
          mask|=k<0?1:2;
          phrase+=name[0]+tile.index;
          seen.add(tile.index);
        }
      }
      if(i%8===0){
        phrase+='.';
        if(mask){
          if(mask===last)repeats++;
          last=mask;hits++;
          if(left.x>right.x)crosses++;
        }
        run=mask?run+1:0;
        maxRun=Math.max(maxRun,run);
      }
      previous=p;
    }
    high=Math.max(high,hits);low=Math.min(low,hits);
    assert.ok(repeats<hits*.17,'alternation lost');
    phrases.add(phrase);
  }
  assert.ok(phrases.size>=3,'repeated short loop');
  const start=4*side;
  assert.deepEqual([...seen].sort(),Array.from({length:doubles?8:4},(_,i)=>start+i));
  assert.ok(crosses&&jumps&&low>=40&&high<80);
  // Re-entering or displaying the map twice cannot advance the dance.
  assert.deepEqual(sample(3.5),pose({...state},dt*3.5,side));
  return {high,low,maxRun,phrase:[...phrases][0]};
}

for(const [i,tempo] of tempos.entries()){
  assert.equal(bpm({songIndex:i}),tempo);
  assert.equal(bpm({scores:Array(i+1)}),tempo);
}
for(const doubles of [false,true]){
  const shows=tempos.map((_,i)=>show(i,doubles));
  assert.equal(new Set(shows.map(s=>s.phrase)).size,5);
  assert.ok(shows[4].low>shows[3].high&&shows[4].maxRun>=24,'missing finale');
}
show(2,false,1);
const win=pose({passed:true},0),miss=pose({failed:true},0);
assert.ok(win.hip.z>miss.hip.z&&win.left.contact&&miss.right.contact);
assert.deepEqual(win,pose({passed:true},9));
assert.deepEqual(miss,pose({failed:true},9));
console.log('PASS Tilt singles, doubles, partners, contacts, balance, jumps, crossover and finale');
