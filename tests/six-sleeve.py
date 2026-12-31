"""Private end-of-college notes, custom recording playback and upgrades."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
beep=runpy.run_path(str(Path(__file__).with_name('farm-jarrod-audio.py')))['beep']


def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.set_default_timeout(6000)
    p.context.set_offline(True)
    p.clock.resume()
    ev=p.evaluate

    def wait(cond):
        for _ in range(100):
            if ev(cond):
                return
            p.wait_for_timeout(50)
        raise AssertionError((cond,errors,p.locator('#modal').inner_text()))

    for script in ['six-path-driver.js','six-college-driver.js']:
        ev(Path(__file__).with_name(script).read_text())
    ev("""()=>{
      const calls=new Map();
      let id=1,t=performance.now();
      window.requestAnimationFrame=f=>{calls.set(++id,f);return id;};
      window.cancelAnimationFrame=i=>calls.delete(i);
      window.tick=()=>{
        t+=50;
        for(const [i,f] of [...calls])if(calls.delete(i))f(t);
      };
      window.ask=()=>{
        FarmSixQuest.open('boone');tick();
        for(let i=0;i<240;i++){
          if(modal.querySelector('[data-band="quiet"]'))return;
          collegePilot();tick();
        }
        throw Error('Never got to the song: '+modal.innerText);
      };
      window.sound=()=>modal.querySelector('[data-band="quiet"] button').click();
      window.song=()=>modal.querySelector('audio[src^="blob:"]');
      ask();
    }""")
    # Each accelerated trip to the sleeve renders hundreds of frames in
    # one task. Release transient canvases before opening the audio picker.
    p.request_gc()
    with p.expect_file_chooser() as chooser:
        ev('sound()')
    assert chooser.value.element.get_attribute('accept')=='audio/*'
    chooser.value.set_files([])
    wait("modal.querySelector('[data-band=tape]')")
    assert not ev("FarmJarrodAudio.has('jake-elwood-peter-gunn')")
    ev("""()=>{
      modal.querySelector('[data-music]').click();
      window.selectSong=id=>{
        const picker=modal.querySelector('[data-song]');
        picker.value=id;picker.dispatchEvent(new Event('change'));
      };
    }""")
    # Recordings from before the default track changes must still play.
    for slot in ['_4RVVLK12MA','aLis3WHJzMk','lost-sound','nameless-wing','pUFELL5hHbg']:
        with p.expect_file_chooser() as chooser:
            ev("id=>FarmJarrodAudio.choose(modal,id,()=>{})",slot)
        chooser.value.set_files(beep())
        wait("FarmJarrodAudio.has('"+slot+"')")
    ev("""()=>{
      const play=FarmJarrodAudio.play;
      FarmJarrodAudio.play=(root,id,...args)=>{window.played=id;return play(root,id,...args);};
      window.preview=id=>{selectSong(id);window.played='';modal.querySelector('[data-preview]').click();return played;};
    }""")
    for cue,slot in [('band','lost-sound'),('wing','nameless-wing'),
                     ('gpt','aLis3WHJzMk'),('ramya','_4RVVLK12MA'),('home','pUFELL5hHbg'),('school','pUFELL5hHbg')]:
        assert ev('id=>preview(id)',cue)==slot, cue
        # Let the decoder start each preview before the next one replaces it.
        # Checking the selected key alone misses silent or broken recordings.
        wait("song()?.currentTime>0")
    ev("modal.querySelector('[data-return]').click()")
    ev('ask()')
    p.request_gc()
    with p.expect_file_chooser() as chooser:
        ev('sound()')
    chooser.value.set_files(beep())
    wait("modal.querySelector('[data-band=tape]')&&FarmJarrodAudio.has('jake-elwood-peter-gunn')&&song()?.currentTime>0")
    assert not ev("FarmLife.get('sixFeetApart')")
    ev("ask()")
    p.request_gc()
    with p.expect_file_chooser() as chooser:
        ev('sound()')
    chooser.value.set_files(dict(name='not-a-track.mp3',mimeType='audio/mpeg',buffer=b'Invalid'))
    wait("modal.querySelector('[data-band=tape]')")
    assert ev("FarmJarrodAudio.has('jake-elwood-peter-gunn')")
    ev("modal.querySelector('[data-music]').click();selectSong('band')")
    assert ev("modal.querySelector('[data-file]').textContent")=='Replace file'
    for name,slot in [('ben','nameless-boss'),('wing','modernity-one-winged-angel')]:
        ev('id=>selectSong(id)',name)
        with p.expect_file_chooser() as chooser:
            ev("modal.querySelector('[data-file]').click()")
        chooser.value.set_files(beep())
        wait("FarmJarrodAudio.has('"+slot+"')&&song()?.currentTime>0")

    # Current files win when both are present. New School and Home
    # selections are independent, including after removing one of them.
    assert ev("preview('band')==='jake-elwood-peter-gunn'&&preview('wing')==='modernity-one-winged-angel'")
    ev("selectSong('school')")
    with p.expect_file_chooser() as chooser:
        ev("modal.querySelector('[data-file]').click()")
    chooser.value.set_files(beep())
    wait("FarmJarrodAudio.has('school-wind')&&song()?.currentTime>0")
    assert ev("preview('school')==='school-wind'&&preview('home')==='pUFELL5hHbg'")
    for cue in ['home','ramya','wing']:
        ev("""cue=>{
          selectSong(cue);modal.querySelector('[data-delete]').click();
          modal.querySelector('.six-confirm [data-accept]').click();
        }""",cue)
        assert ev("modal.querySelector('[data-delete]').hidden"),cue
    assert ev("FarmJarrodAudio.has('_4RVVLK12MA')&&preview('school')==='school-wind'")

    # Resume at the sleeve itself, then defer it again and complete the recording.
    ev("""()=>{
      FarmSixProgress.setPreference(true);
      const file=FarmSixProgress.write({phase:'adventure',map:5,seen:5,atCollege:true,
        college:{lead:'jarrod',route:'jarrod',books:{jarrod:{term:1,at:4,xy:[197,295],intro:true,ready:true}}},
        done:[10,11,12,13,18,19,23,20,22,21,28,29,30,31,33,32,38,46,39,40,41,42,44,45,50,51,52],
        wins:[0,1,2,3,4,5,6,7,8,11,9,10],items:[],wear:{},falls:0},'manual');
      FarmSixQuest.open({intent:'load',id:file.id});tick();
    }""")
    assert ev("modal.querySelector('[data-write]').disabled")
    ev("""[...modal.querySelectorAll('[data-outside] button')].find(b=>b.textContent==='Save for later').click()""")
    ev("modal.querySelector('.six-confirm [data-accept]').click()")
    assert not ev('modal.open')
    ev("FarmSixQuest.open({intent:'load',id:FarmSixProgress.entries()[0].id});tick()")
    assert ev("modal.querySelector('[data-write]').disabled")
    ev("""()=>{
      const n=modal.querySelector('[data-outside] input');
      n.value='  ';n.dispatchEvent(new Event('input'));
    }""")
    assert ev("modal.querySelector('[data-write]').disabled")
    ev("""()=>{
      const n=modal.querySelector('[data-outside] input');
      n.value='A white mixing bowl';n.dispatchEvent(new Event('input'));
      modal.querySelector('[data-write]').click();tick();
    }""")
    assert ev("FarmLife.get('sixFeetApart').college.tracks.join()==='jarrod'")
    assert not ev("JSON.stringify(FarmLife.get('sixFeetApart')).includes('mixing bowl')")
    assert not errors,errors
    p.reload(timeout=125000)
    wait("typeof FarmSixOutside!=='undefined' && FarmLife.profile")
    assert ev("""()=>{
      const key='six.sleeves.'+FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
      return JSON.parse(localStorage.getItem(key)).jarrod;
    }""")=='A white mixing bowl'
    assert ev("['jake-elwood-peter-gunn','nameless-boss','school-wind','pUFELL5hHbg'].every(id=>FarmJarrodAudio.has(id))")
    ev("""()=>{
      FarmSixQuest.open('boone');
      modal.querySelector('[data-music]').click();
      const picker=modal.querySelector('[data-song]');
      for(const key of ['home','ramya','wing']){
        picker.value=key;picker.dispatchEvent(new Event('change'));
        if(!modal.querySelector('[data-delete]').hidden)throw Error('Old recording came back for '+key);
      }
      picker.value='band';picker.dispatchEvent(new Event('change'));
      modal.querySelector('[data-preview]').click();
    }""")
    wait("modal.querySelector('audio[src^=\"blob:\"]')?.currentTime>0")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
            args=['--disable-accelerated-2d-canvas','--js-flags=--max-old-space-size=3072']) as b:
        run(b)
    print('PASS college sleeves, music slots, cancellation and offline reload')
