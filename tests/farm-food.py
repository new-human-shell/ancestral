"""Three Food counters. Take tea out, sit down with it and check the till."""
from pathlib import Path
import os,runpy
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(b):
    p,errors=farm['household'](b,10,30,vacation=True)
    p.set_default_timeout(3500)
    p.context.set_offline(True)
    def walk(id,expected='modal',kind='portal'):
        farm['walk'](p,kind,id,expected,35000)
        assert not errors,errors
    def snap(name):
        if os.getenv('SNAPS'):p.screenshot(path=os.getenv('SNAPS')+'/food-'+name+'.png')
    def tap(id):
        p.locator('[data-choice='+id+']').tap()
        p.clock.run_for(140)
        assert not errors,errors
    def route(city,target):
        return p.evaluate("""([city,target])=>{
          FarmTowns.guide(city,target);
          const {targets,area}=FarmGame.inspect();
          return FarmTowns.waypoint(targets,area)?.id;
        }""",[city,target])
    def bag():return p.evaluate('[state.farm?.coins,state.farm?.pantry]')
    p.evaluate("if(modal.open)closeModal();FarmGame.visitParents()")
    walk('side-street','neighbor-street')
    assert route('wilmington','food-star')=='food'
    walk('food','food-row')
    assert route('wilmington','food-star')=='food-star'
    snap('row')
    for i,key in enumerate(['food-star','food-fries','food-crown']):
        walk(key,key)
        snap(key)
        assert p.evaluate('FarmTowns.key')=='wilmington'
        walk('counter',kind='look')
        snap('menu'+str(i))
        menu=p.locator('#modal').inner_text()
        assert 'sweet tea' in menu.lower(),menu
        if i==0:
            assert 'six dollar burger · $4' in menu.lower() and 'apologize' in menu.lower(),menu
            tap('tea');tap('again');tap('burger');tap('done')
            assert bag()==[995,['Sweet tea','Six Dollar Burger']],bag()
            walk('booth-39',kind='look');tap('taste-0');tap('done')
            assert bag()==[995,['Sweet tea']],bag()
        else:
            assert ('pickle melt' if i==1 else 'flame burger') in menu.lower()
            tap('done')
        walk('exit','food-row')
    walk('patio-429',kind='look');tap('taste-0');tap('done')
    assert bag()==[995,[]],bag()
    walk('exit','neighbor-street')
    p.evaluate("FarmTowns.walk('austin');FarmGame.visitPlace('town')")
    assert route('austin','cowboys')=='cowboys'
    walk('cowboys','cowboys');snap('gym')
    walk('exit','town');snap('gym-out')
    assert p.evaluate('FarmTowns.key')=='austin'
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS three diners, tea, $4 burger, booth, picnic table, return walk and gym entrance')
