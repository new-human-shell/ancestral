"""The rotating platform, family tickets, mirrors and fresh routes over water."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('school', Path(__file__).with_name('farm-measure.py'))
school = importlib.util.module_from_spec(spec)
spec.loader.exec_module(school)


def rides(browser):
    h = school.School(browser)
    p = h.p
    assert p.evaluate("""() => {
      const R=FarmMeasureRide,W=FarmMeasureBath;
      for(let a=1;a<8;a++)for(let b=1;b<8;b++){
        const route=R.witness(a,b),all=!!(a%2||b%2);
        if((R.reach([a,b]).length===8)!==all)return false;
        if((new Set(route).size===8)!==all)return false;
        for(let i=1;i<route.length;i++)if(![a,b].includes((route[i]-route[i-1]+8)%8))return false;
      }
      for(let i=0;i<104;i++){
        const d=W.course(i),solutions=W.solutions(d);
        if(!solutions.length)throw Error('Stranded boat '+i);
        for(const v of solutions){
          const path=W.track(d,v);
          let distance=0;
          for(let j=1;j<path.length;j++){
            const [x,y]=path[j].p,[u,z]=path[j-1].p;
            if(x<0||y<0||x>12||y>6)return false;
            distance+=Math.hypot(x-u,y-z);
          }
          if(Math.abs(distance-d.beats*Math.hypot(...v))>.0001)return false;
          if(!W.target(d,v))return false;
        }
      }
      return true;
    }""")
    h.visit('measure-ride')
    assert '0 / 7' in h.words()
    h.ticket_fixture(False)
    h.visit('measure-bath')
    assert '7 / 14' in h.words()
    h.visit('measure-ride')
    h.pick('board')
    assert '0 / 7 riders' in h.words()
    h.ticket_fixture()
    h.visit('measure-ride')
    h.pick('guests', 'who-3', 'board', 'pull-0', 'undo', 'switch', 'pull-0', 'pull-1')
    assert h.state()['ride']['seats'] == [0, 2, 5]
    h.shot('platform')
    h.reload()
    h.visit('measure-ride')
    h.pick('board')
    for _ in range(16):
        if len(h.state()['ride']['seats']) == 8:
            break
        h.pick('hint')
    h.pick('off', 'view')
    for i in range(7):
        h.pick('view-'+str(i))
    h.shot('rooftops')
    h.pick('homeview')
    h.field('letter', 'From the first night <above>')
    h.pick('land', 'tickets', 'ticket-1')
    assert 'From the first night <above>' in h.words()
    h.pick('ride', 'gears', 'gear-1-up')
    assert 'little trouble' in h.words()
    assert p.locator('[data-choice="fit-pair"]').is_disabled()
    h.pick('gear-1-up', 'fit-pair', *['hint']*7, 'off', 'view')
    for i in range(7):
        h.pick('view-'+str(i))
    h.pick('window', 'high', 'homeview', 'land')
    assert h.state()['ride']['rides'] == 2 and h.state()['stubs']['sky']
    h.pick('receipt', 'caliper', 'less', 'plus')
    h.field('unit', 'Clock hands')
    h.pick('keep', 'read-now', 'size-2', 'inside', 'read-now', 'outside', 'read-now')
    h.field('reply', 'A small pencil mark')
    h.pick('mark', 'roll', 'age-3')
    assert h.state()['little']['kept']['3']['line'] == 'A small pencil mark'
    h.visit('measure-ride')
    h.pick('bath', 'fold', 'start', 'turn-1', 'beat', 'turn-0', 'mirror', 'sail', 'restart', 'why', 'back')
    for i, direction in enumerate([[4,0], [-2,3], [5,-3], [-4,1]]):
        if i:
            h.pick('next')
        h.pick('story', 'back', 'hint')
        assert h.state()['bath']['ships']['step-'+str(i)]['v'] == direction
        h.shot('mirrors-'+str(i))
        h.pick('mirror', 'sail', 'land', 'play')
    h.pick('inside', 'play', 'end-1', 'free', 'above', 'across', 'long', 'sail', 'restart', 'short', 'turn-2', 'play', 'paper', 'bath', 'more')
    for _ in range(10):
        h.pick('hint', 'sail', 'land', 'more')
    h.reload()
    s = h.state()
    assert s['ride']['records'][1]['line'] == 'From the first night <above>'
    assert s['bath']['done']['choice'] == 1 and s['bath']['tides'] == 10
    summary = p.evaluate('FarmMeasure.summary()')
    assert summary['finished'] and summary['below']
    h.visit('measure-guide')
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        rides(browser)
        browser.close()
        print('Night school · 49 gear pairs, 104 mirror crossings and both tickets passed')
