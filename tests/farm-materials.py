"""Break real scenery, grow a crop across a trip, and water an indoor pot."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=day['household'](browser,12,5)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev=p.evaluate

    def tick(ms=600):
        p.clock.run_for(ms)
        assert not errors,errors

    def stand(area,x,y,face='up'):
        assert ev("""([map,x,y,face])=>FarmGame.standWhere({
          scene:map?'inside':'outside',map,x,y,face,house:'home',townId:FarmTowns.key
        })""",[area,x,y,face])
        tick(80)

    def choose(tool):
        ev("key=>FarmYard.choose(key)",tool)
        assert ev('FarmYard.selected')==tool

    def swing(tool):
        choose(tool)
        p.keyboard.press('y')
        tick()

    def tap(x,y):
        cam=ev('FarmGame.inspect().camera')
        r=p.locator('#farm-canvas').bounding_box()
        p.touchscreen.tap(r['x']+(x-cam['x'])*r['width']/cam['w'],r['y']+(y-cam['y'])*r['height']/cam['h'])
        tick(750)

    def bag():
        return ev('FarmYard.read()')

    def stage(key):
        return ev("id=>FarmYard.visual({id,resource:'soil'})",key)

    def targets():
        return {t['id']:t for t in ev('FarmGame.inspect().targets')}

    bench='prop:yard:bench:39:182'
    stand('yard',39,193)
    swing('axe')
    assert bag()['damage']=={bench:1} and not bag()['stuff'].get('wood')
    p.reload()
    tick()
    stand('yard',39,193)
    choose('axe')
    assert targets()[bench]['work']==3
    swing('axe')
    assert bag()['damage'][bench]==2
    swing('axe')
    assert bench not in targets() and bag()['stuff']['wood']==3
    assert not ev("FarmGame.inspect().blocks.some(b=>b.yardId==='"+bench+"')")
    stand('yard',119,105)
    swing('pick')
    tick(900)
    assert bag()['stuff']['stone']==1
    stand('garden',177,128)
    choose('pick')
    grave='prop:john-grave'
    assert targets()[grave]['work']==7
    tap(177,95)
    assert bag()['damage'][grave]==1
    # Cross a strength threshold while working on the same headstone.
    ev("FarmLife.set('yard',{...FarmYard.read(),blows:23})")
    for progress in [2,4,6,-1]:
        swing('pick')
        assert bag()['damage'][grave]==progress,bag()
    assert grave not in targets() and bag()['stuff']['stone']==4
    assert ev("[0,24,80].map(blows=>FarmMaterials.strength({blows}))")==[1,2,3]

    assert ev("FarmTowns.all.every(c=>FarmSoils.climate('plot:crossroads@'+c.id+':59:224').soil)")
    assert ev("""()=>{
      const time=(place,crop)=>FarmSoils.season('plot:crossroads@'+place+':59:224',crop).seconds;
      return time('changchun','corn')<time('santabarbara','corn')&&
        time('changchun','strawberry')>time('santabarbara','strawberry')&&
        time('saltlake','millet')<time('saltlake','rice');
    }""")
    ev("FarmLife.set('yard',{...FarmYard.read(),energy:12})")
    ev("FarmYard.addSeeds(18)")
    stand('changchun-city',113,215,'down')
    plot='plot:changchun-city:113:225'
    swing('hoe')
    assert bag()['plots'][plot]=={'tilled':True}
    choose('pick')
    # The Yalu crossing must leave the three eastern beds accessible.
    assert {f'plot:changchun-city:{x}:225' for x in (269,288,307)} <= targets().keys()
    swing('pick')
    assert bag()['plots'][plot]=={'cleared':True}
    swing('hoe')
    choose('seeds')
    tap(113,218)
    assert p.locator('.yard-varieties button').count()==18
    corn=p.locator('[data-choice=corn]')
    assert 'Thrives · 30s' in corn.inner_text()
    corn.tap()
    tick()
    assert stage(plot)==dict(crop='corn',stage='seed',watered=True)
    stand('rabbit',21,121)
    pot='plot:rabbit:21:110'
    swing('seeds')
    assert not stage(pot)['watered']
    p.clock.fast_forward(62000)
    tick()
    assert stage(plot)['stage']=='ripe' and stage(pot)['stage']=='seed'
    assert bag()['water']==5
    swing('can')
    assert stage(pot)['watered'] and bag()['water']==4
    stand('changchun-city',113,215,'down')
    swing('sickle')
    assert bag()['stuff']['corn']==1 and bag()['plots'][plot]=={'tilled':True}
    # Identical coordinates in different hub maps have distinct plot IDs.
    for city in ['pyongyang','saltlake']:
        ev("FarmLife.set('yard',{...FarmYard.read(),energy:12,sowing:'rice'})")
        choose('pick')
        ev("id=>FarmTowns.walk(id)",city)
        tick(80)
        spot=next(t for t in targets().values() if t.get('resource')=='turf')
        assert spot['id'].startswith('plot:crossroads@'+city+':')
        stand('crossroads',spot['x'],spot['y']+11)
        swing('pick')
        swing('hoe')
        swing('seeds')
        if city=='pyongyang':
            north=spot['id']
            assert stage(north)['watered'] and stage(north)['crop']=='rice'
            assert ev("id=>FarmSoils.season(id,'rice').fit",north)==1
            ev("FarmYard.addSeeds(18)")
        else:
            assert stage(north)['watered'] and not stage(spot['id'])['watered']
            swing('can')
            assert stage(spot['id'])['watered'] and bag()['water']==3
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS scenery, persistent hits, strength, city turf, seed picker, travel, pots and harvest')
