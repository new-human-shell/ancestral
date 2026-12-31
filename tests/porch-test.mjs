const {AncestralPorch,porch}=await import(process.env.ANCESTRAL_PORCH);
import readline from 'node:readline';
import {DatabaseSync} from 'node:sqlite';
if(process.env.ANCESTRAL_TEST_CLOCK){
 const clock=Date.now,offset=Date.parse(process.env.ANCESTRAL_TEST_CLOCK)-clock();
 Date.now=()=>clock()+offset;
}
const store=new Map();let obj,init;
const config={ANCESTRAL_OWNER_SHA256:process.env.TEST_FAMILY_PIN},sent=[];
let refuseDelivery=false;
if(process.env.TEST_IDENTITY_DELIVERY==='mock'){
  Object.assign(config,{ANCESTRAL_OWNER_EMAIL:'owner@example.org',ANCESTRAL_OWNER_PHONE:'+12025550101',
    RESEND_API_KEY:'mock',ANCESTRAL_EMAIL_FROM:'sender@example.org',
    TWILIO_ACCOUNT_SID:'mock',TWILIO_AUTH_TOKEN:'mock',ANCESTRAL_SMS_FROM:'+12025550102'});
  globalThis.fetch=async(url,{body})=>{
    if(refuseDelivery)return new Response('{}',{status:503});
    if(url==='https://api.resend.com/emails'){
      const msg=JSON.parse(body);sent.push([msg.to[0],msg.text]);
    }else if(url==='https://api.twilio.com/2010-04-01/Accounts/mock/Messages.json'){
      sent.push([body.get('To'),body.get('Body')]);
    }else throw Error('No external delivery in this fixture');
    return new Response('{}');
  };
}
// The game syncs What? on sign-in even if the test never opens Chats.
// Match the SQLite-backed family object and keep its rows across restarts.
const db=new DatabaseSync(':memory:');
const ctx={blockConcurrencyWhile:f=>init=f(),storage:{
 sql:{exec:(s,...args)=>{
   if(s.includes('CREATE TABLE'))return db.exec(s);
   const rows=db.prepare(s).all(...args);
   return {toArray:()=>rows};
 }},
 transactionSync:f=>{
   db.exec('BEGIN');
   try{const value=f();db.exec('COMMIT');return value;}
   catch(error){db.exec('ROLLBACK');throw error;}
 },
 get:key=>structuredClone(store.get(key)),delete:key=>store.delete(key),
 list:({prefix,startAfter=''})=>new Map([...store].filter(([k])=>k.startsWith(prefix)&&k>startAfter)),
 put:(key,v)=>store.set(key,structuredClone(v)),deleteAll:()=>store.clear(),setAlarm(){},deleteAlarm(){}},waitUntil(){}};
obj=new AncestralPorch(ctx,config);
await init;
const env={...config,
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
 if(data==='refuse-delivery'&&process.env.TEST_IDENTITY_DELIVERY==='mock'){
  refuseDelivery=true;console.log('ok');continue;
 }
 if(data==='outbox'&&process.env.TEST_IDENTITY_DELIVERY==='mock'){
  console.log(JSON.stringify(sent.splice(0)));continue;
 }
 if(data.startsWith('socket ')){
  line(...JSON.parse(data.slice(7)));continue;
 }
 if(data==='restart'){
  obj.steps?.clear();frames.length=0;lines.clear();
  obj=new AncestralPorch(ctx,config);await init;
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
