"""Tap real doors, read the posted notes, and enter from the mat with A."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name("farm-day.py")))

def check(browser):
    p,errors=farm['household'](browser,14,0)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev=p.evaluate
    p.emulate_media(reduced_motion='reduce')

    def tick(ms=160):
        p.clock.run_for(ms)
        assert not errors,errors

    def tap(x,y):
        cam=ev('FarmGame.inspect().camera')
        box=p.locator('#farm-canvas').bounding_box()
        u,v=(x-cam['x'])/cam['w'],(y-cam['y'])/cam['h']
        assert 0<u<1 and 0<v<1,(x,y,cam)
        p.touchscreen.tap(box['x']+u*box['width'],box['y']+v*box['height'])
        tick(1250)

    def doorstep(area,door,inside,dy,note,choice):
        target=ev("""([area,id])=>{
          const t=FarmElsewhere.make(area,FarmDay.time()).targets.find(t=>t.id===id);
          FarmGame.standWhere({scene:'inside',map:area,x:t.x,y:t.y+12,face:'up'});
          return {x:t.x,y:t.y};
        }""",[area,door])
        tick()
        if os.getenv('SNAPS'):
            p.screenshot(path=os.path.join(os.environ['SNAPS'],'porch-'+area+'.png'))
        assert ev("FarmGame.inspect().near?.id")==door,(area,ev('FarmGame.inspect().near'))
        assert p.locator('#farm-action').get_attribute('aria-label').startswith('Enter')
        p.tap('#farm-action')
        tick()
        assert ev("[FarmGame.inspect().area,modal.open]")==[inside,False],area
        farm['back'](p)
        assert ev('FarmGame.inspect().area')==area
        tap(*note)
        assert ev('modal.open') and p.locator('[data-choice='+choice+']').count(),(area,ev('modal.innerText'))
        ev('closeModal()')
        tick()
        tap(target['x'],target['y']-dy)
        assert ev("[FarmGame.inspect().area,modal.open]")==[inside,False],area

    doorstep('jing-landing','bell','jing-flat',44,(247,82),'enter')
    # The tiny painted bottom step also rings the bell.
    farm['back'](p)
    tap(202,129)
    assert ev("FarmGame.inspect().area==='jing-flat'&&!modal.open")
    ev("FarmGame.standWhere({scene:'inside',map:'jing-flat',x:171,y:146,face:'right'})")
    tick()
    assert ev("FarmGame.inspect().near.id==='past:jing'")
    p.tap('#farm-action')
    tick()
    assert ev("modal.open&&FarmGame.inspect().player.face==='left'&&FarmGame.inspect().near.face==='right'")
    ev("closeModal()")
    # Each of the forty residents has an independent, adjacent notice.
    assert ev("""()=>FarmFlatLife.groups.flatMap((ids,n)=>{
        const {targets}=FarmElsewhere.make('flat-court'+n,FarmDay.time());
        return ids.filter(id=>{
          const door=targets.find(t=>t.id==='door-'+id),paper=targets.find(t=>t.id==='note-'+id);
          return door.enter&&door.to==='flat-'+id&&door.hitbox.x+door.hitbox.w<=paper.hitbox.x;
        });
    }).length""")==40
    xy=ev("FarmFlatStreet.xy('debbie')")
    before=ev('FarmDay.time().minutes')
    doorstep('flat-court0','door-debbie','flat-debbie',38,(xy['x']+26,xy['y']-18),'enter')
    assert ev("FarmFlatLife.inside('debbie')&&FarmFlatLife.memo('debbie').times===2")
    assert ev('FarmDay.time().minutes')==before
    doorstep('nocturne-landing','roof','nocturne-eaves',39,(356,214),'stairs')
    farm['preview_date'](p,'2016-05-01')
    doorstep('iv-beehive','bell','iv-hive',29,(249,110),'hive')
    farm['preview_date'](p,'2018-02-02')
    assert ev("FarmGame.inspect().area==='iv-beehive'")
    # After the lease ends, the same threshold opens the notice.
    tap(213,149)
    assert ev("modal.open&&FarmGame.inspect().area==='iv-beehive'")
    assert not p.locator('[data-choice=hive]').count()
    ev("closeModal();FarmGame.visitParents()")
    ev("""()=>{
      const s=FarmGame.inspect(),t=s.targets.find(t=>t.id==='stairs');
      FarmGame.standWhere({scene:'inside',house:s.houseId,map:s.area,x:t.x,y:t.y+7,face:'up'});
    }""")
    tick()
    assert 'Upstairs' in p.locator('.farm-prompt').inner_text()
    p.tap('#farm-action')
    tick()
    assert ev("FarmGame.inspect().area==='parents-up'")
    assert not errors, errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            check(browser)
    print('PASS Tap and A, visiting notes, 40 separate apartments, invited hours and locked Beehive')
