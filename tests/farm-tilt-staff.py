"""Mullis works the floor. Junior Jason earns a game before his first paid shift."""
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

# Run only in an isolated copy. Sample the actual collision-aware movement
# loop and draw each new pose, without waiting a minute for each circuit.
probe = """return {tiltProbe(key,seconds){
    const staff=actors.filter(a=>a.person.tiltStaff);
    const manager=staff.find(a=>a.person.shiftRole==='mullis');
    const junior=staff.find(a=>a.person.shiftRole==='wilkes');
    const kid=staff.find(a=>a.person.shiftRole==='kid');
    if(key){
        const a=staff.find(a=>a.person.shiftRole===key);
        if(!a)throw Error('Missing '+key);
        if(!reachable(player,a)){
            const end=pathTo(a,a).at(-1);
            if(!end)throw Error('No path to '+key);
            Object.assign(player,end);
        }
        interact(a);
    }
    const marks=new Set(),start=manager&&{x:manager.x,y:manager.y};
    function mark(action){if(!marks.has(action)){marks.add(action);paint();}}
    for(let i=0;i<seconds*20;i++){
        clock+=.05;
        updateActors(.05);
        if(manager&&dist(manager,start)>24)mark('rounds');
        if(kid?.words)mark(kid.x<95?'desk':'pads');
        if(kid&&dist(kid,{x:291,y:124})<3)mark('hoops');
        if(!junior)continue;
        if(manager.broom)mark('offer');
        if(junior.broom&&junior.person.task==='handoff')mark('handoff');
        if(junior.broom&&junior.walking)mark(junior.x<170?'west':'east');
        if(junior.x>445&&junior.broom&&junior.walking)mark('far aisle');
        if(junior.x>445&&junior.wiping&&junior.face==='down')mark('far pane');
        if(junior.wiping)mark(junior.face==='down'?junior.x<170?'pane':'doors':junior.face);
        if(junior.words?.includes('1 CREDIT')){mark('credit');break;}
    }
    return {names:staff.map(a=>a.person.name),age:manager?.person.age,
        junior:junior?.person.age,kid:kid?.person.age,marks:[...marks]};
},dock,releaseControls:clearInput,joinTrail,localTrail,"""


def check(p, errors):
    def probe_staff(key='', seconds=0):
        result = p.evaluate('([k,s])=>FarmGame.tiltProbe(k,s)', [key, seconds])
        assert not errors, errors
        return result

    def choose(role):
        p.evaluate('if(modal.open)closeModal();FarmKin.choose()')
        day.click(p, '[data-choice=inside' + ('' if role == 'jason' else '-' + role) + ']')
        assert p.evaluate('FarmLife.role') == role

    def enter(date, minute):
        day.preview_date(p, date)
        day.preview(p, minute)
        p.evaluate("FarmGame.visitPlace('food-games')")
        assert day.data(p)['area'] == 'food-games'
        return probe_staff()

    def talk(key):
        probe_staff(key)
        assert p.evaluate('modal.open')
        line = p.locator('#modal').inner_text()
        p.evaluate('closeModal()')
        return line

    choose('jason')
    # Select a weekday shift by what the simulator scheduled. The precise
    # rehearsal and cleaning slots can change without changing the scene.
    slots = p.evaluate("""() => {
      const result={};
      for(const y of [2003,2004])for(let day=4;day<19;day++)for(let minutes=960;minutes<1260;minutes+=30){
        const t=FarmDay.time(new Date(y,9,day,Math.floor(minutes/60),minutes%60));
        if(!t.weekday)continue;
        const s=FarmTilt.state(t);
        const entry=[y+'-10-'+String(day).padStart(2,'0'),minutes];
        if(s.cleaning&&y===2003)result.junior??=entry;
        if(s.working&&y===2004){
          if(s.kid&&s.studying)result.desk??=entry;
          if(s.kid&&s.playing)result.pads??=entry;
          if(!s.kid)result.quiet??=entry;
        }
      }
      return result;
    }""")
    assert {'junior','desk','pads','quiet'} <= slots.keys(), slots
    assert not enter('2000-10-10', 1020)['names']
    cast = enter(*slots['junior'])
    assert cast['names'] == ['Jason', 'Jason'] and cast['age'] == 22 and cast['junior'] == 16, cast
    assert 'hire him' in talk('mullis')
    assert 'younger self' in talk('wilkes').lower()
    choose('mei')
    enter(*slots['junior'])
    assert 'free game' in talk('wilkes')
    result = probe_staff(seconds=130)
    assert {'offer', 'handoff', 'west', 'east', 'left', 'right', 'pane', 'doors', 'far aisle', 'far pane', 'credit', 'rounds'} <= set(result['marks']), result
    assert enter(*slots['quiet'])['names'] == ['Jason']
    assert 'rounds' in probe_staff(seconds=8)['marks']
    for location in ['desk', 'pads']:
        cast = enter(*slots[location])
        assert cast['kid'] == 8 and 'Who’s this kid again?' in cast['names']
        assert 'Gimme a dollar! I wanna play Hoop F’eva!' in talk('kid')
        result = probe_staff(seconds=28)
        assert {location, 'hoops'} <= set(result['marks']), result
    assert not enter('2006-10-10', 1020)['names']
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
        p, errors = day.household(browser, 16, 30, vacation=True)
        p.context.set_offline(True)
        try:
            check(p, errors)
        finally:
            p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Tilt staff, junior cleaning circuit and senior shift')
