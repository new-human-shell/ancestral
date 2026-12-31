"""A seat by the window. Exercise encounter memory using actual walks and the farm clock."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

def run(browser):
    p,errors=farm.household(browser,9,0)
    p.set_default_timeout(3000)

    def date(value):
        farm.preview_date(p,value)
    def goto(name):
        farm.walk(p,'portal',name,'town' if name=='exit' else name,26000)
    def view():
        return p.locator('#modal').inner_text()
    def meet(name,expect=''):
        assert 'walk:'+name in farm.actors(p),farm.actors(p)
        farm.walk(p,'person','walk:'+name,'modal',22000)
        screen_name=farm.actors(p)['walk:'+name]['label']
        assert screen_name in view() and expect in view(),(screen_name,expect,view())
        assert not errors,errors
    def choose(key):
        farm.click(p,'[data-choice="'+key+'"]')
        assert not errors,errors
    def close():
        farm.click(p,'#modal .close')

    # At every shift the two restaurants have separate customers and enough room.
    assert p.evaluate("""() => {
      const cafe=FarmTown.make('panera').seats.length, diner=FarmTown.make('ihop').seats.length;
      for (let dayOfWeek=0;dayOfWeek<7;dayOfWeek++) for(let minutes=0;minutes<1440;minutes+=30){
        const t={dayOfWeek,minutes};
        const a=FarmDay.locals('panera',t), b=FarmDay.locals('ihop',t);
        if(a.length>cafe||b.length>diner||a.some(x=>b.some(y=>x.id===y.id)))return false;
      }
      return true;
    }""")
    goto('town')
    goto('panera')
    meet('Jo','There’s an outlet')
    choose('table')
    choose('listen')
    choose('seat')
    choose('hear')
    assert 'piano' in view()
    close()
    meet('Bea','paper')
    choose('boat')
    close()
    meet('Tess','Angela')
    choose('dots')
    close()
    goto('exit')
    goto('school')
    meet('Ms. Rose','finger painting')
    choose('paper')
    assert 'blue rug' in view()
    close()
    meet('Pip','tallest tower')
    choose('train')
    close()
    meet('Daisy','all the way to the ocean')
    choose('ticket')
    close()
    p.evaluate("FarmLife.open('draw')")
    choose('lulu')
    p.fill('[aria-label=Caption]','<i>Bunny</i>')
    choose('pin')
    close()
    p.evaluate("FarmLife.set('words',['抱抱'])")
    meet('Ms. Rose','<i>Bunny</i>')
    reveal(p,p.locator('[data-choice=word]'))
    assert '抱抱' in view() and not p.locator('.little-life i').count()
    reveal(p,p.locator('[data-choice=hang]'))
    choose('hang')
    close()
    meet('Pip','<i>Bunny</i>')
    choose('ride')
    close()
    goto('exit')
    farm.preview(p,750)
    meet('Kit','napkin')
    close()
    goto('panera')
    meet('Cal','Did it work this time?')
    assert 'Hudson' in view()
    choose('ask')
    close()
    meet('Jo')
    choose('pots')
    close()
    meet('Cal')
    choose('chalk')
    close()
    meet('Jo','slate')
    close()
    meet('Tess','Kit')
    close()
    goto('exit')
    meet('Finn','board')
    close()
    goto('ihop')
    meet('Bea','fridge')
    close()
    meet('Chef','High five')
    choose('five')
    close()
    goto('exit')
    farm.preview(p,960)
    goto('panera')
    meet('Sid','novel')
    choose('cake')
    close()
    farm.preview(p,1320)
    assert set(farm.actors(p))=={'walk:Jo','walk:cafe-bread','walk:cafe-pastry'}
    goto('exit')
    goto('ihop')
    meet('Sid','changed')
    choose('page')
    assert 'candles' in view()
    close()
    goto('exit')
    farm.preview(p,540)
    meet('Olive','cake')
    choose('share')
    close()
    goto('panera')
    date('2026-12-29')
    meet('Tuesday regular','Isha')
    choose('folder')
    choose('flips')
    assert 'Heads then tails' in view()
    close()
    meet('Tuesday regular')
    choose('save')
    close()
    date('2027-01-05')
    meet('Tuesday regular','Thank you for saving it.')
    choose('wait')
    close()
    p.reload()
    p.clock.run_for(300)
    assert p.evaluate("FarmLife.get('regulars').twoCups")
    assert p.evaluate("FarmLife.get('discoveries').includes('neighbor-paper')")
    assert p.evaluate("!FarmRegulars.meet({id:'member',person:{name:'Jo'}},'panera',FarmDay.time())")
    assert not errors,errors
    p.close()

    p,errors=farm.household(browser,10,0)
    p.evaluate("""() => {state.profile={id:'guest',name:'Visitor'}; state.members=[]; Homestead.open()}""")
    farm.click(p,'#farm-clock')
    farm.click(p,'#farm-visit')
    assert farm.data(p)['visiting']
    farm.preview(p,750)
    goto('town')
    goto('ihop')
    meet('Chef')
    assert not p.locator('[data-choice=order]').count()
    choose('five')
    close()
    assert p.evaluate("FarmLife.get('regulars').five===1")
    assert not errors,errors
    p.close()

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(b)
    b.close()
print('PASS regulars at Panera, IHOP, school, street, repeat meetings and guest limits')
