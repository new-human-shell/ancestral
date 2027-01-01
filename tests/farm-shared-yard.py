"""Two independent mobile installs and the real garden room, entirely offline.
Set ANCESTRAL_PORCH to the local hub/ancestral/porch.mjs checkout.
"""
import json
import os
from pathlib import Path
import runpy
from ways import reveal
import subprocess

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
worker = Path(os.environ['ANCESTRAL_PORCH']).resolve().with_name('yard.mjs')
relay = """
import {createInterface} from 'node:readline';
import {pathToFileURL} from 'node:url';
const {syncYard}=await import(pathToFileURL(process.argv[1]));
let room={};
for await (const raw of createInterface({input:process.stdin})){
  const [me,data,now]=JSON.parse(raw);
  // Simulate a fresh Durable Object instance between every two requests.
  const next=structuredClone(room),{changed,reply}=syncYard(next,me,data,now);
  if(changed)room=next;
  console.log(JSON.stringify([changed,reply]));
}
"""
soil = 'soil:10:181'
other = 'soil:29:181'
third = 'soil:48:181'
tree = 'tree:-84:81'
rock = 'rock:-77:225'
bench = 'bench:94:130'
room = 'f' * 32


def run(browser, server):
    a, ae = day['household'](browser, 10, 23)
    b, be = day['household'](browser, 10, 23)
    for p in (a,b):
        p.context.set_offline(True)
        p.set_default_navigation_timeout(120000)

    def load(p):
        # The porch transport has its own pairing test. Here we control when
        # each device sends, loses, or replays its next authenticated batch.
        p.evaluate("""id=>{
          window.room=id;window.flushes=0;
          FarmTogether.worldId=()=>window.room;
          FarmTogether.flush=()=>window.flushes++;
          FarmGame.refreshYard();
        }""", room)

    def refresh(p):
        p.reload()
        p.clock.run_for(200)
        load(p)

    def request(p):
        return p.evaluate("FarmSharedYard.request({id:room})")

    def deliver(p, reply):
        p.evaluate("reply=>FarmSharedYard.receive({id:room},reply)", reply)

    def submit(p, req=None):
        payload = {'op':'sync', 'yard':request(p) if req is None else req}
        assert len(json.dumps(payload).encode()) < 4096
        raw = json.dumps([int(p == b), payload, p.evaluate('Date.now()')])
        server.stdin.write(raw+'\n')
        server.stdin.flush()
        return json.loads(server.stdout.readline())

    def sync(p):
        changed, reply = submit(p)
        deliver(p, reply)
        return changed

    def see(p, key):
        return p.evaluate("id=>FarmYard.visual({id,resource:id.split(':')[0]})", key)

    def use(p, key, tool, choice=None):
        p.evaluate("""([key,tool])=>{
          if(modal.open)closeModal();
          FarmYard.choose(tool,true);
          const t=FarmGame.inspect().targets.find(t=>t.kind==='yard'&&t.id===key);
          if(!t)throw Error('No target '+key);
          FarmYard.use(t);
        }""", [key, tool])
        if choice:
            b=p.locator('#modal [data-choice="'+choice+'"]')
            reveal(p,b)
            b.tap()
            p.clock.run_for(150)
        assert not ae+be, ae+be

    def bag(p):
        return p.evaluate("FarmLife.get('yard')")

    for p, key, crop in [(a,other,'turnip'), (b,third,'sunflower')]:
        p.evaluate("""([key,crop])=>FarmLife.set('yard',{
          energy:12,water:2,stuff:{wood:4,stone:2},
          plots:{[key]:{crop},private:{text:'not a square'}}
        })""", [key,crop])
        load(p)
        assert 'private' not in json.dumps(request(p))
        assert 'wood' not in json.dumps(request(p))
        assert sync(p)
    assert not sync(a)
    assert see(a,third)['crop']=='sunflower' and see(b,other)['crop']=='turnip'
    assert 'plots' not in submit(a)[1]  # idle polls do not send the garden again

    # Both installs have dry crops from before automatic watering. Two clients
    # can queue a free shower together. One wins and neither gets a refund.
    for p in (a,b):
        p.evaluate("FarmYard.rain(FarmDay.time());FarmYard.rain(FarmDay.time())")
        assert sorted((op[1],op[3]) for op in request(p)['ops'])==[(other,'water'),(third,'water')]
    assert sync(a) and sync(b)
    assert not sync(a)
    for p in (a,b):
        assert see(p,other)['watered'] and see(p,third)['watered']
        assert bag(p)['water']==2 and bag(p)['energy']==12

    # The phones can restart before submitting a batch or before the reply.
    a.evaluate("FarmLife.set('yard',{...FarmLife.get('yard'),seedKinds:{soybean:1}})")
    use(a,soil,'seeds','soybean')
    assert [op[3] for op in request(a)['ops']]==['soybean','water']
    # A failed concurrent planting returns the same kind of seed.
    b.evaluate("FarmLife.set('yard',{...FarmLife.get('yard'),seedKinds:{potato:1}})")
    use(b,soil,'seeds','potato')
    assert bag(b)['seedKinds']['potato']==0
    assert bag(a)['stuff']['seeds'] == bag(b)['stuff']['seeds'] == 2
    assert a.evaluate('flushes>0')
    refresh(a)
    assert see(a,soil)['crop']=='soybean' and sync(a)
    sync(b)
    assert see(b,soil)['crop']=='soybean' and see(b,soil)['watered']
    assert bag(a)['stuff']['seeds']==2 and bag(b)['stuff']['seeds']==3
    assert bag(b)['seedKinds']['potato']==1
    assert bag(a)['water']==2 and bag(b)['water']==2
    assert bag(a)['energy']==11 and bag(b)['energy']==12
    # Suspend the game on a static local resource. The native test fixture
    # needs localStorage on every navigation, including this one.
    a.goto(day['URL'].replace('index.html','ancestral-checkpoint.json'))
    b.clock.fast_forward(16000)
    assert see(b,soil)['stage']=='sprout'
    # A's context is still the same installation. Reopen only the game tab.
    b.clock.fast_forward(46000)
    assert see(b,soil)['stage']=='ripe'
    a.goto(day['URL'])
    a.clock.run_for(150)
    a.clock.fast_forward(63000)
    load(a)
    sync(a)
    assert see(a,soil)['stage']=='ripe'
    use(a,soil,'sickle')
    use(b,soil,'sickle')
    assert 'soybean' not in bag(a)['stuff'] and 'soybean' not in bag(b)['stuff']
    # A wins on the server, but the response goes missing. B gets supplies
    # back and replants before A finally retries.
    lost = request(a)
    assert submit(a, lost)[0]
    assert sync(b)
    assert 'soybean' not in bag(b)['stuff'] and see(b,soil)['stage']=='bare'
    use(b,soil,'seeds','turnip')
    assert sync(b)
    refresh(a)
    assert not sync(a)
    assert bag(a)['stuff']['soybean']==1 and see(a,soil)['crop']=='turnip'
    deliver(a,submit(a,lost)[1])
    assert bag(a)['stuff']['soybean']==1
    assert set(bag(a)['plots']) == {other,'private'}
    assert set(bag(b)['plots']) == {third,'private'}

    # Concurrent cuts get one credit. A bench spends one player's materials.
    for p in [a,b]:
        for i in range(3):
            use(p,tree,'axe')
            assert not see(p,tree).get('removed') and not request(p).get('ops')
            assert bag(p)['sharedBlows'][tree]['work']==i+1
        use(p,tree,'axe')
        use(p,rock,'pick')
        assert not see(p,rock).get('removed')
        use(p,rock,'pick')
        assert see(p,tree)['removed'] and see(p,rock)['removed']
        assert bag(p)['stuff']['wood']==4 and bag(p)['stuff']['stone']==2
        use(p,bench,'phone','build')
    assert sync(a) and sync(b)
    assert [d['amount'] for d in bag(a)['debris']]==[3,2] and not bag(b).get('debris')
    for x,y in [(-84,92),(-77,235)]:
        a.evaluate("([x,y])=>FarmGame.standWhere({scene:'outside',x,y,face:'up'})",[x,y])
        a.clock.run_for(1300)
    assert not bag(a)['debris']
    assert bag(a)['stuff']['wood']==3 and bag(a)['stuff']['stone']==2
    assert bag(b)['stuff']['wood']==4 and bag(b)['stuff']['stone']==2
    for p in [a,b]:
        assert see(p,bench)['built'] and see(p,rock)['removed'] and see(p,tree)['removed']
        p.evaluate("FarmLife.set('yard',{...FarmLife.get('yard'),energy:12})")
        for _ in range(2):
            use(p,bench,'axe')
            assert see(p,bench)['built'] and not request(p).get('ops')
        use(p,bench,'axe')
        assert not see(p,bench)['built']
        assert [op[3] for op in request(p)['ops']]==['salvage']
    salvage=request(a)
    assert sync(a) and sync(b)
    assert bag(a)['stuff']['wood']==6 and bag(b)['stuff']['wood']==4
    # A stale retry cannot pay twice or remove a newly built bench.
    use(b,bench,'phone','build')
    assert sync(b)
    deliver(a,submit(a,salvage)[1])
    assert bag(a)['stuff']['wood']==6 and bag(b)['stuff']['wood']==0
    for p in [a,b]:
        assert see(p,bench)['built']
        p.clock.fast_forward(19*60000)
        assert not see(p,tree)['removed'] and see(p,rock)['removed']
        p.evaluate("window.room='';FarmGame.refreshYard()")
        assert not see(p,bench)['built'] and not see(p,rock).get('removed')
        assert see(p,soil)['stage']=='bare'
        p.evaluate("id=>FarmSharedYard.leave(id)",room)
        assert p.evaluate("!Object.keys(localStorage).some(k=>k.endsWith('"+room+"'))")
        p.close()
    assert not ae+be, ae+be


if __name__=='__main__':
    with subprocess.Popen(['node','--input-type=module','-e',relay,str(worker)],
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as server:
        with sync_playwright() as w:
            with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
                run(browser,server)
    print('PASS shared auto-watering, durable edits, competing harvests, multi-hit tools and bench rebuilds')
