"""Eight Keeper streets, a language of one's own, and portable Spool programs."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('hill', Path(__file__).with_name('farm-hill.py'))
hill = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hill)


def glass(browser):
    h = hill.Hill(browser)
    h.last_year()
    p = h.p
    assert p.evaluate("""() => {
      const L=FarmHillLanguage,m=L.blank(),map=L.stages[0].map,bad=t=>L.run(m,map,t).error;
      if(!bad([12])||!bad([7,3])||!bad([3])||!bad([0,0,0])||!bad([5]))return false;
      if(!bad([8,8,8,8,8,8,4,12,12,12,12,12,12]).includes('384'))return false;
      if(!L.parse(m,'walk '.repeat(L.length+1)).error||!L.parse(m,'xyz').error)return false;
      const loop={...m,phrases:[{name:'A',line:[14]},{name:'B',line:[13]}]};
      if(!L.run(loop,map,[13]).error.includes('itself'))return false;
      return L.stages.length===8 && L.stages.every(v=>{
        const text=L.spell(m,v.solution),t=L.run(m,v.map,L.parse(m,text).line);
        if(!t.success||t.frames.length<4||t.count>L.budget)return false;
        const card=FarmHillEngine.film(t);
        if(!card||card.size<2)return false;
        const motor=FarmSpoolCore.make(card.src);
        for(let i=0;i<200&&!motor.stopped;i++)motor.next();
        return motor.stopped&&!motor.error;
      });
    }""")
    h.visit('hill-glass')
    h.pick('words', 'word-0')
    h.field('name', 'RIGHT')
    h.pick('save')
    assert 'already' in h.words()
    h.field('name', '游')
    h.pick('save', 'back', 'type')
    h.field('text', 'walk')
    h.pick('keep')
    assert 'hasn’t learned' in h.words()
    h.field('text', '游 游 # the low road')
    h.pick('keep', 'make')
    h.field('name', 'OO')
    h.field('body', 'OO')
    h.pick('save')
    assert 'calls itself' in h.words()
    h.field('body', '游 游')
    h.pick('replace', 'word-3', 'word-1', 'word-8', 'word-0', 'word-12', 'lift', 'undo')
    assert h.state()['machine']['cards']['0']['line'] == [13, 3, 1, 8, 0, 12]
    h.shot('new-word')
    h.reload()
    h.visit('hill-glass')
    h.pick('last', 'run')
    p.clock.run_for(2400)
    h.pick('home', 'spool')
    assert not p.evaluate("FarmLife.get('spool',null)")
    h.pick('add')
    original = p.evaluate("FarmLife.get('spool').boards.Pip.files.hill1.src")
    h.pick('spool', 'board', 'drawer', 'edit-hill1')
    field = p.locator('textarea.sp-code')
    assert field.input_value() == original
    field.fill('end')
    h.pick('restore')
    assert field.input_value() == original
    for j in range(1, 8):
        h.visit('hill-glass')
        h.pick('stage-' + str(j), 'rules', 'back', 'hint', 'show', 'end')
        h.shot('street-' + str(j))
        h.pick('home', 'spool', 'add')
    h.visit('hill-glass')
    h.pick('stage-0', 'end', 'home', 'spool')
    assert not p.locator('[data-choice=add]').count()
    assert p.evaluate("""() => {
      const b=FarmLife.get('spool').boards.Pip;
      return Object.keys(b.hillOriginal).length===8&&
        b.files.start.src===FarmSpoolCore.board('Pip').files.start.src&&
        Object.entries(b.hillOriginal).every(([k,c])=>b.files[k].src===c.src);
    }""")
    p.evaluate("FarmLife.set('experiment.student','Ada')")
    h.pick('back', 'end', 'home', 'spool', 'add')
    assert p.evaluate("FarmLife.get('spool').boards.Ada.files.hill1.src") == original
    h.pick('glass', 'backpage', 'edit', 'tool-6', 'draw', 'move-1', 'tool-7', 'draw', 'lift-blue',
           'clear', 'move-3', 'move-0', 'tool-1', 'draw', 'undo', 'tool-2', 'draw', 'save', 'type')
    h.field('text', '游 light OO OO')
    h.pick('keep', 'end', 'home', 'bonus')
    assert h.state()['machine']['board']['lamps'] == [50]
    assert h.state()['machine']['solved'] == list(range(9))
    h.pick('shop')
    assert hill.farm.data(p)['area'] == 'hill-shop'
    h.reload()
    assert h.state()['backpage'] and h.state()['machine']['phrases'][0]['name'] == 'OO'
    assert p.evaluate("FarmLife.get('spool').boards.Pip.files.hill1.src") == original
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        glass(browser)
        browser.close()
        print('Hill · eight streets, an invented language, a level editor and both Spool desks passed')

