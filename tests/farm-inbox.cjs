// Exercise the same native bridge callbacks that a farm conversation uses.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const me = '+10000000040', peer = '+10000000041';
const rows = Array.from({length:245}, (_, i) => ({
  id:i+1, at:i+1, from:i%3 ? peer : me, to:i%3 ? me : peer, body:'Letter ' + (i+1)
}));
const saved = new Map();
let serial = 0, threadRequests = 0, account = me;
const globals = {
  uid:() => String(++serial), setTimeout, clearTimeout, window:{}, document:{addEventListener(){}},
  localStorage:{getItem:k=>saved.get(k), setItem:(k,v)=>saved.set(k,v)},
  native:{ mailRequest(id, action, encoded) {
    if (action === 'status') {globals.window.mailResult(id,true,{phone:account});return;}
    assert.equal(action,'thread');
    const args = JSON.parse(encoded);
    assert.equal(args.peer,peer);
    threadRequests++;
    const older = rows.filter(m=>m.id<(args.before || Infinity));
    const messages = older.slice(-100);
    globals.window.mailResult(id,true,{messages,nextBefore:older.length>100 ? messages[0].id : null});
  } }
};
vm.createContext(globals);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../app/src/main/assets/farm-phone-numbers.js'),'utf8'),globals);
globals.FarmPhoneNumbers = globals.window.FarmPhoneNumbers;
vm.runInContext(fs.readFileSync(path.join(__dirname,'../app/src/main/assets/messaging.js'),'utf8'),globals);
const inbox = vm.runInContext('Inbox',globals);
(async () => {
  const first = await inbox.farmMessages(peer,()=>true);
  assert.equal(first.messages.length,32);
  assert.equal(first.messages[0].id,2);
  assert.equal(first.more,true);
  assert.equal(saved.size,0);
  assert.equal(threadRequests,3);
  const received = [], expected = rows.filter(r=>r.from===peer).map(r=>r.id);
  for (;;) {
    const batch = await inbox.farmMessages(peer,()=>true);
    assert(batch.unread);
    for (const message of batch.messages) {
      received.push(message.id);
      inbox.markFarmRead(batch.account, batch.peer, message.id);
    }
    if (!batch.more) break;
  }
  assert.deepEqual(received,expected);
  const last = await inbox.farmMessages(peer,()=>true);
  assert.equal(last.unread,false);
  assert.equal(last.messages[0].body,rows.filter(r=>r.from===peer).at(-1).body);
  const previous = threadRequests;
  assert.equal(await inbox.farmMessages(peer,()=>false),null);
  assert.equal(threadRequests,previous);
  account='';
  assert.equal(await inbox.farmMessages(peer,()=>true),null);
  assert.equal(threadRequests,previous);
  console.log('Farm inbox passed pagination, direction, read acknowledgements, cancellation and no-account checks.');
})().catch(e=>{console.error(e);process.exitCode=1;});
