"""Shared tablet. Pausing is reversible. A new family key cannot inherit an offline edit or private star."""
from pathlib import Path
import os,runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
fixture="""
window.events=[];
window.PorchNative={request(token,raw){
  const q=JSON.parse(raw);
  if(!q.family)return porchResult(token,503,{});
  events.push(q);
  if(window.revoked)return porchResult(token,403,{error:'Seat changed'});
  if(q.away)return porchResult(token,200,{away:true});
  const star={id:1,agreed:true,day:20261214,place:'yard',kind:'memory',line:'For '+q.as,who:q.as,to:q.other};
  porchResult(token,200,{state:'together',as:q.as,other:q.other,people:['mei','ramya'],now:Date.now(),
      seq:1,entries:[star],visitors:{},yard:{rev:1,joined:true,plots:{},now:Date.now()}});
}};
window.roleKey='ancestral.family-device.v1';
window.world='d'.repeat(32);
window.join=async([as,account,device])=>{
  const key=device.repeat(64);
  localStorage.setItem(roleKey,key);
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
  const fingerprint=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
  window.events=[];
  await FarmTogether.familyEnter({id:world,as,other:'jason',accountId:account.repeat(32),fingerprint,key});
  return FarmTogether.familyCacheId();
};
window.queue=()=>{
  const start=FarmSharedYard.begin('tree:-84:81');
  if(!FarmSharedYard.commit(start,'cut',{energy:11,water:5,stuff:{},plots:{}},1))throw Error('queue failed');
  return JSON.parse(localStorage.getItem('ancestral.porch.yard.v1.'+start.world)).pending[0].tag;
};
window.clean=id=>!FarmWorld.read(id).length && !localStorage.getItem('ancestral.lastWalk.'+id) &&
  !localStorage.getItem('ancestral.porch.yard.v1.'+id);
"""

def run(browser):
    page,errors=farm['household'](browser,14,0)
    page.add_init_script(fixture)
    page.reload()
    page.clock.run_for(200)
    ev=page.evaluate
    ev("""() => {
      FarmWorld.remember(world,[{agreed:true,line:'old data'}]);
      localStorage.setItem('ancestral.porch.yard.v1.'+world,JSON.stringify({board:{},rev:0,pending:[{tag:'legacy'}]}));
    }""")
    def join(as_role,account,key):
        cache=ev('join',[as_role,account,key])
        assert cache and ev('FarmTogether.familyActive()')
        assert ev("FarmTogether.worldId()===world")
        assert ev('id=>FarmWorld.read(id)[0].line',cache)=='For '+as_role
        assert key*64 not in cache
        assert ev('events[0].accountId')==account*32 and ev('events[0].as')==as_role
        assert ev("!events[0].yard")
        page.clock.run_for(150)
        return cache
    def pause():
        ev('FarmTogether.familyLeave()')
        assert not ev('FarmTogether.active()||FarmSharedYard.garden()')
    def pending():
        return ev("events.flatMap(e=>e.yard?.ops||[]).map(x=>x[0])")
    first=join('mei','1','a')
    assert ev('clean(world)') and not pending()
    tag=ev('queue()')
    pause()
    assert not ev('clean',first)
    assert join('mei','1','a')==first and tag in pending()
    pause()
    for name,account,device in [('ramya','1','a'),('ramya','2','a'),('ramya','2','b')]:
        second=join(name,account,device)
        assert first!=second and ev('clean',first) and not pending()
        ev('queue()')
        pause()
        first=second
    # Sign out while in the solo story, then restore the same account.
    ev('FarmTogether.forgetFamily()')
    assert ev('clean',first)
    assert join('ramya','2','b')==first and not pending()
    ev('queue();window.revoked=true')
    page.clock.run_for(450)
    assert not ev('FarmTogether.familyActive()') and ev('clean',first)
    ev('window.revoked=false')
    last=join('mei','3','c')
    ev("queue();localStorage.setItem(roleKey,'4'.repeat(64))")
    page.clock.run_for(450)
    assert not ev('FarmTogether.familyActive()') and ev('clean',last)
    assert not errors,errors
    page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as b:run(b)
    print('PASS family pause, rejoin, role/account/key change, revocation and paused signout')
