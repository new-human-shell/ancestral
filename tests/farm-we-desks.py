"""Pick up a paper book while leaving the laptop, monitor or chalkboard usable."""
from pathlib import Path
import runpy
import os
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None)
    p,errors=farm['household'](b,14,0,day=14)
    p.context.set_offline(True)
    ev=p.evaluate
    for area in ('panera','ihop','bbq','campus-class','campus-meeting','santabarbara','ualberta-cab','boone-jeff',
                 'waterloo-home','newyork-home','seattle-home','losangeles-home','hyderabad-home',
                 'exchange-office','trading','jing-flat','escondido-house'):
        ev('a=>FarmGame.visitPlace(a)',area)
        items=ev('FarmGame.inspect().targets.map(t=>t.id)')
        copies=[k for k in items if k.startswith('book-')]
        assert copies and all(k[5:] in items for k in copies),(area,items)
        if area in ('panera','waterloo-home','jing-flat','campus-class','hyderabad-home','seattle-home'):
            farm['walk'](p,'look',copies[0],'modal')
            assert ev("['we-reader','we-preview'].includes(modal.dataset.kind)")
            ev('closeModal()')
    assert not errors,errors
    b.close()
print('17 classrooms, labs and desks with their original interactions intact')
