"""Private notebook, constructed and impossible cases, replay and fresh night orders."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('school', Path(__file__).with_name('farm-measure.py'))
school = importlib.util.module_from_spec(spec)
spec.loader.exec_module(school)


def workroom(browser):
    h = school.School(browser)
    p = h.p
    # Every generated problem has a constructive witness. Also recheck
    # the gauge and the instantaneous speed against the underlying models.
    assert p.evaluate("""() => {
      const M = FarmMeasureMachines;
      for (let i=0;i<7;i++) {
        for (let n=0;n<104;n++) {
          const d=M.layout(i,Math.min(n,4),n), copy=JSON.stringify(d);
          const trial=M.trial(i,d);
          if(!trial.result.done||JSON.stringify(d)!==copy)throw Error(i+' · '+n);
          const sheet=M.start(i,d);
          for(const [k,j] of trial.path)M.move(sheet,k,j);
          if(!M.inspect(i,d,sheet.q).done)throw Error('playback');
          if(i===4)for(let j=0;j<7;j++){
            const q={zoom:j};
            if(M.chord(d,q,1)+M.chord(d,q,-1)!==2*M.slope(d))throw Error('velocity');
          }
          if(i===5&&M.catchment(d)!==trial.result.capacity)throw Error('flow');
          if(i===2&&(!M.joined(sheet.q.p)||M.edges(sheet.q.p)!==d.edge))throw Error('seams');
        }
      }
      return !M.solve(1,{rim:8,load:0,marks:[1]})
        && !M.solve(2,{need:3,edge:9,peg:7,holes:[]})
        && !M.solve(3,{open:18,line:[23,18]})
        && !M.solve(4,{a:4,b:1,t:4})
        && !M.solve(6,{first:[1,0,0],want:[1,0,0],locks:[0,1,2]});
    }""")
    h.visit('measure-lab')
    h.pick('make-0', 'line-more', 'judge', 'open', 'hint', 'file')
    h.field('title', 'Off by <one>')
    h.field('note', 'Could a shorter heel work?')
    h.pick('keep', 'lend', 'give-erin', 'reply')
    assert 'An objection' in h.words() and 'Off by <one>' in h.words()
    h.shot('unworkable')
    h.pick('front', 'remove', 'back')
    assert h.state()['papers'][0]['to'] == 'erin'
    h.pick('remove', 'take', 'lab')
    assert h.state()['papers'] == []
    h.pick('make-3', 'note-less', 'open-less', 'judge')
    assert 'between' in h.words() or 'notch' in h.words()
    h.pick('reset', 'note-less', 'judge', 'open')
    h.assist(3, 3)

    guests = ['diana', 'max', 'debbie', 'nazanin', 'tracy', 'tadeg', 'madeleine']
    for i, guest in enumerate(guests):
        h.visit('measure-lab')
        h.pick('make-'+str(i), 'fresh', 'judge', 'open')
        h.assist(i, 3)
        h.pick('file')
        h.field('title', 'Page '+str(i))
        h.field('note', 'In the margin & on the <back>')
        h.pick('keep', 'lend', 'give-'+guest)
        page_id = h.state()['serial']
        h.pick('reply', 'watch', 'end', 'start', 'run', 'reply', 'try')
        h.assist(i, 5, page_id)
        h.pick('paper')
        assert 'In the margin & on the <back>' in h.words()
        assert 'Your solution' in h.words()
        h.pick('copy', 'copy', 'open')
    saved = h.state()['papers']
    assert len(saved) == 7 and all(q['seen'] and q['solved'] for q in saved)
    h.reload()
    assert h.state()['papers'] == saved
    seeds = []
    for turn in range(3):
        h.visit('measure-round')
        if turn:
            h.pick('fresh')
        seeds.append(h.state()['nightly']['seed'])
        for i in range(7):
            h.pick('order-'+str(i))
            h.assist(i, 4)
            h.pick('round')
        assert h.state()['rounds'] == turn+1
    assert len(set(seeds)) == 3
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        workroom(browser)
        browser.close()
        print('Night school · a visitor tried each machine, an objection and three rounds passed')
