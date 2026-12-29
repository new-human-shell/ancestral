"""Original Pine Valley jackets, illustrated previews and Radicalize chapter 47."""
import hashlib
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
            if(id==='parenting'){
              const page=modal.querySelector('.parenting-page');
              if(!page.innerText.includes('ragstone')||page.innerText.includes('Hi there.')||
                modal.querySelector('input,[data-choice=next]')||modal.scrollWidth>modal.clientWidth+1||
                page.scrollWidth>page.clientWidth+1||page.clientHeight<100)issues.push([id,'preview',page.clientHeight]);
              click('cover');click('shelf');
              continue;
            }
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
          if(art.size!==49||paragraphs.size!==32)issues.push(['duplicates',art.size,paragraphs.size]);
          return issues;
        }""", expected)
        assert not failures, (width, height, failures)
    # The source is the text manuscript selected by ld/master.tex, SHA-256
    # of the file before escaping. Check the actual displayed text too.
    raw = p.evaluate('FarmParentingText')
    assert hashlib.sha256(raw.encode()).hexdigest() == '13705cac167406a5da3bb5d6074df0394d7d243d1656bb486fe5234b82f257dc'
    pages = p.evaluate('''()=>{
      FarmParenting.read();
      const page=modal.querySelector('.parenting-page');
      const all=[page.innerText];
      const next=modal.querySelector('[data-choice=next]');
      while(!next.disabled && all.length<150){
        next.click();
        if(page.scrollWidth>page.clientWidth+1)throw Error('Paper overflow');
        all.push(page.innerText);
      }
      closeModal();
      FarmParenting.read();
      if(page===modal.querySelector('.parenting-page')||modal.querySelector('.parenting-page').innerText!==all.at(-1))
        throw Error('Lost place');
      closeModal();
      FarmPineBooks.open();
      modal.querySelector('[data-choice=book-parenting]').click();
      modal.querySelector('.pine-binding').click();
      if(modal.querySelector('.parenting-page').innerText!==all[0]||modal.querySelector('[data-choice=next]'))
        throw Error('Library preview must stay on page one');
      return all;
    }''')
    assert len(pages)>15 and 'Welcome to earth.' in pages[1]
    prose=' '.join(line for line in raw.splitlines() if not line.startswith('```') and line.strip().strip('=-'))
    import re
    prose=re.sub(r'\*(?!\()([^*\n]+)\*',r'\1',prose)
    source=prose.split()
    printed=' '.join(pages).split()
    for i,(a,b) in enumerate(zip(source,printed)):
        assert a==b, (i,source[i-3:i+5],printed[i-3:i+5])
    assert len(source)==len(printed)
    print('PASS first leaf, full chapter and saved position,',len(pages),'pages')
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
    print('PASS 17 Pine Valley covers, 33 preview pages, offline controls and checkout slip')
