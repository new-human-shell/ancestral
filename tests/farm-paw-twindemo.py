"""The other exposures, synchronized control, re-cutting and the hidden gravity game."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('paw', Path(__file__).with_name('farm-paw.py'))
paw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(paw)


DREAMS = ['udxur', 'xrxlul', 'luxrdrxl', 'rdlxxuruxl', 'uldrxuxdrul', 'xuldrluxrxdl', 'xldxlrxuxluxr', 'rurdxxuxlxldrdl', 'druluxrdxdxuxlulur']


def run(browser):
    h = paw.House(browser, width=360, motion=True)
    p = h.p
    h.fixture()
    h.enter('street')
    h.pick('reel-0', 'strip-0', 'trial', 'trial', 'play')
    p.clock.run_for(5600)
    assert 'Last frame' not in h.words()
    h.pick('take')
    assert h.state()['clips']['0A']['print'] == paw.MOVES[0][0]
    assert 'best' not in h.state()['clips']['0B']
    h.pick('reset')
    for i, (_, single, together, tail) in enumerate(paw.MOVES):
        if i:
            h.enter('street')
            h.pick('reel-'+str(i), 'strip-1', 'play')
        h.film(tail)
        assert h.state()['outtakes'][str(i)]['film'] == tail
        h.pick('reset')
        h.film(single)
        h.pick('finish', 'together', 'play')
        h.shot('pair-'+str(i))
        assert p.locator('.dp-split canvas').count() == 2
        h.film(together)
        p.clock.run_for(310)
        assert h.state()['clips'][str(i)+'AB']['best'] == together
    assert h.summary()['both'] == h.summary()['doubles'] == h.summary()['tails'] == 8
    h.pick('finish', 'last', 'reply-2', 'programme', 'chapter-4')
    assert 'The blue biscuit tin' in h.words()
    h.shot('tin')
    for i, path in enumerate(DREAMS):
        h.pick('extra' if i == 8 else 'tail-'+str(i), 'roll', 'look')
        h.shot('gravity-'+str(i))
        if i == 0:
            h.pick('hint', 'hint', 'undo')
        if i == 3:
            h.pick('lid', 'undo')
            h.reload()
            h.enter('tin')
            h.pick('tail-3', 'roll')
        h.pick(*['lid' if k == 'x' else 'roll-'+k for k in path])
        assert h.state()['dreams'][str(i)]['print'] == path
        h.pick('return', 'tin')
    h.pick('line', 'last', 'tin', 'desk')
    # Every reachable state on every tin still has a route to the sleeping cat.
    states = p.evaluate("""()=>{
      const T=FarmPawTin;
      let count=0;
      for(const t of T.boards){
        const begin=T.start(t),states=new Map([[T.key(begin),begin]]);
        for(const s of states.values()){
          if(T.solve(t,s)===null)throw Error('Unrecoverable position '+JSON.stringify(s));
          for(const k of T.directions){
            const next=T.step(t,s,k);
            if(next)states.set(T.key(next),next);
          }
        }
        count+=states.size;
      }
      return count;
    }""")
    assert states > 1400, states
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        run(browser)
        browser.close()
        print('Doctor · two exposures, one controller, outtakes and nine rolling dreams passed')
