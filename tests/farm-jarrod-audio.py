"""Local per-song recordings work offline. The only fixture is a generated beep."""
from io import BytesIO
import math
import os
from pathlib import Path
import runpy
import struct
import wave

from playwright.sync_api import sync_playwright


def beep():
    out = BytesIO()
    with wave.open(out, "wb") as f:
        f.setparams((1, 2, 8000, 0, "NONE", ""))
        f.writeframes(b"".join(struct.pack("<h", int(300 * math.sin(math.tau * 440 * i / 8000)))
                               for i in range(24000)))
    return dict(name="test-beep.wav", mimeType="audio/wav", buffer=out.getvalue())


def run(browser):
    day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
    p, errors = day["household"](browser, 12, 30)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(9000)
    ev = p.evaluate

    def wait(condition):
        # Direct page evaluation keeps the game's strict no-eval CSP in force.
        for _ in range(120):
            if ev(condition):
                return
            p.wait_for_timeout(50)
        raise AssertionError((condition, errors, p.locator("#toast").text_content()))

    def controls():
        ev("""()=>{
          const make=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL);
          window.urls=new Set();
          URL.createObjectURL=blob=>{
            const url=make(blob);
            if(blob.type.startsWith('audio/'))urls.add(url);
            return url;
          };
          URL.revokeObjectURL=url=>{urls.delete(url);revoke(url);};
          window.audioKit=FarmJarrodAudio;window.ready=0;window.stops=0;
          window.panel=()=>{
            const root=FarmPage.show('Local recording','',[
              ['Choose audio',()=>audioKit.choose(root,'test',()=>ready++),'test-choose'],
              ['Play',()=>{window.halt=audioKit.play(root,'test',()=>stops++);},'test-play']
            ]);
          };
          window.song=()=>document.querySelector('#modal audio[data-score=mute]');
          panel();
        }""")

    def choose(file):
        with p.expect_file_chooser() as opening:
            p.click("[data-choice=test-choose]")
        assert not opening.value.is_multiple()
        assert opening.value.element.get_attribute("accept") == "audio/*"
        opening.value.set_files(file)

    def play():
        p.click("[data-choice=test-play]")
        wait("song()&&!song().paused&&song().currentTime>0&&urls.has(song().src)")
        assert ev("urls.size===1&&song().duration===3")

    controls()
    choose(dict(name="other.txt", mimeType="text/plain", buffer=b"test"))
    wait("document.querySelector('#toast').textContent.includes('audio file')")
    assert ev("ready===0&&!audioKit.has('test')")
    choose(beep())
    wait("ready===1&&audioKit.has('test')&&urls.size===0")
    # Bad replacement files must leave the original playable.
    ev("document.querySelector('#toast').textContent=''")
    choose(dict(name="broken.wav", mimeType="audio/wav", buffer=b"broken"))
    wait("document.querySelector('#toast').textContent.includes('audio file')&&urls.size===0")
    assert ev("ready===1&&audioKit.has('test')")
    assert ev("""()=>{
        const profile=FarmLife.profile, before=FarmLife.visiting;
        try{
          if(audioKit.has('other')||JSON.stringify(FarmLife.copy()).includes('test-beep'))return false;
          FarmLife.start({profile,visiting:!before});
          if(audioKit.has('test'))return false;
          FarmLife.start({profile:{...profile,id:'different'},visiting:before});
          return !audioKit.has('test');
        }finally{FarmLife.start({profile,visiting:before});}
    }""")
    play()
    ev("closeModal()")
    wait("stops===1&&urls.size===0&&!song()")
    ev("halt();halt()")
    assert ev("stops===1")

    # Cold start. Leave while the IndexedDB read is pending, then play to the end.
    p.reload()
    controls()
    assert ev("audioKit.has('test')")
    ev("document.querySelector('[data-choice=test-play]').click();halt()")
    play()
    assert ev("stops===1")
    ev("song().currentTime=2.9")
    wait("stops===2&&urls.size===0&&!song()")
    play()
    ev("audioKit.remove('test')")
    assert ev("stops===3&&!audioKit.has('test')&&urls.size===0&&!song()")
    assert ev("""()=>new Promise(resolve=>{
      const req=indexedDB.open('ancestral.jarrod-audio');
      req.onsuccess=()=>{
        const db=req.result,count=db.transaction('tracks').objectStore('tracks').count();
        count.onsuccess=()=>resolve(count.result===0);db.close();
      };
    })""")
    p.reload()
    controls()
    assert not ev("audioKit.has('test')")

    # A restricted WebView can still play the user's selection this session.
    ev("Object.defineProperty(window,'indexedDB',{value:undefined,configurable:true})")
    choose(beep())
    wait("ready===1&&audioKit.has('test')")
    assert "session" in p.locator("#toast").text_content()
    play()
    ev("window.dispatchEvent(new Event('pagehide'))")
    assert ev("stops===1&&!song()&&urls.size===0")
    p.reload()
    assert not ev("FarmJarrodAudio.has('test')")
    assert not errors, errors
    p.close()
    print("PASS Jarrod’s local audio, picker, offline reload, guest separation, stop, removal and fallback")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        run(browser)
        browser.close()
