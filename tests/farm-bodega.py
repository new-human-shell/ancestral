"""Walk the family album, inspect the Oxford photo and visit Jim either side of Sep 11."""
from pathlib import Path
import runpy

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=farm['household'](browser,14,15,vacation=True)
    p.context.set_offline(True)
    ev=p.evaluate
    def choose(key):
        farm['click'](p,'[data-choice="'+key+'"]')
    def see(kind,key):
        farm['walk'](p,kind,key,'modal')
        assert not errors,errors
        return ev("modal.innerText")
    def leave():
        ev('closeModal()')
    ev("FarmBodega.visit()")
    assert 'September 11, 2024' in see('look','jim-grave')
    choose('pick')
    choose('poppy')
    choose('place')
    choose('book')
    assert 'California poppy' in ev('modal.innerText')
    leave()
    see('look','jim-flowers')
    choose('lupine')
    p.clock.run_for(2500)
    choose('place')
    leave()
    assert ev('FarmElsewhere.ui.get("jimFlowers").map(v=>v.kind)')==['poppy','lupine']
    farm['walk'](p,'portal','bodega-house','bodega-house')
    assert 'past:jim' not in farm['actors'](p)
    assert 'Monterey' in see('person','past:eileen')
    choose('work')
    choose('school')
    assert 'Visual Insight' in ev('modal.innerText')
    leave()
    assert 'Helen' in see('look','visual-insight')
    choose('oxford')
    assert 'I was interested only in the historical aspects...of course...' in ev('modal.innerText')
    leave()
    assert 'Lupine' in see('look','bodega-album')
    choose('previous')
    assert 'poppy' in ev('modal.innerText')
    leave()
    farm['preview_date'](p,'2014-09-28')
    ev("FarmGame.visitPlace('bodega-house')")
    assert 'Rankin' in see('person','past:jim')
    choose('oxford')
    assert 'September 28, 2014' in ev('modal.innerText')
    leave()
    farm['walk'](p,'portal','exit','bodega-bay')
    assert 'garden' in see('look','jim-bench').lower() or ev('modal.open')
    leave()
    assert ev('!FarmBodega.memorial(20240910)&&FarmBodega.memorial(20240911)')
    farm['walk'](p,'portal','exit','briarwood')
    assert not errors,errors
    p.close()
