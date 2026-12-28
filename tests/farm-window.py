"""The east window. Solve the models, read both accounts and leave a note."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    page, errors = farm.household(browser, 9, 30)
    page.set_viewport_size({'width': 340, 'height': 720})
    page.set_default_timeout(3000)
    page.context.set_offline(True)

    def check(k, ms=35):
        page.clock.run_for(ms)
        assert not errors, (k, errors)
        assert page.evaluate('modal.open && modal.scrollWidth<=modal.clientWidth+1'), k
        assert 'undefined' not in page.locator('#modal').inner_text(), k

    def press(*keys):
        page.evaluate("""keys=>{for(const k of keys){
          const b=modal.querySelector('[data-bk="'+k+'"]');
          if(!b)throw Error(k+' '+modal.innerText);
          b.click();
        }}""", list(keys))
        check(keys)

    def stamp(text):
        page.evaluate("""word=>{for(const v of word){
          const b=modal.querySelector('[data-hanzi="'+v+'"]');
          if(!b)throw Error(v+' '+modal.innerText);
          b.click();
        }}""", text)
        press('stamp')

    def state():
        return page.evaluate("FarmLife.get('books').fold.paths.pane")

    def shot(label):
        if os.environ.get('WINDOW_SHOTS'):
            page.screenshot(path=os.environ['WINDOW_SHOTS']+'/wd-'+label+'.png')

    def reload():
        page.reload()
        page.clock.run_for(320)
        page.evaluate("FarmLife.open('window-pages')")
        check('reload')

    # Each puzzle has a path under either reference frame. Verify by using
    # the same model exported to the interactive book. Save solutions for a
    # playthrough with no automatic solves.
    solutions = page.evaluate("""()=>{
      const answers={};
      for(const anchor of ['star','house'])for(let k=0;k<8;k++)for(let j=0;j<2;j++){
        const g=FarmWindow.instrument(k,j,anchor),path=[];
        let s=g.initial;
        for(let t=0;t<80&&!g.won(s);t++){
          const m=FarmWindow.clue(g,s);
          if(m==null||m<0)throw Error([anchor,k,j,s]);
          path.push(m);
          s=g.step(s,m);
        }
        if(!g.won(FarmWindow.model(g,path)))throw Error([k,j,path]);
        answers[anchor+k+j]=path;
      }
      return answers;
    }""")
    page.evaluate("FarmLife.open('fold')")
    press('promise', 'pane')
    shot('arrival')
    press('star', 'next')
    chapters = page.evaluate('FarmWindowStory.chapters')
    for n, chapter in enumerate(chapters):
        first = n % 2
        press('open-'+str(first))
        for j in [first, 1-first]:
            paper = chapter['plates'][j]
            assert paper[0] in page.locator('#modal').inner_text()
            shot(f'story-{n}-{j}')
            press('enter')
            if n == 0 and j == 0:
                press('hint')
                page.locator('[data-bk=undo]').tap()
            if n == 2 and j == 0:
                page.keyboard.press('ArrowRight')
                check('keyboard')
                assert state()['pages']['2']['sides'][0]['path'] == [1]
                press('undo')
            if n == 3 and j == 0:
                press('move-1', 'panes', 'next', 'undo')
                reload()
                assert state()['anchor'] == 'star'
            if n == 5 and j == 1:
                canvas = page.locator('.bk-scene').bounding_box()
                page.touchscreen.tap(canvas['x']+canvas['width']*58/176, canvas['y']+canvas['height']*23/104)
                check('touch channel')
                assert state()['pages']['5']['sides'][1]['path'] == [0]
                press('undo')
            shot(f'puzzle-{n}-{j}')
            path = solutions['star'+str(n)+str(j)]
            press(*['move-'+str(i) for i in path])
            shot(f'clear-{n}-{j}')
            press('read')
            if n == 0 and j == 0:
                page.locator('[data-hanzi="人"]').tap()
                press('stamp')
                assert 'Place 1' in page.locator('#modal').inner_text()
                press('undo')
            if n == 3 and j == 1:
                press('script')
                assert state()['simple']
            stamp(paper[2])
            assert paper[2] in state()['words']
            shot(f'word-{n}-{j}')
            press('next')
        if n == 4:
            press('words', 'find-日出', 'back', 'back')
            assert state()['stage'] == 6
        shot(f'family-{n}')
        stamp(chapter['task'])
        press('answer-'+str(n%2))
        assert state()['done'] == list(range(n+1))
        if n != 7:
            press('continue')
    press('write', 'card-3')
    line = 'Keep this <at home> & tell me something.'
    page.locator('[data-bk-field=paneLine]').fill(line)
    press('write')
    assert state()['note']['line'] == line and state()['complete']
    assert line in page.locator('#modal').inner_text()
    shot('ending')
    press('messages')
    for k in range(14):
        press('message-'+str(k))
        for _ in range(9):
            if page.locator('[data-bk=again]').count():
                break
            press('help')
        assert page.locator('[data-bk=again]').count(), (k, state())
        press('back')
    assert page.evaluate("FarmLife.get('discoveries').includes('pane-press')")
    press('panes', 'pane-1', 'seen-0', 'replay', 'enter')
    for _ in range(3):
        press('hint')
    press('read', 'return', 'panes')
    assert len(state()['done']) == 8
    press('anchor', 'house', 'pane-0', 'seen-0', 'replay', 'enter')
    press(*['move-'+str(i) for i in solutions['house00']])
    press('read', 'return', 'panes', 'letter')
    page.evaluate("FarmLife.set('age',28)")
    reload()
    press('later')
    page.locator('[data-bk-field=paneReply]').fill('I did.')
    press('reply')
    reload()
    assert line in page.locator('#modal').inner_text() and state()['reply'] == 'I did.'
    shot('later')
    press('again', 'panes', 'atlas', 'pane', 'words')
    assert '38 expressions' in page.locator('#modal').inner_text()
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(browser)
        browser.close()
    print('The Window Between Pages passed both reference frames, 16 puzzles, 8 family scenes and 38 expressions.')
