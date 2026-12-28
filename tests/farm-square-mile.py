"""Walk through every eastern London door and play the scenes in the rooms."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,runpy
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,14,0)
    p.context.set_offline(True)
    p.set_default_timeout(3200)
    ev=p.evaluate
    def step():
        p.clock.run_for(170)
        assert not errors,errors
    def walk(kind,key,goal='modal'):
        farm['walk'](p,kind,key,goal,12000)
        assert not errors,errors
    def choose(k):
        p.locator('[data-choice="'+k+'"]').tap()
        step()
    def close():
        ev('if(modal.open)closeModal()')
        step()
    def room(k):
        ev("k=>FarmLondon.travel(k)",k)
        step()
        walk('look',k)
        choose('enter-'+k)
        assert ev("FarmGame.inspect().area")=='london-room-'+k
        assert ev("FarmLondon.here()")==k
        if os.getenv('MILE_SHOTS'):
            p.screenshot(path=os.environ['MILE_SHOTS']+'/'+k+'.png')
    keys=ev('FarmSquareMile.ids')
    assert set(keys)==set('ankles arms pub wick city host moorgate lane eat jewry tower bridge'.split())
    assert ev("""() => FarmLondon.nodes.every(({id,x,y})=>
        !FarmLondon.underfoot({x,y}) || id==='bank' || FarmSquareMile.ids.includes(id))""")
    for k in keys:
        room(k)
        print(k,ev("FarmGame.inspect().actors.map(x=>x.label)"),flush=True)
        entries=ev("FarmGame.inspect().targets.filter(x=>x.kind==='person'||x.kind==='look')")
        for t in entries:
            print('   ',t['id'],flush=True)
            walk(t['kind'],t['id'])
            assert ev('modal.open')
            close()
        walk('portal','exit','london-city')
        assert ev("FarmLondon.here()")==k
    room('ankles')
    money=lambda:ev('state.farm?.coins??1000')
    before=money()
    walk('look','bar')
    choose('round')
    choose('pour-0')
    if os.getenv('MILE_SHOTS'):
        p.screenshot(path=os.environ['MILE_SHOTS']+'/cheers.png')
    assert money()<before
    choose('cheers-1')
    assert '8.17' in p.locator('#modal').inner_text()
    choose('natter')
    choose('marysham')
    close()
    for i in [2,3]:
        walk('person','past:mile-ankles-'+str(i))
        choose('backchat')
        choose('again')
        choose('marysham')
        close()
    walk('look','snug')
    choose('call')
    assert ev("FarmLife.get('maryshamFound')")
    close()
    walk('look','bar')
    before=money()
    choose('order')
    assert money()==before-5 and ev("state.farm.pantry.at(-1)==='Two pies'")
    # The free option still lets a visitor join in and make a toast.
    walk('look','bar')
    choose('round')
    before=money()
    p.get_by_role('button',name='Tap water · Free',exact=True).tap()
    step()
    choose('cheers-2')
    assert 'Wickershams' in p.locator('#modal').inner_text()
    assert money()==before
    close()
    for k,o,seq,event in [
        ('pub','darts',['dart-0','dart-2'],'darts'),
        ('city','organ',['key-0','key-1','key-2','key-1'],'choir'),
        ('bridge','lever',['next']*4,'bridge'),
        ('wick','clock',['wind','wind','reverse'],'clock')
    ]:
        room(k)
        walk('look',o)
        for c in seq:choose(c)
        assert ev("k=>FarmLife.get('discoveries').includes('mile-'+k)",event)
        close()
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as b:run(b)
    print('PASS 12 interiors, all furniture, people, exits, snug, pies, darts, pipes, bridge and clock')
