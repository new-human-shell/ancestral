"""A picture book, a paper stage and a much later performance."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import journey
import importlib.util,os
spec=importlib.util.spec_from_file_location("farm_day",Path(__file__).with_name("farm-day.py"))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    p,errors=farm.household(b,10,0)
    def go(*keys):
        for k in keys:
            farm.click(p,'[data-choice="'+k+'"]')
            assert not errors,errors
    def screen():
        return p.locator('#modal').inner_text()
    def visit(age):
        journey(p,'luna '+str(age))
        p.evaluate("FarmLife.open('growing')")
    visit(28)
    go('theater','over')
    assert 'little kids' in screen()
    visit(15)
    go('theater','red','red','blue','play')
    assert 'Opening night' in screen()
    p.evaluate("FarmLife.set('words',['Bunny']);FarmLife.open('draw')")
    go('lulu','pin')
    visit(8)
    go('invent','tile1','tile0','tile2')
    assert 'Ball tiptoes' in screen() and not p.locator('[data-choice=keep]').count()
    go('undo','undo','undo','tile0','tile1','tile2')
    assert 'Cat bounces over to Bunny' in screen()
    go('new','tile1','tile2','tile0','keep')
    visit(15)
    go('theater')
    assert 'Ball flies over to Cat' in screen()
    go('red','blue','red','sky','play')
    p.clock.run_for(5000)
    assert p.evaluate("FarmLife.get('theater').sky && FarmLife.get('theater').cells===FarmLife.get('drawings')[0].cells")
    p.reload()
    p.clock.run_for(300)
    visit(28)
    go('theater','over')
    assert 'Ball flies over to Cat' in screen()
    assert not errors,errors
    b.close()
print('PASS picture language and paper theater, fallback and persistence')
