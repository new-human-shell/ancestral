"""The Keyhole, seats, cross-book callbacks, three screenings, and a later life."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('paw', Path(__file__).with_name('farm-paw.py'))
paw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(paw)


def run(browser):
    h = paw.House(browser, width=342)
    p = h.p
    age = p.evaluate('FarmYears.age()')
    h.fixture()
    forest = {'answers': {'0': {'answer': 2}, '1': {'answer': 0}, '2': {'answer': 1}},
              'paws': True, 'loan': {'book': 'A history of the pear', 'stop': 1}}
    p.evaluate("q=>FarmLife.set('quietForest',q)", forest)
    h.enter('notes')
    h.pick('letter-1')
    assert 'ear' in h.words()
    h.pick('notes', 'letter-2')
    assert 'library' in h.words()
    h.pick('notes', 'letter-3')
    assert 'windows' in h.words()
    h.pick('notes', 'letter-0', 'change', 'invite-1')
    assert h.state()['notes']['0']['changed']
    h.enter('trials')
    for i in range(8):
        h.pick('test-'+str(i), 'next', 'view-2', 'pin')
        assert 'either' in h.words()
        h.pick('again', 'clue')
        if i == 5:
            h.shot('keyhole')
        h.pick('pin')
        assert 'We could tell' in h.words()
        h.pick('trials')
    h.pick('paper', 'diff', 'paper', 'same', 'paper', 'desk', 'booth')
    for key in p.evaluate('FarmPawCast.keys'):
        h.pick('sit-'+key, 'reply-0', 'again', 'reply-1', 'stay', 'booth')
        assert h.state()['visits'][key]['heard'] == 3
    h.pick('found', 'every', 'help', 'reply-0', 'stay', 'booth', 'desk')
    h.shot('programme')
    h.pick('notes', 'letter-4', 'sit', 'stay', 'letter', 'notes', 'desk')
    for j in range(3):
        h.enter('dawn')
        h.pick('start')
        if j == 0:
            for i in range(8):
                h.pick('stop-'+str(i), 'walk')
            h.pick('last', 'walk')
        elif j == 1:
            h.pick('stop-7', 'sit', 'reply-1', 'return', 'walk')
        h.pick('door', 'show-'+str(j), 'stay')
        assert h.summary()['ending'] == j
        h.shot('ending-'+str(j))
    assert len(h.state()['endings']) == 3
    h.pick('credits', 'later', 'year-1', 'year-2', 'archive', 'all', 'mira', 'reply-0')
    h.reload()
    h.enter('prints')
    h.pick('show-0', 'archive', 'later')
    assert h.state()['later'] == {'0': True, '1': True, '2': True}
    assert p.evaluate('FarmYears.age()') == age
    assert p.evaluate("FarmLife.get('quietForest')") == forest
    assert p.evaluate('FarmPawTrials.ready(FarmPawState.read())')
    assert len(h.state()['endings']['0']['walk']) == 8
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        run(browser)
        browser.close()
        print('Doctor · evidence, all fourteen companions, eight visits, three mornings and old prints passed')
