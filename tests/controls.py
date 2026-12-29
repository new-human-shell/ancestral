"""UI regression test on an empty installation using an externally supplied definition."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


# Use a disposable, signed-in family, as in smoke.py. A fresh installation
# otherwise stops at the invitation screen before the Family controls exist.
def family_device(page):
    page.add_init_script("""{
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        window.PorchNative={request:(id,raw)=>{
          const op=JSON.parse(raw).op;
          porchResult(id,200,op==='trust-me'?{linked:true,as:'b'.repeat(32),invites:[]}:
            op==='identity-list'?{assignments:[]}:{});
        }};
    }""")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
    page = browser.new_page(viewport={'width':320, 'height':760}, is_mobile=True, has_touch=True)
    family_device(page)
    page.set_default_timeout(4500)
    page.add_init_script("""window.Plan={command(type) {
      setTimeout(()=>dispatchEvent(new CustomEvent('plan-result',{detail:{
        type, selected:0, accounts:[{connected:true,signedIn:true}]
      }})),15)
    }}""")
    page.goto(url)
    page.click('#farm-settings')
    page.click('#kit-family')
    page.click('#agent-connect')
    fixture = json.loads((Path(__file__).parent/'workshop-fixtures.json').read_text())['Orchard']
    page.evaluate("""tool => {document.getElementById('ws-json').value=JSON.stringify(tool); document.getElementById('ws-check').click()}""", fixture)
    page.click('#ws-install')
    for attempt in range(2):
        if attempt:
            page.reload()
            page.click('#farm-settings')
            page.click('#kit-family')
        page.wait_for_selector('#agent-connect .fc-text')
        assert page.get_attribute('#agent-connect','aria-label') == 'Family guide, Talk to us'
        assert page.inner_text('nav [data-tab=home]') == 'Orchard'
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.evaluate("""dispatchEvent(new CustomEvent('plan-result',
       {detail:{type:'status',selected:0,accounts:[{connected:false}]}}))""")
    assert page.get_attribute('#agent-connect','aria-label') == 'Connect agent'
    page.click('#agent-connect')
    page.click('#ws-undo')
    assert page.text_content('nav [data-tab=home]') == 'Home'
    print("Control rendering, restart, connection changes and undo passed.")

    # Dispatch real touch events so a swipe can trigger Chromium's native scrolling.
    page = browser.new_page(viewport={'width':320,'height':760},is_mobile=True,has_touch=True)
    family_device(page)
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    family={'version':1, 'profile':{'name':'You'},
            'members':[{'id':str(i),'name':'Member '+str(i),'likes':'Music'} for i in range(12)],
            'projects':[{'id':'project','title':'Book','members':['0','2']}], 'drafts':{'0':'Hi'}}
    family['members'][1]['pet']={'species':'cat','breed':'white'}
    page.evaluate("f=>localStorage.setItem('ancestral.v1',JSON.stringify(f))",family)
    def reopen():
        page.reload()
        page.click('#farm-settings')
        page.click('#kit-family')
        page.click('nav [data-tab=family]')
    reopen()
    cdp=page.context.new_cdp_session(page)
    def touch(kind,y=None):
        cdp.send('Input.dispatchTouchEvent',{'type':'touch'+kind,
            'touchPoints':[] if y is None else [{'x':70,'y':round(y)}]})
    def middle(i):
        box=page.locator('#family-order .family-profile').nth(i).bounding_box()
        return box['y']+box['height']/2
    def hold(i):
        touch('Start',middle(i))
        page.locator('.family-lift').wait_for()
    def order():
        return page.eval_on_selector_all('.family-profile','rows=>rows.map(r=>r.dataset.id)')
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('ancestral.v1')).members.map(m=>m.id)")
    def expect_scroll(pixels):
        for _ in range(50):
            if page.evaluate('main.scrollTop')>pixels:
                return
            page.wait_for_timeout(30)
        raise AssertionError('Family list did not scroll')
    initial=[m['id'] for m in family['members']]
    swapped=['1','0',*initial[2:]]
    assert order()==['self',*initial]
    hold(0)
    touch('Move',middle(1)+12)
    touch('End')  # No animation frame or delay between final move and drop.
    assert order()==['self',*swapped] and saved()==swapped
    page.tap('.family-profile[data-id="0"]')
    assert page.inner_text('main h1')=='Member 0'
    page.tap('[data-act=all-family]')
    reopen()
    assert order()==['self',*swapped]
    with page.expect_download() as backup:
        page.evaluate("exportBackup()")
    data=backup.value.path().read_text()
    restored=json.loads(data)
    assert [m['id'] for m in restored['members']]==swapped
    assert restored['members'][0]['pet']['breed']=='white'
    assert restored['projects'][0]['members']==['0','2'] and restored['drafts']=={'0':'Hi'}
    # Moving to the edge previews the new order but cancellation leaves no changes.
    hold(0)
    bounds=page.locator('main').bounding_box()
    touch('Move',bounds['y']+bounds['height']-5)
    expect_scroll(120)
    assert order()!=['self',*swapped] and saved()==swapped
    touch('Cancel')
    assert order()==['self',*swapped] and page.evaluate('main.scrollTop')==0
    assert page.locator('.family-lift,.family-slot').count()==0
    touch('Start',middle(1))
    touch('Move',middle(0))
    touch('Move',middle(0)-60)
    touch('End')
    expect_scroll(50)
    assert saved()==swapped and order()==['self',*swapped]
    reopen()
    page.tap('#family-reorder')
    assert page.evaluate('main.scrollWidth<=main.clientWidth')
    assert page.get_by_label('Move Member 1 up').is_disabled()
    page.get_by_label('Move Member 0 up').press('Enter')
    assert saved()==initial
    page.evaluate("data=>receiveBackup(data)",data)
    page.click('#editor button[type=submit]')
    page.set_viewport_size({'width':393,'height':852})
    page.tap('nav [data-tab=family]')
    assert order()==['self',*swapped] and saved()==swapped
    hold(1)
    touch('Move',middle(0)-10)
    touch('End')
    assert order()==['self',*initial] and saved()==initial
    assert not errors,errors
    browser.close()
    print('Family hold, reorder, tap, edge scroll, cancel, swipe, keyboard and backup restore passed.')
