"""Opening, family call, resume after phone, and first time jump."""
import runpy
from pathlib import Path

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=day["household"](browser,15,10,vacation=True)
    p.set_default_timeout(2500)
    p.evaluate('''() => {
        window.played=[];window.spoken=[];
        AncestralNative.speakQuest=(id,line)=>spoken.push([id,line]);
        AncestralNative.stopQuestVoice=()=>{};
        Object.defineProperty(navigator,'userActivation',{value:{isActive:true}});
        window.AncestralGPT={playRecord:id=>played.push(id),recordFrame(){},stopRecord:()=>played.push('-')};
        FarmSixQuest.open();
    }''')
    p.clock.run_for(200)
    lines=[]
    for i in range(150):
        text=p.locator('.six-controls').inner_text()
        lines.append(text)
        if 'Step through together' in text: break
        if 'Call Ramya' in text:
            p.evaluate("closeModal(); FarmSixQuest.open()")
            assert 'Call Ramya' in p.locator('.six-controls').inner_text()
        assert p.evaluate('''() => {
          const el=document.querySelector(".six-controls button"),r=el.getBoundingClientRect();
          return r.bottom<=innerHeight&&r.right<=innerWidth;
        }'''),text
        p.evaluate("document.querySelector('.six-controls button').click()")
        p.clock.fast_forward(100)
    assert not errors,errors
    assert 'Step through together' in lines[-1],lines[-6:]
    for phrase in ['Uncle Jarrod','Independence Mall','Bunny','rather die','about time','nap','Call Mei back','Daddy, I am inside a frog','Mrs. Drobot','Chicken.','triangles','Chrono Trigger','Step through together']:
        assert any(phrase in line for line in lines),phrase
    assert ['luna','Daddy, I am inside a frog.'] in p.evaluate('spoken')
    assert p.evaluate('played.filter(id=>id!=="-")')==[
        '1m_iDaqvGTY','wR91d9itVZ4','wR91d9itVZ4','_4RVVLK12MA','DsLvq5OYrDo',
        'q7229hdxcSM','wR91d9itVZ4','HLM8QHa23Nw','wR91d9itVZ4','wR91d9itVZ4']
    p.evaluate("document.querySelector('.six-controls button').click()")
    p.clock.fast_forward(4500)
    assert 'Wilmington, North Carolina' in p.locator('.six-controls').inner_text()
    assert not errors,errors
    p.clock.fast_forward(1500)
    assert p.evaluate("FarmLife.get('sixFeetApart').map===1")
    p.evaluate('''() => {closeModal();window.prev=JSON.stringify(FarmLife.get('sixFeetApart'));FarmSixQuest.open(true);}''')
    assert 'COVID' in p.locator('.six-controls').inner_text()
    p.evaluate("document.querySelector('[data-exit]').click()")
    assert p.evaluate("JSON.stringify(FarmLife.get('sixFeetApart'))===prev")
    assert p.evaluate('!modal.open')
    p.close()
