"""Plant from the belt in the actual Wilmington planter and on newly tilled ground."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=day['household'](browser,12,0,vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(6000)
    ev=p.evaluate

    def advance(ms=700):
        p.clock.run_for(ms)
        assert not errors,errors

    def tap(selector):
        p.locator(selector).tap()
        advance(90)

    def use(key):
        tap('[data-tool="'+key+'"]')
        assert ev('FarmYard.selected')==key
        tap('#farm-telephone')
        advance()

    def snap(name):
        if os.getenv('PLANT_SHOTS'):
            p.screenshot(path='/tmp/plant-'+name+'.png')

    def stand(x,y,face='up',area='parents-yard'):
        assert ev("""([x,y,face,map])=>FarmGame.standWhere({
            scene:map?'inside':'outside',house:map==='yard'?'home':window.parentsHouse,map,x,y,face
        })""",[x,y,face,area])
        advance(100)
        a=day['data'](p)
        assert (a['player']['x'],a['player']['y'])==(x,y),a['player']

    def bag():
        return ev("FarmLife.get('yard')")

    def crop(key):
        return ev("id=>FarmYard.visual({resource:'soil',id})",key)

    ev("""() => {
        const local=FarmClimate.local;
        FarmClimate.local=(city,t)=>({...local(city,t),kind:'clear'});
        FarmGame.visitParents('driveway');
        window.parentsHouse=FarmGame.inspect().houseId;
        FarmYard.addSeeds(84);
        FarmLife.set('yard',{...FarmLife.get('yard'),water:4});
    }""")
    advance()
    rotation='carrot wild sunflower bean pumpkin turnip tomato corn soybean rice wheat strawberry pepper pea millet cucumber cabbage potato'.split()
    assert ev('FarmYard.seedPacket(18,0).kinds')==rotation
    assert bag()['seedKinds']=={kind:5 if i<12 else 4 for i,kind in enumerate(rotation)}
    assert ev('FarmYard.seedPacket(12,12).kinds')==rotation[12:]+rotation[:6]
    # Position and inventory from the back lawn screenshot.
    raised='plot:parents-yard:521:60'
    stand(523,62)
    snap('before')
    use('seeds')
    assert not ev('modal.open')
    assert bag()['stuff']['seeds']==83 and bag()['seedKinds']['carrot']==4,bag()
    assert crop(raised)==dict(stage='seed',crop='carrot',watered=True)
    wet=bag()['plots'][raised]['wet']
    snap('sown')
    p.keyboard.press('y')
    advance()
    assert bag()['stuff']['seeds']==83
    stand(513,70)
    use('can')
    assert bag()['plots'][raised]['wet']==wet and bag()['water']==4,bag()
    p.clock.fast_forward(16000)
    advance(1050)
    assert crop(raised)['stage']=='sprout'
    snap('sprout')
    p.clock.fast_forward(46000)
    advance(1050)
    assert crop(raised)['stage']=='ripe'
    snap('ripe')
    use('sickle')
    assert crop(raised)['stage']=='bare' and bag()['stuff']['carrot']==1
    stand(557,57)
    use('can')
    assert bag()['water']==5

    # Sow into fresh ground with two ordinary Y presses, no picker.
    ground='plot:parents-yard:521:107'
    stand(521,117)
    use('hoe')
    assert bag()['plots'][ground]['tilled'],bag()
    use('seeds')
    assert crop(ground)['watered']
    before=bag()
    # A later shower doesn't reset the outdoor growth clock or spend supplies.
    ev("FarmClimate.local=()=>({kind:'rain'})")
    advance(1400)
    assert bag()['plots'][ground]['wet']==before['plots'][ground]['wet']
    assert bag()['water']==before['water'] and bag()['energy']==before['energy']
    stand(539,65)
    use('seeds')
    assert crop('plot:parents-yard:539:60')['watered']
    assert bag()['stuff']['seeds']==81
    stand(571,99,'down')
    snap('rain')

    # The belt skips stored tools. A different bin can retrieve them.
    stand(618,75)
    tap('#farm-action')
    tap('[data-move-tool=seeds]')
    assert p.locator('[data-tool=seeds]').is_hidden()
    assert ev('FarmYard.selected')=='phone'
    snap('bin')
    tap('[data-choice=done]')
    for i in range(12):
        tap('#farm-zr')
        assert ev('FarmYard.selected')!='seeds'
    ev('FarmGame.lane()')
    box=next(
        t for t in day['data'](p)['targets'] if t.get('resource')=='bin')
    stand(box['x'],box['y']+9,area=None)
    tap('#farm-action')
    tap('[data-move-tool=seeds]')
    assert p.locator('[data-tool=seeds]').is_visible()
    tap('[data-choice=done]')
    stand(10,231,area=None)
    use('hoe')
    use('seeds')
    assert crop('plot:outside:10:220')['watered']
    stand(29,193,area=None)
    use('seeds')
    assert crop('soil:29:181')==dict(stage='seed',crop='carrot',watered=True)
    assert bag()['stuff']['seeds']==79
    snap('lane')
    # Cutting, sowing, weather and tilling must survive actual reload.
    p.set_default_navigation_timeout(120000)
    p.reload()
    advance(450)
    assert crop(ground)['watered'] and bag()['stuff']['seeds']==79 and bag()['stuff']['carrot']==1
    # Austin has its own garden. A dry save from an older release starts
    # growing for free, including while paired. Pots and dry basins stay dry.
    ev("""() => {
        FarmClimate.local=()=>({kind:'clear'});
        FarmGame.goHome();
    }""")
    stand(38,140,area='yard')
    use('hoe')
    use('seeds')
    home='plot:yard:38:130'
    assert crop(home)['watered']
    snap('home')
    before=bag()
    packet=ev("""home => {
        const q=FarmYard.read();
        q.plots[home]={crop:'carrot'};
        q.plots['soil:29:181']={crop:'carrot'};
        q.plots['plot:rabbit:21:110']={crop:'pepper'};
        q.plots['plot:crossroads@saltlake:25:86']={crop:'millet'};
        FarmLife.set('yard',q);
        FarmTogether.worldId=()=> 'test-room';
        FarmTogether.flush=()=>{};
        FarmYard.rain(FarmDay.time());
        FarmYard.rain(FarmDay.time());
        return FarmSharedYard.request({id:'test-room'});
    }""",home)
    assert crop(home)['watered'] and crop('soil:29:181')['watered']
    assert not crop('plot:rabbit:21:110')['watered']
    assert not crop('plot:crossroads@saltlake:25:86')['watered']
    assert list(packet['seed'])==['soil:29:181'],packet
    [op]=packet['ops']
    assert op[1]=='soil:29:181' and op[3]=='water'
    # Another household watered first. This free shower gets no refund.
    ev("""tag=>FarmSharedYard.receive({id:'test-room'},
        {rev:1,joined:true,now:Date.now(),plots:{},ack:[[tag,false]]})""",op[0])
    assert bag()['water']==before['water'] and bag()['energy']==before['energy']
    assert crop(home)['watered']
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS 18 seeds, raised beds, hoe, Y, automatic watering, legacy beds, harvest, storage and reload')
