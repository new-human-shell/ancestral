"""Cross the tape city, collect the answers and beat the last recording on a phone."""
from pathlib import Path
import runpy
day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.context.set_offline(True)
    for name in ('path','final','nameless'):
        p.evaluate(Path(__file__).with_name('six-'+name+'-driver.js').read_text())
    p.evaluate("""()=>{
      const calls=new Map();let id=1,t=performance.now();
      window.requestAnimationFrame=f=>{calls.set(++id,f);return id;};
      window.cancelAnimationFrame=i=>calls.delete(i);
      window.tick=()=>{t+=50;for(const [i,f] of [...calls])if(calls.delete(i))f(t);};
      window.seen=new Set();window.cues=[];
      const attach=FarmSixMusic.attach;
      FarmSixMusic.attach=root=>{const m=attach(root),cue=m.cue;m.cue=(id,...a)=>{cues.push(id);cue(id,...a);};return m;};
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open('nameless');tick();
      window.nextStep=()=>{
        if(modal.innerText.includes('A good Wednesday'))return true;
        seen.add(modal.innerText);
        sideB();tick();return false;
      };
    }""")
    for i in range(80):
        if p.evaluate('()=>{for(let i=0;i<90;i++)if(nextStep())return true;return false;}'):break
    else:raise AssertionError(p.evaluate("modal.innerText"))
    heard=p.evaluate("[...seen].join(' ')")
    for quote in ['Ben Gvir?', 'נתן', 'ben-giver@yahoo','BENJAMIN NETANYAHU','DECEMBER 30, 2026   /   6:00 PM']:
        assert ' '.join(quote.split()) in ' '.join(heard.split()),quote
    cues=p.evaluate("cues")
    assert cues.index('ben')<cues.index('wing')<cues.index('credits'),cues
    assert not p.evaluate("FarmLife.get('sixFeetApart')") and not errors, errors
    p.close()
