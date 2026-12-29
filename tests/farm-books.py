"""Read every book on a phone, open the school and carry Ari’s duet home."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 14, 0)

    def tap(*keys):
        for key in keys:
            button = p.locator(f'[data-bk="{key}"]')
            assert button.count() == 1, (key, p.locator('#modal').inner_text(), errors)
            reveal(p, button)
            button.tap(timeout=2500)
            p.clock.run_for(25)
            assert not errors, (key, errors)
            assert p.evaluate("modal.scrollWidth <= modal.clientWidth + 1"), (key, 'horizontal scroll')

    def field(name, text):
        p.locator(f'[data-bk-field="{name}"]').fill(text)

    def read(key):
        return p.evaluate('k=>FarmLife.get(k)', key)

    def resume(book):
        p.reload()
        p.clock.run_for(250)
        p.evaluate('k=>FarmBooks.open(k)', book)

    p.evaluate('FarmBooks.open()')
    tap('to-math', 'row', 'cross')
    assert 'gap' in p.locator('.bk-status').inner_text()
    tap('row', 'row')
    field('word', 'pile')
    tap('cross', 'zoom', 'zoom')
    resume('math')
    assert read('books')['math']['zoom'] == 2
    field('speed', '6')
    tap('measure', 'east', 'east', 'north', 'north', 'moor', 'swap', 'neg-x', 'turn', 'up', 'up')
    assert 'stairs' in p.locator('.bk-status').inner_text()
    tap('margin', 'restore', 'up')
    assert 'pile' in p.locator('.bk-story').inner_text()
    field('reply', '<b>It was me.</b>')
    tap('sign')
    assert not p.locator('.bk-story b').count()
    assert '<b>It was me.</b>' in p.locator('.bk-story').inner_text()

    tap('shelf', 'to-sudo', 'bit-4', 'bit-1', 'power', 'boot-0', 'boot-1', 'boot-2', 'boot-3', 'ls')
    assert 'command not found' in p.locator('.bk-term').inner_text()
    tap('glob')
    field('hello', 'Hello Earth')
    tap('write', 'status')
    assert '139' in p.locator('.bk-term').inner_text()
    tap('bench', 'bash', 'matched', 'missed', 'gcc', 'fixed', 'vla', 'trace', 'slot', 'follow', 'install')
    assert 'exit 0' in p.locator('.bk-term').inner_text()
    tap('keep')

    tap('shelf', 'to-we', 'site-1', 'site-0', 'compare', 'pair-0', 'pair-1',
        'rain', 'site-2', 'site-3', 'compare', 'elhanan', 'gloss')
    text = p.locator('.bk').inner_text()
    assert all(word in text for word in ('Elhanan', 'David', 'olive grove', 'Hello Earth'))
    tap('bind')

    tap('shelf', 'to-radical', 'sleep', 'morning', 'two', 'read', 'read', 'read', 'leave',
        'wait', 'trace', 'dawn')
    assert 'book-two-cups' not in read('discoveries')
    tap('morning', 'one', 'leave', 'wait', 'wait', 'trace', 'dawn')
    assert 'book-two-cups' in read('discoveries')

    tap('shelf', 'to-writing', 'stone', 'stone', 'stone', 'home', 'sheep', 'read', 'wedge-0', 'wedge-1',
        'wedge-2', 'dry', 'wave', 'keep-b', 'heb-ב', 'heb-י', 'heb-ת', 'check', 'han-日', 'han-月',
        'shine')
    p.set_viewport_size({'width':320,'height':568})
    switches=p.locator('.bk-eight button')
    assert switches.evaluate_all("""buttons=>buttons.length===8&&buttons.every((b,i)=>
      b.innerText.startsWith(String(128>>i))&&b.offsetWidth>=44&&b.offsetHeight>=44
      &&b.scrollWidth<=b.clientWidth+1)""")
    p.locator('.bk-help summary').tap()
    p.clock.run_for(100)
    assert p.locator('.bk-help p').evaluate('el=>el.getBoundingClientRect().bottom<=innerHeight')
    tap('bit-64', 'bit-2')
    assert '64 + 2 = 66' in p.locator('.bk-note').inner_text()
    tap('send')
    tap('shelf', 'to-school', 'place-2', 'place-1', 'place-0', 'place-3', 'bell',
        'jason', 'move', 'move', 'join', 'turn', 'run', 'mei')
    assert read('schoolOpen')
    field('newWord', 'tulu')
    tap('example-0', 'example-2', 'infer', 'ramya', 'break', 'run')
    assert 'Instruction 2' in p.locator('.bk-status').inner_text()
    tap('op-1', 'op-2', 'op-2', 'op-2', 'op-3', 'run', 'mark',
        'beat-0', 'beat-2', 'beat-5', 'beat-6', 'listen')
    p.clock.run_for(270)
    assert p.locator('.bk-play').count() == 1
    assert p.locator('.bk-slots button').evaluate_all('buttons=>buttons.every(b=>b.offsetWidth>=44)')
    tap('record', 'future')
    assert 'bookcase' in p.locator('.bk-story').inner_text()
    tap('beat-1', 'beat-3', 'beat-4', 'beat-7', 'answer')
    assert read('graduate')

    tap('to-workshop')
    p.locator('[data-thread="0"]').tap()
    assert read('books')['workshop']['draft'][0] == '1'
    tap('duet', 'palette', 'warp', 'lift', 'shuttle', 'repeat', 'give')
    resume('workshop')
    assert read('wrap') and read('wrapPattern')['design'] == '1010011001011001' * 4
    assert all(read('books')[k]['done'] for k in ('math', 'sudo', 'we', 'radical', 'writing', 'school', 'workshop'))
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(b)
        b.close()
        print('Reading room, school and weaving passed')
