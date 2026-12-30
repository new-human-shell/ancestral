"""Historic Wilmington school hours, classmates, conversations and overlapping timelines."""
import importlib.util
import math
import os
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('farm_day', here / 'farm-day.py')
day = importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)

# Probe only the disposable copy. Use the game's route planner to approach a
# moving person, and advance the normal actor loop without repainting each step.
probe = """return {schoolVisit(key,seconds){
    if(key){
        const a=actors.find(a=>a.person.student===key);
        if(!a)throw Error('Missing '+key+' in '+area);
        if(!reachable(player,a)){
            const end=pathTo(a,a).at(-1);
            if(!end)throw Error('No route to '+key);
            Object.assign(player,end);
        }
        if(!reachable(player,a))throw Error('Out of reach '+key);
        interact(a);
    }
    for(let i=0;i<seconds*20;i++){clock+=.05;updateActors(.05);}
    paint();
    return Object.fromEntries(actors.filter(a=>a.person.student).map(a=>[a.person.student,
        {age:a.person.age,xy:[a.x,a.y],linked:!!a.linked,paradox:!!youngerSelf(a)}]));
},dock,releaseControls:clearInput,joinTrail,localTrail,"""


def check(p, errors):
    def visit(key='', seconds=0):
        state = p.evaluate('([k,s])=>FarmGame.schoolVisit(k,s)', [key, seconds])
        assert not errors, errors
        return state

    def campus(date, school='hoggard'):
        day.preview_date(p, date)
        p.evaluate("id=>FarmGame.visitPlace(id)", school)
        assert day.data(p)['area'] == school
        return visit()

    def talk(key):
        visit(key)
        assert p.evaluate('modal.open')
        return p.locator('#modal').inner_text()

    def choose(role):
        p.evaluate('if(modal.open)closeModal();FarmKin.choose()')
        day.click(p, '[data-choice=inside' + ('' if role == 'jason' else '-' + role) + ']')
        assert p.evaluate('FarmLife.role') == role

    choose('jason')
    for date in ['2002-10-12', '2002-12-25', '2003-07-15']:
        assert not campus(date), date
    for school, date, age in [
        ('winter-park', '1992-10-06', 5), ('winter-park', '1997-10-07', 10),
        ('roland-grise', '1998-10-06', 11), ('roland-grise', '2000-10-04', 13),
        ('hoggard', '2001-10-04', 14), ('hoggard', '2005-01-13', 17),
    ]:
        cast = campus(date, school)
        assert cast['jason']['age'] == age, (date, cast)
        assert ('jarrod' in cast) == (age >= 11)
        if age >= 11:
            assert cast['jarrod']['age'] == age
        assert ('judy' in cast) == ('mandi' in cast) == ('nero' in cast) == (age >= 15)
        if 'judy' in cast:
            assert cast['judy']['age'] == cast['mandi']['age'] == age - 1
    campus('1998-10-06', 'roland-grise')
    assert 'Indoor jorb' in talk('jarrod')
    p.evaluate('closeModal()')
    cast = campus('2005-01-14')
    assert 'binder' in talk('jarrod')
    p.evaluate('closeModal()')
    assert cast['jason']['age'] == 18 and cast['jason']['paradox']
    assert 'younger self' in talk('jason').lower()
    p.evaluate('closeModal()')
    assert 'scruffy' in talk('nero')
    p.evaluate('closeModal()')
    assert 'bell' in talk('ditch')
    p.evaluate('closeModal()')
    departure = visit(seconds=2)
    assert departure['ditch']['xy'][1] > cast['ditch']['xy'][1] + 10
    assert math.dist(departure['nero']['xy'], departure['judy']['xy']) < 32
    for date, key, answer, reply in [
        ('2002-10-08', 'judy', 'yes', 'Yeah, right.'),
        ('2004-10-06', 'mandi', 'no', 'Oh.'),
    ]:
        campus(date)
        together = visit(seconds=1)
        assert together[key]['linked'], together
        assert 'famous' in talk(key)
        before = visit()
        p.evaluate("choice=>modal.querySelector('[data-choice='+choice+']').click()", answer)
        assert not p.evaluate('modal.open')
        assert reply in p.locator('#farm-context').text_content()
        after = visit(seconds=7)
        for name in (key, 'jason'):
            assert math.dist(before[name]['xy'], after[name]['xy']) > 15, (before, after)
        assert math.dist(after[key]['xy'], after['jason']['xy']) < 24, after
    day.preview(p, 930)
    assert not visit()
    day.preview(p, 630)
    assert visit()['jason']['age'] == 17
    assert 'jason' not in campus('2026-10-06')
    for role in ('mei', 'ramya'):
        choose(role)
        assert not campus('2004-10-06')['jason']['paradox']
        for key in ('jason', 'jarrod', 'judy', 'mandi', 'nero'):
            line = talk(key)
            assert 'younger self' not in line and 'famous' not in line, (role, key, line)
            p.evaluate('closeModal()')
    assert not errors, errors


def run(browser):
    with TemporaryDirectory() as temp:
        assets = copytree(here.parent / 'app/src/main/assets', Path(temp) / 'assets')
        game = assets / 'farm-game.js'
        source = game.read_text()
        marker = 'return {dock,releaseControls:clearInput,joinTrail,localTrail,'
        assert source.count(marker) == 1
        game.write_text(source.replace(marker, probe))
        day.URL = (assets / 'index.html').as_uri()
        p, errors = day.household(browser, 10, 30, vacation=True)
        p.context.set_offline(True)
        try:
            check(p, errors)
        finally:
            p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Wilmington school years, friends, Nero and three travelers')
