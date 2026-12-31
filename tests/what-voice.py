"""Record from Chromium's synthetic microphone. No remote server or real input."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

voice = Path(__file__).resolve().parents[1]/'app/src/main/assets/farm-what-voice.js'
home = 'https://appassets.androidplatform.net/index.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
        args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    page = browser.new_page()
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(body='<button id="mic">Mic</button>',content_type='text/html')
               if r.request.url==home else r.abort())
    page.goto(home)
    page.add_script_tag(path=str(voice))
    page.evaluate("""() => {
        window.notes=[];window.failures=[];
        const capture=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia=async o=>{window.media=await capture(o);return media;};
        mic.onclick=()=>FarmWhatVoice.record({button:mic,valid:()=>!!document.querySelector('#mic'),
            ready:text=>notes.push(text),warn:why=>failures.push(why)});
    }""")
    page.click('#mic')
    page.wait_for_selector('[data-recording]')
    page.wait_for_timeout(720)
    page.click('#mic')
    page.wait_for_function('notes.length===1')
    assert page.evaluate("notes[0].startsWith('data:audio/webm;base64,GkXf')&&notes[0].length>200&&notes[0].length<=160000")
    assert page.evaluate("media.getTracks().every(t=>t.readyState==='ended')")
    page.click('#mic')
    page.wait_for_selector('[data-recording]')
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    page.wait_for_function("media.getTracks().every(t=>t.readyState==='ended')")
    # An Android permission sheet can finish after the chat closes.
    page.evaluate("""() => {
        const capture=navigator.mediaDevices.getUserMedia;
        navigator.mediaDevices.getUserMedia=o=>new Promise(resolve=>{window.resumeMic=()=>resolve(capture(o));});
        window.oldMic=media;
    }""")
    page.click('#mic')
    page.wait_for_function('FarmWhatVoice.waiting()')
    page.evaluate('mic.remove()')
    page.evaluate('resumeMic()')
    page.wait_for_function("media!==oldMic&&media.getTracks().every(t=>t.readyState==='ended')")
    assert page.evaluate('notes.length===1&&failures.length===0')
    assert not errors, errors
    print('PASS synthetic Opus preview, stopped tracks, page hide and chat navigation')
    browser.close()
