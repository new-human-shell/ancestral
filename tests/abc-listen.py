"""Play the actual offline clips. Retries and language changes keep a single target."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    p = browser.new_page(viewport={'width': 360, 'height': 740}, is_mobile=True,
                         reduced_motion='reduce', has_touch=True)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.add_init_script("""
      localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
      localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
      window.heard=[]; window.live=new Set(); window.peak=0;
      const source=AudioBufferSourceNode.prototype, start=source.start, stop=source.stop;
      source.start=function(...args) {
        if(this.buffer && this.buffer.duration>.6 && document.querySelector('#abc-house[open]')){
          heard.push(this.buffer.duration);
          live.add(this); peak=Math.max(peak,live.size);
          this.addEventListener('ended',()=>live.delete(this));
        }
        return start.apply(this,args);
      };
      source.stop=function(...args){live.delete(this);return stop.apply(this,args)};
    """)
    p.context.set_offline(True)
    p.goto(URL, timeout=90000)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')
    p.evaluate('ABCHouse.stop(); heard.length=0')
    p.tap('[data-visit=find]')

    def clips(n):
        for _ in range(100):
            if p.evaluate('heard.length') >= n:
                break
            p.wait_for_timeout(30)
        assert p.evaluate('heard.length') == n, (p.evaluate('heard'), errors)

    question = p.locator('.abc-question strong')
    expect(question).to_have_text('Tap the tree.')
    clips(1)
    p.wait_for_timeout(3200)
    clips(1)
    p.tap('[data-voice=mandarin]')
    clips(2)
    expect(question).to_contain_text('点一下大树。')
    p.tap('.abc-pictures button:not([aria-label=tree])')
    clips(3)
    assert p.evaluate('heard[1]===heard[2] && peak===1')
    p.tap('.abc-pictures button:not([aria-label=tree])')
    expect(p.locator('.abc-pictures [aria-label=tree] .ad-hand')).to_be_visible()
    p.tap('.abc-pictures [aria-label=tree]')
    expect(p.locator('#abc-total')).to_have_text('3')
    assert p.evaluate('live.size===0')
    p.tap('#abc-exit')
    p.tap('[data-age="4"]')
    p.tap('[data-visit=find]')
    expect(question).to_have_text('Tap the tree.')
    p.tap('.abc-pictures [aria-label=tree]')
    expect(question).to_have_attribute('lang', 'zh-CN')
    p.tap('[data-voice=english]')
    assert not question.inner_text().startswith('Tap the ')
    p.tap('.abc-question button')
    p.tap('.abc-question button')
    p.tap('.abc-question button')
    target = p.locator('.abc-pictures [data-help]')
    assert question.inner_text() == 'Tap the ' + target.get_attribute('aria-label') + '.'
    target.tap()
    expect(p.locator('#abc-total')).to_have_text('3')

    # Walk every card, checking both spoken clues and easier retry prompts
    # against actual pack keys and their decoded audio without network or TTS.
    assert p.evaluate("""async()=>{
      const room=()=>document.querySelector('[data-game=find]');
      const seen=new Set(), keys=new Set();
      const verify=(language)=>{
        const panel=room();
        panel.querySelector('[data-voice='+language+']').click();
        const text=panel.querySelector('.abc-question strong').firstChild.textContent;
        const pack=ABCSounds[language==='english'?'listen-en':'listen-zh'];
        if(!pack[text])throw new Error('Missing '+text);
        keys.add(text);
      };
      for(let i=1;i<=48;i++){
        room().querySelector('.abc-finish button:not(.ad-again,.ad-undo)').click();
        verify('english');verify('mandarin');
        room().hint();
        verify('english');verify('mandarin');
        seen.add(room().querySelector('[data-help]').getAttribute('aria-label'));
      }
      ABCHouse.stop();
      const ctx=new OfflineAudioContext(1,24000,24000);
      const packs=[ABCSounds['listen-en'], ABCSounds['listen-zh']];
      for(const pack of packs)for(const [label,clip] of Object.entries(pack)){
        if(!keys.has(label))throw new Error('Unreachable '+label);
        const wave=await ctx.decodeAudioData(Uint8Array.from(atob(clip),v=>v.charCodeAt()).buffer);
        if(wave.duration<.65||wave.duration>4.6||!wave.getChannelData(0).some(v=>v>.05))
          throw new Error('Bad recording '+label);
      }
      return seen.size===24 && keys.size>=90 && live.size===0 && peak===1;
    }""")
    for age in (4, 3):
        if age == 4:
            p.tap('#abc-exit')
        else:
            p.tap('[data-age="3"]')
        p.evaluate('heard.length=0')
        p.tap('[data-visit=house]')
        # The movie is the shared last card, after all the off-screen ideas.
        p.tap('[aria-label="Previous idea"]')
        expect(p.locator('.ah-bubble')).to_have_text('Can you find me a movie about a pig?')
        p.wait_for_timeout(200)
        assert p.evaluate('heard.at(-1)>3 && heard.at(-1)<4 && peak===1')
        p.tap('#abc-exit')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
            print('PASS single spoken cues, both language packs, hints, all 24 pictures and pig movie prompt')
