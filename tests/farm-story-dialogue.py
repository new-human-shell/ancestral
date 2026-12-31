"""Regression: College uses actual shared speech, not stacked buttons in a tray."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
src=Path(__file__).resolve().parents[1]/'app/src/main/assets'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or '/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_content("""<style>body{margin:0;font-family:sans-serif} #farm-game{display:grid;grid-template-rows:60px 500px 240px;height:800px;width:390px;position:relative;background:#344f48} .six-game{display:contents} .six-display{background:#b4d1e0} .six-head{grid-area:1/1}</style><dialog id="modal" data-kind="six"><div id="modal-content"><div id="farm-game" class="cartridge"><div class="six-game" data-six="college"><header class="six-head">Ramya · 18</header><div class="six-display"><canvas id="cast" width="352" height="216"></canvas></div><div class="six-controls"></div></div></div></div></dialog>""")
    for name in ['farm-dialogue.css','farm-six.css','farm-speech.css']:
        p.add_style_tag(path=str(src/name))
    p.evaluate("""()=>{window.FarmKit={option:()=> 'slow'};window.FarmAge={};document.getElementById('modal').showModal();}""")
    for name in ['farm-art.js','farm-people.js','farm-six-guests.js','farm-six-deans.js','farm-six-college-grid.js','farm-six-college.js','farm-speech.js']:
        p.add_script_tag(path=str(src/name))
    # Her speaker label and her full contact name must resolve to the same portrait.
    assert p.evaluate("""()=>['Yuzheng','Yuzheng Sun','Yuzheng (Kite)'].every(name=>{
      let face;
      const pane=FarmSpeech.line(document.createElement('div'),[name,'Hello'],(_,id)=>{face=id});
      return face==='kite'&&pane.querySelector('h3').textContent===name;
    })""")
    p.evaluate("""()=>{const controls=document.querySelector('.six-controls'),game=document.querySelector('.six-game');
      window.events=[];window.mem={route:'ramya',direct:true,books:{ramya:{term:0,at:0,called:true}}};
      window.FarmSixCollegeArt={build:()=>({spawn:[4,4],points:[[10,10]],walk:()=>true,w:200,h:200,draw(){}})};
      window.FarmSixBattle={name:n=>'Campus guard'};
      window.FarmSixWalk={create(args){window.trigger=args.trigger;return{position:()=>[4,4],draw(){},stop(){},direction(){},step(){}}}};
      window.deck={update(){},hide(){delete game.dataset.deck;},show(bind){window.binding=bind;game.dataset.deck='';}};
      window.btn=(host,label,action,classes)=>{let el=document.createElement('button');el.textContent=label;el.className=classes;el.onclick=action;host.append(el);return el;};
      window.stopSpeech=FarmSpeech.story(controls);
      window.college=FarmSixCollege.start({controls,button:btn,fx(){},score:{cue(c){events.push(c)}},state:mem,save(){},deck,heading(name,year){game.querySelector('header').textContent=name+' | '+year;},portrait(){},fight(){},leave(){}});
    }""")
    p.wait_for_timeout(70)
    assert p.locator('[data-story-dialogue]').count()==1
    assert p.locator('.six-speech h3').inner_text()=='Ramya'
    assert 'snow in my shoes' in p.locator('.six-speech p').inner_text()
    assert p.evaluate("CSS.highlights.has('farm-unread')")
    assert p.evaluate("FarmSpeech.press('a')") and not p.evaluate("CSS.highlights.has('farm-unread')")
    assert p.locator('button[data-speech-selected]').inner_text()=='Find the phone'
    assert p.evaluate("FarmSpeech.press('down')")
    assert p.locator('button[data-speech-selected]').inner_text()=='Switch'
    p.get_by_role('button',name='Find the phone').click()
    p.wait_for_timeout(50)
    assert p.locator('[data-deck]').count()==1 and not p.locator('[data-story-dialogue]').count()
    assert p.evaluate('events.at(-1)')=='years'
    def advance():
        p.wait_for_function("!CSS.highlights.has('farm-unread')")
        p.get_by_role('button',name='Next',exact=True).click()
    p.evaluate('trigger(0)')
    p.wait_for_timeout(60)
    assert p.locator('.six-speech h3').inner_text()=='Elwood' and p.evaluate('events.at(-1)')=='band'
    assert p.locator('.six-speech').count()==1
    assert p.locator('[data-speech-selected]').evaluate("b=>getComputedStyle(b,'::before').content==='none'")
    assert p.evaluate("CSS.highlights.has('farm-unread')")
    p.get_by_role('button',name='Next',exact=True).click()
    assert p.locator('.six-speech h3').inner_text()=='Elwood' and not p.evaluate("CSS.highlights.has('farm-unread')")
    advance()
    assert p.locator('.six-speech h3').inner_text()=='Jake'
    advance()
    assert p.locator('.six-speech h3').inner_text()=='Elwood'
    advance()
    assert p.locator('.six-speech h3').inner_text()=='Ramya'
    advance()
    p.get_by_role('button',name='Go to the counter').click()
    p.wait_for_timeout(60)
    assert p.locator('[data-deck]').count()==1 and p.evaluate('events.at(-1)')=='years'
    assert p.evaluate('mem.books.ramya.at')==1
    p.evaluate('trigger(1)')
    p.wait_for_timeout(60)
    assert p.locator('.six-speech h3').inner_text()=='Aretha'
    p.get_by_role('button',name='Four fried chickens and a Coke').click()
    p.get_by_role('button',name='White toast, plain').click()
    p.get_by_role('button',name='Take the order').click()
    assert p.evaluate('mem.books.ramya.at')==2
    p.evaluate('trigger(0)')
    p.wait_for_timeout(60)
    assert p.locator('[data-story-dialogue]').count()==1
    advance()
    p.get_by_role('button',name='Next year').click()
    p.wait_for_timeout(60)
    assert p.evaluate('mem.books.ramya.term')==1
    assert '2020–21' in p.locator('.six-head').inner_text()
    # The story may possess a character temporarily without modifying an
    # account's overworld skill, church unlock, or avatar.
    assert p.evaluate("""()=>{const core=FarmSixCollegeGrid.core,guest=FarmSixCollegeGrid.guests[0];
      const all=[...core,...FarmSixCollegeGrid.guests];
      const routes=Object.fromEntries(all.map(id=>[id,{name:id,school:'College',major:'Part',track:'Tape'}]));
      const state={tracks:core.filter(id=>id!=='yhwh'),books:{}};
      let selected=null;const grid=FarmSixCollegeGrid.create({state,routes,controls:document.querySelector('.six-controls'),heading(){},button:btn,
        select:id=>selected=id,leave(){},canYahweh:()=>false,fx(){}});
      grid.page(false,'yhwh');grid.input('ok');
      if(selected!=='yhwh'||FarmSixCollegeGrid.recordedAll(state))return false;
      state.tracks.push('yhwh');grid.page(false,'guest');grid.input('ok');grid.input('ok');
      if(selected!==guest)return false;
      state.guest=guest;state.tracks.push(guest);return FarmSixCollegeGrid.recordedAll(state);
    }""")
    assert not errors,errors
    if os.getenv('NARRATIVE_SHOTS'):p.screenshot(path=str(Path(os.environ['NARRATIVE_SHOTS'])/'shared-college-dialogue.png'))
    print('PASS college arrival, typewriter, cursor, walk deck, meal, band cue, next year and Waterloo cue')
    b.close()
