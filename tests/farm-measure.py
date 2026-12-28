"""Play the seven machines by hand, then take fourteen repairs into town."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


class School:
    def __init__(self, browser):
        p, self.errors = farm.household(browser, 15, 30)
        self.p = p
        p.context.set_offline(True)
        p.emulate_media(reduced_motion='reduce')
        p.set_viewport_size({'width': 340, 'height': 720})
        p.set_default_timeout(7000)
        p.evaluate("FarmLife.open('math')")
        farm.click(p, '[data-bk=to-measure-arrive]')
        self.verify('book')
        self.shot('arrival')

    def shot(self, label):
        if os.getenv('MEASURE_SHOTS'):
            self.p.screenshot(path=os.environ['MEASURE_SHOTS'] + '/measure-' + label + '.png')

    def state(self):
        return self.p.evaluate('FarmMeasureState.read()')

    def words(self):
        return self.p.evaluate('modal.innerText')

    def verify(self, key):
        assert not self.errors, (key, self.errors)
        issue = self.p.evaluate("""modal.open && (modal.innerText.includes('undefined') ||
          modal.scrollWidth > modal.clientWidth+1 ||
          Array.from(modal.querySelectorAll('button')).some(b=>b.scrollWidth>b.clientWidth+2))""")
        assert not issue, (key, self.words())

    def visit(self, key, *args):
        self.p.evaluate("([k,...args])=>{FarmLife.open(k,...args)}", [key, *args])
        self.p.clock.run_for(32)
        self.verify(key)

    def pick(self, *keys):
        self.p.evaluate("""keys=>{for (const key of keys) {
          const b=modal.querySelector('[data-choice="'+key+'"]');
          if(!modal.open || !b || b.disabled)throw Error(key+' in '+modal.innerText);
          b.click();
        }}""", keys)
        self.p.clock.run_for(20)
        self.verify(keys)

    def wait(self):
        for _ in range(64):
            self.p.clock.run_for(260)
            if self.p.evaluate('modal.open'):
                self.verify('visit')
                return
        raise AssertionError((farm.data(self.p)['area'], self.errors, farm.data(self.p)['near']))

    def walk(self, key, target=''):
        farm.walk(self.p, 'portal' if target else 'look', key, 'measure-' + target if target else 'modal', 20000)
        self.verify(key)

    def field(self, key, text):
        self.p.locator('[data-ms="' + key + '"]').fill(text)

    def reload(self):
        self.p.reload()
        self.p.clock.run_for(300)
        self.verify('reload')

    def close(self):
        assert not self.errors, self.errors
        self.p.close()

    def assist(self, i, j, paper=None):
        key = str(i)+'-'+str(j)+(('-'+str(paper)) if paper is not None else '')
        count = self.p.evaluate("""key=>{
          const sheet=FarmMeasureState.read().sheets[key], M=FarmMeasureMachines;
          const proof=M.trial(sheet.i,sheet.d);
          if(!proof.result.done)throw Error('Infeasible sheet '+key);
          return proof.path.length;
        }""", key)
        if count:
            self.pick(*['hint']*count)
        assert self.p.evaluate("""key=>{
          const {i,d,q}=FarmMeasureState.read().sheets[key];
          return FarmMeasureMachines.inspect(i,d,q).done;
        }""", key), (key, self.words())
        self.pick('try')

    def ticket_fixture(self, full=True):
        """Give the visitor repair tickets, without any rides or bonus stories."""
        self.p.evaluate("""full=>{
          const S=FarmMeasureState,s=S.read();
          for(const t of S.tools){
            s.learn[t.i]={word:t.word,glyph:t.i%3,at:0};
            for(const [n,k] of t.pair.entries()){
              if(n&&!full)continue;
              s.jobs[k]={choice:n,after:'At the window.',receipt:'Test slip',word:t.word,at:0};
            }
          }
          S.write(s);
        }""", full)


STUDIES = [
    ['walk-0']*6 + ['walk-1']*4,
    ['turn', 'turn', 'mark'],
    ['move-0', 'place', 'move-2', 'move-1', 'place'],
    ['pin', 'length-12', 'pin'],
    ['near']*3 + ['v-3', 'v-1', 'launch'],
    ['up']*2 + ['next'] + ['up']*4 + ['next'] + ['up']*6 + ['next'] + ['up']*4,
    ['belt-1', 'test']
]


def night(browser):
    h = School(browser)
    p = h.p
    h.pick('enter')
    assert farm.data(p)['area'] == 'measure-hall'
    h.walk('key')
    h.pick('intro', 'guide', 'map', 'walk-steps')
    h.walk('bench')
    h.pick('study', 'walk-0', 'undo', 'walk-1', 'walk-0')
    saved = h.state()['sheets']['0-0']
    h.reload()
    h.visit('measure-rooms')
    h.pick('bench-0', 'study')
    assert h.state()['sheets']['0-0'] == saved
    h.pick('reset')
    for i, moves in enumerate(STUDIES):
        if i:
            h.visit('measure-rooms')
            h.pick('bench-'+str(i), 'study')
        h.pick('help', 'sheet')
        h.shot('study-'+str(i))
        h.pick(*moves)
        assert 'Keep the result' in h.words()
        h.pick('try', 'stamp-1')
        h.field('name', 'Glass <'+str(i)+'>')
        h.pick('keep')
        assert 'Glass <'+str(i)+'>' in h.words()
        h.pick('job', 'begin')
        h.assist(i, 1)
        h.pick('finish-0', 'other', 'begin')
        h.shot('repair-'+str(i))
        h.assist(i, 2)
        h.pick('finish-1')
        h.visit('measure-wall')
        h.pick('fault-'+str(i), 'test', 'hint', 'try')
    h.pick('wall', 'letter', 'turn', 'chair')
    h.walk('rack')
    h.pick('tool-0', 'name', 'stamp-2')
    h.field('name', 'Back into the book')
    h.pick('keep', 'guide', 'after', 'chimes', 'add-0', 'add-4', 'rest', 'add-6', 'reverse', 'undo', 'play')
    assert h.state()['house']['tune'] == [6, -1, 4]
    h.pick('guide', 'after', 'lantern')
    for i in range(7):
        h.pick('plate-'+str(i), 'right', 'left', 'press', 'guide-glass', 'back', 'play')
        p.clock.run_for(600)
        h.pick('hint', 'press', 'again', 'change', 'hint', 'press', 'again', 'change', 'hint', 'press', 'lantern')
    h.pick('double', 'left', 'middle', 'right')
    h.shot('two-strips')
    h.pick('answer', 'again')
    assert h.state()['stubs']['same']
    h.pick('guide', 'ledger')
    h.shot('ledger')
    summary = p.evaluate('FarmMeasure.summary()')
    assert summary['repairs'] == 14 and summary['tools'] == summary['lights'] == summary['mistakes'] == 7
    s = h.state()
    assert s['stubs']['author'] and s['stubs']['wheel']
    assert s['jobs']['erin']['word'] == 'Glass <0>' and s['learn']['0']['word'] == 'Back into the book'
    h.reload()
    assert h.state()['jobs'] == s['jobs']
    h.visit('measure-guide')
    h.pick('book')
    assert p.locator('[data-book="math"]').count() == 1
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        night(browser)
        browser.close()
        print('Night school · seven discoveries, fourteen repairs, the chalk wall and a return to the Book passed')
