"""Every traveller must have their regular appearance after going through time."""
import runpy
from pathlib import Path

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = day['household'](browser, 14, 15, vacation=True)
    page.context.set_offline(True)
    page.evaluate("""() => {
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open();
      const cast=FarmSixRoomCast.create();
      const render=(painter,method,id,look,face)=>{
        const c=Object.assign(document.createElement('canvas'),{width:64,height:64});
        const x=method==='draw'?32:8,y=method==='draw'?50:8;
        painter[method](c.getContext('2d'),id,x,y,.3,{look,face});
        return c.toDataURL();
      };
      for(const id of ['jason','jarrod','ramya','mei','luna']){
        for(const method of ['draw','portrait']){
          for(const face of ['down','up','left','right']){
            const reference=render(cast,method,id,'plain',face);
            const actual=render(FarmSixArt,method,id,undefined,face);
            if(actual!==reference)throw Error(id+' changed on entering a battle: '+method+' '+face);
          }
        }
      }
      for(const look of ['teen','high']){
        for(const id of ['jason','jarrod']){
          if(render(cast,'draw',id,look,'down')!==render(FarmSixArt,'draw',id,look,'down'))
            throw Error('Classmate appearance changed between bus and school');
        }
      }
      if(render(cast,'draw','jason','teen','down')===render(cast,'draw','jason','plain','down'))
        throw Error('Adult Jason on the school bus');
      const current=FarmSixPlaces.get(1);
      if(!current.points.length||!current.walk(...current.spawn))throw Error('Invalid entrance');
    }""")
    assert not errors,errors
    page.close()
