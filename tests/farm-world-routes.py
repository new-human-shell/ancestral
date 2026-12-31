"""Offline scan of the household atlas, connected rooms and their first conversations."""
import importlib.util
import os
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('day', here / 'farm-day.py')
day = importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)

# Use the same path planner as tap-to-walk. A first greeting is safe in this
# isolated household. Leave every reply, purchase and invitation untouched.
scan = """id => {
    if (modal.open) closeModal();
    if (['rabbit','upstairs','yard'].includes(id)) FarmGame.goHome();
    else if (id.startsWith('parents')) FarmGame.visitParents();
    else FarmGame.visitPlace(id);
    const {area,player,targets,passable,pathTo,reachable,interact} = FarmGame.probe(id);
    if (area !== id) throw Error(id+' arrived in '+area);
    if (!passable(player.x,player.y)) throw Error(id+' blocked spawn');
    const links = [], issues = [];
    let people = 0, doors = 0;
    for (const t of targets) {
        if (t.to && FarmElsewhere.isArea(t.to)) links.push(t.to);
        if (t.kind === 'portal') doors++;
        if (!reachable(player,t) && !pathTo(t,t).length) issues.push('no route to '+t.id);
        if (t.kind !== 'person') continue;
        people++;
        interact(t);
        if (!modal.open) issues.push('no greeting from '+t.id);
        else {
            if (modal.scrollWidth > modal.clientWidth+2) issues.push('wide greeting from '+t.id);
            closeModal();
        }
    }
    return {links,issues,people,doors,total:targets.length};
}"""


def check(browser, assets):
    # Expose internal map data only in this disposable copy of the game.
    game = assets / 'farm-game.js'
    source = game.read_text()
    marker = 'joinTrail,localTrail,'
    assert source.count(marker) == 1
    game.write_text(source.replace(marker, """probe(id){
      if (area!==id && ['upstairs','yard','parents-up','parents-loft','parents-yard'].includes(id))
        changeArea({to:id});
      return {area,player,targets:targets(),passable,pathTo,reachable,interact};
    },""" + marker))
    day.URL = (assets / 'index.html').as_uri()
    p, errors = day.household(browser, 13, 25)
    p.context.set_offline(True)
    p.emulate_media(reduced_motion='reduce')
    p.evaluate('FarmGame.goHome()')
    places = p.evaluate("""() => [...FarmOverworld.world().byId.keys()].filter(id=>
        FarmElsewhere.isArea(id)||['town','panera','school','heb','bbq','ihop','cowboys'].includes(id))""")
    places.extend(['rabbit','upstairs','yard','parents','parents-up','parents-loft','parents-yard'])
    # Outside the dates when the family lived here these destinations intentionally lead to the street.
    cherokee = ('cherokee-house', 'cherokee-up', 'cherokee-top')
    seen = set()
    targets = people = doors = 0
    for place in places:
        if place in seen or place == 'iv-hive':
            continue
        seen.add(place)
        if place in cherokee:
            p.evaluate("id => FarmGame.visitPlace(id)", place)
            assert day.data(p)['area'] == 'cherokee-lane', place
            continue
        result = p.evaluate(scan, place)
        assert not errors and not result['issues'], (place, errors, result['issues'])
        places.extend(result['links'])
        targets += result['total']
        doors += result['doors']
        people += result['people']
    assert set(cherokee) <= seen
    day.preview_date(p, '2024-07-01')
    for place in cherokee:
        result = p.evaluate(scan, place)
        assert not errors and not result['issues'], (place, errors, result['issues'])
        targets += result['total']
        doors += result['doors']
        people += result['people']
    # The Beehive is only occupied during the lease.
    p.evaluate("FarmGame.visitPlace('iv-hive')")
    assert day.data(p)['area'] == 'iv-beehive'
    day.preview_date(p, '2016-05-01')
    result = p.evaluate(scan, 'iv-hive')
    assert not errors and not result['issues'], (errors, result['issues'])
    assert len(seen) >= 350 and targets >= 3300 and people >= 620 and doors >= 760
    print(f"PASS {len(seen)} maps, {targets} targets, {doors} portals, {people} greetings, plus the 2016 Beehive")


if __name__ == '__main__':
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        assets = copytree(here.parent / 'app/src/main/assets', Path(temp) / 'assets')
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            check(browser, assets)
