"""Exercise ABC House with real finger events and the bundled offline assets."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    p = browser.new_page(viewport={'width':1024, 'height':690}, is_mobile=True, has_touch=True)
    p.set_default_timeout(9000)
    p.set_default_navigation_timeout(60000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    # A returning device can start Luna's offline story.
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        window.spoken=[];window.alphabetSpeech=[];
        // A local voice is available for each script. No network or system audio.
        Object.defineProperty(window,'speechSynthesis',{value:{
          getVoices:()=>['en-US','el-GR','he-IL'].map(lang=>({lang,localService:true})),
          speak:u=>alphabetSpeech.push([u.text,u.lang]),cancel:()=>{}
        }});
        window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
        const play=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
          if(this.buffer){
            const clip={start:performance.now()};
            spoken.push(clip);
            this.addEventListener('ended',()=>clip.end=performance.now(),{once:true});
          }
          return play.apply(this,args);
        };""")
    p.context.set_offline(True)
    p.goto(URL)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')
    p.tap('[data-visit=trace]')
    def until(expr):
        for _ in range(75):
            if p.evaluate(expr):
                return
            p.wait_for_timeout(80)
        raise AssertionError((expr, errors))
    until('window.ABCSounds?.mandarin && spoken.length>=2')
    assert not errors, errors
    assert p.inner_text('#abc-word')=='tree'
    assert p.inner_text('#abc-sound')=='mù'
    assert p.locator('#abc-meaning-tab').get_attribute('aria-pressed')=='true'
    assert 'Learn the Alphabet' in p.locator('[data-room=trace]').get_attribute('aria-label')
    assert p.evaluate('document.fonts.check(\'112px "Ancestral Practice"\')')
    assert p.evaluate("""() => {
      const k=ABCCards.filter(r=>r[3]!=='H').map(r=>r[0]);
      return k.length===214&&Array.from({length:214},(_,n)=>String.fromCodePoint(n+0x2f00).normalize('NFKC')).every(ch=>k.includes(ch));
    }""")
    # Check every actual browser decoder input, including the rare readings.
    assert p.evaluate("""async() => {
      const ac=new AudioContext(),both=[ABCSounds.english,ABCSounds.mandarin];
      if(!ABCCards.every(([ch,en,zh])=>both[0][en]&&both[1][zh]))return false;
      const clips=both.flatMap(d=>Object.values(d));
      for(let i=0;i<clips.length;i+=12){
        const wave=await Promise.all(clips.slice(i,i+12).map(data=>ac.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)));
        if(wave.some(w=>w.duration<.15||!w.getChannelData(0).some(v=>v>.07)))return false;
      }
      await ac.close();return true;
    }""")
    for name,count in [('english',1),('mandarin',1),('listen',2)]:
        n=p.evaluate('spoken.length')
        p.tap('#abc-'+name)
        until(f'spoken.length>={n+count}')
    assert p.evaluate('spoken.at(-1).start-spoken.at(-2).end')>=999
    # Interrupt between languages. Neither the old clip nor a delayed
    # grading prompt may talk over the next task.
    n=p.evaluate('spoken.length')
    p.tap('#abc-listen')
    until(f'spoken[{n}]?.end')
    p.tap('#abc-english')
    until(f'spoken[{n+1}]?.end')
    cdp=p.context.new_cdp_session(p)
    def finger(*points):
        box=p.locator('#abc-ink').bounding_box()
        for i,(x,y) in enumerate(points):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
                     touchPoints=[dict(x=box['x']+x*box['width']/112,y=box['y']+y*box['height']/112,id=1)]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    def total():
        return int(p.inner_text('#abc-total'))
    finger((55,50),(55,52))
    p.wait_for_timeout(3000)
    assert total()==0 and p.evaluate('spoken.length')==n+2
    p.tap('#abc-submit')
    assert total()==0 and 'Keep tracing' in p.inner_text('#abc-message')
    finger((8,9),(85,12),(10,35),(100,58),(18,78),(104,102))
    assert total()==0
    finger((13,85),(29,73),(42,59),(55,41))
    assert total()==0
    p.tap('#abc-erase')
    assert p.evaluate("document.querySelector('#abc-progress').value")==0
    # A wobbly tree, out of order and backwards. No ticket for a partial tree.
    finger((13,85),(29,73),(42,59),(55,41))
    ink="document.querySelector('#abc-ink').toDataURL()"
    branch=p.evaluate(ink)
    # Rotate with a half-finished character. Short landscape and split-screen
    # windows used to leave just a sliver of paper behind the word buttons.
    for width,height in ((384,390),(320,480),(568,320),(414,360)):
        p.set_viewport_size({'width':width,'height':height})
        slate=p.locator('#abc-ink').bounding_box()
        assert slate['width']>=128 and slate['height']>=128, (width,height,slate)
        assert p.locator('#abc-practice button,#abc-rooms button,#abc-ink').evaluate_all("""nodes=>nodes.every(node=>{
          const r=node.getBoundingClientRect();
          return (!r.width && node.hidden) || r.width>=44 && r.height>=40 && r.bottom<=innerHeight && r.right<=innerWidth &&
            node.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
        })"""), (width,height)
        assert p.evaluate(ink)==branch
    finger((7,5),(103,5),(103,102))
    assert p.evaluate(ink)==branch and total()==0
    finger((94,39),(61,42),(43,37),(17,41))
    assert total()==0
    p.set_viewport_size({'width':690,'height':1024})
    finger((56,98),(58,77),(52,49),(57,13))
    # The first three strokes of 木 cover over 80% but the lower right
    # branch is missing. Keep the paper open for as long as necessary.
    assert total()==0
    partial=p.evaluate(ink)
    p.wait_for_timeout(3200)
    assert total()==0 and p.evaluate(ink)==partial
    finger((98,85),(73,63),(56,39))
    assert total()==3, p.inner_text('#abc-message')
    assert 'Hooray' in p.inner_text('#abc-message')
    assert p.inner_text('#abc-submit')=='Continue' and not p.locator('#abc-next').count()
    finger((57,12),(59,100))
    assert total()==3
    n=p.evaluate('spoken.length')
    p.tap('#abc-submit')
    assert p.inner_text('#abc-character')=='一'
    until(f'spoken.length>={n+2}')
    assert p.evaluate(f'spoken[{n+1}].start-spoken[{n}].end')>=999
    finger((13,60),(57,52),(98,55))
    assert total()==6
    p.tap('#abc-cards')
    assert p.locator('.abc-picks .done').count()==2
    p.locator('.abc-tabs button').nth(1).tap()
    assert p.locator('.abc-picks button').count()==214
    p.set_viewport_size({'width':320,'height':568})
    assert p.locator('.abc-picks button').evaluate_all(
        'buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1)')
    p.locator('.abc-tabs button').nth(2).tap()
    assert p.locator('.abc-picks button').count()==253
    p.locator('.abc-picks button').nth(3).tap()
    assert p.inner_text('#abc-character')=='三'
    for count in (253,214,36):
        assert p.evaluate('handleBack()')
        assert p.locator('.abc-picks button').count()==count
    assert p.evaluate('handleBack()')
    assert p.inner_text('#abc-character')=='一'
    assert p.evaluate('handleBack()')
    assert p.locator('#abc-yard').is_visible()
    assert p.evaluate('handleBack()')
    assert not p.locator('#abc-house').is_visible()
    p.tap('#abc-shortcut')
    p.tap('[data-visit=trace]')
    p.tap('#abc-cards')
    p.locator('.abc-tabs button').nth(2).tap()
    p.locator('.abc-picks button').nth(3).tap()
    p.reload()
    p.tap('#abc-shortcut')
    p.tap('[data-visit=trace]')
    until("document.querySelector('#abc-character').textContent==='三'")
    assert total()==6 and p.evaluate("FarmLife.role==='luna'")
    p.tap('#abc-sound-tab')
    assert p.inner_text('#abc-character')=='A' and p.evaluate('alphabetSpeech.at(-1)')==['ay','en-US']
    p.tap('#abc-cards')
    assert p.locator('.abc-tabs button').count()==6
    for i,ch,spoken,lang in [(1,'a','ay','en-US'),(2,'Α','άλφα','el-GR'),(3,'α','άλφα','el-GR'),
                            (4,'א','אָלֶף','he-IL'),(5,'𐤀','אָלֶף','he-IL')]:
        p.locator('.abc-tabs button').nth(i).tap()
        p.locator('.abc-picks button').first.tap()
        assert p.inner_text('#abc-character')==ch
        assert p.evaluate('alphabetSpeech.at(-1)')==[spoken,lang]
        p.tap('#abc-cards')
    assert p.evaluate('handleBack()')
    p.tap('#abc-meaning-tab')
    assert p.inner_text('#abc-character')=='三'
    p.tap('#abc-cards')
    p.tap('#abc-traditional')
    p.locator('.abc-picks button').filter(has_text='bird').first.tap()
    assert p.inner_text('#abc-character')=='鳥' and p.inner_text('#abc-sound')=='niǎo'
    p.tap('#abc-sound-tab')
    assert p.inner_text('#abc-character')=='𐤀'
    p.reload()
    p.tap('#abc-shortcut')
    p.tap('[data-visit=trace]')
    until("document.querySelector('#abc-character').textContent==='𐤀'")
    p.tap('#abc-meaning-tab')
    assert p.inner_text('#abc-character')=='鳥' and total()==6
    p.tap('#abc-cards')
    p.tap('#abc-simplified')
    assert p.evaluate('handleBack()')
    assert p.inner_text('#abc-character')=='鸟'
    p.tap('#abc-cards')
    assert p.evaluate('handleBack()')
    assert p.locator('#abc-ink').is_visible()
    p.tap('#abc-exit')
    assert p.inner_text('#abc-character')=='𐤀'
    p.tap('#abc-exit')
    p.tap('#abc-exit')
    p.evaluate("FarmKin.start('jason')")
    assert not p.locator('#abc-shortcut').is_visible()
    p.evaluate('ABCHouse.open()')
    p.tap('[data-visit=trace]')
    assert total()==0
    p.tap('#abc-cards')
    p.locator('.abc-picks button').nth(1).tap()
    # Nearly there, but short at one end. A child can ask to have this
    # checked explicitly, and repeated taps cannot issue extra tickets.
    finger((13,56),(78,56))
    assert total()==0
    p.tap('#abc-submit')
    assert total()==3
    p.evaluate("document.querySelector('#abc-submit').click()")
    assert total()==3
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS offline bilingual cards, audio, forgiving touch, rotation, per-player tickets and back')
