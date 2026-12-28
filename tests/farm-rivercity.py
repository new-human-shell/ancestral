"""Play We’s Lower River across all three generations, offline, on a small phone."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


class River:
    def __init__(self, browser):
        p, self.errors = farm.household(browser, 15, 30)
        self.p = p
        p.context.set_offline(True)
        p.set_viewport_size({'width': 340, 'height': 720})
        p.set_default_timeout(4000)
        p.evaluate("FarmLife.open('we')")
        farm.click(p, '[data-bk=to-river-arrive]')
        self.verify('book')
        self.shot('arrival')

    def shot(self, label):
        if os.getenv('RIVER_SHOTS'):
            self.p.screenshot(path=os.environ['RIVER_SHOTS'] + '/rv-' + label + '.png')

    def state(self):
        return self.p.evaluate('FarmRiver.read()')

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
        farm.walk(self.p, 'portal' if target else 'look', key, 'rivercity-' + target if target else 'modal', 20000)
        self.verify(key)

    def field(self, key, text):
        self.p.locator('[data-river="' + key + '"]').fill(text)

    def reload(self):
        self.p.reload()
        self.p.clock.run_for(300)
        self.verify('reload')

    def lesson(self, i, j=0, check=False):
        self.visit('river-trades')
        self.pick('trade-' + str(i), 'learn-' + str(j))
        seq = self.p.evaluate("""([i,j])=>FarmRiverTrades.solve(i,j,FarmRiver.read().games[i].v)""", [i,j])
        assert seq, (i, j)
        if check:
            self.shot('lesson-%s-%s' % (i,j))
            image = "modal.querySelector('canvas').toDataURL()"
            before = self.p.evaluate(image)
            self.pick('hint', 'move-' + seq[0])
            assert self.p.evaluate(image) != before, (i,j)
            if i == 0 and j == 0:
                self.reload()
                self.visit('river-trades')
                self.pick('trade-0', 'resume')
                assert self.state()['games']['0']['steps'] == 1
            self.pick('undo')
            assert self.p.evaluate(image) == before, (i,j)
        self.pick(*['move-' + k for k in seq], 'finish')
        assert self.state()['mastery'][i] > j

    def close(self):
        assert not self.errors, self.errors
        self.p.close()


def history(browser):
    r = River(browser)
    p = r.p
    assert not p.evaluate('FarmRiverCity.summary().entered')
    r.pick('enter', 'home', 'house-0', 'move', 'enter')
    assert r.state()['trace']['firstRoom'] == 'reed'
    r.shot('home-live')
    r.walk('exit', 'dock')
    r.walk('exit', 'ford')
    r.shot('ford-live')
    r.walk('market', 'market')
    r.walk('court', 'court')
    r.walk('witness')
    r.shot('witnesses')
    r.visit('river-map')
    r.shot('plan')
    r.pick('street-gate', 'visit-archive')
    r.walk('exit', 'gate')
    r.walk('dig', 'dig')
    r.walk('lamp')
    r.pick('word-0')
    for i in range(4):
        r.pick('guess-' + str((i+1)%4), 'guess-' + str(i), 'next')
    assert len(r.state()['words']) == 4
    cases = p.evaluate("FarmRiverStory.cases")
    assert len(cases) == 12
    ages = set()
    for n, case in enumerate(cases):
        item = case['item']
        if n % 4 == 0:
            gen = n // 4
            age = p.evaluate('FarmRiverPeople.years(FarmRiver.read(),2)')
            assert age == 10 + gen*22
            ages.add(age)
            # Lio and the reader keep returning to the underwater room.
            r.lesson([2,3,5][gen])
            r.visit('river-guide')
            r.pick('home', 'kin', 'keep-' + str(gen%2))
            assert len(r.state()['homeStories']['0']) == gen+1
            r.shot('child-' + str(age))
        if not r.state()['pack'][item]:
            r.lesson(item)
        r.visit('river-assembly')
        assert p.evaluate('FarmRiver.flood(FarmRiver.read())') == (n in [3,7,10])
        if n in [0,3]:
            r.shot('assembly-' + str(n))
        r.pick('hear-' + str(n%2))
        r.wait()
        r.pick('witness', 'next')
        r.wait()
        choice, hand = n%2, (n//2+1)%2
        r.pick('witness', 'decide', 'rule-' + str(choice), 'copy')
        if n == 0:
            r.shot('copy')
        r.pick('hand-' + str(hand))
        r.field('note', 'Under the hand <' + str(n+1) + '>')
        if n == 4:
            r.reload()
            r.visit('river-assembly')
            r.pick('copy', 'hand-' + str(hand))
        r.pick('seal')
        state = r.state()
        assert len(state['records']) == n+1
        last = state['records'][-1]
        assert last['choice'] == choice and last['hand'] == hand
        assert last['note'] == 'Under the hand <' + str(n+1) + '>'
        assert last['first'] == last['ids'][n%2]
        assert sum(state['publicWorks']) == n+1
        if n == 0:
            assert p.evaluate("FarmRiverCity.edges('kiln',FarmRiver.read()).east") == 'press'
            r.pick('lens', 'roll-0', 'walk')
            r.walk('pan', 'pan')
            r.visit('river-archive')
            r.pick('lens', 'roll-1', 'walk')
            r.walk('press', 'press')
            r.visit('river-archive')
            r.pick('lens', 'kept')
            assert r.state()['records'] == state['records']
        if n in [3,7]:
            assert 'Twenty-two years later' in r.words()
            r.shot('later-' + str(n))
            r.pick('family', 'old-0')
            assert p.evaluate('!FarmRiverPeople.live(FarmRiver.read()).includes(0)')
    assert ages == {10,32,54}
    assert p.evaluate('FarmRiverCity.summary().finished')
    r.pick('dig')
    r.shot('dig-live')
    for n in range(12):
        if n == 3:
            r.pick('object-7')
            assert 'different season' in r.words()
        r.pick('object-' + str(n), 'next')
    assert 'pad of a single finger' in r.words()
    assert 'Under the hand <12>' in r.words()
    r.shot('last')
    r.pick('answer')
    r.field('title', 'The Other Window')
    r.field('answer', 'One more day for Lio <b>always</b>')
    r.pick('write')
    assert 'Ramya' in r.words() and '<b>always</b>' in r.words()
    r.shot('reply')
    r.reload()
    r.visit('river-guide')
    r.pick('next', 'answer')
    assert r.state()['final']['title'] == 'The Other Window'
    r.pick('back', 'day')
    assert farm.data(p)['area'] == 'rivercity-ford'
    r.close()
    print('Lower River · 12 decisions, 24 witnesses, two streets, three ages and the buried account passed')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        history(browser)
        browser.close()
