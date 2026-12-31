"""The cart must follow the recorded downbeats on a cold, slow phone."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
local = runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']


def run(browser):
    with local(browser, day) as offline:
        p, errors = day['household'](offline, 14, 15, vacation=True)
        p.evaluate("""()=>{
          const calls=new Map();
          let id=0,ms=performance.now(),audio=0,age=0,held=false;
          window.requestAnimationFrame=cb=>{calls.set(++id,cb);return id};
          window.cancelAnimationFrame=i=>calls.delete(i);
          function tick(){
            ms+=140;
            for(const [k,cb] of [...calls])if(calls.delete(k))cb(ms);
          }
          FarmLife.set('sixMusic','silent');
          const attach=FarmSixMusic.attach,stage=FarmSixAscension.stage;
          FarmSixMusic.attach=root=>({...attach(root),elapsed:()=>audio,hold:(key,value)=>{held=value;}});
          FarmSixAscension.stage=(...args)=>{
            const api=stage(...args),draw=api.overture;
            api.overture=(...a)=>{age=a[3];draw(...a);};
            return api;
          };
          const mode=()=>modal.querySelector('.six-controls').dataset.ending;
          window.tick=tick;
          function opening(){
            FarmSixQuest.open('wing');tick();
            for(let i=0;i<100&&mode()==='hood';i++){
              FarmSpeech.finish();modal.querySelector('.six-controls button').click();
            }
            if(mode()!=='mask')throw Error('Missing opening');
          }
          opening();
          for(let i=0;i<9;i++)tick();
          if(age>.01)throw Error('Ran ahead of cold decoder');
          for(let i=0;i<72&&mode()==='mask';i++){
            audio+=.14;tick();
            if(Math.abs(audio-age)>.15)throw Error('Drift '+audio+' vs '+age);
            if(i===18){
              const here=age,menu=modal.querySelector('[data-music]');
              menu.click();for(let j=0;j<24;j++)tick();
              if(!held||age!==here)throw Error('Audio or picture advanced while paused');
              modal.querySelector('[data-return]').click();tick();
              if(held)throw Error('Playback still held');
            }
          }
          if(mode()!=='title'||Math.abs(audio-9.11)>.16)throw Error('Missed title at '+audio);
          if(!FarmSixProgress.capture(modal.querySelector('.six-cinema')))throw Error('No preview');
          // A decoder that never starts must not lock the phone in the reveal.
          audio=0;opening();
          for(let i=0;i<92&&mode()==='mask';i++)tick();
          if(mode()!=='title')throw Error('Stalled recording blocked the title');
        }""")
        # Let the browser finish decoding. Check what is actually on the dial
        # after a slow reader pauses, and again on the last line of the joke.
        p.evaluate("""async()=>{
          const caller=new Image();
          caller.src='art/side-b-caller.webp';await caller.decode();
          const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage;
          let visible=false;
          ctx.drawImage=function(source,...args){
            if(source.src===caller.src)visible=true;
            return draw.call(this,source,...args);
          };
          FarmSixQuest.open('wing');tick();
          function read(words,expected){
            for(let i=0;i<80&&!modal.innerText.includes(words);i++){
              FarmSpeech.finish();modal.querySelector('.six-next').click();tick();
            }
            if(!modal.innerText.includes(words))throw Error('Missing line '+words);
            for(let j=0;j<27;j++)tick();
            visible=false;tick();
            if(visible!==expected)throw Error('Wrong caller at '+words);
          }
          read('Itamar Ben-Gvir',true);
          read('taking suggestions',true);
          read('Go back to the address',false);
          ctx.drawImage=draw;
        }""")
        assert not errors, errors
        p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS cold score, low frame rate, pause, resume, thumbnail and stalled recording')
