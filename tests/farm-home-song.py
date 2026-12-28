"""A melody, five ages, real Web Audio playback and the little kitchen copy."""
import importlib.util
import os
import time
from pathlib import Path
from playwright.sync_api import sync_playwright


spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    page, errors = farm.household(browser, 15, 30)
    page.context.set_offline(True)
    page.set_viewport_size({'width': 340, 'height': 720})
    page.set_default_timeout(3500)

    def check(key):
        page.clock.run_for(25)
        assert not errors, (key, errors)
        assert page.evaluate('modal.open && modal.scrollWidth <= modal.clientWidth+1'), key
        assert 'undefined' not in page.locator('#modal').inner_text(), key

    def press(*keys):
        page.evaluate("""keys=>{for(const key of keys){
          const b=modal.querySelector('[data-choice="'+key+'"]')||modal.querySelector('[data-hm="'+key+'"]');
          if(!b||b.disabled)throw Error(key+' '+modal.innerText);
          b.click();
        }}""", list(keys))
        check(keys)

    def field(key, line):
        page.locator('[data-name="'+key+'"]').fill(line)

    def state():
        return page.evaluate("FarmLife.get('homeSong')")

    def summary():
        return page.evaluate("FarmHomeSong.summary()")

    def reload():
        page.reload()
        page.clock.run_for(320)
        page.evaluate("FarmLife.open('home-song')")
        check('reload')

    def shot(label):
        if os.environ.get('SONG_SHOTS'):
            page.screenshot(path=os.environ['SONG_SHOTS']+'/hm-'+label+'.png')

    # The test creates no microphone input. A sped-up tape has twice the
    # pitch and half the duration. Read the stereo PCM before it is played.
    assert page.evaluate("""()=>{
      const M=FarmHomeMusic;
      function sounding(speed){
        const q=M.piece(8,.25);
        M.put(q,0,0,'ivory',4/speed,.21,0,speed);
        const raw=M.render(q);
        const a=raw.channels[0];let changes=0;
        for(let i=0;i<raw.rate*.23;i++)if(a[i]<=0&&a[i+1]>0)changes++;
        return changes;
      }
      const a=sounding(.5),b=sounding(1),c=sounding(2);
      if(!(a<b*.64&&b<c*.64))throw Error([a,b,c]);
      const shifts=new Set();
      for(let guest=0;guest<5;guest++)for(let n=0;n<4;n++){
        const d=M.answer({},M.home,guest,n);
        if(d.length!==8||!d.some(Number.isFinite))throw Error(d);
        shifts.add(d.join(','));
      }
      if(shifts.size<12)throw Error('too few phrases');
      for(const voice of M.voices){
        const q=M.phrase([0],voice,.38),pcm=M.render(q);
        for(const ch of pcm.channels)if(!ch.every(Number.isFinite)||!ch.some(n=>n>.001))throw Error(voice);
      }
      return true;
    }""")
    assert not summary()['ready']
    page.evaluate("FarmLife.open('mark')")
    press('tabulate', 'home-song')
    shot('start')
    press('silent', 'wash', 'hit2', 'check')
    assert 'missing' in page.locator('.hs-advice').inner_text()
    press('hit2', 'hit1', 'hit3', 'hit6', 'play')
    page.clock.run_for(1910)
    shot('wash')
    press('check', 'slot7', 'cell4')
    assert 'stays open' in page.locator('.hs-advice').inner_text()
    press('slot0', 'cell5', 'cell6', 'undo')
    rect = page.locator('.hs canvas').bounding_box()
    page.touchscreen.tap(rect['x']+rect['width']*40/184, rect['y']+rect['height']*54/96)
    assert state()['first'][1] == 4
    check('tap')
    shot('staff')
    page.locator('[data-hm=slot4]').focus()
    page.keyboard.press('4')
    check('key')
    assert state()['first'][2] == 5
    line = 'Take <another> & listen'
    field('title', line)
    press('keep')
    lead = [9, 4, 5, 12, None, None, 11, None]
    assert summary()['steps'] == lead and summary()['title'] == line
    assert page.evaluate("FarmHomeSong.refrain()") is None
    press('table', 'age-28')
    assert page.locator('[data-choice=next]').count()
    press('next', 'begin', 'cell0')
    assert 'Listen to note 1' in page.locator('.hs-advice').inner_text()
    press('again', 'peek', 'play', 'peek')
    shot('toy')
    press('cell5', 'cell2', 'cell1', 'keep')
    reload()
    press('cell3', 'cell2', 'cell1', 'cell3', 'keep')
    press('cell3', 'cell7', 'cell1', 'cell5', 'cell4', 'keep')
    assert summary()['child']
    assert state()['young']['extra'] == [2,5,7]
    shot('five')
    page.evaluate("""()=>{
      FarmLife.set('record',{pattern:'10110001',tune:0});
      FarmLife.set('sideStreet',{tune:[0,4,7,9,7,4]});
      FarmLife.set('books',{school:{song:'00011110'}});
      FarmLife.set('bellSong','11000101');
      FarmRow.remember('breezy',{sent:[1,2,1,3],pronounced:1});
    }""")
    press('next', 'begin', 'reel-2', 'test')
    shot('tape')
    press('two', 'right', 'right', 'right', 'right', 'play', 'test', 'next')
    press('half', 'flip', 'test', 'next', 'right', 'right')
    reload()
    press('right', 'flip', 'test', 'play', 'next')
    assert summary()['taught']
    lesson = state()['school']
    assert lesson['reel'] == {'speed':1,'flip':True,'start':3}
    assert lesson['roll'] == '11000101' and lesson['tab'] == '10110001'
    assert lesson['notes'] == [7,9,7,4]
    press('next', 'begin', 'keep')
    assert state()['stairs']['radio']['live']
    shot('radio')
    press('hint', 'keep', 'keep')
    assert 'different bass' in page.locator('.hs-advice').inner_text()
    press('chord1', 'play', 'keep', 'two', 'pick-1')
    assert state()['bass']['chosen'] == [1,0,0,1]
    press('table', 'duet')
    for i in range(5):
        press('guest'+str(i), 'new')
    press('tone', 'tempo', 'write', 'slot1', 'rest', 'slot7', 'cell2', 'keep')
    assert state()['draft']['lead'][7] == 4
    assert state()['air']['steps'] == lead
    field('take','First duet')
    shot('duet')
    press('keep', 'take-0', 'bar3', 'run')
    page.clock.run_for(5420)
    shot('concert')
    press('halt','table')
    page.evaluate("""()=>{
      FarmLife.set('age',28);
      FarmLife.set('duetHours',{mei:{tune:[1,2,3,4,0,1,2,null],take:1,sound:{cups:true},call:2}});
    }""")
    reload()
    shot('table')
    press('tin', 'sing')
    page.clock.run_for(400)
    shot('biscuit')
    assert 'Jo’s duet' in page.locator('#modal').inner_text()
    assert not summary()['shared']
    assert not page.evaluate("FarmHomeSong.play(modal.querySelector('.little-life'))")
    press('table', 'age-28', 'begin', 'guest2', 'write', 'slot1', 'cell0', 'keep', 'suite')
    field('line', 'A little room <at the end>.')
    press('end2', 'hear', 'cut')
    reload()
    assert summary()['older'] and summary()['layers'] == 5
    assert state()['record']['lead'][1] == 0 and state()['takes'][0]['lead'][1] is None
    assert 'A little room <at the end>.' in page.locator('#modal').inner_text()
    assert state()['record']['parts']['air']['steps'] == lead
    press('bar7')
    shot('end')
    press('memory','table', 'share', 'home', 'share')
    assert summary()['shared']
    assert page.evaluate('FarmHomeSong.refrain()') == [9,4,None,5,12,None,None,None,None,11,None,None]
    page.evaluate("FarmLife.set('age',3)")
    reload()
    assert summary()['title'] == line and summary()['steps'] == lead
    assert page.evaluate("FarmLife.get('discoveries').includes('air-record')")
    press('table', 'shelf', 'take-0','bar4')
    page.evaluate("FarmLife.open('home-song-teen')")
    assert state()['index'] == 3 and state()['view'] == 'memory'
    page.evaluate("FarmLife.open('home-song-tin')")
    assert state()['view'] == 'tin'
    page.evaluate("FarmLife.open('home-song-table')")
    assert state()['view'] == 'table' and summary()['steps'] == lead
    assert not errors, errors
    page.close()


