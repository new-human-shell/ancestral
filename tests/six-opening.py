"""Opening, family call, resume after phone, and first time jump."""
import runpy
from pathlib import Path

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=day["household"](browser,15,10,vacation=True)
    p.set_default_timeout(2500)
    p.evaluate('FarmSixQuest.open()')
    p.clock.run_for(200)
    lines=[]
    for i in range(85):
        text=p.locator('.six-controls').inner_text()
        lines.append(text)
        if 'Step through together' in text: break
        if 'Call all three' in text:
            p.evaluate("closeModal(); FarmSixQuest.open()")
            assert 'Call all three' in p.locator('.six-controls').inner_text()
        assert p.evaluate('''() => {
          const el=document.querySelector(".six-controls button"),r=el.getBoundingClientRect();
          return r.bottom<=innerHeight&&r.right<=innerWidth;
        }'''),text
        p.evaluate("document.querySelector('.six-controls button').click()")
        p.clock.run_for(100)
    assert not errors,errors
    for phrase in ['Bunny','rather die','about time','nap','Call Mei back','Two calls','soldering iron','frog','Chrono Trigger','Step through together']:
        assert any(phrase in line for line in lines),phrase
    p.evaluate("document.querySelector('[data-exit]').click()")
    assert p.evaluate('!modal.open')
    p.close()
