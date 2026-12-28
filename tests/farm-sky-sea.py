"""The Upstairs Ocean. Offline touchscreen route plus all eight optional puzzle sets."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,11,0)
    p.context.set_offline(True)
    p.set_default_timeout(3500)

    def body():return p.locator('#modal').inner_text()
    def state():return p.evaluate('FarmSky.state().ocean || {}')
    def area():return farm.data(p)['area']
    def modal():return p.evaluate('modal.open')
    def shot(label):
        if os.environ.get('SKY_SHOTS'):
            p.screenshot(path='/tmp/sky-sea-'+label+'.png')
    def pause(n=110):
        p.clock.run_for(n)
        assert not errors,errors
        if p.locator('#modal[open] .ss,#modal[open] .ss-race').count():
            assert p.locator('#modal .little-life').evaluate('el=>el.scrollWidth<=el.clientWidth+2'),body()
            assert 'undefined' not in body(),body()
    def tap(selector,x=.5,y=.5):
        el=p.locator(selector)
        assert el.count()==1,(selector,body() if modal() else area())
        reveal(p, el)
        el.evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
        r=el.bounding_box()
        p.touchscreen.tap(r['x']+r['width']*x,r['y']+r['height']*y)
        pause()
    def choose(*keys):
        for k in keys:tap(f'#modal [data-choice="{k}"]')
    def helm(k):tap(f'#modal [data-helm="{k}"]')
    def close():farm.click(p,'#modal .close')
    def arrive():
        for _ in range(45):
            if modal():return
            pause(500)
        raise AssertionError((farm.data(p)['near'],area(),errors))
    def walk(k):
        farm.walk(p,'look',k,'modal',24000)
        assert not errors,errors

    # A physical dock, its compass in the corner and the Cup on the chart.
    p.evaluate('()=>{FarmSky.land(0);if(modal.open)closeModal();FarmSky.sail()}')
    pause(240)
    assert area()=='sky-sea' and not modal(),(area(),errors)
    sea=farm.data(p)
    limit=p.evaluate('FarmSky.furthest()')
    assert {q['id'] for q in sea['targets'] if q['id'].startswith('port-')}=={f'port-{j}' for j in range(limit+1)}
    assert sea['exit']['to']=='sky-dock0'
    assert sea['bounds']['h']==432*(limit+1)-64
    assert sea['width']<864 and sea['height']<3456
    shot('launch')
    tap('#farm-canvas',1-21/sea['width'],21/sea['height'])
    assert 'The Umbrella Cup' in body()
    shot('chart')
    tap('#modal .ss-touch',69/224,77/120)
    assert 'four yellow windows' in body().lower()
    choose('back','cup','lesson')
    for _ in range(4):helm('next')
    assert state()['cups']==1 and not state().get('times')
    choose('courses','course0','race')
    shot('race')

    # Pointer, actual timed motion, pause, keyboard steering and trim.
    tap('#modal .ss-race .life-pixel',46/224,55/184)
    pause(260)
    helm('pause')
    assert 'Paused' in body(),body()
    pause(900)
    assert 'Paused' in body()
    p.keyboard.press('p')
    pause()
    p.keyboard.press('ArrowUp')
    p.keyboard.press('f')
    pause()
    assert 'Reefed' in body(),body()
    p.keyboard.press('f')
    p.keyboard.press('n')
    for j in range(1,5):
        if j>1:helm('next')
        for _ in range(70):
            pause(220)
            if not p.locator('[data-helm=next]').count():break
            if p.locator('[data-helm=next]').inner_text()!=f'Aim for {j}':break
        else:raise AssertionError((j,body()))
    record=state()
    assert record['cups']==1 and record['times']['0']>0
    assert 0<len(record['shadow']['path'])<=192
    choose('again')
    helm('next')
    pause(240)
    choose('quit','chart','to-animal','go')
    arrive()
    assert 'windowsill' in body().lower()
    choose('answer','pitch3')
    assert 'again' in body()
    choose('pitch0','pitch2','pitch4','pitch2','friend')
    assert state()['friend']==0
    close()
    walk('shell-0')
    choose('dive')
    pause(200)
    assert area()=='sky-sea' and state()['down']
    shot('underside')
    walk('star-0')
    shot('stars')
    choose('hint','star0','star1','undo','star1','star2','star3','star4','star0','star2','star4')
    assert state()['stars']==1
    close()
    walk('stairs-0')
    choose('rise')
    assert not state()['down']

    # A double exposure, with a deliberately reversed first attempt.
    p.evaluate('FarmSkySea.phone()')
    choose('to-watch','go')
    arrive()
    choose('crew-debbie','lens','hint')
    shot('lens')
    tap('#modal .ss-touch',84/224,72/144)
    choose('glass0','swap','tone','save','gallery','sheet','strip0','negative0','gallery','read')
    shot('debbie')
    assert state()['views']['debbie']==145 and state()['glasses']==1
    close()

    # Unscripted reciprocal arrival must also work, with no start() call.
    farm.back(p)
    assert area()=='sky-dock0'
    door=next(t for t in farm.data(p)['targets'] if t.get('to')=='sky-sea')
    farm.walk(p,'portal',door['id'],'sky-sea',19000)
    pause()
    assert farm.data(p)['exit']['to']=='sky-dock0'

    # Only the main game grants new passages. Open them together here to
    # exercise the independent optional challenges and their native buttons.
    p.evaluate("""()=>{
      FarmSky.update({ports:{0:true,1:true,2:true,3:true,4:true,5:true,6:true,7:true}});
      FarmSky.sail();
    }""")
    pause()
    assert p.evaluate('FarmSky.furthest()')==7
    assert len([q for q in farm.data(p)['targets'] if q['id'].startswith('port-')])==8
    results=p.evaluate("""() => {
      const g=FarmSkySea, crew=FarmSkySeaCabins;
      const click=k=>{
        const b=document.querySelector('#modal [data-choice="'+k+'"]');
        if(!b)throw Error('Missing '+k+' in '+document.querySelector('#modal').innerText);
        b.click();
      };
      const visit=(kind,i)=>{
        const t=g.make().targets.find(t=>t.id===kind+'-'+i);
        if(!t||t.skyPort!=='sea')throw Error('Unreachable '+kind+' '+i);
        g.use(t);
      };
      const actions=[
        'peg1 peg3','jug1 jug3 jug4 jug3 jug1 jug3','cut0 cut1 cut2',
        'turn0 turn1 turn2 turn2','add double double add','over under over over under under over',
        'move02 move01 move21 move02 move10 move12 move02','left left right'
      ];
      for(let i=0;i<8;i++){
        visit('bottle',i);click('open');click('pages');
        if(i){
          visit('animal',i);click('answer');
          for(const key of crew.animals[i].answer)click('pitch'+key);
          click('friend');
        }
        visit('boat',i);click('help');click('hint');
        if(i===0){click('peg3');click('undo');}
        for(const key of actions[i].split(' '))click(key);
        click('thanks');
        visit('shell',i);click('dive');
        if(i){
          visit('star',i);click('hint');
          for(const k of crew.patterns[i])click('star'+k);
        }
        visit('memory',i);click(i%2?'lamp':'flower');
        visit('rail',i);click('rise');
      }
      for(let i=0;i<8;i++){visit('boat',i);click('give');}
      closeModal();g.chart(7);
      return g.summary();
    }""")
    pause()
    for field in ('animals','homes','stars','messages','windows','sent'):
        assert results[field]==8,results

    # Compact portrait, landscape and a reduced-motion finish.
    p.set_viewport_size({'width':320,'height':640})
    pause(300)
    choose('cup','courses','course1','lesson')
    for i in range(1,8):
        if i>1:choose('next','lesson')
        if i==4:
            p.set_viewport_size({'width':812,'height':375})
            pause(280)
        for _ in range(9):
            if not p.locator('[data-helm=next]').count():break
            helm('next')
        assert state()['cups']&(1<<i)
    assert state()['cups']==255
    p.set_viewport_size({'width':390,'height':844})
    p.emulate_media(reduced_motion='reduce')
    pause(300)
    choose('chart','book','end','end0','walk')
    shot('street')
    p.keyboard.press('ArrowLeft')
    pause()
    assert state()['streetSpot']==3
    choose('stops','door0','invite','east','invite','east','invite','east','invite','gap','play')
    assert state()['streetSong']==[0,1,2,3] and not state().get('whales')
    choose('clear','stops','door0','invite','east','east','invite','stops','door5','invite','east','east','invite','gap','play')
    assert state()['whales'] and state()['streetSong']==[0,2,4,6]
    shot('concert')
    choose('walk','last','landing','change','end2','lights')
    saved=state()
    assert saved['ending']==3 and saved['down'] and saved['glasses']==1 and not modal()
    assert p.evaluate('JSON.stringify(FarmSky.state().ocean).length<2500')
    p.reload()
    pause(400)
    assert state()==saved and not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS two seas, eight puzzle sets, a double exposure, an umbrella race and the street band.')

