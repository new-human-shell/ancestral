"""Exercise bundled prompts, MP3 overrides and cancellation using the offline LuTube shelf."""
from pathlib import Path
import json
import os
from playwright.sync_api import expect, sync_playwright
from family_voice_fixture import SAVED, import_voices, remove_voices

home = (Path(__file__).resolve().parents[1]/'app/src/main/assets/lutube/index.html').as_uri()
with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)
    page.context.set_offline(True)

    def wait_for(expression):
        # Keep the production CSP in effect, including the ban on eval.
        for _ in range(100):
            if page.evaluate(expression):
                return
            page.wait_for_timeout(50)
        raise AssertionError((expression, page.evaluate("({calls,started,stopped})"), errors))

    def settings():
        page.evaluate('Math.random=()=>0')
        page.click('#settings')
        page.get_by_role('button', name='SH', exact=True).click()
        return page.locator('#parent-voices')

    def fallback(speaker):
        call = page.evaluate('calls.at(-1)')
        assert call['action'] == 'speak' and call['text'] == page.inner_text('#sheet-title')
        assert call.get('speaker') == speaker

    # Observe actual Web Audio playback. Leave decoding and the audio graph intact.
    page.add_init_script("""
      window.calls = [];
      if (!location.search) window.LuTubeNative = {postMessage:m => calls.push(JSON.parse(m))};
      window.started = [];
      window.stopped = 0;
      const decode = AudioContext.prototype.decodeAudioData;
      const samples = new WeakMap();
      AudioContext.prototype.decodeAudioData = async function(bytes,...args) {
        const copy=bytes.slice(0), clip=await decode.call(this,bytes,...args);
        samples.set(clip,btoa(Array.from(new Uint8Array(copy),n=>String.fromCharCode(n)).join('')));
        return clip;
      };
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function(node,...args) {
        if (node instanceof GainNode) this.outputGain = node.gain;
        return connect.call(this,node,...args);
      };
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function(...args) {
        window.lastClip=samples.get(this.buffer);
        started.push([this.buffer.duration, this.outputGain.value]);
        return start.apply(this,args);
      };
      const stop = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.stop = function(...args) {
        stopped++;
        return stop.apply(this,args);
      };
    """)
    page.goto(home)
    page.evaluate('luState({maxVolume:37})')
    wait_for("calls.some(c=>c.action==='speak' && c.text==='Hi Luna!')")
    # A new install must play every parent line without a file picker or a network.
    def check_bundled():
        heard = set()
        for i, who in enumerate(('jason', 'mei', 'jason', 'mei')):
            page.click(f'[data-friend="{i % 2}"]')
            line = page.inner_text('#sheet-title')
            wait_for(f'started.length === {i+1}')
            assert page.evaluate('([who,line])=>lastClip===LuParentVoices[who][line]', [who,line])
            assert not page.evaluate("([who,line])=>FamilyVoices.clip('lutube',who,line)", [who,line])
            heard.add(line)
            page.click('#dismiss')
        assert len(heard) == 4

    check_bundled()
    assert page.evaluate('started.every(([,gain])=>Math.abs(gain-.37)<1e-5)')
    assert settings().is_checked()
    import_voices(page)
    assert page.evaluate("calls.every(c=>c.text.length<1000)")
    page.reload()
    page.evaluate('FamilyVoices.ready')
    page.evaluate('luState({maxVolume:37})')
    wait_for("calls.some(c=>c.action==='speak' && c.text==='Hi Luna!')")
    seen = set()
    for index, friend in enumerate((0,1,0,1)):
        page.click(f'[data-friend="{friend}"]')
        prompt = page.inner_text('#sheet-title')
        seen.add(prompt)
        wait_for(f'started.length === {2*index+1}')
        who = ['jason', 'mei'][friend]
        assert page.evaluate("([who,line])=>lastClip===FamilyVoices.clip('lutube',who,line)", [who,prompt])
        assert page.evaluate("calls.at(-1).action === 'stopSpeech'")
        page.get_by_text('Hear it again', exact=True).click()
        wait_for(f'started.length === {2*index+2}')
        assert page.evaluate("started.at(-1)[0] === started.at(-2)[0]")
        assert page.evaluate('luBack()')
        assert page.evaluate('stopped === started.length')
    assert len(seen) == 4
    assert page.evaluate("started.every(([duration,gain])=>duration>0.2 && Math.abs(gain-.37)<1e-5)")
    # Muting cancels active speech and also suppresses replay.
    page.click('[data-friend="0"]')
    wait_for("started.length === 9")
    page.evaluate('luState({maxVolume:0})')
    page.get_by_text('Hear it again', exact=True).click()
    page.wait_for_timeout(150)
    assert page.evaluate('started.length === 9 && stopped === 9')
    page.click('#dismiss')
    page.evaluate('luState({maxVolume:30})')
    # Other friends and a missing recording use the native fallback.
    for i,speaker in [(2,'ramya'),(3,'luna'),(4,None)]:
        page.click(f'[data-friend="{i}"]')
        fallback(speaker)
        page.click('#dismiss')
    page.evaluate('()=>{FamilyVoices.clip=()=>undefined; window.LuParentVoices={};}')
    page.click('[data-friend="1"]')
    fallback('mei')
    page.keyboard.press('Escape')
    wait_for("calls.at(-1).action === 'stopSpeech'")
    # Closing the sheet before an asynchronous decode resolves must stay silent.
    page.reload()
    page.evaluate('FamilyVoices.ready')
    page.evaluate("""() => {
      luState({maxVolume:40});
      const decode=AudioContext.prototype.decodeAudioData;
      AudioContext.prototype.decodeAudioData=function(bytes) {
        return new Promise(resolve => window.finish = () => resolve(decode.call(this,bytes)));
      };
    }""")
    page.click('[data-friend="0"]')
    page.click('#dismiss')
    page.evaluate('finish()')
    page.wait_for_timeout(200)
    assert page.evaluate("!started.length && !calls.some(c=>c.action==='speak' && c.text!=='Hi Luna!')")
    # Existing installations have no saved parentVoices key. Default to on,
    # then check the local and native preference paths independently.
    page.reload()
    page.evaluate("""luState({maxVolume:40,uiPreferences:'{"normalizeVolume":true}'})""")
    toggle = settings()
    expect(page.get_by_text(SAVED, exact=True)).to_be_visible()
    assert toggle.is_checked() and page.locator('#normalize-volume').is_checked()
    toggle.uncheck()
    saved = page.evaluate("calls.filter(c=>c.action==='preferences').at(-1).text")
    assert json.loads(saved)['parentVoices'] is False
    assert saved == page.evaluate("localStorage.getItem('lu-preferences')")
    page.reload()
    page.evaluate('luState({maxVolume:40})')
    page.click('[data-friend="0"]')
    fallback(None)
    page.evaluate("localStorage.removeItem('lu-preferences')")
    page.reload()
    page.evaluate('value=>luState({maxVolume:40,uiPreferences:value})',saved)
    page.click('[data-friend="1"]')
    fallback(None)
    page.click('#dismiss')
    toggle = settings()
    assert not toggle.is_checked()
    toggle.check()
    page.click('#dismiss')
    page.click('[data-friend="1"]')
    wait_for("started.length === 1")
    # A browser without a native bridge uses the same recordings, then
    # speech synthesis if an MP3 cannot be decoded.
    page.add_init_script("""
      Object.defineProperty(window,'speechSynthesis',{value:{
        speak:line=>window.spoken=[line.text,line.volume],
        cancel:()=>window.spoken=null
      }});
      window.SpeechSynthesisUtterance=class { constructor(text){this.text=text;} };
    """)
    page.goto(home+'?web')
    page.evaluate('FamilyVoices.ready')
    page.evaluate("luState({maxVolume:25})")
    page.click('[data-friend="0"]')
    wait_for("started.length === 1")
    page.click('#dismiss')
    page.evaluate("()=>{AudioContext.prototype.decodeAudioData=()=>Promise.reject(Error('Decode failed'));}")
    page.click('[data-friend="1"]')
    wait_for("!!window.spoken")
    assert page.evaluate("window.spoken") == [page.inner_text('#sheet-title'),.25]
    page.click('#dismiss')
    assert page.evaluate("window.spoken === null")
    settings()
    remove_voices(page)
    page.goto(home)
    page.evaluate('FamilyVoices.ready')
    page.evaluate('luState({maxVolume:40})')
    check_bundled()
    # The switch also restores stock speech when only bundled clips are present.
    settings().uncheck()
    page.click('#dismiss')
    page.click('[data-friend="0"]')
    fallback(None)
    assert page.evaluate('started.length === 4')
    assert not errors, errors
print('PASS LuTube offline parent prompts, volume, replay, dismissal, stale decode and speech fallback')
