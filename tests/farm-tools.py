"""Phone, card exchanges and directional tools on the same controller."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=day['household'](browser,12,5)
    p.set_default_timeout(4000)
    def tick(n=130):
        p.clock.run_for(n)
        assert not errors,errors
    def shot(name):
        if os.getenv('TOOL_SHOTS'):p.screenshot(path='/tmp/tool-'+name+'.png')
    def tap(sel):
        p.locator(sel).first.tap()
        tick()
    def press(k):tap('[data-choice="'+k+'"]')
    def close():p.evaluate('closeModal()');tick()
    def choice():return p.evaluate("FarmYard.selected")
    def private_number():
        assert '555-0100' not in p.locator('#modal').inner_text()
        press('link')
        assert p.locator('[name=number]').input_value()=='555-0100'
        press('back')
    assert choice()=='phone'
    # Quick taps can begin and end before an animation frame on slow devices.
    start=day['data'](p)['player']
    tap('#farm-right')
    stepped=day['data'](p)['player']
    assert stepped['x']>start['x'] and stepped['face']=='right'
    p.keyboard.press('ArrowLeft')
    tick()
    assert day['data'](p)['player']['x']==start['x']
    tap('#farm-telephone')
    apps=p.locator('.pocket-apps button:visible').evaluate_all('buttons=>buttons.map(b=>b.dataset.app)')
    assert {'invite','calls','contacts','messages','globe'}<=set(apps) and len(apps)==len(set(apps))
    shot('phone')
    tap('[data-app=contacts]')
    # Manage private links lives on the human contact shelves.
    tap('[data-shelf=potential]')
    press('links')
    pack={'ancestralContacts':1,'cards':[{'key':'debbie','name':'Debbie Test','phone':'555-0100'}]}
    p.evaluate('v=>receiveBackup(JSON.stringify(v))',pack)
    press('accept')
    close()
    tap('#farm-zr')
    assert choice()=='axe'
    tap('button[data-tool=phone]')
    assert p.locator('.pocket-apps').first.is_visible()
    close()
    assert choice()=='axe'
    tap('#farm-zl')
    assert choice()=='phone' and not p.evaluate('modal.open')
    tap('#farm-zr')
    tap('#farm-zr')
    assert choice()=='pick'
    tap('#farm-zl')
    assert choice()=='axe'
    p.keyboard.press(']')
    assert choice()=='pick'
    shot('belt')
    # Walk up to a rock with empty hands. The informational hint does not open a menu.
    p.keyboard.press('9')
    p.evaluate("FarmGame.walkTo({kind:'yard',id:'rock:128:106'})")
    tick(3700)
    assert not p.evaluate('modal.open')
    assert p.locator('#farm-action').get_attribute('aria-label')=='Check · Austin Chalk'
    p.keyboard.press('2')
    tick(180)
    assert p.locator('#farm-action').get_attribute('aria-label')=='Break · Austin Chalk'
    p.keyboard.press('c')
    tick(140)
    shot('pick')
    tick(380)
    assert p.evaluate("FarmLife.get('yard').debris[0].amount===2 && !FarmLife.get('yard').stuff.stone")
    tick(850)
    assert p.evaluate("FarmLife.get('yard',{}).stuff?.stone===2 && FarmLife.get('yard').energy===11"), (day['data'](p)['player'],day['data'](p)['near'])
    assert not p.evaluate('modal.open')
    p.keyboard.press('y')
    tick(600)
    assert p.evaluate("FarmLife.get('yard').stuff.stone===2 && FarmLife.get('yard').energy===11")
    # From the north, the trunk used to block the blow aimed at the tree.
    p.evaluate("FarmGame.standWhere({scene:'outside',x:166,y:93,face:'down'})")
    p.keyboard.press('1')
    tick(180)
    assert p.locator('#farm-action').get_attribute('aria-label')=='Chop · Texas live oak'
    tap('#farm-action')
    assert not p.evaluate("FarmLife.get('yard').stuff.wood")
    tick(420)
    for hit in range(1,6):
        if hit>1:
            p.keyboard.press('y')
            tick(550)
        yard=p.evaluate("FarmLife.get('yard')")
        assert yard['energy']==11-hit
        assert not yard['stuff'].get('wood')
    assert yard['debris'][0]['hardwood'] and yard['debris'][0]['amount']==3
    tick(950)
    assert p.evaluate("FarmLife.get('yard').stuff.wood===3 && !FarmLife.get('yard').debris.length")
    p.evaluate("FarmDay.previewMoment(Date.UTC(2016,4,4,12,5)/60000);FarmGame.visitPlace('cep-room')")
    tap('button[data-tool=card]')
    day['walk'](p,'person','past:cep-debbie','modal',21000)
    assert '555-0100' not in p.locator('#modal').inner_text()
    press('exchange')
    private_number()
    assert '555-0100' not in p.evaluate('JSON.stringify(FarmLife.copy())')
    shot('card')
    close()
    tap('#farm-telephone')
    private_number()
    press('contacts')
    assert 'Debbie' in p.locator('.directory-entry[data-choice=card-debbie]').inner_text()
    close()
    # The same visitor by campus, at the station and on the island.
    p.evaluate("FarmCards.exchange(FarmRow.person('debbie',3),'row-wash',FarmDay.time())")
    private_number()
    close()
    p.evaluate("FarmGame.visitPlace('isla-vista')")
    day['walk'](p,'person','past:left-brace','modal',21000)
    press('exchange')
    assert p.evaluate("FarmLife.get('exchanges').map(x=>x.key)")==['kara','debbie']
    close()
    p.evaluate("FarmGame.visitPlace('iv-plaza')")
    tap('button[data-tool=phone]')
    assert choice()=='card'
    tap('[data-app=calls]')
    tap('[data-app=voicemail]')
    assert 'Breezy' in p.locator('#modal').inner_text()
    close()
    # Sample the actual stamps on a clear surface, without weather, shadows
    # or walking characters. Only successful watering should add droplets.
    def frames(tool,success):
        return p.evaluate("""([tool,success])=>{
          const c=document.createElement('canvas');c.width=c.height=80;
          const d=c.getContext('2d'),brush=FarmArt.brush(d),who={x:32,y:50,face:'right'};
          let hits=0;
          FarmHands.start(tool,who,0,{x:44,y:50,resource:'soil'},()=>{hits++;return success;});
          function frame(t){
            d.clearRect(0,0,80,80);
            FarmHands.advance(t);
            FarmHands.draw(d,brush,who,t);
            return c.toDataURL();
          }
          const before=frame(.04),after=frame(tool==='can'?.46:.28);
          FarmHands.advance(1);
          if(hits!==1||FarmHands.busy)throw Error('Incorrect impact or recovery');
          return [before,after];
        }""",[tool,success])
    dry,wet=frames('can',False),frames('can',True)
    assert dry[0]==wet[0] and dry[1]!=wet[1]
    # An active hand replaces its resting counterpart, without changing
    # the other hand or overwriting the cached idle frame.
    assert p.evaluate("""()=>{
      const sheet=FarmSprites.create(AvatarMaker.namedPreset('jason','Male'));
      const half=(side,x)=>sheet.frame('up',0,side).getContext('2d').getImageData(x,0,12,32).data.join();
      const left=half(0,0),right=half(0,12);
      return left===half(1,0)&&right!==half(1,12)&&left!==half(-1,0)&&right===half(-1,12)
        &&left===half(0,0)&&right===half(0,12);
    }""")
    for motion in ('no-preference','reduce'):
        p.emulate_media(reduced_motion=motion)
        for tool in ('axe','pick','hoe','sickle','can','line','seeds','sword'):
            before,after=frames(tool,True)
            assert (before==after)==(motion=='reduce'), (tool,motion)
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:run(b)
    print('PASS personal shortcuts, Y and C, triggers, pickaxe, exchange, privacy, deduplication and voicemail')
