"""Walkable Wrightsville, movie tickets and the lunch table on Jason's calendar."""
import importlib.util
import os
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('farm_day', here / 'farm-day.py')
day = importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)

# Give the disposable copy access to routing and the actual actor loop.
probe = """return {outingProbe(id,seconds){
    let linked=false;
    const pair=actors.filter(a=>a.person.wilmOuting);
    for(let j=0;j<seconds*20;j++){
        clock+=.05;updateActors(.05);
        if(pair.some(a=>a.linked))linked=true;
    }
    if(id){
        const o=targets().find(t=>t.id===id);
        if(!o)throw Error('Missing '+id+' in '+area);
        if(!reachable(player,o)){
            const end=pathTo(o,o).at(-1);
            if(!end)throw Error('No route to '+id);
            Object.assign(player,end);
        }
        if(!reachable(player,o))throw Error('Out of reach '+id);
        interact(o);
    }
    paint();
    return {linked,area,date:FarmWilmingtonOutings.date(time),car:FarmWilmingtonCars.location(time),
      playing:FarmTilt.state(time).playing,after:FarmTilt.state(time).after,
      people:Object.fromEntries(pair.map(a=>[a.person.student,[a.person.age,a.x,a.y]]))};
},joinTrail,localTrail,"""


def check(p, errors):
    def inspect(key='', seconds=0):
        result = p.evaluate('([k,n])=>FarmGame.outingProbe(k,n)', [key, seconds])
        assert not errors, errors
        return result

    def visit(date, minute, area='wrightsville'):
        day.preview_date(p, date)
        day.preview(p, minute)
        p.evaluate('id=>FarmGame.visitPlace(id)', area)
        result = inspect()
        assert result['area'] == area, result
        return result

    def read(key, line):
        inspect(key)
        assert p.evaluate('modal.open')
        assert line in p.locator('#modal').inner_text()
        p.evaluate('closeModal()')
        p.clock.run_for(100)

    p.evaluate("FarmTowns.walk('wilmington')")
    assert 'wrightsville' in [o['id'] for o in day.data(p)['targets']]
    assert not visit('2002-08-17', 1200)['people']
    beach = visit('2002-08-24', 1200)
    assert beach['date'] == beach['car'] == 'beach' and not beach['playing']
    assert beach['people']['judy'][0] == 14 and beach['people']['jason'][0] == 15
    assert inspect(seconds=10)['linked']
    read('wilm-car', 'boat cleats')
    read('surf', 'moonlight')
    inspect('exit')
    assert day.data(p)['area'] == 'crossroads'

    assert visit('2004-10-08', 1080)['date'] == 'drive'
    film = visit('2004-10-08', 1140, 'food-downtown')
    assert film['date'] == film['car'] == 'movie' and not film['playing']
    assert film['people']['mandi'][0] == 16 and film['people']['jason'][0] == 17
    inspect('film')
    day.click(p, '#modal [data-choice=screen]')
    assert p.locator('#modal canvas').count() == 1
    p.evaluate('closeModal()')

    lunch = visit('2004-10-09', 720, 'food-court')
    assert lunch['date'] == 'lunch' and lunch['car'] == 'mall'
    assert lunch['people']['mandi'][1:] == [452, 235], lunch
    assert lunch['people']['jason'][1:] == [396, 235], lunch
    assert 'table-2' not in [o['id'] for o in day.data(p)['targets']]
    assert not visit('2004-10-06', 720, 'food-court')['people']
    assert 'table-2' in [o['id'] for o in day.data(p)['targets']]

    shift = visit('2004-10-09', 1260)
    assert not shift['people'] and shift['after'] and shift['car'] == 'mall'
    day.preview(p, 1320)
    night = inspect()
    assert 'mandi' in night['people'] and night['car'] == 'beach'
    read('wilm-car', 'champagne')
    day.preview(p, 1410)
    assert not inspect()['people']
    assert not visit('2005-08-16', 1200)['people']
    assert not visit('2026-10-10', 1200)['people']
    read('tower', 'empty chair')
    assert not errors, errors


def run(browser):
    with TemporaryDirectory() as temp:
        assets = copytree(here.parent / 'app/src/main/assets', Path(temp) / 'assets')
        game = assets / 'farm-game.js'
        source = game.read_text()
        marker = 'return {joinTrail,localTrail,'
        assert source.count(marker) == 1
        game.write_text(source.replace(marker, probe))
        day.URL = (assets / 'index.html').as_uri()
        p, errors = day.household(browser, 12, vacation=True)
        p.context.set_offline(True)
        try:
            check(p, errors)
        finally:
            p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Wrightsville, lunch, movie, paired walks and senior shift')
