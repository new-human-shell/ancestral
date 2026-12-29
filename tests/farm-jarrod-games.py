"""Jarrod’s cartridges, discs, television and sampler in a disposable save."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 30, vacation=True)
    p.context.set_offline(True)
    def choose(key):
        farm['click'](p, '[data-choice='+key+']')
        assert not errors, errors
    def shelf(date):
        p.evaluate('if(modal.open)closeModal()')
        farm['preview_date'](p, date)
        p.evaluate("FarmGame.visitPlace('neighbor-jarrod-up')")
        p.evaluate("FarmJarrodGames.show()")
        return p.locator('[data-choice^=case-]').count()
    def picture():
        return p.evaluate('modal.querySelector(".life-pixel").toDataURL()')
    def room_tv(seconds):
        return p.evaluate("""seconds => {
            const screen=document.createElement('canvas');
            screen.width=48;screen.height=36;
            FarmJarrodGames.screen(screen.getContext('2d'),0,0,48,36,seconds);
            return screen.toDataURL();
        }""",seconds)

    for date,count in [('1991-07-01',0),('1993-10-12',2),('1995-07-30',4),
                       ('1995-08-02',5),('1999-09-22',7),('1999-10-10',8),
                       ('2001-11-25',9),('2001-12-28',10)]:
        assert shelf(date)==count, date
        assert p.locator('[data-choice=case-v]').count()==int(date>='1999-10-01')
    assert p.evaluate("FarmGame.inspect().targets.some(t=>t.id==='jarrod-console')")
    assert p.locator('[data-loaded]').count()==3
    assert room_tv(0)!=room_tv(.5)
    assert p.evaluate("new Set([...modal.querySelectorAll('[data-choice^=case-] canvas')].map(c=>c.toDataURL())).size")==10
    p.evaluate("""() => {
        window.songs=[];
        const play=FarmHomeMusic.play;
        FarmHomeMusic.play=(root,q,opts)=>{
            songs.push([q.label,q.notes.length,q.span*q.unit]);
            return play(root,q,opts);
        };
    }""")
    scenes=set()
    for key in ['chrono','mana','earth','iv','vi','vii','viii','v','ix','x']:
        choose('case-'+key)
        if key=='v':
            assert p.locator('#modal-title').inner_text()=='Final Fantasy V'
            assert p.locator('[data-choice=insert]').inner_text().startswith('Insert disc into PlayStation')
            assert 'Battle at the Big Bridge · YouTube' in p.locator('[data-choice=insert]').inner_text()
        if key in ('iv','vi'):
            assert 'Also known as Final Fantasy '+key.upper() in p.locator('#modal').inner_text()
        choose('insert' if p.locator('[data-choice=insert]').count() else 'watch')
        p.locator('[data-tracks]').select_option('score')
        assert p.locator('.mix-record').is_hidden()
        image=picture()
        scenes.add(image)
        p.clock.run_for(440)
        assert picture()!=image,key
        if key=='chrono':
            assert p.evaluate("songs[0][1]>100 && songs[0][2]>20")
            choose('music')
            assert p.locator('[data-choice=music]').inner_text()=='Play'
            choose('music')
        if key=='mana':
            choose('shelf')
            assert p.locator('[data-choice=case-chrono][data-loaded]').count()==0
            assert p.locator('[data-choice=case-mana][data-loaded]').count()==1
            choose('watch')
        if key=='x':
            choose('eject')
            assert 'back in its case' in p.locator('#modal').inner_text()
            choose('shelf')
            assert p.locator('[data-choice=watch]').count()==0
            assert p.locator('[data-loaded]').count()==2
            choose('case-x')
            choose('insert')
            choose('off')
        else:
            choose('shelf')
    assert len(scenes)==10
    assert room_tv(0)==room_tv(.5)
    assert p.evaluate("new Set(songs.map(a=>a[0])).size")==10
    assert p.evaluate("JSON.parse(localStorage.getItem(FarmLife.keyFor(FarmLife.profile))).jarrodConsoles")=={
        'snes':'vi','ps1':'ix','ps2':'x','input':None}
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS ten sleeves, TV scenes, scores, swapping, ejection and era changes')
