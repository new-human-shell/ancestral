"""A framing game, seven calls, a non-destructive edit and a second life."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('paw', Path(__file__).with_name('farm-paw.py'))
paw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(paw)


PATHS = ['rrn', 'rrrrutnn', 'rrrrnn', 'rruxxxxx', 'rrnxxx', 'rrrrutnnxxx', 'rutnnxxxx']


def run(browser):
    h = paw.House(browser, width=332)
    p = h.p
    age = p.evaluate('FarmYears.age()')
    h.fixture()
    h.enter('minute')
    assert 'The Orange Minute' not in h.words()
    h.enter('dawn')
    h.pick('start', 'door', 'show-0', 'stay', 'credits', 'later', 'year-2', 'minute', 'open', 'first', 'frame')
    h.pick('trim-take', 'trim-view', 'trim-hint', 'trim-r')
    assert h.state()['minute']['draft']['0']['x'] == 1
    assert not h.state()['minute']['shots']
    h.reload()
    h.enter('minute')
    h.pick('resume', 'trim-reset')

    for i, path in enumerate(PATHS):
        if i:
            h.pick('next', 'frame')
        h.pick(*['trim-'+k for k in path])
        h.pick('trim-view')
        assert 'Both pictures fit' in h.words()
        if i == 5:
            h.shot('camera')
        h.pick('trim-take')
        assert len(h.state()['minute']['shots']) == i+1
        if i == 6:
            h.shot('contact')

    assert p.evaluate("""() => {
      const O=FarmPawFocus;
      const shots=FarmPawState.read().minute.shots;
      return O.arcs.every((s,i)=>{
        const q=shots[i];
        return O.expose(s,q).shots.every(z=>z.pieces.every(p=>p.lit===p.keep));
      });
    }""")
    h.pick('cut', 'empty', 'use-0', 'use-6', 'title', 'screen', 'next', 'next', 'hear', 'joins')
    assert not h.state()['minute'].get('splice')
    h.pick('reverse', 'joins')
    assert h.state()['minute']['splice']
    h.pick('cut', 'all', 'screen', 'orange', 'tin', 'again')
    assert len(h.state()['minute']['library']) == 2

    def turn(n):
        p.evaluate("""n=>{
          const el=modal.querySelector('[data-doctor=crank]');
          el.value=String(n);
          el.dispatchEvent(new Event('input',{bubbles:true}));
        }""", n)

    for frame in [0, 12, 23]:
        turn(frame)
        h.pick('stop')
        h.shot('cat-'+str(frame))
    h.pick('luna', 'thursday', 'first')
    assert h.state()['minute']['traces'] == 7
    assert 'paw-thursday' in p.evaluate("FarmLife.get('discoveries')")
    h.enter('desk')
    h.pick('minute', 'last', 'again')
    turn(10)
    h.pick('still', 'again', 'away')
    p.clock.run_for(880)
    h.pick('stop')
    assert h.state()['minute']['head'] < 10
    assert h.state()['minute']['edition']['head'] == 10
    h.pick('here')
    p.clock.run_for(8500)
    assert h.state()['minute']['head'] == 23
    h.pick('toward', 'library', 'film-1', 'table', 'call-6', 'again', 'trim-reset', 'pair', 'table')
    before = h.state()['minute']
    h.reload()
    h.enter('minute')
    assert h.state()['minute'] == before
    assert len(before['stills']) == 4
    assert len(before['shots']) == 7
    assert p.evaluate('FarmYears.age()') == age
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        run(browser)
        browser.close()
        print('Doctor · seven two-frame portraits, reversible cuts, a minute of orange and all four keepsakes passed')
