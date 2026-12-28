"""Walk Isla Vista on a phone, including both ends of the Abrego tenancy."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def module(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(name+'.py'))
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


farm = module('farm-day')
other = module('farm-elsewhere')
other.AREAS = ['iv-'+suffix for suffix in 'street plaza abrego room beehive coast labyrinth houses erin lease hive bungalow'.split()]


def test(browser):
    p, errors = farm.household(browser, 12, 5)

    def visit(when, area):
        p.evaluate("""([when,id])=>{
            FarmDay.previewMoment(Date.parse(when+'Z')/60000);
            FarmLife.open('iv-'+id);
        }""",[when, area])
        p.clock.run_for(200)
        assert not errors, errors
        assert farm.data(p)['area'] == 'iv-'+area, farm.data(p)['area']

    def walk(key, dest='modal'):
        farm.walk(p,'look' if dest=='modal' or key=='door' else 'portal',key,dest,30000)
        assert not errors, errors

    def close():
        farm.click(p, '#modal .close')

    def choose(key):
        farm.click(p, '[data-choice="'+key+'"]')
        assert not errors, errors

    def body():
        return p.locator('#modal-content').inner_text()

    visit('2017-09-21T15:25','street')
    other.check_maps(p)
    walk('abrego','iv-abrego')
    walk('door','iv-room')
    assert set(farm.actors(p)) >= {'iv:mei','iv:solomon'}
    walk('books')
    assert p.locator('[data-choice="Burn Math Class"]').count()
    close()
    farm.walk(p,'person','iv:solomon','modal')
    choose('pencil')
    assert 'orange paw' in body().lower(), body()
    close()
    walk('exit','iv-abrego')
    walk('exit','iv-street')
    walk('coast','iv-coast')
    walk('lagoon','iv-labyrinth')
    walk('center')
    assert 'river stones' in body()
    close()
    visit('2016-07-31T10:05','abrego')
    walk('door')
    assert 'August 2016' in body()
    close()
    visit('2016-08-01T10:05','abrego')
    walk('door','iv-room')
    assert 'iv:solomon' not in farm.actors(p)
    walk('books')
    assert not p.locator('[data-choice="Burn Math Class"]').count()
    close()
    # Turning the page of the calendar can't leave a visitor inside an
    # apartment now occupied by someone else. A direct jump is guarded too.
    p.evaluate("FarmDay.previewMoment(Date.UTC(2018,0,1,15,25)/60000)")
    p.clock.run_for(300)
    assert farm.data(p)['area']=='iv-abrego'
    p.evaluate("FarmLife.open('iv-room')")
    p.clock.run_for(200)
    assert farm.data(p)['area']=='iv-abrego'
    assert not {'iv:mei','iv:solomon'}.intersection(farm.actors(p))

    # A visit on a Wednesday morning should put the player in sight of the line.
    visit('2016-05-04T09:15','plaza')
    assert farm.data(p)['area']=='iv-plaza'
    assert abs(farm.actors(p)['iv:bagel']['x']-farm.data(p)['player']['x']) < 92
    walk('cafe')
    choose('bagel')
    assert 'free bagel' in body()
    choose('free')
    choose('warrior')
    assert 'NEVER' in body()
    choose('jason')
    assert 'don’t know' in body()
    close()
    visit('2015-11-20T19:15','beehive')
    assert set(farm.actors(p)) >= {'iv:'+key for key in ['bagel','helen','breezy','michelle','lauren']}
    visit('2016-09-24T00:15','beehive')
    actors = farm.actors(p)
    assert 'iv:michelle' not in actors
    assert set(actors) >= {'iv:'+key for key in ['bagel','helen','breezy','avery','debbie','mei']}
    p.clock.run_for(4000)
    assert actors['iv:avery']['x'] != farm.actors(p)['iv:avery']['x']
    visit('2016-05-04T21:00','labyrinth')
    assert 'iv:bagel' in farm.actors(p)
    assert 'bagel' not in p.evaluate("FarmIV.roster('iv-beehive')")
    farm.walk(p,'person','iv:bagel','modal',41000)
    assert '気持ち' in body() and 'moon' in body(),body()
    choose('in-step')
    choose('song')
    assert 'Vampillia' in body()
    close()
    visit('2018-01-01T10:05','abrego')
    walk('door')
    assert '2017' in body()
    close()
    assert p.evaluate("FarmIV.roster('iv-plaza').length+FarmIV.roster('iv-beehive').length")==0
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        test(pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')))
    print('IV routes, labyrinth, Bagel, Beehive, Mei & Solomon passed')