def audio(browser):
    p, errors = farm.household(browser, 15, 45)
    p.context.set_offline(True)
    p.clock.resume()

    # Poll through the browser's evaluation interface. Keep code generation
    # disabled inside the game itself, including in strict-CSP WebViews.
    def wait_for(test):
        deadline = time.monotonic() + 4
        while time.monotonic() < deadline:
            if p.evaluate(test):
                return
            p.wait_for_timeout(25)
        raise AssertionError((test, errors))
    p.evaluate("""()=>{
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(target,...args){
        if(target===this.context.destination){
          const analyzer=this.context.createAnalyser();
          window.playback=this.context;
          connect.call(this,analyzer);
          window.volume=()=>{
            const data=new Float32Array(analyzer.fftSize);
            analyzer.getFloatTimeDomainData(data);
            return Math.max(...data.map(Math.abs));
          };
        }
        return connect.call(this,target,...args);
      };
      FarmLife.open('home-song');
    }""")
    p.locator('[data-choice=play]').tap()
    wait_for("window.volume?.()>.002")
    assert not p.evaluate("FarmScore.inspect().enabled")
    p.locator('[data-hm=halt]').tap()
    wait_for("playback.state==='suspended'")
    p.locator('[data-choice=play]').tap()
    wait_for("window.volume?.()>.002")
    p.evaluate("""()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    wait_for("playback.state==='suspended'")
    p.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
    p.locator('[data-choice=play]').tap()
    wait_for("window.volume?.()>.002")
    p.evaluate("closeModal()")
    wait_for("playback.state==='suspended'")
    p.evaluate("""()=>{
      FarmLife.set('homeSong',{air:{steps:FarmHomeMusic.home,title:'The last spin'},shared:true});
      FarmLife.open('mark');
    }""")
    assert p.evaluate("FarmHomeSong.play(modal.querySelector('.little-life'))")
    wait_for("window.volume?.()>.002")
    p.evaluate("FarmLife.open('home-song-table')")
    wait_for("playback.state==='suspended'")
    # Muting just the song should leave the performance visible.
    p.locator('[data-hm=silent]').tap()
    p.locator('[data-choice=play]').tap()
    wait_for("!!modal.querySelector('.sounding')")
    assert p.evaluate("playback.state==='suspended'")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(browser)
        audio(browser)
        browser.close()
    print('After the Oh passed all five ages, tape playback, harmony, saved arrangements and audio lifecycle.')
