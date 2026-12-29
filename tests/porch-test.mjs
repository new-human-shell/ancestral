const {AncestralPorch,porch}=await import(process.env.ANCESTRAL_PORCH);
import readline from 'node:readline';
if(process.env.ANCESTRAL_TEST_CLOCK){
 const clock=Date.now,offset=Date.parse(process.env.ANCESTRAL_TEST_CLOCK)-clock();
 Date.now=()=>clock()+offset;
}
const store=new Map();let obj,init;
const ctx={blockConcurrencyWhile:f=>init=f(),storage:{
 get:key=>structuredClone(store.get(key)),delete:key=>store.delete(key),
 list:({prefix,startAfter=''})=>new Map([...store].filter(([k])=>k.startsWith(prefix)&&k>startAfter)),
 put:(key,v)=>store.set(key,structuredClone(v)),deleteAll:()=>store.clear(),setAlarm(){},deleteAlarm(){}},waitUntil(){}};
obj=new AncestralPorch(ctx,{ANCESTRAL_OWNER_SHA256:process.env.TEST_FAMILY_PIN});
await init;
const env={ANCESTRAL_OWNER_SHA256:process.env.TEST_FAMILY_PIN,
 ANCESTRAL_PORCH:{getByName:key=>({fetch:(url,request)=>obj.fetch(new Request(url,request))})}};
// Old clients and the ordinary test suites exercise HTTPS fallback. The
// two-player suite also wires real browser socket frames into this object.
const lines=new Map(),frames=[];
function line(id,raw){
 let ws=lines.get(id);
 if(!ws){
    ws=new EventTarget();
    ws.send=value=>frames.push([id,value]);
    ws.close=()=>{lines.delete(id);frames.push([id,null]);};
    obj.steps.attach(ws);
    lines.set(id,ws);
 }
 if(raw===null)ws.dispatchEvent(new Event('close'));
 else ws.dispatchEvent(new MessageEvent('message',{data:raw}));
 console.log(JSON.stringify(frames.splice(0)));
}
for await(const data of readline.createInterface({input:process.stdin})){
 if(data.startsWith('socket ')){
  line(...JSON.parse(data.slice(7)));continue;
 }
 if(data==='restart'){
  obj.steps?.clear();frames.length=0;lines.clear();
  obj=new AncestralPorch(ctx,{ANCESTRAL_OWNER_SHA256:process.env.TEST_FAMILY_PIN});await init;
  console.log('ok');continue;
 }
 // Only explicit test setup can create accounts and pairs from older releases.
 // Browser requests always go through the public Worker, including retired ops.
 const legacy=data.startsWith('legacy ');
 const body=legacy?data.slice(7):data;
 if(legacy&&!['invite','knock','accept','trust-invite','trust-claim','trust-confirm'].includes(JSON.parse(body).op))
  throw Error('Unknown legacy fixture');
 const request=new Request(legacy?'https://porch.local/':'https://test.invalid',{method:'POST',body,headers:{'content-type':'application/json'}});
 const result=legacy?await obj.fetch(request):await porch(request,env);
 const reply=await result.json();
 if(!process.env.TEST_SOCKETS)delete reply.motion;
 console.log(JSON.stringify([result.status,reply]));
}
