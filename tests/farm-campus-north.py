"""Take the real paths through Walker Hall and ride all three Edmonton stops."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,12,5)
    p.set_default_timeout(5000)
    def go(room):
        p.evaluate('id=>FarmLife.open(id)',room)
        p.clock.run_for(100)
        assert farm['data'](p)['area']==room and not errors,(room,errors)
    def walk(key,room='modal'):
        farm['walk'](p,'look' if room=='modal' else 'portal',key,room,20000)
        assert not errors,errors
        if room=='modal':
            assert p.locator('.life-option:visible').count()<=3
    def click(key):
        p.locator('[data-choice="'+key+'"]').tap()
        p.clock.run_for(140)
        assert not errors,errors
    def words():
        return p.locator('#modal').inner_text()
    def shot(key):
        if os.environ.get('NORTH_SHOTS'):
            p.screenshot(path='/tmp/north-'+key+'.png')
    def day(date):
        p.evaluate("value=>FarmDay.previewMoment(Date.parse(value+'T12:05Z')/60000)",date)
        p.clock.run_for(120)
    def close():
        p.locator('#modal .close').tap()
        p.clock.run_for(130)
    def train(to):
        walk('lrt')
        click(to)
        shot('train')
        click('arrive')
        assert farm['data'](p)['area']==to
    day('2008-10-08')
    go('elsewhen')
    walk('boone','boone')
    shot('boone')
    walk('walker','boone-walker')
    shot('hall')
    faces=set()
    for key,name in [('jeff','Jeff'),('rick','Rick'),('vicky','Vicky'),('eric','Eric')]:
        walk(key,'boone-'+key)
        shot('office-'+key)
        walk('desk')
        assert name in words(),words()
        shot(key)
        faces.add(p.locator('.life-portrait').get_attribute('src'))
        for i in ['0','1']:
            click('reply-'+i)
            click('again')
        click('leave')
        p.evaluate("FarmYard.choose('card',true)")
        walk('desk')
        click('exchange')
        assert p.evaluate("k=>FarmLife.get('exchanges').some(c=>c.key===k&&c.face)",key)
        assert name in words() and 'Calls and messages stay in the game.' in words(),words()
        assert p.locator('[data-choice=contacts]').is_visible()
        close()
        p.evaluate("FarmYard.choose('phone',true)")
        walk('shelf')
        assert name in words()
        close()
        walk('exit','boone-walker')
    assert len(faces)==4
    walk('exit','boone')
    walk('garwood','boone-garwood')
    shot('physics')
    walk('prism')
    click('blue')
    close()
    walk('exit','boone')
    walk('pond')
    close()
    walk('exit','elsewhen')

    day('2006-01-25')
    go('edmonton')
    walk('ualberta','ualberta')
    shot('university')
    walk('cab','ualberta-cab')
    shot('cab')
    for key,title in [('math','Mathematical'),('physics','Physics'),('cameron','Cameron'),('coffee','Tim Hortons'),('mitchell','Mitchell')]:
        walk(key)
        assert title in words(),words()
        if key=='coffee':
            click('timbits')
            assert 'paper handle' in words()
        close()
    walk('exit','ualberta')
    train('ualberta-legislature')
    shot('grounds')
    walk('dome')
    close()
    train('ualberta-churchill')
    shot('churchill')
    walk('city')
    close()
    train('ualberta')
    day('2055-07-14')
    shot('summer')
    assert p.evaluate("""()=>{
      const t=FarmDay.time(),w=FarmCampusNorth.weather;
      return w(t).temp>0&&!w(t).frost&&w({...t,month:0}).frost
        &&w({...t,minutes:1200}).dark===false&&w({...t,month:0,minutes:1200}).dark
    }""")
    walk('cab','ualberta-cab')
    walk('exit','ualberta')
    walk('exit','edmonton')
    go('boone-walker')
    walk('jeff','boone-jeff')
    walk('desk')
    assert 'Jeff' in words() and not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('PASS North Campus indoor routes, seasons, LRT round trip, Walker offices, Garwood and Duck Pond')
