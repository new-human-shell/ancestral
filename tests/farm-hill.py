"""Play all seven centuries of The Hill That Calls Back, offline, on a small phone."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


class Hill:
    def __init__(self, browser):
        p, self.errors = farm.household(browser, 15, 30)
        self.p = p
        p.context.set_offline(True)
        p.emulate_media(reduced_motion='reduce')
        p.set_viewport_size({'width': 340, 'height': 720})
        p.set_default_timeout(4000)
        p.evaluate("FarmLife.open('writing')")
        farm.click(p, '[data-bk=to-hill-arrive]')
        self.verify('book')
        self.shot('arrival')

    def shot(self, label):
        if os.getenv('HILL_SHOTS'):
            self.p.screenshot(path=os.environ['HILL_SHOTS'] + '/hill-' + label + '.png')

    def state(self):
        return self.p.evaluate('FarmHill.read()')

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
        self.p.clock.run_for(18)
        self.verify(keys)

    def wait(self):
        for _ in range(42):
            self.p.clock.run_for(260)
            if self.p.evaluate('modal.open'):
                self.verify('visit')
                return
        raise AssertionError((farm.data(self.p)['area'], self.errors, farm.data(self.p)['near']))

    def walk(self, key, target=''):
        farm.walk(self.p, 'portal' if target else 'look', key, 'hill-' + target if target else 'modal', 20000)
        self.verify(key)

    def field(self, key, text):
        self.p.locator('[data-hc="' + key + '"]').fill(text)

    def reload(self):
        self.p.reload()
        self.p.clock.run_for(300)
        self.verify('reload')

    def close(self):
        assert not self.errors, self.errors
        self.p.close()

    def last_year(self):
        """Enter through the book before seeding a final-year free-play test."""
        self.pick('enter', 'default', 'send', 'bridge')
        self.p.evaluate("""() => {
          const s=FarmHill.read();
          s.age=6;
          for(let j=0;j<6;j++){
            s.scroll.push({law:1,title:'Cut '+j,ids:[2,0],print:s.letter.first.slice(0,2),line:'A quiet year.',after:'Time passes.'});
            s.wins[j]=FarmHillCourse.count(j);
          }
          s.wins[6]=3;
          s.saved[6]={ids:[2,0],story:'From a keeper.',print:s.letter.first.slice(0,2)};
          FarmHill.write(s);
          FarmGame.recast();
        }""")

    def print_name(self, j):
        # Move the matching letter to the next spot. Turn its face so
        # the press gives the proper impression even on a symmetric cut.
        plan = self.p.evaluate("j=>FarmHillCourse.pressPlan(FarmHill.read(),j)", j)
        cells = plan['cells']
        actions = []
        for i, glyph in enumerate(plan['target']):
            k = next(k for k in range(i, 4) if cells[k]['id'] == glyph)
            item = cells.pop(k)
            cells.insert(i, item)
            actions.extend(['block-' + str(k)] + ['left'] * (k-i))
            if not item['flip']:
                actions.append('flip')
        self.pick(*actions, 'check')

    def wire(self, j, law):
        self.visit('hill-course')
        self.pick('pulse')
        if j:
            self.pick('send')
            assert 'Test switch' in self.words()
        s = self.state()
        ids = self.p.evaluate("j=>FarmHillWire.jobData(FarmHill.read(),j).ids", j)
        q = s['sketch']['5-' + str(j)]
        pins, current = q['pins'], q['input']
        for glyph in ids:
            nxt = s['wires']['table'].index(glyph)
            actions = []
            for i in range(4):
                if pins[i] != i:
                    k = pins.index(i)
                    actions.extend(['plug-' + str(i), 'plug-' + str(k)])
                    pins[k], pins[i] = pins[i], pins[k]
                if (current ^ nxt) & (8 >> i):
                    actions.append('bit-' + str(i))
            self.pick(*actions, 'send')
            current = nxt
        if j == 2 and law:
            self.shot('lost-vowels')
            self.pick('who', 'back', 'ask', 'next')
        assert self.state()['wins']['5'] == j+1


def history(browser, law):
    h = Hill(browser)
    p = h.p
    assert not p.evaluate("FarmHillScript.summary().entered")
    h.pick('enter', 'slot-0', 'sound-0', 'sound-6', 'slot-2', 'sound-0', 'sound-6', 'name')
    assert 'same place' in h.words()
    h.pick('slot-2', 'sound-3', 'sound-7', 'name', 'seal', 'toggle', 'save')
    h.field('note', '<keep> Leave a lamp on.')
    h.pick('send', 'bridge')
    assert farm.data(p)['area'] == 'hill-stone'
    h.shot('bridge')
    h.walk('bell')
    h.pick('signs', 'cut-2', 'clear', 'save')
    assert 'blank stone' in h.words()
    h.pick('reset', 'toggle', 'rotate', 'undo', 'save')
    s = h.state()
    first = s['letter']['first']
    assert first[2] != s['marks']['2']
    assert s['letter']['note'] == '<keep> Leave a lamp on.'
    h.visit('hill-course')
    h.pick('check', 'sheep-up', 'sheep-up', 'sheep-up', 'check', 'grain-up')
    h.reload()
    h.visit('hill-course')
    assert h.state()['sketch']['0-0']['tally'] == [3, 1]
    h.pick('check', 'sheep-up', 'sheep-up', 'check', 'grain-up', 'grain-up', 'check',
           'sheep-down', 'sheep-down', 'check', 'grain-down', 'check', 'grain-up', 'check')
    turn = ['next', 'way-' + str(1-law), 'back', 'way-' + str(law), 'turn']
    h.pick(*turn)
    for n, count in enumerate([2, 3, 3, 3], start=1):
        for j in range(count):
            h.pick('next')
            if n == 1:
                if not j:
                    h.pick('key-1', 'check', 'undo')
                pairs = [[2, 22], [7, 21], [4, 23]] if j else [[0, 23], [1, 23]]
                row = [x for pair in pairs for x in (pair if law else pair[::-1])]
            if n == 2:
                if not j:
                    h.pick('key-26', 'check')
                    assert 'porter' in h.words()
                    h.pick('reset')
                name = [[2, 0], [0, 6], [4, 5, 1]][j]
                row = name + [25] if law else [25] + name
            if n == 3:
                row = [8 + 'mrlntspkaiuoe'.index(c) for c in ['tu', 'kemi', 'nelu'][j]]
            if n == 4:
                h.pick('left', 'right', 'flip', 'flip')
                h.print_name(j)
            else:
                h.pick(*['key-' + str(x) for x in row])
                if j == 1:
                    h.shot('case-' + str(n))
                h.pick('check')
            assert h.state()['wins'][str(n)] == j+1
        h.pick(*turn)
    h.visit('hill-wire')
    h.pick('chart', 'row-0', 'row-15', 'wire', 'free', 'key-8', 'send', 'key-13', 'send', 'seal', 'letter-0', 'jar')
    assert h.state()['wires']['sent'][0]['ids'] == [8, 13]
    for j in range(3):
        h.wire(j, law)
    h.pick(*turn, 'next')
    h.pick('word-0', 'word-0', 'word-3', 'word-1', 'word-8', 'word-0', 'word-12', 'step', 'prev', 'end', 'home')
    for j in range(2):
        h.pick('next', 'hint', 'show', 'end', 'home')
    h.pick(*turn, 'read', 'sign-7', 'check', 'undo')
    h.shot('six-signs')
    h.pick(*['sign-' + str(x) for x in [0, 6, 2, 6, 3, 7]], 'check')
    assert '<keep> Leave a lamp on.' in h.words()
    h.pick('answer', 'reply-2')
    h.field('message', '<reply> Your door is open.')
    h.pick('seal', 'shelf', 'reader-0', 'pass', 'pass', 'pass', 'shelf', 'pair')
    assert '<reply> Your door is open.' in h.words()
    h.shot('two-letters')
    h.reload()
    saved = h.state()
    h.visit('hill-years')
    h.pick('year-0', 'print', 'year', 'study', 'trial-0')
    for _ in range(7):
        h.pick('hint', 'check')
    h.visit('hill-years')
    h.pick('year-0', 'enter')
    assert h.state()['view'] == 0
    h.walk('bell')
    h.pick('latest', 'page')
    after = h.state()
    assert saved['letter']['first'] == first == after['letter']['first']
    assert saved['money'] == after['money']
    assert saved['scroll'] == after['scroll'] and [v['law'] for v in saved['scroll']] == [law]*7
    summary = p.evaluate('FarmHillScript.summary()')
    assert summary['finished'] and summary['names'] == ['Mape', 'Noki'] and summary['view'] == 6
    assert not h.errors
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        history(browser, 0)
        history(browser, 1)
        browser.close()
        print('Hill · seven centuries, both lines of inheritance and the page under the bridge passed')

