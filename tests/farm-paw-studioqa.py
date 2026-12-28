"""Build a set and solve all three cuts of all twelve visiting rooms."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('paw', Path(__file__).with_name('farm-paw.py'))
paw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(paw)


FILMS = [
    ('ulurrulp', 'lurrulp', 'ulurrulp'),
    ('rururrup', 'rdruurrdp', 'ddrururrpup'),
    ('ulurrrrp', 'dllulup', 'dlluluprrrrp'),
    ('rururp', 'ruullllllrrrp', 'ruullllllrrrp'),
    ('rrullulup', 'rrulldldrulp', 'rrulldldrulpup'),
    ('urruulp', 'ululddrrp', 'ululddrrpruulp'),
    ('rrullllurrrp', 'rrullllurdrrp', 'lllullrrulurrdrprp'),
    ('rrruullllrrp', 'llulurrrullp', 'llulurrrullpllrrp'),
    ('rrurrrulddluulp', 'rdrrurrullddlp', 'drrurrrulldrddllpruulp'),
    ('rrrrrululllup', 'llllldrrdrrruup', 'rrrrrulullluplddrrrp'),
    ('rrurrurdlllullrup', 'llruldllulp', 'rrurrurdllluldlllurruprldp'),
    ('rrrruluulllllrurp', 'rrrlulllrulluulp', 'rrurrrdlulllllrurprrlulp'),
    ('urrrrrllurrrlup', 'dlllllururrldrup', 'urrrrrdldlllllururrldrrlup')
]


def run(browser):
    h = paw.House(browser, width=324)
    p = h.p
    h.pick('light', 'focus-1', 'desk')
    h.enter('studio')
    assert 'two invitations' in h.words()
    h.fixture()
    h.enter('studio')
    h.pick('lesson', 'sets', 'new')
    name = 'The <orange> room & "you"'
    p.locator('[data-doctor=title]').fill(name)
    h.pick('stamp-put', 'stamp', 'undo', 'cursor-r', 'stamp-hole', 'stamp')
    assert 11 in h.state()['pawDrafts']['0']['gaps']
    h.pick('undo', 'paint-3')
    h.shot('workroom')
    h.reload()
    h.enter('studio')
    h.pick('sets', 'slot-0')
    assert p.locator('[data-doctor=title]').input_value() == name
    h.pick('check')
    assert 'Both rooms work' in h.words()
    h.pick('store')
    assert name in h.words() and not p.locator('orange').count()
    for i, films in enumerate(FILMS):
        if i:
            h.enter('studio')
            h.pick('orders', 'order-'+str(i-1))
        for m, path in enumerate(films):
            h.pick('cut-'+str(m))
            if i in (0, 8) and m != 1:
                h.shot('studio-'+str(i)+'-'+str(m))
            h.film(path)
            assert 'Open the box' in h.words()
            h.pick('finish', 'box')
    assert p.evaluate('FarmPawStudio.dual(FarmPawState.read()).length') == 12
    h.pick('studio', 'thirteen', 'sets', 'slot-0', 'edit', 'paint-1', 'check', 'store')
    assert h.state()['studio']['0']['set']['look'] == 1
    h.pick('previous')
    assert h.state()['studio']['0']['set']['look'] == 3
    assert h.state()['lists']['s0AB']['print'] == FILMS[0][2]
    h.pick('copy', 'discard', 'keep', 'discard', 'discard')
    assert '1' not in h.state()['pawDrafts']
    # A cat without a route up should be reported honestly in the editor.
    assert p.evaluate("""()=>{
      const U=FarmPawStudio, d=U.defaultSet;
      const v=U.test({...d,stairs:[]});
      if(v.some(Boolean))return false;
      if(!U.stamp(d,'hole',d.c).error)return false;
      if(!U.stamp(d,'stair',19).error)return false;
      const q=U.stamp(d,'c',d.x).s;
      return q.x===d.c&&q.c===d.x;
    }""")
    # Solomon's present-day save can supply a new set, without replaying
    # a visit or moving any of his objects.
    tracks = {'marks': {'ramya': 1, 'jason': 0, 'mei': 1, 'luna': 0}, 'click': True, 'ending': 1}
    p.evaluate("q=>FarmLife.set('paws',q)", tracks)
    h.enter('studio')
    h.pick('borrowed')
    assert 'A square of afternoon' in h.words()
    h.pick('borrow', 'check', 'store')
    assert h.state()['studio']['1']['set']['c'] == 18
    assert p.evaluate("FarmLife.get('paws')") == tracks
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        run(browser)
        browser.close()
        print('Doctor · local workshop, repairable drafts, restored set, twelve visitors and thirty-nine cuts passed')
