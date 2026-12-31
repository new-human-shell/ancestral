"""Play the Christmas visit, the call back, the full nap and the first time jump."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=day["household"](browser,15,10,vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    p.evaluate('''() => {
        window.played=[];window.spoken=[];
        AncestralNative.speakQuest=(id,line)=>spoken.push([id,line]);
        AncestralNative.stopQuestVoice=()=>{};
        const play=HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play=function(){
          if(this.closest('.six-game'))played.push(this.dataset.track);
          return play.call(this);
        };
        FarmSixQuest.open();
        [...modal.querySelectorAll('.six-progress button')].find(b=>b.textContent==='Start from the beginning').click();
        [...modal.querySelectorAll('.six-confirm button')].find(b=>b.textContent==='Enable automatic checkpoints').click();
    }''')
    p.clock.run_for(200)
    lines=[]
    sides=set()
    checked_last_visit=False
    for i in range(240):
        text=p.locator('.six-controls').inner_text()
        lines.append(text)
        # Check the rendered layout through the calls, interruptions and
        # reunion. A correct data attribute alone cannot catch a CSS override.
        placement=p.evaluate('''() => {
            const box=document.querySelector('.six-controls[data-story-dialogue]');
            const pane=box?.querySelector('.six-speech');
            const name=pane?.querySelector('h3')?.textContent;
            if(!['Jason','Jarrod'].includes(name)||getComputedStyle(pane).visibility==='hidden')return;
            const face=pane.querySelector('canvas').getBoundingClientRect();
            const copy=pane.querySelector('p').getBoundingClientRect();
            const next=box.querySelector('button[data-speech-selected]');
            const arrow=next&&getComputedStyle(next,'::before').backgroundImage;
            return [name,face.width>0&&copy.width>0&&
                (name==='Jason'?face.right<=copy.left:face.left>=copy.right),arrow];
        }''')
        if placement:
            name,separated,marker=placement
            assert separated and marker in (None,'none'),(text,placement)
            sides.add(name)
            if 'I really wanted to see you' in text:
                assert name=='Jason' and marker=='none',placement
                checked_last_visit=True
        if 'Step through together' in text: break
        if 'I wish I’d come over' in text:
            assert p.evaluate("modal.querySelector('audio').paused")
        if 'I can get back to Friday.' in text:
            assert p.evaluate("modal.querySelector('audio').dataset.track==='main'")
        if 'Call Ramya' in text:
            p.evaluate("""()=>{
              closeModal();FarmSixQuest.open(false);
              if(!modal.querySelector('.six-progress'))throw Error('Implicit resume');
              const file=[...modal.querySelectorAll('[data-save-id]')].find(b=>b.innerText.includes('Phone calls'));
              if(!file)throw Error('Missing phone save');file.click();
              [...modal.querySelectorAll('.six-confirm button')].find(b=>b.textContent==='Load selected save').click();
            }""")
            assert 'Call Ramya' in p.locator('.six-controls').inner_text()
        if 'Skip to 2:00' in text:
            p.clock.fast_forward(5000)
            assert '1:52 PM' in p.locator('.six-controls').inner_text()
            assert p.evaluate("modal.querySelector('audio').paused")
            p.clock.fast_forward(5000)
            assert '2:00 PM' in p.locator('.six-controls').inner_text()
            continue
        if 'It’s chicken.' in text:
            assert p.evaluate("modal.querySelector('audio').paused")
        assert p.evaluate('''() => {
          const el=document.querySelector(".six-controls button"),r=el.getBoundingClientRect();
          return r.bottom<=innerHeight&&r.right<=innerWidth;
        }'''),text
        p.evaluate("document.querySelector('.six-controls button').click()")
        p.clock.fast_forward(100)
    assert not errors,errors
    assert 'Step through together' in lines[-1],lines[-6:]
    assert sides=={'Jason','Jarrod'} and checked_last_visit,sides
    for phrase in ['I hate making phone calls', 'I’ll call Jarrod after lunch.', 'lunch at the airport.',
                   'You sent me a squirrel.', 'still my lock screen.', 'The mall, dude.','How the hell is the mall personal?', 'I said it was personal.', 'Uncle Jarrod','Independence Mall','new girlfriend','Les Bien','French word for “I.”','Listen at the counter','Bunny','never call anybody','nap','Call Mei back',
                   'Daddy, I am inside a frog','Mrs. Drobot','It’s chicken.','triangles','Chrono Trigger',
                   'school in the window', 'That’s Roland Grise.', 'Eighth grade.', 'Step through together']:
        assert any(phrase in line for line in lines),phrase
    assert not any(x in ' '.join(lines) for x in [' on the bus','Do I know you?', 'backpack', 'Visit completed on your behalf','I opened the door'])
    assert p.evaluate('spoken')==[]
    assert p.evaluate('played')==['marle','main','main','lucca-remastered','ayla','frog','main','silent','presentiment'],p.evaluate('played')
    p.evaluate("document.querySelector('.six-controls button').click()")
    assert p.evaluate("modal.querySelector('audio').dataset.track==='wind'")
    p.clock.fast_forward(4500)
    assert 'Wilmington, North Carolina' in p.locator('.six-controls').inner_text()
    assert not errors,errors
    p.clock.fast_forward(1500)
    assert p.evaluate("FarmLife.get('sixFeetApart').map===1")
    assert 'Bryan' in p.locator('.six-controls').inner_text() and 'Keller' not in p.locator('.six-controls').inner_text()
    assert 'Sup, dudes.' in p.locator('.six-controls').inner_text()
    assert p.evaluate("played.filter(t=>t==='wind').length===1")
    p.evaluate('''() => {
      closeModal();window.prev=FarmSixProgress.entries().find(e=>e.state.map===1);
      FarmSixQuest.open(true);
      if(!modal.querySelector('.six-progress'))throw Error('Implicit restart');
      modal.querySelector('[data-new-run]').click();
    }''')
    assert 'COVID' in p.locator('.six-controls').inner_text()
    p.evaluate('FarmSpeech.finish()')
    for button,key,panel in [('[data-music]','Enter','.six-playlist'),
                             ('[aria-label="Story saves"]','Space','.six-progress')]:
        p.locator('.six-head '+button).focus()
        p.keyboard.press(key)
        assert p.locator(panel).is_visible()
        p.keyboard.press('Escape')
        assert not p.locator(panel).is_visible()
        assert 'COVID' in p.locator('.six-controls').inner_text()
    # Closing Story saves restores header focus. Controller A still advances.
    assert p.evaluate("document.activeElement.matches('.six-head button')")
    p.locator('.six-game').dispatch_event('keydown', {'key':'Enter','code':'Enter'})
    assert 'Aw, man.' in p.locator('.six-controls').inner_text()
    p.evaluate("""()=>{
      document.querySelector('[data-exit]').click();
      [...modal.querySelectorAll('.six-confirm button')].find(b=>b.textContent==='Leave without saving').click();
    }""")
    assert p.evaluate("FarmSixProgress.entries().some(e=>e.id===prev.id&&JSON.stringify(e.state)===JSON.stringify(prev.state))")
    assert p.evaluate('!modal.open')
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS opening, music, nap, departure and replay')
