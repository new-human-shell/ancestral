/** Exercise the installed worker's real PushEvent and notification-click
 * handlers. No browser registration, remote server or device is contacted. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const scope='https://test.invalid/yhwh/ios/ancestral/';
const id='c'.repeat(32),key='a'.repeat(64);
const script=readFileSync(new URL('../ios-web/sw.template.js',import.meta.url),'utf8');
function harness(){
  const handlers={},stores=new Map(),messages=[],windows=[],network=[],notices=[];
  const caches={async open(name){
    if(!stores.has(name))stores.set(name,new Map());
    const entries=stores.get(name);
    return {
      async put(k,response){entries.set(k,await response.text());},
      async match(k){if(entries.has(k))return new Response(entries.get(k));},
      async delete(k){entries.delete(k);}
    };
  }};
  const home={url:scope,async focus(){},postMessage(m){messages.push(m);}};
  const self={
    addEventListener(type,handler){handlers[type]=handler;},
    registration:{scope,async showNotification(title,info){notices.push({title,...info,close(){}});}},
    clients:{async matchAll(){return self.active?[home]:[];},async openWindow(url){windows.push(url);}}
  };
  async function fetch(url,options){
    network.push({url,...options});
    if(self.revoke)await remove();
    return Response.json({alert:self.alert});
  }
  runInNewContext(script,{self,caches,URL,fetch,Response,__FILES__:[],__INTEGRITY__:{}});
  function emit(type,notification){
    let done;
    handlers[type]({notification,waitUntil(p){done=p;}});
    return done;
  }
  const subscription=()=>caches.open('ancestral-foosball-push');
  const remove=async()=> (await subscription()).delete(scope+'foosball-bell');
  const register=async family=> (await subscription()).put(scope+'foosball-bell',
    Response.json({id:family?'0'.repeat(32):'e'.repeat(32),family,key}));
  return {self,caches,messages,windows,network,notices,register,remove,
    push:()=>emit('push'),click:note=>emit('notificationclick',note)};
}
test('foosball, ABC House and Tilt support actionable invites for warm and cold starts',async()=>{
  const games=[
    [{},'You’ve been invited to play foosball.','Sorry, they walked away. Maybe next time.'],
    [{game:'abc'},'You’ve been invited to play ABC House.','That ABC House invitation ended. Maybe next time.'],
    [{game:'tilt'},'You’ve been invited to dance at Tilt.','That Tilt dance invitation ended. Maybe next time.']
  ];
  for(const family of [true,false])for(const [game,invited,cancelled] of games){
    const t=harness();
    await t.register(family);
    t.self.alert={kind:'invite',id,name:'Private Name',...game};
    await t.push();
    const req=t.network[0];
    assert.equal(req.url,scope+'api/together');
    assert.equal(req.credentials,'omit');
    assert.equal(req.redirect,'error');
    assert.equal(req.method,'POST');
    assert.equal(req.cache,'no-store');
    assert.deepEqual(JSON.parse(req.body),{id:family?'0'.repeat(32):'e'.repeat(32),family,key,op:'foosball-alert'});
    const invite=t.notices[0];
    assert.equal(invite.tag,'foosball');
    assert.equal(invite.body,invited);
    assert.ok(!JSON.stringify(invite).includes(key)&&!JSON.stringify(invite).includes('Private Name'));
    await t.click(invite);
    assert.deepEqual(t.windows,[scope+'#foosball='+id]);
    t.self.active=true;
    await t.click(invite);
    assert.deepEqual(JSON.parse(JSON.stringify(t.messages)),[{type:'foosball-open',id}]);
    t.self.alert={id,kind:'cancel',...game};
    await t.push();
    const cancel=t.notices.at(-1);
    assert.equal(cancel.tag,invite.tag);
    assert.equal(cancel.body,cancelled);
    await t.click(cancel);await t.click(invite);
    assert.equal(t.messages.length,1);
    t.self.active=false;
    await t.click(cancel);await t.click(invite);
    assert.deepEqual(t.windows.slice(-2),[scope,scope]);
  }
});
test('shared subscriptions preserve mail and porch deliveries and never route invalid invite IDs',async()=>{
  const t=harness();
  await t.push();
  assert.equal(t.notices[0].tag,'porch');
  await t.click(t.notices[0]);
  assert.deepEqual(t.windows,[scope+'#letters']);
  await (await t.caches.open('ancestral-mail-push')).put(scope+'mail-bell',new Response('on'));
  await t.register(true);
  t.self.alert={kind:'invite',id};
  await t.push();
  assert.equal(t.notices.at(-1).tag,'foosball');
  await t.push();
  assert.equal(t.notices.at(-1).tag,'mail');
  t.self.alert={kind:'invite',id:'#another'};
  await t.push();
  assert.equal(t.notices.at(-1).tag,'mail');
  await t.click(t.notices.at(-1));
  assert.equal(t.windows.at(-1),scope+'#mail');
  t.self.revoke=true;
  t.self.alert={kind:'invite',id:'f'.repeat(32)};
  await t.push();
  assert.equal(t.notices.at(-1).tag,'mail');
  await t.click(t.notices[1]);
  assert.equal(t.windows.at(-1),scope);
});
