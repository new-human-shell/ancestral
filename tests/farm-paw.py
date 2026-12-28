"""Doctor's Other Morning. Walk out of Radicalize and keep a reversible film."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


# Independent action strips for A, B, both at once, and the outtake in B.
MOVES = [
    ('llplurrrp', 'rrprulllp', 'llprrrrprulllp', 'lllururrm'),
    ('lllurmrrp', 'rrrulmllp', 'llmrrrrmrulllp', 'lllum'),
    ('dllwwprrrrwwwwwwm', 'dllwwwwwwprrrrwwwwwm', 'wwlldpwwwpwwrrrrmwwwm', 'dw'),
    ('upllpldrp', 'rrprulp', 'rrprulpllpllpldrp', 'ullurrw'),
    ('rruwpurp', 'lluwpulp', 'lluwpuulpulp', 'lluurrm'),
    ('rurrrrdrp', 'mrwurmrrrdrp', 'mrwurmrrrdrp', 'mrwururw'),
    ('ldppuurrrp', 'rdppuulllp', 'ldppuurrrlldrrdppppuulllp', 'rrruw'),
    ('llrrrrrdlllp', 'llwwwwldrrrp', 'llrrrrrdlllprrulwwwwrdlllp', 'lurm')
]


class House:
    def __init__(self, browser, width=340, motion=False):
        self.p, self.errors = farm.household(browser, 15, 30)
        p = self.p
        p.context.set_offline(True)
        p.set_viewport_size({'width': width, 'height': 720})
        p.emulate_media(reduced_motion='no-preference' if motion else 'reduce')
        p.set_default_timeout(7500)
        p.evaluate("FarmLife.open('radical')")
        farm.click(p, '[data-bk=to-paw-arrive]')
        self.book = p.evaluate("FarmLife.get('books').radical")
        self.check('book')
        assert 'Doctor' in self.words()

    def shot(self, name):
        if os.getenv('PAW_SHOTS'):
            self.p.screenshot(path=str(Path(os.environ['PAW_SHOTS']) / ('paw-' + name + '.png')))

    def words(self):
        return self.p.evaluate('modal.innerText')

    def state(self):
        return self.p.evaluate('FarmPawState.read()')

    def summary(self):
        return self.p.evaluate('FarmPaw.summary()')

    def check(self, action):
        assert not self.errors, (action, self.errors)
        issue = self.p.evaluate("""() => {
          if (!modal.open) return null;
          if (modal.innerText.includes('undefined') || modal.scrollWidth > modal.clientWidth + 1) return 'page';
          const seen = new Set();
          for (const b of modal.querySelectorAll('button[data-choice]')) {
            if (seen.has(b.dataset.choice)) return 'duplicate ' + b.dataset.choice;
            seen.add(b.dataset.choice);
            if (b.scrollWidth > b.clientWidth + 2) return b.innerText;
          }
          return null;
        }""")
        assert issue is None, (action, issue, self.words())

    def pick(self, *choices):
        self.p.evaluate("""list => {
          for (const key of list) {
            const b=modal.querySelector('[data-choice="'+key+'"]');
            if (!modal.open || !b || b.disabled) throw Error(key+' in '+modal.innerText);
            b.click();
          }
        }""", choices)
        self.p.clock.run_for(22)
        self.check(choices)

    def enter(self, name):
        self.p.evaluate("name=>{FarmLife.open('paw-'+name)}", name)
        self.p.clock.run_for(22)
        self.check(name)

    def film(self, commands):
        self.pick(*['go-'+k for k in commands])

    def reload(self):
        self.p.reload()
        self.p.clock.run_for(350)
        self.check('reload')

    def fixture(self, cuts=1):
        """Print only the requested earlier exposures. No tests, dreams or endings."""
        self.p.evaluate("""({cuts,moves})=>{
          const S=FarmPawState, M=FarmPawModel, s=S.read();
          s.opened=true;s.focus=1;
          for (let i=0;i<8;i++) {
            for (let m=0;m<cuts;m++) {
              const film=moves[i][m];
              const replay=M.run(M.group(i,m),film);
              if (!M.all(replay.boards) || replay.film!==film) throw Error('film '+i+' '+m);
              s.clips[S.key(i,m)]={film,best:film,print:film};
            }
            s.notes[i]={choice:i%2,from:0,first:i%2};
          }
          S.write(s);
        }""", {'moves': MOVES, 'cuts': cuts})

    def close(self):
        assert not self.errors, self.errors
        assert self.p.evaluate("FarmLife.get('books').radical") == self.book
        self.p.close()


def run(browser):
    h = House(browser)
    p = h.p
    h.shot('title')
    h.pick('light', 'focus-0', 'first', 'strip-0', 'play')
    h.shot('first')
    # Reach a target with a real canvas coordinate and use a keyboard paw.
    p.evaluate("""()=>{
      const el=modal.querySelector('[data-doctor=frame0]'),r=el.getBoundingClientRect();
      el.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+r.width*48/224,clientY:r.top+r.height*98/112}));
    }""")
    p.clock.run_for(160)
    assert h.state()['clips']['0A']['film'] == 'll'
    p.keyboard.press('p')
    assert h.state()['clips']['0A']['film'] == 'llp'
    h.pick('undo')
    h.reload()
    h.enter('arrive')
    h.pick('resume', 'redo')
    assert h.state()['clips']['0A']['film'] == 'llp'
    h.pick('look', 'hint', 'nudge')
    assert len(h.state()['clips']['0A']['film']) == 4
    h.pick('reset')
    for i, (path, _, _, _) in enumerate(MOVES):
        if i:
            h.enter('street')
            h.pick('reel-'+str(i), 'strip-0', 'play')
        h.shot('set-'+str(i))
        h.film(path)
        assert h.state()['clips'][str(i)+'A']['print'] == path
        h.pick('uncut', 'redo', 'watch', 'next', 'jump', 'take')
        h.pick('finish', 'invite', 'invite-'+str(i % 2))
    assert h.summary()['notes'] == h.summary()['seen'] == 8
    assert not h.summary()['finished']
    h.enter('dawn')
    h.pick('start', 'stop-0', 'walk', 'stop-6', 'walk')
    h.shot('street')
    h.reload()
    h.enter('dawn')
    h.pick('continue', 'door', 'show-1', 'stay')
    h.shot('breakfast')
    assert h.summary()['finished'] and h.summary()['ending'] == 1
    assert [v['i'] for v in h.state()['endings']['1']['walk']] == [0, 6]
    h.pick('credits', 'later', 'year-1', 'year-2', 'archive', 'show-1', 'desk', 'book')
    assert p.locator('[data-book=radical]').count() == 1
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        run(browser)
        browser.close()
        print('Doctor · book entrance, eight reels, keyboard and touch, saved walk and breakfast passed')
