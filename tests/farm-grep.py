"""Offline phone search, book jumps and shared virtual paths on the laptop."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev=p.evaluate
    def tap(selector):
        p.locator(selector).tap()
        p.clock.run_for(80)
        assert not errors,errors
    def term(command):
        p.fill('#tty-input',command)
        p.keyboard.press('Enter')
        return p.locator('.tty-log > div').last.text_content()

    home='/US/NC/Wilmington/Susie and Mark/'
    last=home+'upstairs bookcase/Puppy Love/06.txt'
    ev(r"""() => {
      FarmWorldText.register('/US/NC/Wilmington/Susie and Mark/test/item.txt',
         'A hidden <tag>\u0026 item\nPiper’s dinner', {open:(back,hit)=>{window.opened=hit.number;back();}});
      FarmWorldText.register('US/NC/Wilmington/Susie and Mark II/test/item.txt','Piper’s dinner');
      localStorage.privateNote='Never in this index';
    }""")
    tap('#farm-telephone')
    assert not p.locator('[data-app=shell]').count()
    tap('[data-app=grep]')
    field=p.locator('.grep-tools input')
    assert 'Puppy Love' in p.locator('.grep-results').text_content()
    field.fill('Never in this index')
    assert not p.locator('.grep-file').count()
    field.fill('only piper')
    tap('.grep-tools button')
    assert not p.locator('.grep-file').count()
    tap('.grep-tools button')
    assert p.locator('.grep-file code').inner_text()==last
    assert p.locator('.grep-file mark').inner_text()=='Only Piper'
    tap('.grep-file')
    assert p.locator('.puppy-controls output').inner_text()=='Page 6 / 6'
    ev('handleBack()')
    assert field.input_value()=='only piper'
    field.fill('microwaved bunny')
    tap('.grep-file')
    assert p.locator('.puppy-controls output').inner_text().startswith('2 / ')
    tap('[data-grep-back]')
    field.fill("piper's dinner")
    assert p.locator('.grep-file').count()==2
    tap('.grep-meta button')
    for path in ('/us/nc/ilm/3102-Scarborough','/Susie and Mark','/3102-Scarborough','@world'+home):
        p.fill('.grep-scope',path)
        assert p.locator('.grep-file code').inner_text()==home+'test/item.txt'
    tap('.grep-file')
    assert ev('window.opened')==2
    field.fill('Piper')
    for w,h in ((320,568),(740,340),(390,844)):
        p.set_viewport_size(dict(width=w,height=h))
        p.clock.run_for(100)
        assert ev("""()=>{
          const list=modal.querySelector('.grep-results');
          return list.clientHeight>60&&[modal,list].every(el=>el.scrollWidth<=el.clientWidth+1)
            &&modal.scrollHeight<=modal.clientHeight+1;
        }"""),(w,h)
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.getenv('SNAPS'))/f'grep-{w}.png')
    field.fill('<tag>')
    assert p.locator('mark').inner_text()=='<tag>' and not p.locator('.grep-file tag').count()
    tap('.pocket-return')
    assert p.locator('.grep-scope').is_hidden() and field.input_value()=='<tag>'
    tap('.pocket-return')
    assert p.locator('[data-app=grep]').is_visible()
    ev('FarmTTY.open(()=>closeModal())')
    assert last+':4:Only Piper will do.' in term('grep -rin @world "only piper"')
    assert last in term('grep -r @world')
    expected=home+'test/item.txt:2:Piper’s dinner'
    for command in ('grep -rin "piper\'s dinner" @world/us/nc/ilm/3102-Scarborough',
                    'grep -rin "/Susie and Mark" "piper’s dinner"',
                    'grep -rn dinner "/us/nc/Wilmington/Susie and Mark/test"'):
        assert term(command)==expected,command
    assert 'No matches' in term('grep -ri "never in this index" @world')
    assert 'No matches' in term('grep -r ".*" /3102-Scarborough/test')
    assert not errors,errors
    p.context.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('Offline grep phone, terminal, paths, aliases and return to results passed.')
