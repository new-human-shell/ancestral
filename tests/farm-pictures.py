"""Come back to the same tile, rediscover it, take a small part of the world along."""
import importlib.util
import os
from pathlib import Path
from ways import journey
from playwright.sync_api import sync_playwright

spec=importlib.util.spec_from_file_location("farm_day",Path(__file__).with_name("farm-day.py"))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

def run(browser):
    # Pick a Monday when Luna stays downstairs with Mei after school.
    p,errors=farm.household(browser,17,30,day=7)
    def click(s):
        assert p.locator(s).count(),(s,p.locator('#modal').inner_text()[:500],errors)
        farm.click(p,s)
        assert not errors,errors
    def press(*args):
        for key in args:click('[data-choice="'+key+'"]')
    def route(k):p.evaluate("k=>FarmLife.open(k)",k);p.clock.run_for(80)
    def close():click('#modal .close')
    def get(k):return p.evaluate("k=>FarmLife.get(k)",k)
    def cast():return farm.actors(p)
    def tick(ms):p.clock.run_for(ms)
    def walk(k):farm.walk(p,'look',k,'modal',28000)
    farm.walk(p,'door','home','rabbit')
    assert cast()['luna']['partner']=='mei',cast()
    tick(6650)
    assert cast()['luna']['lean']<0 and cast()['mei']['lean']>0
    farm.walk(p,'person','luna','modal')
    press('overhear','snap')
    p.fill('[aria-label="Photo caption"]','At her height')
    press('keep')
    assert get('roll')[0]['src'].startswith('data:image/png')
    position=farm.data(p)['player']
    close()
    route('draw');press('lulu','pin');close()
    route('words');press('keep');close()
    route('my-words');press('ramya')
    p.fill('#modal textarea','Just one more word.');press('keep');close()
    route('write-letter')
    p.fill('#modal textarea','A little note for later.');press('fold','seal','visit')
    assert 'time travel luna 28' in p.locator('#modal').inner_text()
    journey(p,'luna 28')
    assert farm.data(p)['viewpoint']=='luna'
    p.evaluate('FarmGame.goHome()')
    # A Saturday away for pancakes must not leak into the 10:47 PM recording.
    farm.preview_date(p,'2027-01-02')
    farm.preview(p,540)
    assert p.evaluate('FarmDay.time().ihopBreakfast')
    walk('baby-monitor');press('inspect')
    assert p.locator('.night-readout strong').inner_text()=='Asleep'
    close()
    farm.preview(p,'')
    # Returning to the present also restores age three. Set a later age for the comparison.
    journey(p,'luna 5')
    farm.walk(p,'portal','stairs','upstairs')
    click('#farm-clock');click('#life-drawer');click('button[data-app=photos]');press('roll','print0','compare')
    assert farm.data(p)['area']=='rabbit'
    assert p.locator('.life-print img').count()==2
    assert p.evaluate("Array.from(document.querySelectorAll('.life-print img')).every(e=>e.naturalWidth===136)")
    assert abs(farm.data(p)['player']['x']-position['x'])<12
    assert 'two-photos' in get('discoveries')
    press('walk')
    journey(p,'luna 15')
    farm.preview(p,960)
    farm.back(p)
    farm.walk(p,'portal','town','town')
    farm.walk(p,'portal','panera','panera')
    assert 'luna' in cast(),cast()
    farm.walk(p,'person','luna','modal')
    press('her-book');close()
    farm.preview(p,1080)
    assert 'luna' not in cast()
    p.evaluate('window.AncestralNative.exportBackup=raw=>window.file=JSON.parse(raw)')
    route('save-world');press('file')
    assert p.locator('.keepsake-row input').count()==5
    p.evaluate("document.querySelectorAll('.keepsake-row input').forEach(el=>el.click())")
    press('export')
    archive=p.evaluate('window.file')
    assert set(archive)=={'ancestralKeepsakes','keptWords','roll','letters','lines','drawings'}
    assert 'house' not in archive['roll'][0] and archive['roll'][0]['printOnly']
    assert 'chat' not in archive
    assert not errors
    p.close()
    p,errors=farm.household(browser,11,0)
    route('draw');press('lulu','lulu','pin');close()
    route('letterbox')
    p.evaluate("a=>{a.roll[0].src='invalid';window.receiveBackup(JSON.stringify(a))}",archive)
    assert not get('letters') and not get('roll')
    p.evaluate("a=>window.receiveBackup(JSON.stringify(a))",archive)
    press('add')
    assert get('letters')[0]['body']=='A little note for later.'
    assert get('told.ramya')==[{'when':'Any time','s':'Just one more word.'}]
    assert len(get('drawings'))==2
    p.evaluate("a=>window.receiveBackup(JSON.stringify(a))",archive)
    assert len(get('drawings'))==2 and len(get('roll'))==1
    route('roll');press('print0')
    assert not p.locator('[data-choice="compare"]').count()
    assert p.locator('#modal img').evaluate('e=>e.naturalWidth==136')
    close()
    route('save-world');press('undo')
    assert len(get('drawings'))==1 and not get('roll')
    for key,too_many in [('keptWords',[str(i) for i in range(41)]),
                         ('lines',[dict(s=str(i),when='In bed',k='mei') for i in range(61)])]:
        p.evaluate("a=>window.receiveBackup(JSON.stringify(a))",{**archive,key:too_many})
        assert not p.locator('[data-choice="add"]').count()
        assert 'Nothing changed' in p.locator('#modal').inner_text()
        assert not get('letters') and not get('roll')
        close()
    p.evaluate("FarmLife.set('keptWords',Array.from({length:40},(_,i)=>String(i)))")
    route('words');press('keep')
    assert len(get('keptWords'))==40
    press('word0','remove')
    assert get('keptWords')[0]=='1' and len(get('keptWords'))==39
    assert not errors,errors
    p.close()
    print('PASS family affection, then/now photography, file selection, importing, deduplication, undo')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        run(browser)
        browser.close()
