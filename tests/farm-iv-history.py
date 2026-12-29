"""IV dates, affection, physical keys and a complete rainy-night move."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def check(browser):
    p, errors = farm['household'](browser, 12, 30)

    def visit(day, area=None):
        p.evaluate("""([day,area])=>{
          FarmDay.previewMoment(Date.parse(day+'T12:30Z')/60000);
          if(area)FarmLife.open('iv-'+area)
        }""",[day, area])
        p.clock.run_for(160)
        assert not errors, errors

    def here():
        return farm['data'](p)['area']

    def walk(key,dest='modal',kind='look'):
        farm['walk'](p,kind,key,dest,15000)
        assert not errors, errors

    def click(key):
        farm['click'](p,'[data-choice="'+key+'"]')
        assert not errors, errors

    def close():
        farm['click'](p,'#modal .close')

    def story():
        return p.locator('#modal-content').inner_text()

    def keys():
        return p.evaluate('FarmIV.keys()')

    visit('2015-04-20','houses')
    assert 'Erin' in keys()[0]
    walk('duplex','iv-erin')
    walk('iv:erin',kind='person')
    click('hand')
    assert 'takes your hand' in story()
    close()
    visit('2015-04-21')
    assert here()=='iv-houses' and not keys()
    walk('iv:erin',kind='person')
    click('hug')
    assert 'No, thank you' in story()
    close()
    assert p.evaluate("FarmIV.actor('erin').appearance.hairColor")== '#306fd3'
    # Compare the exact boundaries without resetting the phone clock.
    dates=p.evaluate("""()=>{
      const ages=['2015-05-01','2015-07-01','2015-09-09','2015-09-10','2015-09-11','2016-02-21','2016-02-22','2017-08-22'];
      return ages.map(date=>{
        const [year,month,day]=date.split('-').map(Number);
        const t={year,month:month-1,day,minutes:780};
        return ['michelle','breezy','bagel','avery','debbie'].map(k=>FarmIV.where(k,t)?FarmIV.affection(k,t):null);
      });
    }""")
    assert dates == [[None,2,None,None,None],[None]*5,[0,None,None,None,None],
                     [2,2,None,None,None],[2,2,1,None,None],[None,2,1,None,None],
                     [None,2,1,2,1],[None]*5], dates

    visit('2015-09-12','abrego')
    assert keys()==['Abrego Road']
    assert p.evaluate('FarmIV.storm()')
    assert set(farm['actors'](p)) >= {'iv:breezy','iv:michelle','iv:bagel'}
    walk('door','iv-lease')
    walk('iv-thread')
    assert 'Indian Provokers' in story()
    close()
    p.evaluate("FarmLife.open('phone')")
    farm['click'](p,'[data-app="messages"]')
    click('iv-chat')
    assert 'Indian Provokers' in story()
    click('sleep')
    click('food')
    assert here()=='iv-abrego' and not keys()
    assert 'kicked out' in story()
    click('houses')
    walk('office')
    click('inspect')
    assert here()=='iv-bungalow'
    walk('drawer')
    click('beehive')
    walk('bell')
    click('ring')
    click('once')
    click('retry')
    click('twice')
    assert here()=='iv-hive' and keys()==['The Beehive']
    click('unpack')
    assert 'Blankets and cocoa' in story()
    close()
    visit('2015-09-09','lease')
    assert here()=='iv-lease' and keys()==['Abrego Road']
    visit('2015-09-12')
    assert here()=='iv-abrego' and keys()==['The Beehive']
    visit('2015-10-01','beehive')
    walk('bell-note')
    assert 'Unlock the upstairs apartment' in story()
    close()
    walk('bell','iv-hive')
    assert here()=='iv-hive'
    for date,action in [('18','own'),('20','east'),('21','catch')]:
        visit('2017-08-'+date,'houses')
        walk('iv-date')
        click(action)
        close()
        if action=='east':
            walk('west')
            assert 'colander' in story()
            close()
    visit('2017-11-11','hive')
    assert here()=='iv-hive'
    visit('2017-11-12')
    assert here()=='iv-beehive' and not keys()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        check(pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')))
    print('IV date boundaries, affection, apartment hunt, key ring and eclipse weekend passed')
