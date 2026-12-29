"""All original Pine Valley jacket illustrations and two-page offline previews."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 45, vacation=True)
    p.context.set_offline(True)
    p.evaluate('FarmPineBooks.open()')
    # Use the shelf entries themselves so a new title with no artwork fails.
    expected = 'love unicorns cheese broccoli tollbooth clown worst babar travels king children christmas parenting snow chair ducklings house'.split()
    assert p.locator('.pine-shelf button').evaluate_all("bs=>bs.map(b=>b.dataset.choice.slice(5))") == expected[:-4] + ['worth'] + expected[-4:]
    for width, height in [(320,568), (568,320), (390,844)]:
        p.set_viewport_size(dict(width=width, height=height))
        failures = p.evaluate("""ids=>{
          const issues=[],art=new Set(),paragraphs=new Set();
          const click=key=>modal.querySelector('[data-choice="'+key+'"]').click();
          for(const id of ids){
            const check=(page,selector)=>{
              const picture=modal.querySelector(selector+' canvas');
              if(!picture.getAttribute('aria-label'))issues.push([id,page,'label']);
              art.add(picture.toDataURL());
              if(modal.scrollWidth>modal.clientWidth+1||modal.scrollHeight>modal.clientHeight+1)
                issues.push([id,page,modal.scrollWidth,modal.clientWidth,modal.scrollHeight,modal.clientHeight]);
              if(modal.innerText.includes('Joey Tribbiani'))issues.push([id,page,'slip']);
            };
            click('book-'+id);
            check(0,'.pine-binding');
            if(modal.querySelector('.pine-lettering').textContent!==document.getElementById('modal-title').textContent)
              issues.push([id,'title']);
            click('preview');
            for(const page of [1,2]){
              if(page===2)click('next');
              check(page,'.pine-leaf');
              if(!modal.querySelector('.pine-folio').innerText.includes('preview · '+page+' of 2'))issues.push([id,page,'folio']);
              const line=modal.querySelector('.pine-words').innerText;
              if(line.length<40)issues.push([id,page,'copy']);
              paragraphs.add(line);
            }
            click('previous');
            if(modal.querySelector('.pine-leaf').dataset.page!=='1')issues.push([id,'back']);
            click('cover');click('shelf');
          }
          if(art.size!==51||paragraphs.size!==34)issues.push(['duplicates',art.size,paragraphs.size]);
          return issues;
        }""", expected)
        assert not failures, (width, height, failures)
    # The full book has its own reflowable reader and remembers its place.
    p.evaluate("FarmPineBooks.open()")
    search = p.get_by_role('searchbox', name='Find a book')
    search.fill("Stardew")
    p.locator('[data-choice="book-worth"]').click()
    p.locator('[data-choice="read-worth"]').click()
    p.locator('[data-worth="next"]').click()
    p.locator('[data-worth="next"]').click()
    assert p.locator('.dw article').is_visible()
    assert p.evaluate('FarmLife.get("books").worth.offset>0 || FarmLife.get("books").worth.row>0')
    p.locator('[data-worth="shelf"]').click()
    assert p.get_by_role('searchbox', name='Find a book').input_value() == 'Stardew'
    p.evaluate('FarmPineBooks.open()')
    # Keep the title search intact, hide Joey's slip until the inside cover
    # is inspected, and turn the preview with touch and physical arrow keys.
    find = p.get_by_role('searchbox', name='Find a book')
    find.fill('Munsch')
    p.tap('[data-choice=book-love]')
    p.tap('.pine-binding')
    assert 'Joey Tribbiani' in p.locator('#modal').inner_text()
    assert p.locator('time').get_attribute('datetime') == '2003-10-23'
    p.tap('[data-choice=preview]')
    leaf = p.locator('.pine-leaf')
    cdp = p.context.new_cdp_session(p)
    rect = leaf.bounding_box()
    for kind, fraction in [('Start', .8), ('Move', .5), ('Move', .2), ('End', None)]:
        pts = [] if fraction is None else [dict(x=rect['x']+fraction*rect['width'], y=rect['y']+70)]
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=pts))
    assert leaf.get_attribute('data-page') == '2'
    p.keyboard.press('ArrowLeft')
    assert leaf.get_attribute('data-page') == '1'
    p.keyboard.press('ArrowRight')
    assert leaf.get_attribute('data-page') == '2'
    p.tap('[data-choice=cover]')
    p.tap('[data-choice=shelf]')
    assert find.input_value() == 'Munsch'
    assert p.locator('.pine-shelf button').count() == 1
    assert not p.evaluate('FarmPineBooks.carrying()')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS 17 Pine Valley covers, 34 preview pages, offline controls and checkout slip')
