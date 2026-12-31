"""Check real cel offsets, the Hoggard greeting and the bundled theme."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
assets=runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']


def run(browser):
    with assets(browser,day) as local:
        p,errors=day['household'](local,14,15,vacation=True)
        p.evaluate("""()=>{
          const c=Object.assign(document.createElement('canvas'),{width:48,height:48});
          const d=c.getContext('2d',{willReadFrequently:true}),blit=d.drawImage.bind(d);
          const cells=new Set();
          let key;
          d.drawImage=(sheet,x,y,w,h,...dst)=>{
            if(x%40||y%40||w!==32||h!==(y===840?31:32))throw Error('Bad cell bounds');
            key=[x/40,y/40].join(',');
            blit(sheet,x,y,w,h,...dst);
            if(!cells.has(key)){
              const pixels=d.getImageData(0,0,48,48).data;
              let n=0;
              for(let j=3;j<pixels.length;j+=4)if(pixels[j])n++;
              if(n<200||n>1000)throw Error('Empty or opaque cell '+key);
              cells.add(key);
            }
          };
          function show(pose,face,t,progress){
            key=null;
            d.clearRect(0,0,48,48);d.save();d.translate(24,40);
            FarmSixRobot.draw(d,t,{face,pose,progress});d.restore();
            if(!key)throw Error('Missing '+pose);
            return key;
          }
          for(const [i,face] of ['down','left','up','right'].entries()){
            if(show('idle',face,0)!==(3+i)+',0')throw Error('Wrong direction '+face);
            if(show('panic',face,.25)!==(7+i)+',4')throw Error('Missing panic '+face);
            if(show('attack',face,27,.5)!==(7+i)+',7')throw Error('Off-beat punch '+face);
            for(const pose of ['walk','run','attack','cast','hit','panic','excited','talk','win','guard','sit','down','phone','panel']){
              const frames=new Set();
              for(let j=0;j<=40;j++)frames.add(show(pose,face,j/25,j/40));
              if(['walk','run','panic','cast','attack','win'].includes(pose)&&frames.size<3)
                throw Error('Frozen '+face+' '+pose);
            }
          }
          if(!cells.has('0,6')||!cells.has('2,6'))throw Error('Missing victory or chest panel');
          const draw=FarmSixArt.draw;
          window.gestures=[];
          FarmSixArt.draw=(ctx,id,x,y,t,opt)=>{
            if(id==='gpt')gestures.push(opt.pose+':'+opt.face);
            draw(ctx,id,x,y,t,opt);
          };
          FarmSixQuest.open('high');
        }""")
        def advance(ms):
            p.evaluate("FarmSpeech.finish();modal.querySelector('.six-next').click()")
            p.clock.run_for(ms)

        p.clock.run_for(100)
        advance(760)
        assert p.evaluate("gestures.includes('run:left')")
        assert p.evaluate("modal.querySelector('audio').dataset.track==='robo'")
        advance(100)
        assert p.evaluate("""()=>{
          const c=modal.querySelector('.six-speech canvas');
          return c.width===48&&c.height===48&&c.toDataURL().length>1000;
        }""")
        advance(100)
        assert p.evaluate("gestures.at(-1)==='idle:left'")
        advance(100)
        advance(1250)
        for face in ['left','right','down']:
            assert p.evaluate("face=>gestures.includes('panic:'+face)",face)
        advance(900)
        assert p.evaluate("gestures.at(-1)==='excited:down'")
        assert not errors,errors
        p.close()


if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS GPT actions, directions, portrait, Hoggard and theme')
