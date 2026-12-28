"""Fourteen existing neighbors, seven off-shift meetings, all the baths and their doors."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('school', Path(__file__).with_name('farm-measure.py'))
school = importlib.util.module_from_spec(spec)
spec.loader.exec_module(school)


def shifts(browser):
    h = school.School(browser)
    p = h.p
    h.ticket_fixture()
    h.pick('enter')
    h.walk('wheels', 'wheels')
    h.walk('steps', 'steps')
    h.walk('strings', 'strings')
    h.walk('tank', 'tank')
    h.walk('wheel', 'wheel')
    h.walk('below', 'below')
    h.walk('boats')
    h.pick('guide', 'time', 'wait-3', 'people', 'find-erin')
    h.wait()
    h.pick('more', 'when', 'go-4')
    h.wait()
    h.pick('duets')
    for i in range(7):
        if i:
            h.pick('duets')
        h.pick('note-'+str(i), 'source')
        h.wait()
        h.pick('later', 'take', 'carry')
        h.wait()
        h.pick('later', 'join')
        h.wait()
        h.pick('together')
        assert h.state()['pass'][str(i)]['done']
        h.shot('off-'+str(i))
    h.pick('ticket', 'use', 'ticket', 'duets', 'people')
    assert h.state()['stubs']['hour']
    h.pick('guide', 'after', 'windows', 'look-1')
    h.wait()
    for i in range(6):
        h.pick('next')
        h.wait()
    h.pick('last', 'see', 'add-2', 'add-0', 'play')
    assert len(h.state()['light']) == 7
    assert p.evaluate("""() => {
      const C=FarmMeasureCast,S=FarmMeasureState,T=FarmMeasureBell;
      const s=S.read(), floor=[...S.floor,'below'];
      for(let clock=0;clock<56;clock++){
        const q={...s,clock}, rooms=floor.map(k=>C.here(q,k));
        if(new Set(rooms.flat()).size!==14||rooms.flat().length!==14)throw Error('duplicate');
        if(rooms.some(v=>v.length>6))throw Error('no seats left');
      }
      const before=JSON.stringify(s);
      for(const k of floor){
        const area=S.room(k),a=FarmMeasure.make(area),locals=FarmMeasure.locals(area);
        if(a.seats.length!==locals.length||locals.some(w=>!w.measure))throw Error(k);
        const ids=a.targets.map(q=>q.id);
        if(new Set(ids).size!==ids.length)throw Error('two doors');
        for(const target of a.targets.filter(v=>v.to)){
          if(!FarmMeasure.make(target.to).targets.some(v=>v.to===area))throw Error(target.to);
        }
      }
      if(before!==JSON.stringify(s))throw Error('passive map reading advanced the night');
      if(T.finish([0],-1)!==null||T.odd(-1).length!==4)return false;
      return T.pairs.every((pair,j)=>{
        const ends=T.odd(j);
        return ends.length===2&&ends.every(start=>{
          const path=[start,...T.finish([start],j)],edges=T.used(path,j);
          return path.length===14&&new Set(edges).size===13&&Math.min(...edges)===0&&path.at(-1)!==start;
        });
      });
    }""")
    h.visit('measure-bell')
    h.pick('begin', 'start-0', 'walk')
    h.walk('wheels', 'wheels')
    assert h.state()['bell']['path'] == [0, 1]
    h.walk('bell')
    h.pick('door-2', 'door-5', 'door-4', 'pause', 'resume', 'undo', 'handles', 'room-0', 'compare')
    assert 'pairs' in h.words()
    h.pick('hint', 'compare', 'roofs')
    for j in range(6):
        if j:
            h.pick('roofs')
        start = p.evaluate('j=>FarmMeasureBell.odd(j)[0]', j)
        h.pick('roof-'+str(j), 'start-'+str(start))
        if j == 1:
            h.reload()
            h.visit('measure-bell')
        h.pick(*(['hint']*13))
        assert h.state()['bell']['won']
        h.pick('play')
    h.pick('concert', 'duet', 'song-5', 'walk')
    assert len(h.state()['bell']['tunes']) == 6
    h.walk('roof', 'lift')
    assert not h.errors
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        shifts(browser)
        browser.close()
        print('Night school · night shifts, appointments, paths and six roof walks passed')
