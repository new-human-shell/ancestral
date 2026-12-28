"""Two responses at each desk and a chair in several corners of the world."""
import os
from ways import journey, reveal
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']


def run(browser):
    page, errors = household(browser, 12, 5)
    page.context.set_offline(True)
    page.set_viewport_size({'width': 320, 'height': 568})
    page.set_default_timeout(3500)
    saved = page.evaluate('FarmLife.copy()')
    # Test both the room and the courtyard without playing through twelve schedules.
    people = page.evaluate("""()=>{
      const names=[];
      function check(id){
        if(modal.scrollWidth>modal.clientWidth+1 || !modal.querySelector('.life-speaker img') ||
           !modal.querySelector('.life-speaker p')?.textContent || /undefined/.test(modal.innerText))
          throw Error(id+' '+modal.innerText);
      }
      for(const [id,year] of Object.entries({
        daniel:2013,joel:2014,danielle:2011,max:2014,baby:2011,sangin:2015,
        john:2013,leda:2012,mei:2016,debbie:2016,rachel:2014,bagel:2016
      })){
        for (const meeting of [false,true]){
          FarmCepTalk.meet(id,year,meeting);
          check(id);
          if(!meeting)names.push(modal.querySelector('.life-speaker b').textContent);
          for(const action of ['cep-first','cep-second']){
            modal.querySelector('[data-choice='+action+']').click();
            check(id);
            modal.querySelector('[data-choice=again]').click();
          }
          modal.querySelector('[data-choice=leave]').click();
          if(modal.open)throw Error('could not leave '+id);
        }
      }
      return names;
    }""")
    assert len(set(people)) == 12 and 'Mei' in people, people
    assert page.evaluate('FarmLife.copy()') == saved

    def tap(key):
        item=page.locator(f'[data-choice="{key}"]')
        reveal(page,item)
        item.tap()
        page.clock.run_for(180)

    def body():
        return page.locator('#modal').inner_text()

    page.evaluate("FarmCepTalk.meet('max',2011,true)")
    tap('baby')
    assert 'Baby' in body()
    tap('leave')
    page.evaluate("FarmCepTalk.meet('max',2015,true)")
    assert 'Harvard' in body()
    page.evaluate("FarmCepTalk.meet('leda',2015,false)")
    assert 'CrossFit' in body()
    tap('cep-second')
    assert 'Santiago' in body() and 'Ricardo' in body()
    page.evaluate("FarmCepTalk.meet('mei',2018,false)")
    assert 'grad student' in body()
    journey(page,'void')
    tap('coffee')
    tap('stool')
    assert 'Daniel' in body()
    page.evaluate("FarmLife.open('laptop')")
    page.locator('[data-laptop-tab=mail]').tap()
    page.locator('[data-mail="15"]').tap()
    assert 'Daniel' in body() and 'little chairs' in body()
    page.evaluate("FarmCampus.write({discussion:true});FarmCampus.notebook()")
    assert 'Daniel' in body()
    journey(page,'luna 28')
    page.evaluate("FarmYears.look({id:'ideas'})")
    assert 'Daniel' in body()
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as play:
        with play.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS lab conversations, family visit and Daniel cameos')
