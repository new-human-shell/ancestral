"""Compare the actual front, profile and rear frames for the same player."""
import runpy,os
from pathlib import Path
from playwright.sync_api import sync_playwright
day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    page,errors=day['household'](browser,10,30)
    frames=page.evaluate("""()=>{
      const p=FarmLife.profile;
      return [2012,2014,2016,2018,2020].map(y=>{
        FarmDay.previewMoment(Date.UTC(y,9,1,12)/60000);
        const actor=FarmYears.player(p,'iv-street'),sprite=FarmSprites.create(appearanceFor(actor),0,null,false,actor.whorl);
        return {key:actor.id,hair:actor.appearance.hair,
          frames:['up','down','left'].map(dir=>sprite.frame(dir,0).toDataURL())};
      });
    }""")
    assert len(set(x['key'] for x in frames))==5
    assert [x['hair'] for x in frames]==[3,3,3,3,23]
    assert len(set(x['frames'][0] for x in frames))==5
    for i in (1,2):
        assert len(set(x['frames'][i] for x in frames[:4]))==1
        assert frames[4]['frames'][i]!=frames[3]['frames'][i]
    assert not errors,errors
    page.close()
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS rear crown changes in 2014–19, shaved from 2020, front and side stable before 2020')
