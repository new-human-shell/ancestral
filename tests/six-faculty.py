"""Check school patrols and summoned actors at field and battle resolution."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 12, 0, vacation=True)
    p.context.set_offline(True)
    p.evaluate("""() => {
        const canvas=document.createElement('canvas');
        canvas.width=144;canvas.height=120;
        const d=canvas.getContext('2d'),{draw,ids}=FarmSixFaculty;
        function render(id,t,options,scale=1){
            d.clearRect(0,0,canvas.width,canvas.height);
            d.save();d.translate(72,110);d.scale(scale,scale);
            if(!draw(d,id,0,0,t,options))throw Error('Missing '+id);
            d.restore();
            const data=d.getImageData(0,0,144,120).data;
            let n=0;
            for(let i=3;i<data.length;i+=4)if(data[i])n++;
            if(n<140*scale*scale)throw Error('Empty '+id);
            return canvas.toDataURL();
        }
        const sprites=new Set();
        for(const [id,wave] of Object.entries(ids)){
            const school=wave<47?1:3;
            if(!FarmSixBattle.staff(school).includes(wave))throw Error('No yearbook entry for '+id);
            const icon=render(id,0,{});
            if(icon===render(id,0,{face:'right'}))throw Error('Did not turn: '+id);
            if(icon===render(id,0,{walking:true}))throw Error('No stride: '+id);
            if(sprites.has(icon))throw Error('Duplicate: '+id);
            sprites.add(icon);
            render(id,1.4,{casting:true},2);
        }
        for(const id of ['thor','odin','loki','jasonParents','ramyaParents','jacob']){
            const icon=render(id,1,{casting:true},2);
            if(sprites.has(icon))throw Error('Duplicate: '+id);
            sprites.add(icon);
        }
        if(draw(d,'physics',0,0))throw Error('Must leave ordinary teachers to FarmSprites');
    }""")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS school patrol art, yearbook, walking frames and summoned allies')
