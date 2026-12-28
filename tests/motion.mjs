// A reproducible 60Hz sender and receiver. Compare the old *best case* of
// 360 ms HTTP + RTT for a moving peer, not the slower 950 ms idle loop.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src=fs.readFileSync('app/src/main/assets/farm-motion.js','utf8');
const sent=[];
let now=0,wire,trigger=0;
class Socket{
  constructor(url){assert.ok(url.endsWith('?motion=family'));this.bufferedAmount=0;this.readyState=1;wire=this;}
  send(raw){sent.push({time:now,...JSON.parse(raw)});}
  receive(x){this.onmessage({data:JSON.stringify(x)});}
  close(){this.readyState=3;}
}
const ctx={window:{},navigator:{onLine:true},performance:{now:()=>now},WebSocket:Socket,setInterval,clearInterval,setTimeout,clearTimeout};
vm.runInNewContext(src,ctx);
const f=ctx.window.FarmMotion, flush=()=>trigger++;
assert.ok(f.wants());
f.connect('a'.repeat(64),'family',k=>k==='ramya',flush);
wire.onopen();
assert.equal(sent.shift().ticket,'a'.repeat(64));
wire.receive({ready:true,peers:['ramya']});
assert.equal(f.delay(['ramya'],true),1250);
assert.ok(f.delay(['ramya','mei'],true)<360);
const start={x:44,y:95,place:'town',face:'right',walking:true,day:20261228};
const a=f.paint({},'ramya',start);
const at=x=>Math.round(44+x*.060);
const errors=[],baseline=[],rtt=70,frames=[];
for(let i=0;i<=240;i++){
  now=i*1000/60;
  f.tick({...start,x:at(now)},flush);
  if(sent[0]&&sent[0].time+rtt<=now){
    const q=sent.shift();frames.push(q.time);
    wire.receive({role:'ramya',position:q.position});
  }
  f.paint(a,'ramya',start);
  if(i>30){
    errors.push(at(now)-a.x);
    baseline.push(at(now)-at(Math.floor((now-rtt)/(360+rtt))*(360+rtt)));
  }
}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
console.log('Four seconds at 60 Hz and simulated 70 ms RTT.',frames.length,'movement packets delivered. Mean trailing distance',
  avg(baseline).toFixed(1),'→',avg(errors).toFixed(1),'game pixels.');
assert.ok(frames.length>65&&frames.length<100);
assert.ok(avg(errors)<avg(baseline)*.65&&Math.min(...errors)>=0);
now+=200;f.tick({...start,x:at(4000),walking:false},flush);
wire.receive({role:'ramya',position:sent.at(-1).position});
now+=260;f.paint(a,'ramya',start);assert.ok(Math.abs(at(4000)-a.x)<.1);
wire.receive({role:'ramya',position:{...start,place:'school',x:600}});
f.paint(a,'ramya',{...start,x:at(4000)});assert.ok(Math.abs(at(4000)-a.x)<.1);
const other=f.paint({},'jason',start);assert.equal(other.x,44);
wire.onclose();assert.ok(!f.wants()&&f.delay(['ramya'],true)<360);
assert.ok(trigger>=4);f.reset();assert.ok(f.wants());
