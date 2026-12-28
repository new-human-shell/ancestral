// Local integration fixture. Seed two old credentials directly in memory.
// There is deliberately no HTTP operation for creating a mailbox.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {AncestralInbox} from '../messaging/worker.mjs';

const db=new DatabaseSync(':memory:');
const inbox=new AncestralInbox({storage:{sql:{exec(query,...params){
  if(query.includes('CREATE TABLE'))return db.exec(query);
  const rows=db.prepare(query).all(...params);
  return {toArray:()=>rows};
}}}});
for(const [phone,key] of [['+12025550151','a'.repeat(43)],['+12025550152','b'.repeat(43)]])
  db.prepare('INSERT INTO accounts(phone,credential) VALUES (?,?)').run(phone,createHash('sha256').update(key).digest('hex'));

const relay=createServer(async (r,w)=>{
  const chunks=[];
  for await(const chunk of r)chunks.push(chunk);
  const response=await inbox.fetch(new Request('http://localhost'+r.url,{
    method:r.method,headers:r.headers,body:r.method==='POST'?Buffer.concat(chunks):undefined
  }));
  w.writeHead(response.status,Object.fromEntries(response.headers));
  w.end(await response.text());
});
relay.listen(0,'127.0.0.1',()=>console.log(relay.address().port));
