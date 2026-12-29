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
    assert p.locator('#farm-action').get_attribute('aria-label')=='Check · Fieldstone'
    p.keyboard.press('2')
    tick(180)
    assert p.locator('#farm-action').get_attribute('aria-label')=='Break · Fieldstone'
    p.keyboard.press('c')
    tick(140)
    shot('pick')
    tick(380)
    assert p.evaluate("FarmLife.get('yard',{}).stuff?.stone===2"), (day['data'](p)['player'],day['data'](p)['near'])
    assert not p.evaluate('modal.open')
    p.keyboard.press('y')
    tick(600)
    assert p.evaluate("FarmLife.get('yard').stuff.stone===2")
    # From the north, the trunk used to block the blow aimed at the tree.
    p.evaluate("FarmGame.standWhere({scene:'outside',x:166,y:93,face:'down'})")
    p.keyboard.press('1')
    tick(180)
    assert p.locator('#farm-action').get_attribute('aria-label')=='Chop · Orchard tree'
    tap('#farm-action')
    assert not p.evaluate("FarmLife.get('yard').stuff.wood")
    p.keyboard.press('y')
    tick(420)
    assert p.evaluate("FarmLife.get('yard').stuff.wood===3")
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
    assert p.locator('.directory-entry').count()==1 and 'Debbie' in p.locator('.directory-entry').inner_text()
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
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:run(b)
    print('PASS personal shortcuts, Y and C, triggers, pickaxe, exchange, privacy, deduplication and voicemail')
