"""Santa Barbara commuters can only be at one stop on either side of the bike path."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,12,30)
    clash=p.evaluate("""()=>{
      const first=Date.UTC(2011,0,1),last=Date.UTC(2021,0,1);
      for(let day=first;day<last;day+=86400000){
        const t=FarmDay.time(new Date(day));
        for(const minutes of [480,690,719,720,899,900,930,1140]){
          t.minutes=minutes;
          const lab=['cep-room','cep-court'].flatMap(id=>FarmCep.roster(id,t));
          const duplicate=lab.find(key=>FarmIV.where(key,t));
          if(duplicate||lab.length!==new Set(lab).size||
             day<Date.UTC(2015,8,11)&&lab.includes('bagel')||
             day<Date.UTC(2016,1,22)&&lab.includes('debbie')||
             day<Date.UTC(2016,4,4)&&lab.includes('mei'))
            return [new Date(day).toISOString(),minutes,lab,duplicate];
        }
      }
    }""")
    assert not clash,clash

    def visit(day,time,area):
        p.evaluate("""([stamp,id])=>{
          FarmDay.previewMoment(Date.parse(stamp)/60000);
          if(FarmGame.inspect().area!==id)FarmLife.open(id)
        }""",[day+'T'+time+'Z',area])
        p.clock.run_for(120)
        assert not errors,errors
        assert farm['data'](p)['area']==area
        return {name.removeprefix('past:cep-').removeprefix('iv:') for name in farm['actors'](p)}

    assert 'bagel' not in visit('2014-10-01','12:30','cep-room')
    assert 'bagel' not in visit('2015-09-09','12:30','cep-room')
    assert 'bagel' in visit('2015-09-11','12:30','iv-street')
    assert 'bagel' in visit('2015-09-16','12:30','cep-room')
    assert 'debbie' not in visit('2016-02-17','12:30','cep-room')
    assert 'debbie' not in visit('2016-02-21','10:30','cep-court')
    assert 'debbie' in visit('2016-02-22','10:30','cep-court')
    assert 'debbie' in visit('2016-02-24','12:30','cep-room')
    assert 'mei' not in visit('2016-05-02','12:30','cep-room')
    shared={'debbie','bagel'}
    assert shared<=visit('2016-05-04','11:59','iv-houses')
    for minute in ('12:00','14:59'):
        assert not shared&visit('2016-05-04',minute,'iv-houses')
        assert shared|{'mei','john','leda','joel','daniel','sangin','rachel'}<=visit('2016-05-04',minute,'cep-room')
    assert shared<=visit('2016-05-04','15:00','iv-houses')
    assert 'debbie' in visit('2017-02-15','12:30','iv-houses')
    assert 'mei' in visit('2017-02-15','12:30','cep-room')
    assert visit('2017-02-15','12:30','iv-room')=={'solomon'}
    assert {'mei','solomon'}<=visit('2017-02-15','15:00','iv-room')
    assert {'mei','solomon'}<=visit('2017-08-23','12:30','iv-room')
    assert {'mei','joel'}<=visit('2018-01-03','12:30','cep-court')
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('PASS CEP and IV rosters, February arrival, meeting edges and eclipse closure')
