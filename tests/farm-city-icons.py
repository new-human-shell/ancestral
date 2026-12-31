"""Check every Space Time postcard. Set CITY_SHEET to save the contact sheet."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'

def run(browser):
    page=browser.new_page(viewport={'width':1060,'height':915})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.set_content('''<style>
        body {display:grid; grid-template-columns:repeat(4,240px); gap:12px 16px;
              margin:20px; background:#161930; color:#ffdf9a; text-align:center; font:16px/26px monospace}
        canvas {display:block; width:240px; image-rendering:pixelated}
    </style>''')
    for name in ['farm-art','farm-mall','farm-towns','farm-city-icons']:
        page.add_script_tag(path=str(assets/(name+'.js')))
    results=page.evaluate("""()=>{
        const out=[];
        for(const {name,id} of FarmTowns.all){
            const box=document.createElement('div'),canvas=document.createElement('canvas');
            document.body.append(box);
            box.append(canvas,name);
            FarmCityIcons.draw(canvas,id);
            const ctx=canvas.getContext('2d');
            const {data}=ctx.getImageData(0,0,80,48);
            const picture=canvas.toDataURL();
            ctx.clearRect(0,0,80,48);
            FarmCityIcons.draw(canvas,id);
            const crop=(x,y,w,h)=>[...new Uint32Array(ctx.getImageData(x,y,w,h).data.buffer)];
            out.push({id,flag:crop(58,5,18,11),scene:crop(0,0,56,48),
              crisp:data.filter((channel,i)=>i%4===3).every(a=>a===255),
              stable:picture===canvas.toDataURL(),size:[canvas.width,canvas.height]});
        }
        return out;
    }""")
    if os.environ.get('CITY_SHEET'):page.screenshot(path=os.environ['CITY_SHEET'],full_page=True)
    assert not errors,errors
    assert len(results)==30
    assert len({tuple(item['scene']) for item in results})==len(results)
    flags={}
    for item in results:
        assert item['crisp'] and item['stable'] and item['size']==[80,48],item['id']
        assert len(set(item['scene']))>=16,item['id']
        flags[item['id']]=tuple(item['flag'])
    assert len(set(flags.values()))==11
    assert flags['pyongyang'] not in (flags['seoul'],flags['changchun'])
    for group in ['edmonton waterloo','beijing changchun yunnan fujian shanghai','newyork seattle saltlake woodstock rockyriver',
                  'boone charlotte wilmington chapel greenville','santabarbara escondido sandiego carlsbad lajolla losangeles pasadena']:
        assert len({flags[k] for k in group.split()})==1
    page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS 30 distinct, repeatable Space Time postcards with regional flags')
