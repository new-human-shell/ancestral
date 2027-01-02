/** Real browser adapter and service worker with local fixtures only. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const scope='https://example.invalid/yhwh/ios/ancestral/';
const view='family.'+'c'.repeat(32)+'.jason.jason.'+'f'.repeat(64);
const key='e'.repeat(64),publicKey=Buffer.alloc(65,7).toString('base64url');
const worker=readFileSync(new URL('../ios-web/sw.template.js',import.meta.url),'utf8');
const page=readFileSync(new URL('../app/src/main/assets/farm-what-push.js',import.meta.url),'utf8');
function harness(){
  const db=new Map(),storage=new Map(),calls=[],sent=[],notices=[],opened=[],windows=[],listeners={};
  const caches={async open(name){
    if(!db.has(name))db.set(name,new Map());
    const items=db.get(name);
    return {
      async put(k,r){items.set(k,await r.text());},
      async match(k){if(items.has(k))return new Response(items.get(k));},
      async delete(k){items.delete(k);}
    };
  }};
  const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
  const state={view,unreadIds:[],permission:'granted'};
  let sub;
  const registration={scope,active:true,
    pushManager:{
      async getSubscription(){return sub;},
      async subscribe(options){
        assert.equal(options.userVisibleOnly,true);
        return sub={endpoint:'https://push.example.invalid/test',options,async unsubscribe(){sub=null;}};
      }
    },
    async showNotification(title,info){
      notices.push({title,...info,close(){this.closed=true;}});
    },
    async getNotifications({tag}={}){return notices.filter(n=>!n.closed&&(!tag||n.tag===tag));}
  };
  const serviceWorker={async getRegistration(){return registration;},addEventListener(k,h){this[k]=h;}};
  const home={url:scope,async focus(){},postMessage(data){serviceWorker.message({data});}};
  const self={registration,addEventListener(k,h){listeners[k]=h;},
    clients:{async matchAll(){return state.warm?[home]:[];},async openWindow(url){windows.push(url);}}};
  async function fetch(url,options){
    assert.equal(url,scope+'api/together');
    assert.equal(options.credentials,'omit');
    assert.equal(options.redirect,'error');
    const body=JSON.parse(options.body);sent.push(body);
    if(body.op==='foosball-alert')return Response.json({alert:state.game});
    assert.deepEqual(body,{id:'c'.repeat(32),family:true,key,op:'what-alert'});
    if(state.offline){state.offline=false;throw Error('offline');}
    if(state.disable)await api.configure(false,state.view);
    return Response.json({unreadIds:state.unreadIds},{status:state.status||200});
  }
  runInNewContext(worker,{self,caches,URL,fetch,Response,__FILES__:[],__INTEGRITY__:{}});
  const FarmTogether={
    familyCacheId:()=>state.view,worldId:()=>'c'.repeat(32),
    async what(op,fields){
      calls.push({op,fields});
      if(op==='what-bell-key')return {public:publicKey};
      assert.equal(op,'what-bell');
      if(!fields.endpoint)return {alertKey:null,latest:0};
      assert.equal(fields.public,publicKey);
      assert.equal(fields.endpoint,sub.endpoint);
      return {alertKey:key,latest:40};
    }
  };
  function load(hash=''){
    const env={crypto,caches,URL,Response,Event,localStorage,FarmTogether,atob,btoa,
      AncestralNative:{platform:'web'},history:{replaceState(){}},
      location:{protocol:'https:',hash,pathname:scope,search:''},
      PushManager:{},navigator:{serviceWorker},
      FarmFoosball:{async hasBell(){return !!state.game;}},
      FarmWhat:{openAlert:(v,id)=>opened.push([v,id])},
      Notification:{get permission(){return state.permission;},async requestPermission(){return state.permission;}},
      dispatchEvent(){},addEventListener(){}};
    env.window=env;
    runInNewContext(page,env);
    return env.FarmWhatPush;
  }
  const api=load();
  function emit(k,notification){
    let promise;
    listeners[k]({notification,waitUntil(p){promise=p;}});
    return promise;
  }
  return {api,registration,state,calls,sent,notices,windows,opened,load,caches,
    push:()=>emit('push'),click:n=>emit('notificationclick',n)};
}
test('one notification per new What? message across overlapping pushes, retries and launches',async()=>{
  const t=harness();
  await t.api.configure(true,view);
  assert.equal(t.api.enabled(view),true);
  assert.equal(t.api.enabled(view+'other'),false);
  t.state.unreadIds=[42,40,41,41];
  t.state.offline=true;
  await Promise.all([t.push(),t.push()]);
  assert.equal(t.notices.length,2);
  assert.notEqual(t.notices[0].tag,t.notices[1].tag);
  for(const note of t.notices){
    assert.equal(note.title,'What?');
    assert.ok(!JSON.stringify(note).includes(key)&&!JSON.stringify(note).includes(view));
  }
  t.state.warm=true;
  await t.click(t.notices[0]);
  assert.deepEqual(t.opened,[[view,41]]);
  t.state.warm=false;
  await t.click(t.notices[1]);
  assert.ok(t.windows[0].startsWith(scope+'#what='));
  t.state.view='';
  const fresh=t.load(new URL(t.windows[0]).hash);
  assert.equal(t.opened.length,1);
  t.state.view=view;
  fresh.sync(view);fresh.sync(view);
  assert.deepEqual(t.opened,[[view,41],[view,42]]);
  await t.push();
  assert.equal(t.notices.length,2);
  t.state.unreadIds=[44];
  await t.push();
  assert.equal(t.notices.length,3);
  await fresh.configure(false,view);
  assert.equal(t.api.enabled(),false);
  assert.equal(t.calls.at(-1).fields.endpoint,null);
  assert.equal(t.notices.at(-1).closed,true);
  assert.equal(await t.registration.pushManager.getSubscription(),null);
});
test('explicit permission, no alerts after revocation, logout or user change',async()=>{
  for(const mode of ['deny','revoke','switch','logout']){
    const t=harness();
    if(mode==='deny'){
      t.state.permission='denied';
      await assert.rejects(t.api.configure(true,view));
      assert.equal(t.calls.length,0);continue;
    }
    await t.api.configure(true,view);
    t.state.unreadIds=[42];
    if(mode==='revoke')t.state.status=403;
    if(mode==='logout')t.state.disable=true;
    if(mode==='switch'){
      t.state.view=view+'other';
      t.api.sync(t.state.view);
      assert.equal(t.api.enabled(),false);
      assert.equal(t.calls.length,2);continue;
    }
    await t.push();
    assert.equal(t.notices.length,0);
  }
});
test('What? never unsubscribes shared mail or game notifications',async()=>{
  const t=harness();
  await t.api.configure(true,view);
  const endpoint=await t.registration.pushManager.getSubscription();
  const cache=await t.caches.open('ancestral-mail-push');
  await cache.put(scope+'mail-bell',new Response(publicKey));
  const games=await t.caches.open('ancestral-foosball-push');
  t.state.game={kind:'invite',id:'a'.repeat(32)};
  await games.put(scope+'foosball-bell',Response.json({id:'0'.repeat(32),family:true,key}));
  t.state.unreadIds=[41];
  await t.push();
  assert.deepEqual(t.notices.map(n=>n.title).sort(),['Ancestral','What?']);
  await t.api.configure(false,view);
  assert.equal(await t.registration.pushManager.getSubscription(),endpoint);
  await t.push();
  assert.equal(t.notices.at(-1).tag,'mail');
});

test('a burst on a shared endpoint does not add a phantom mail notification',async()=>{
  const t=harness();
  await t.api.configure(true,view);
  const cache=await t.caches.open('ancestral-mail-push');
  await cache.put(scope+'mail-bell',new Response(publicKey));
  t.state.unreadIds=[41,42];
  await Promise.all([t.push(),t.push()]);
  assert.deepEqual(t.notices.map(n=>n.title),['What?','What?']);
  await t.push();
  assert.equal(t.notices.at(-1).tag,'mail');
});
