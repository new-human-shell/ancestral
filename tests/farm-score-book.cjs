// Dry-run all voices and all bars, including transitions too far into a song
// to hear in the browser smoke test. No production debug hooks required.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../app/src/main/assets/farm-score.js'),'utf8');
let count=0,cues=0,branch=0;
const target={
  document:{readyState:'loading',addEventListener(){}},window:{addEventListener(){}},
  FarmLife:{register(){},get(k,fallback){
    if(k==='reach')return {homes:Array(branch),festival:branch===5};
    if(k==='bellSong')return '10001010';
    return fallback;
  }},
  check(song,name,key,time,length,gain,pan){
    count++;
    const id=song.piece.id+' #'+song.index+' '+name;
    assert.ok(target.voices[name],id);
    for(const v of [key,time,length,gain,pan])assert.ok(Number.isFinite(v),id);
    assert.ok(Number.isInteger(pan)&&pan>=0&&pan<5,id);
    assert.ok(length>0&&gain>=0&&key>=0&&key<128,id);
  }
};
vm.runInNewContext(source.replace('return {update,duck,inspect',
  'Object.assign(globalThis,{pieces,scoreTick,voices,tones,chords});note=(...values)=>check(...values);return {update,duck,inspect'),target);
for(const [id,p] of Object.entries(target.pieces)){
  assert.equal(p.harmony.length,16,id);
  for(const h of p.harmony)assert.ok(Object.hasOwn(target.chords,h),id+' '+h);
  assert.equal(p.melody.length,16,id);
  assert.equal(p.answer.length,4,id);
  for(const row of [...p.melody,...p.answer]){
    assert.equal(row.length,p.meter,id+' '+row);
    for(const tone of row)assert.ok('.-'.includes(tone)||Object.hasOwn(target.tones,tone),id+' '+tone);
  }
  for(branch=0;branch<=(id==='reach'?5:0);branch++){
    const song={piece:p,index:0,next:0};
    for(let i=0;i<48*p.meter;i++){
      const before=song.next;
      target.scoreTick(song);
      assert.ok(song.next>before,id);
    }
    assert.equal(song.index,0,id);
  }
  cues++;
}
// A two-bar tune on the kitchen table replaces precisely the second
// statement of the melody at home. Rests must stay rests, including after
// disabling the custom arrangement.
const kitchen=[9,4,null,5,12,null,null,null,null,11,null,null];
function replay(air){
  const events=[];
  target.window.FarmHomeSong={refrain:()=>air};
  target.check=(song,voice,key,when,length,gain,lane)=>events.push([song.index,voice,key,lane]);
  const song={piece:target.pieces.hook,index:0,next:0};
  for(let i=0;i<48*6;i++)target.scoreTick(song);
  return events;
}
const regular=replay(null), custom=replay(kitchen);
const outside=e=>e[0]<96||e[0]>=108;
assert.deepEqual(custom.filter(outside),regular.filter(outside));
assert.deepEqual(custom.filter(e=>!outside(e)&&e[1]==='celesta'&&e[3]===2),
  kitchen.flatMap((pitch,i)=>pitch===null?[]:[[96+i,'celesta',60+pitch,2]]));
assert.deepEqual(replay(null),regular);
console.log('Played through',cues,'scores and',count,'notes.');
