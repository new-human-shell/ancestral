"""Story-room access is local to the explorer, independent of the historical cast."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

test=runpy.run_path(str(Path(__file__).with_name('farm-nameless-night.py')))
farm=test['farm']
# The labels from the public Space Time directory, and each door's usual fallback.
places={
    'iv-erin':('Erin’s duplex','iv-houses'),
    'iv-lease':('September rental','iv-abrego'),
    'iv-hive':('Beehive Inside','iv-beehive'),
    'iv-bungalow':('Blue bungalow','iv-houses'),
    'iv-room':('Mei’s room Abrego','iv-abrego'),
    'cep-room':('Inside the CEP lab','cep-court')
}


def run(browser):
    regular,errors=farm['household'](browser,12,30)
    regular.context.set_offline(True)
    assert regular.evaluate("!FarmNameless.active && FarmLife.role==='jason'")
    for place,(_,street) in places.items():
        regular.evaluate('id=>FarmPage.open(id)',place)
        regular.clock.run_for(120)
        assert regular.evaluate('FarmGame.inspect().area')==street,place
        assert not regular.evaluate('id=>FarmOverworld.world().byId.has(id)',place),place
    assert not errors,errors
    regular.close()

    p,errors=test['explorer'](browser)
    p.set_default_timeout(4000)
    ev=p.evaluate
    assert ev('FarmNameless.active && FarmSpaceTime.allowed()')
    def check(place):
        p.clock.run_for(200)
        assert not errors,errors
        assert ev('!modal.open && FarmGame.inspect().area')==place,(place,ev('FarmGame.inspect().area'))
    def jump(place):
        assert ev('FarmSpaceTime.open()')
        field=p.locator('#st [type=search]')
        field.fill(places[place][0])
        p.locator('[data-destination="place-'+place+'"]').tap()
        check(place)
    def moment(day,place):
        ev("day=>FarmDay.previewMoment(Date.parse(day+'T12:30Z')/60000)",day)
        check(place)
    def cast():
        return {a['id'] for a in ev('FarmGame.inspect().actors')}

    for place in places:jump(place)
    assert not ev('FarmCep.meeting()') and not cast(),cast()
    moment('2010-05-05','cep-room')
    assert not ev('FarmCep.meeting()') and not cast(),cast()
    moment('2016-05-04','cep-room')
    assert ev('FarmCep.meeting()') and {'past:cep-mei','past:cep-joel','past:cep-john'}<=cast(),cast()
    moment('2017-08-23','cep-room')
    assert not ev('FarmCep.meeting()') and not cast(),cast()
    moment('2018-05-02','cep-room')
    assert 'mei' in ev("FarmCep.roster('cep-court',FarmDay.time())")
    jump('iv-room')
    moment('2017-08-23','iv-room')
    assert 'iv:solomon' in cast(),cast()
    moment('2019-08-23','iv-room')
    assert 'iv:solomon' not in cast() and 'iv:mei' not in cast(),cast()
    jump('iv-erin')
    assert 'iv:erin' not in cast()
    moment('2015-04-20','iv-erin')
    assert 'iv:erin' in cast(),cast()
    assert ev("FarmIV.affection('erin')===0 && !FarmIV.keys().length")
    moment('2015-04-21','iv-erin')
    assert 'iv:erin' not in cast()
    # At the same Abrego entrance the historical lease precedes Mei's room.
    for day,area,door,place in [
        ('2015-09-13','iv-abrego','door','iv-lease'),
        ('2026-05-06','iv-abrego','door','iv-room'),
        ('2026-05-06','iv-houses','duplex','iv-erin'),
        ('2026-05-06','iv-houses','vacancy','iv-bungalow'),
        ('2026-05-06','iv-beehive','bell','iv-hive'),
        ('2026-05-06','cep-court','door','cep-room')
    ]:
        ev('id=>FarmPage.open(id)',area)
        moment(day,area)
        farm['walk'](p,'look',door,place,22000)
        check(place)
    assert ev("""!FarmLife.get('ivHistory') && !FarmIV.keys().length &&
      !FarmTogether.active() && !FarmAccess.allowed() && !FarmFamilyKeys.authorized()""")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as browser:run(browser)
    print('PASS Nameless Space Time and walking access to six interiors, historical casts, ordinary locks')
