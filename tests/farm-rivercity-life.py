"""Exercise the six city trades, waterworks, caravan and household economy."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('river', Path(__file__).with_name('farm-rivercity.py'))
river = importlib.util.module_from_spec(spec)
spec.loader.exec_module(river)


def run(browser):
    r = river.River(browser)
    p = r.p
    p.emulate_media(reduced_motion='reduce')
    r.pick('enter','ford')
    assert r.state()['trace']['firstRoom'] == 'ford'
    assert p.evaluate("""()=>{
      const c=FarmRiverCity,p=FarmRiverPeople,s=FarmRiver.read();
      const people=new Set(),places=new Set(Object.keys(c.maps));
      if(places.size!==22)return false;
      for(let age=0;age<3;age++)for(let step=0;step<36;step++){
        const q={...s,records:Array.from({length:age*4},()=>({hand:step%2})),step};
        const current=new Set();
        for(const key of places){
          const here=p.here(key,q);
          if(here.length>10)throw Error('Crowded street '+key);
          for(const id of here){
            current.add(id);people.add(id);
            if(!p.actor(id,q).name)throw Error('No portrait '+id);
          }
        }
        if(current.size!==20)throw Error('Missing a resident');
      }
      for(const key of places){
        const id=c.room(key),m=c.make(id,FarmDay.time());
        if(!m.targets.some(q=>q.id==='menu'))throw Error('No seal in '+key);
        for(const t of m.targets){
          if(t.kind==='portal'){
            if(!FarmElsewhere.isArea(t.to))throw Error('No street '+t.to);
            continue;
          }
          c.use(t);
          if(!modal.open||modal.innerText.includes('undefined'))throw Error(key+' + '+t.id);
          closeModal();
        }
      }
      return people.size===36;
    }""")
    r.verify('rooms')
    r.visit('river-guide')
    r.pick('water')
    r.pick('gate-2')
    r.shot('gates')
    r.pick(*(['hint']*6), 'run')
    assert r.state()['coins'] == 14
    assert r.state()['water'] == [1,2,0,2,1,0]
    r.pick('water', 'run')
    assert r.state()['coins'] == 14
    for i in range(6):
        for j in range(3):
            r.lesson(i,j,True)
    state = r.state()
    assert state['mastery'] == [3]*6
    assert state['pack'] == [6]*6
    assert len(state['best']) == 18
    r.visit('river-guide')
    r.pick('home','house-0','move','arrange')
    r.field('room', 'Through the window')
    r.pick('name', *['item-' + str(i) for i in range(6)], 'pattern', 'pattern')
    assert r.state()['furnish']['0']['pattern'] == 2
    r.shot('furnished')
    r.pick('home', 'rest','sleep')
    assert r.state()['coins'] == 15
    assert 'mail' in r.state()
    r.pick('post','post-0')
    r.field('reply','Keep the cup.')
    r.pick('reply')
    assert r.state()['mail'][0]['answer']=='Keep the cup.'
    r.visit('river-person',0)
    r.pick('visit')
    r.wait()
    r.pick('gift','offer')
    assert r.state()['gifts']['0'] == 2
    r.visit('river-guide')
    r.pick('basket','requests','job-1','hold')
    promise=r.state()['deals']['1']
    r.pick('menu','time','rest','menu','basket','requests','job-1')
    assert r.state()['deals']['1'] == promise
    money=r.state()['coins']
    r.pick('deliver')
    assert r.state()['coins']==money+promise['reward']
    r.pick('basket','item-3','buy','sell')
    assert r.state()['sales'] == 2
    r.visit('river-supper')
    for j,order in enumerate([[0,1,3,2,4,5],[0,1,2,4,5,3],[0,2,1,4,3,5]]):
        r.pick(*['seat-'+str(i) for i in order])
        r.shot('table-'+str(j))
        r.pick('serve','again')
    assert r.state()['feast']['n'] == 3
    for i,path in enumerate([[1,4,7,9],[2,6,8,9],[3,5,7,9]]):
        r.visit('river-guide')
        r.pick('road','load','load-3' if i==0 else 'empty','tale-0')
        for k in path:
            r.pick('go-'+str(k),'tale-'+str(k%2))
            if k==1:
                r.pick('deal','buy')
            if k==5:
                r.reload()
                r.visit('river-guide')
                r.pick('road')
                r.shot('road-map')
        r.pick('home')
    state=r.state()
    assert len(state['voyage']['marks'])==10
    assert state['voyage']['total']==3
    r.pick('atlas')
    r.shot('road-all')
    r.visit('rivercity-well')
    r.walk('grove')
    r.field('tree','The tree behind the press')
    r.pick('plant','water','clock','rest','rest','rest')
    r.visit('rivercity-well')
    r.walk('grove')
    before = r.state()['pack'][4]
    r.pick('harvest')
    assert r.state()['pack'][4] == before+2
    step=r.state()['step']
    p.clock.fast_forward(24*60*60*1000)
    r.visit('river-guide')
    assert r.state()['step']==step+6
    assert 'While you were out' in r.words()
    r.reload()
    assert r.state()['step']==step+6 and r.state()['records']==[]
    assert r.state()['furnish']['0']['name']=='Through the window'
    r.close()
    print('Lower River · 22 places, 36 people, 18 lessons, homes, mail, water, trade, suppers and caravan passed')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        run(browser)
        browser.close()
