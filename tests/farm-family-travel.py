"""Enter both districts from each new crossroads and reach Pasadena on foot from LA."""
import runpy
from pathlib import Path
from ways import reveal

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
towns={'saltlake':'SLC','pasadena':'BUR','woodstock':'IAD','rockyriver':'CLE','chapel':'RDU','greenville':'PGV'}

def run(browser):
    p,errors=farm['household'](browser,14,0,vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(4500)
    ev=p.evaluate
    def tap(key):
        b=p.locator('[data-choice="'+key+'"]')
        reveal(p,b)
        b.tap()
        p.clock.run_for(80)
        assert not errors,errors
    for town,code in towns.items():
        ev("FarmTowns.walk('losangeles');FarmFlights.open()")
        tap('book-flight')
        tap('to-'+town)
        tap('buy-ticket')
        assert ev('FarmLife.get("boardingPass").to')==town
        tap('pocket-ticket')
        assert ev('id=>FarmTowns.all.find(t=>t.id===id).code',town)==code
    ev("FarmTowns.guide('pasadena','pasadena-home')")
    assert ev("FarmTowns.waypoint(FarmGame.inspect().targets,'crossroads').id")=='northeast'
    ev("FarmGame.walkTo({kind:'portal',id:'northeast'})")
    for _ in range(35):
        p.clock.run_for(250)
        if ev("FarmTowns.key==='pasadena'"):break
    assert ev("FarmTowns.key==='pasadena'"),errors
    assert ev("FarmTowns.waypoint(FarmGame.inspect().targets,'crossroads').id")=='pasadena-home'
    ev("FarmTowns.guide('')")
    for town in towns:
        ev("id=>FarmTowns.walk(id)",town)
        for area in [town+'-street',town+('-campus' if town in ('chapel','greenville') else '-home')]:
            assert ev("id=>FarmTowns.cityFor(id)",area)==town
            assert ev("""id=>{
              const q=FarmTowns.make('crossroads',FarmDay.time()).targets.find(t=>t.id===id);
              return FarmGame.standWhere({scene:'inside',map:'crossroads',townId:FarmTowns.key,...q.arrival,face:'up'});
            }""",area)
            farm['walk'](p,'portal',area,area)
            assert ev("FarmTowns.key")==town
            farm['walk'](p,'portal','exit','crossroads')
            assert ev("FarmTowns.key")==town
            assert not errors,errors
    p.close()
