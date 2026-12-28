const {AncestralPorch,porch}=await import(process.env.ANCESTRAL_PORCH);
import readline from 'node:readline';
if(process.env.ANCESTRAL_TEST_CLOCK){
 const clock=Date.now,offset=Date.parse(process.env.ANCESTRAL_TEST_CLOCK)-clock();
 Date.now=()=>clock()+offset;
}
const store=new Map();let obj,init;
const ctx={blockConcurrencyWhile:f=>init=f(),storage:{get:key=>store.get(key),put:(key,v)=>store.set(key,structuredClone(v)),deleteAll:()=>store.clear(),setAlarm(){},deleteAlarm(){}},waitUntil(){}};
obj=new AncestralPorch(ctx,{ANCESTRAL_OWNER_SHA256:process.env.TEST_FAMILY_PIN});
await init;
const env={ANCESTRAL_PORCH:{getByName:key=>({fetch:(url,request)=>obj.fetch(new Request(url,request))})}};
for await(const data of readline.createInterface({input:process.stdin})){
 if(data==='restart'){
  obj=new AncestralPorch(ctx,{ANCESTRAL_OWNER_SHA256:process.env.TEST_FAMILY_PIN});await init;
  console.log('ok');continue;
 }
 const result=await porch(new Request("https://test.invalid",{method:'POST',body:data,headers:{'content-type':'application/json'}}),env);
 console.log(JSON.stringify([result.status,await result.json()]));
}
