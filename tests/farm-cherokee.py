"""Walk through all three floors, get a burrito and catch the match."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,16,30)
    p.context.set_offline(True)
    p.set_default_timeout(4500)
    def check():assert not errors,errors[:3]
    def walk(key,kind='look',expected='modal'):
        farm['walk'](p,kind,key,expected,17000)
        check()
    def door(key,place):walk(key,'portal','cherokee-'+place if place!='escondido' else place)
    def talk(name):walk('past:cherokee-'+name,'person')
    def words():return p.locator('#modal').inner_text()
    def choose(key):
        target=p.locator(f'#modal [data-choice="{key}"]').first
        reveal(p,target)
        target.tap()
        p.clock.run_for(100)
        check()
    def state():return p.evaluate("FarmLife.get('cherokeePocket',{})")
    def people():return [a['label'] for a in farm['data'](p)['actors']]
    def time(hour):
        p.evaluate("hour=>FarmDay.previewMoment(Date.UTC(2024,11,28,hour,0)/60000)",hour)
        p.clock.run_for(220)
        check()
    # A key works through the last day, including both boundaries.
    for role,first,last in [('jason','2021-02-01','2025-06-30'),('mei','2021-02-01','2025-06-30'),
                            ('luna','2023-06-23','2025-06-30'),('ramya','2024-06-28','2025-06-30'),
                            ('jing','2023-02-16','2023-08-10')]:
        assert p.evaluate("""([role,first,last])=>{
          const unlocked=(stamp,shift=0)=>{
            const d=new Date(Date.parse(stamp)+shift*86400000);
            const t={year:d.getUTCFullYear(),month:d.getUTCMonth(),day:d.getUTCDate()};
            const who=role==='jing'?FarmJing.person():{id:role};
            return ['cherokee-house','cherokee-up','cherokee-top'].map(id=>
              !FarmCherokee.locked(id,t,role==='jing'?'':role,who));
          };
          return [...unlocked(first),...unlocked(last)].every(Boolean)&&
            ![...unlocked(first,-1),...unlocked(last,1)].some(Boolean);
        }""",[role,first,last]),role
    assert p.evaluate("""()=>FarmCherokee.locked('cherokee-top',{year:2024,month:7,day:1},'mark')""")
    p.evaluate("FarmLife.open('escondido')")
    p.clock.run_for(170)
    door('cherokee-lane','lane')
    # Both physical doors and teleport/bookmark routes respect the same dates.
    for key in ('garage','front'):
        p.evaluate("k=>FarmGame.walkTo({kind:'portal',id:k})",key)
        p.clock.run_for(3100)
        assert farm['data'](p)['area']=='cherokee-lane'
    p.evaluate("FarmGame.visitPlace('cherokee-top')")
    assert farm['data'](p)['area']=='cherokee-lane'
    assert not p.evaluate("""FarmGame.standWhere({scene:'inside',map:'cherokee-up',x:70,y:90,face:'up'})""")
    time(16)
    walk('beam')
    choose('print')
    door('garage','house')
    walk('laundry')
    choose('leave')
    walk('box')
    choose('paper')
    choose('leave')
    door('up','up')
    walk('table')
    choose('drawing')
    choose('leave')
    door('up','top')
    walk('frame')
    choose('framed')
    choose('leave')
    assert all(state()[key] for key in ('print','paper','drawing','framed'))
    walk('glass')
    choose('leave')
    door('exit','up')
    door('exit','lane')
    door('plaza','plaza')
    for key in ['coffee','empty','empty2']:
        walk(key)
        choose('leave')
    door('lisa','lisa')
    talk('alyssa')
    choose('menu')
    choose('order-0')
    choose('carry')
    assert 'California' in state()['supper']
    door('pass','bar')
    assert set(people())=={'Frankie','Bartender'},people()
    time(17)
    assert len(people())==4,people()
    talk('frankie')
    choose('drinks')
    assert 'No liquor' in words()
    choose('leave')
    talk('bar')
    choose('watch')
    choose('count')
    choose('back')
    talk('regular')
    choose('eat')
    choose('back')
    assert state()['last']=='share'
    time(21)
    assert len(people())==2
    door('pass','lisa')
    walk('menu')
    choose('order')
    choose('order-1')
    choose('carry')
    door('exit','plaza')
    door('exit','lane')
    door('front','up')
    walk('fire')
    choose('eat')
    choose('back')
    assert state()['last']=='fire'
    door('down','house')
    door('exit','lane')
    door('exit','escondido')
    p.evaluate("FarmGame.visitPlace('cherokee-house')")
    assert farm['data'](p)['area']=='cherokee-house'
    p.evaluate("FarmDay.previewMoment(Date.UTC(2025,6,1,10,0)/60000)")
    p.clock.run_for(160)
    assert farm['data'](p)['area']=='cherokee-lane'
    assert p.evaluate("['town','panera','school','heb'].every(id=>/Pflugerville|Stone Hill/.test(FarmTown.make(id,FarmDay.time()).name))")
    check()
    p.context.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('Cherokee Lane, all three floors, the plaza, both counters and the five o’clock regulars passed.')
