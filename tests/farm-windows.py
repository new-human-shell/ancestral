"""One close mark for every window, independent of its typography."""
import os,runpy,re
from pathlib import Path
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
kinds=sorted(set(re.findall(r'\[data-kind=["\x27]?([a-z0-9-]+)', '\n'.join(p.read_text() for p in assets.glob('*.css')))))

def run(browser):
    p,errors=farm['household'](browser,14,0)
    p.context.set_offline(True)
    for w,h in [(320,568),(390,844),(740,340)]:
        p.set_viewport_size(dict(width=w,height=h))
        bad=p.evaluate("""kinds=>{
          showModal('A very long title on a very small screen','test','',()=>{});
          const bad=[];
          for (const kind of kinds){
            modal.dataset.kind=kind;
            const box=modal.querySelector('.close').getBoundingClientRect();
            const icon=modal.querySelector('.close svg').getBoundingClientRect();
            if(!box.width)continue;
            if(Math.abs(icon.left+icon.right-box.left-box.right)>1||
               Math.abs(icon.top+icon.bottom-box.top-box.bottom)>1||
               icon.width>box.width||icon.height>box.height||!icon.width)bad.push(kind);
          }
          closeModal();
          return bad;
        }""",kinds)
        assert not bad,(w,bad)
        p.evaluate("FarmKit.open('family')")
        assert p.evaluate("""()=>{
          const ctx=document.querySelector('#kit-tab-family canvas').getContext('2d');
          const centers=[1,3,6,8,10,12,14,18,21].map(y=>{
            const row=ctx.getImageData(0,y,24,1).data.filter((v,i)=>i%4===3);
            return row.findIndex(v=>v)+row.findLastIndex(v=>v);
          });
          return centers.every(n=>n===23);
        }""")
        if os.getenv('MILE_SHOTS'):
            p.screenshot(path=os.environ['MILE_SHOTS']+'/house-'+str(w)+'.png')
        p.locator('.close').tap()
        assert not p.evaluate('modal.open')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS close icon centered across',len(kinds),'window styles and family icon symmetry')
