"""From an Edmonton shortcut to a graduate office, with actual canvases and walking."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,10,0)
    p.set_default_timeout(3500)
    def check():
        assert not errors,errors
        if p.locator('.little-life').count():
            assert p.locator('.little-life').evaluate('n=>n.scrollWidth<=n.clientWidth+2')
    def open_page(id):
        p.evaluate('id=>FarmLife.open(id)',id)
        p.clock.run_for(250)
        check()
    def walk(kind,key,expected='modal'):
        farm.walk(p,kind,key,expected,31000)
        p.clock.run_for(150)
        check()
    def screen():return p.locator('#modal').inner_text()
    def tap(key,selector='data-choice'):
        button=p.locator(f'#modal [{selector}="{key}"]')
        assert button.count()==1,(key,screen())
        reveal(p, button)
        button.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
        rect=button.bounding_box()
        p.touchscreen.tap(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        p.clock.run_for(150)
        check()
    def save():return p.evaluate('FarmCampus.read()')
    def close():farm.click(p,'#modal .close')
    def reload():
        p.reload()
        p.clock.run_for(300)
        check()

    # Walk both speeds. The exposed boundary has four-metre pegs.
    open_page('campus-snow')
    walk('look','shortcut')
    for _ in range(13):tap('left')
    tap('walk')
    p.clock.run_for(2500)
    assert save().get('bent')==40,(screen(),save())
    tap('change')
    tap('center')
    tap('walk')
    p.clock.run_for(2500)
    assert save()['straight']==92
    tap('slate')
    tap('color-1')
    slate=p.locator('#modal .life-pixel')
    r=slate.bounding_box()
    p.mouse.move(r['x']+50,r['y']+44)
    p.mouse.down()
    p.mouse.move(r['x']+105,r['y']+82,steps=10)
    p.mouse.up()
    p.clock.run_for(100)
    def marks():return save()['slates']['glass']['marks']
    assert len(marks())==1 and marks()[0]['color']==1 and len(marks()[0]['points'])>=4,save()
    for key in ['Space','ArrowLeft','ArrowRight','Space']:slate.press(key)
    assert len(marks())==2,save()
    tap('undo')
    assert len(marks())==1
    tap('wipe')
    assert not marks()
    tap('wipe')
    tap('print')
    assert save()['rubbing']['marks']==marks()
    tap('wipe')
    assert save()['rubbing']['marks'] and not marks()
    reload()
    assert save()['rubbing']['marks']
    open_page('campus-snow')
    walk('portal','glass','campus-glass')
    walk('look','light')
    tap('winter')
    tap('summer')
    tap('both')
    for i,(direction,n,nearest,second) in enumerate([('left',4,1,3),('right',3,3,0),('left',5,0,1)]):
        for _ in range(n):tap(direction)
        tap('star-'+str(second))
        assert 'finger' in screen()
        tap('star-'+str(nearest))
        assert 'twice as far' in screen()
        tap('star-'+str(second))
        assert len(save()['stars'])==i+1
        if i<2:tap('next')
    assert 'tide pool' in screen()
    close()
    walk('portal','exit','campus-snow')
    walk('portal','rink','campus-rink')
    walk('look','pucks')
    tap('launch')
    p.clock.run_for(2000)
    assert not save().get('equal') and 'One stops' in screen()
    for _ in range(3):tap('up')
    tap('launch')
    p.clock.run_for(2500)
    assert save()['equal']['angle']==90
    tap('mass')
    tap('launch')
    p.clock.run_for(2500)
    assert save()['heavy']['angle']>90 and save()['glance']
    tap('book')
    tap('winter')
    tap('open')
    assert farm.data(p)['area']=='campus-window'
    question='Who stood <here> & who stayed?'
    walk('look','both')
    p.fill('[aria-label="A question for later"]',question)
    tap('leave')
    assert save()['bridge']==question and question in screen()
    tap('sea')
    walk('look','pool-0')
    for i,n in enumerate([10,5,5,12]):
        for j in range(n):tap(str(j),'data-shell')
        tap('copy')
        if i==3:break
        tap('another')
        for _ in range(66):
            p.clock.run_for(500)
            if p.locator('#modal').is_visible():break
        check()
    tap('meeting')
    walk('look','whiteboard')
    tap('guides')
    tap('guides')
    tap('table')
    assert '7 / 15' in screen() and '10 / 17' in screen()
    tap('sun')
    assert '9 / 12' in screen() and '3 / 10' in screen()
    tap('jing')
    assert save()['jingQuestion'] and 'Jing' in screen() and 'Jing Lin' not in screen()
    tap('counts')
    tap('neither')
    assert save()['discussion']
    tap('thesis')
    tap('four')
    assert 'enough, at this point' in screen()
    p.fill('[aria-label="Thought in the margin"]',question)
    tap('save')
    tap('leave')
    assert farm.data(p)['area']=='campus-tide'
    walk('portal','exit','campus-courtyard')
    walk('portal','class','campus-class')
    walk('look','rub')
    assert 'very cold' in screen()
    close()
    walk('look','trap','campus-dig')
    walk('look','brush')
    for tiles in [[1,2,6,7],[13,14,18,19],[10,11,15,16]]:
        for k in tiles:tap(str(k),'data-square')
        tap('lift')
    assert save()['layers']==3
    tap('next')
    p.fill('[aria-label="Your next instruction"]',question)
    tap('write')
    assert farm.data(p)['area']=='campus-class'
    walk('look','plan')
    assert question in screen()
    tap('read')
    tap('aside')
    assert save()['taught']
    close()
    walk('portal','exit','campus-courtyard')
    walk('portal','office','campus-office')
    walk('look','schedule')
    tap('backside')
    tap('hand')
    close()
    walk('look','pigeon')
    tap('ask')
    close()
    farm.preview_date(p,'2026-12-29')
    walk('look','schedule')
    assert 'brought her paper back' in screen()
    tap('papers')
    assert 'second survey' in screen()
    reload()
    p.evaluate("FarmLessons.use('dissertation',FarmDay.time())")
    assert p.locator('#modal textarea').input_value()==question
    close()
    open_page('campus-notebook')
    tap('summer')
    tap('open')
    walk('portal','exit','campus-office')
    walk('look','drawer')
    assert p.locator('#modal textarea').input_value()==question
    close()
    p.evaluate("FarmLife.start({profile:{id:'ramya',name:'Ramya'}})")
    assert save()=={}
    for width,height in [(320,640),(690,340)]:
        p.set_viewport_size(dict(width=width,height=height))
        for k in ['pucks','shortcut','board','pool-0','brush','drawer','index','both','rink-board','glass-board','light','whiteboard']:
            p.evaluate('k=>FarmCampus.use(k)',k)
            p.clock.run_for(100)
            check()
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(browser)
    browser.close()
print('PASS winter term, air table, chalk, low tide, buried syllabus, drafts and the unfinished thesis')
