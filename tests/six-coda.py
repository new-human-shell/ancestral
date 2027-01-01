"""Render the offline finale cues, including a skip during decode and short reprises."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / 'app/src/main/assets'


def run(browser):
    page = browser.new_page()
    page.context.set_offline(True)
    page.add_script_tag(path=str(ASSETS / 'farm-six-coda.js'))
    page.evaluate("""async()=>{
      const rate=16000;
      async function render(key,span,skip=false){
        const ctx=new OfflineAudioContext(1,rate*(span+.25),rate);
        // Offline rendering starts suspended. Queue the same nodes as an
        // unlocked phone would, then advance the entire clip in one go.
        const pending=[],decode=ctx.decodeAudioData.bind(ctx);
        const player=FarmSixCoda.create({
          state:'running',currentTime:0,destination:ctx.destination,
          createGain:()=>ctx.createGain(),createBufferSource:()=>ctx.createBufferSource(),
          decodeAudioData(bytes){const p=decode(bytes);pending.push(p);return p;}
        });
        player.sync(key,0,span);
        if(skip)player.stop();
        await Promise.all(pending);
        if(!skip)player.sync(key,0,span);
        await Promise.all(pending);
        const samples=(await ctx.startRendering()).getChannelData(0);
        const peak=(start,end)=>Math.max(...samples.slice(start*rate,end*rate).map(Math.abs));
        if(skip){
          if(samples.some(x=>x!==0))throw Error('Late decoder restarted a skipped cue');
          return;
        }
        if(samples.some(x=>!Number.isFinite(x)||Math.abs(x)>=1)||peak(span,span+.2)>0)
          throw Error('Clipped or leaked '+key);
        if(key==='celebrate'){
          for(let t=0;t<span-.5;t+=.5)if(peak(t,t+.5)<.012)throw Error('Dropped beat '+t+' / '+span);
          if(peak(span-.05,span)>.015)throw Error('Cut off last chord');
        }else if(key==='gift'){
          // Staggered links in the gaps between the first four chain pulls.
          for(const t of [.54,2.17,3.56,5.06])if(peak(t,t+.13)<.115)throw Error('Missing trailing links '+t);
          for(const t of [14.04,17,19.8,21,25.5,26.25,27.33])if(peak(t-.15,t+.2)<.025)throw Error('Missing Gift cue '+t);
        }else if(key==='sigh'){
          if(peak(.08,.32)<.15||peak(.4,.7)<.03||peak(1.2,span)>.01)
            throw Error('Breath must rise, fade, then leave space for the line');
        }else if(peak(span*.78-.04,span*.78+.08)<.1)throw Error('Missed impact '+key+' / '+span);
      }
      await render('gift',28,true);
      await render('gift',28);
      await render('sigh',1.5,true);
      await render('sigh',1.5);
      for(const span of [.5,1.78,8])await render('mowing',span);
      for(let span=20;span<=38;span+=2)await render('celebrate',span);
    }""")
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS offline chains, sigh, skipped decode, three motor timings and ten victory arrangements')
