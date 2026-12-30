"""Offline Terminal trips from a laptop, the ix desktop and a paired phone."""
from pathlib import Path
import os,runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    page,errors=farm['household'](browser,10,0)
    page.context.set_offline(True)
    page.set_default_timeout(4500)
    def check():
        assert not errors,errors[:2]
    def tap(selector):
        page.locator(selector).tap()
        page.clock.run_for(30)
        check()
    def key(k):tap(f'[data-tty-key="{k}"]')
    def type_keys(s):
        for c in s:key(c)
    def submit(s):
        page.locator('#tty-input').fill(s)
        page.keyboard.press('Enter')
        check()
    def transcript():return page.locator('.tty-log').text_content()
    def prompt():return page.locator('.tty-line .tty-prompt').text_content()
    def draft():return page.locator('#tty-input').input_value()
    def root():return page.evaluate('FarmTTY.root()')
    def tty():
        tap('[data-laptop-tab=tty]')
        assert prompt()=='~ $ ' and not root()
        assert page.locator('#tty-input').get_attribute('inputmode')=='none'
    def fit(x,y):
        page.set_viewport_size(dict(width=x,height=y))
        page.clock.run_for(100)
        assert page.evaluate("""()=>{
          const m=document.querySelector('#modal');
          if(m.scrollWidth>m.clientWidth||m.scrollHeight>m.clientHeight)return false;
          return [...m.querySelectorAll('button,#tty-input')].every(b=>{
            const r=b.getBoundingClientRect();
            return r.width>18&&r.height>22&&r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight;
          });
        }"""),(x,y)
    page.evaluate("FarmGame.visitPlace('panera')")
    assert not page.evaluate('FarmVoid.plugged()')
    farm['walk'](page,'work','work','work')
    assert page.evaluate('FarmVoid.plugged()')
    tap('#farm-action')
    assert page.locator('[data-laptop-tab=cable]').is_visible()
    tap('[data-laptop-tab=notes]')
    page.locator('[name=notebook]').fill('A note on the other console')
    tty()
    blue=page.locator('.tty-line b').evaluate('b=>getComputedStyle(b).color')
    submit('time travel 2009')
    assert 'command not found' in transcript()
    submit('/sbin/time travel 2009')
    assert 'permission denied' in transcript()
    assert not farm['data'](page)['time']['preview']
    type_keys('su')
    key('Enter')
    assert root() and prompt()=='~ # '
    assert blue!=page.locator('.tty-line b').evaluate('b=>getComputedStyle(b).color')
    type_keys('ls /s')
    key('Tab')
    assert draft()=='ls /sbin/ '
    key('Enter')
    assert page.locator('.tty-program').inner_text()=='time'
    submit('man time')
    assert 'TIME(8)' in transcript()
    submit('man time-travel')
    assert '2016-05-04 12:05' in transcript() and 'time travel void' in transcript()
    for size in [(320,568),(568,320),(844,390),(375,667),(390,844)]:fit(*size)
    key('ArrowUp')
    assert draft()=='man time-travel'
    key('ArrowDown')
    assert draft()==''
    # The touch keyboard can enter @world and complete grep. The search
    # operates on the shared page transcripts, independent of the laptop's notes.
    for k in ['g','Tab','-','Tab','Shift','2','w','Tab']:key(k)
    assert draft()=='grep -r @world '
    key('Enter')
    def output():return page.locator('.tty-log > div').last.text_content()
    assert 'Puppy Love' in output() and 'Only Piper will do.' in output()
    assert 'A note on the other console' not in output()
    folder='US/NC/Wilmington/Susie and Mark/upstairs bookcase/Manila Folder/'
    for i in range(1,9):
        assert folder+f'{i:02}.txt:' in output()
    submit('grep -r "gears we never use" @world')
    assert folder+'01.txt:Life is like a 10 speed bicycle' in output()
    submit('grep -ri @world "microwaved bunny"')
    assert folder+'02.txt:' in output() and 'Microwaved Bunny' in output()
    submit('grep -rin "our finest selves" @world')
    assert folder+'08.txt:' in output() and 'December 17' in output()
    submit('grep -r Piper @world')
    assert 'US/NC/Wilmington/Susie and Mark/' in output() and 'Only Piper will do.' in output()
    submit('grep -rin @world "jack russell"')
    assert ':2:' in output() and 'Jack Russell Terriers.' in output()
    submit('man grep')
    assert 'grep -r [TEXT] @world' in output()
    submit('help')
    assert 'grep -r Piper @world' in output()
    submit('grep -r /@/test')
    assert 'man grep' in output() and root()
    fit(320,568)
    fit(390,844)
    for onscreen in (True, False):
        type_keys('time')
        for action,offset in (('a',0),('e',4),('c',0)):
            if onscreen:
                key('Control')
                key(action)
            else:
                page.keyboard.press('Control+' + action)
            assert page.eval_on_selector('#tty-input','i=>i.selectionStart')==offset
        assert draft()=='' and '^C' in transcript() and root()
    key('CapsLock')
    key('a')
    key('CapsLock')
    key('b')
    assert draft()=='Ab'
    key('Escape')
    assert draft()==''
    submit('exit')
    assert not root() and prompt()=='~ $ '
    type_keys('sudo -s')
    key('Enter')
    assert root()
    submit('time travel --help')
    assert 'The White Spot' in transcript()
    submit('date')
    assert 'Panera' in transcript()
    submit('time where')
    assert 'Panera' in transcript()
    type_keys('time when av')
    key('Tab')
    assert draft()=='time when avery '
    key('Enter')
    assert '2017-03-30' in transcript() and '2017-10-14' in transcript()
    submit('time travel --check 2009 OCT 1')
    assert '2009-10-01' in transcript() and 'Boone' in transcript()
    assert page.evaluate('FarmVoid.plugged()')
    submit('time travel 2009-02-29')
    assert root() and not farm['data'](page)['time']['preview']
    submit('<b>hello</b>')
    assert not page.locator('.tty-log b:not(.tty-user,.tty-root)').count()
    tap('[data-tty-back]')
    assert not root() and page.locator('[name=notebook]').input_value()=='A note on the other console'
    tty()
    type_keys('su')
    key('Enter')
    tap('#modal .close')
    assert not root()
    tap('#farm-action')
    tty()
    fit(844,390)
    type_keys('su')
    key('Enter')
    type_keys('to')
    key('Backspace')
    key('i')
    key('Tab')
    type_keys('tr')
    key('Tab')
    type_keys('2009 o')
    key('Tab')
    assert draft()=='time travel 2009 OCT '
    key('Enter')
    page.clock.run_for(420)
    after=farm['data'](page)
    assert not root() and after['area']=='boone',(after['area'],transcript() if root() else errors)
    assert [after['time'][x] for x in ('year','month','day','minutes')]==[2009,9,1,725]
    check()
    page.context.close()

def unplugged(browser):
    page,errors=farm['household'](browser,10,0)
    page.context.set_offline(True)
    page.set_default_timeout(4500)
    def enter(line,field='#tty-input'):
        page.locator(field).fill(line)
        page.keyboard.press('Enter')
        page.clock.run_for(100)
        assert not errors,errors[:2]
    def roles():
        return page.evaluate('[FarmTTY.mobile(), FarmTTY.root()]')
    def arrived(place):
        assert farm['data'](page)['area']==place
        assert roles()==[False,False]
    def tap(selector):
        page.locator(selector).tap()
        page.clock.run_for(60)
        assert not errors,errors[:2]
    assert not page.evaluate('FarmVoid.plugged()')
    tap('#farm-telephone')
    assert not page.locator('[data-shortcut=shell]').count()
    page.evaluate("FarmTTY.open(()=>closeModal(),true,'su')")
    assert roles()==[False,False] and not page.locator('#tty-input').count()
    page.evaluate("FarmLife.open('laptop')")
    assert not page.locator('[data-laptop-tab=cable]').count()
    assert page.locator('[data-laptop-tab=tty]').inner_text()=='Terminal'
    tap('[data-laptop-tab=tty]')
    enter('su')
    assert roles()==[False,True]
    enter('time travel 2009-10-01')
    assert 'No power' in page.locator('.tty-log').inner_text() and roles()==[False,True]
    assert not farm['data'](page)['time']['preview']
    tap('#modal .close')
    page.evaluate("FarmDesk.open('terminal')")
    enter('ls /sbin','#dx-command')
    assert page.locator('.tty-program').inner_text()=='time'
    tap('[data-tty-back]')
    enter('sudo -s','#dx-command')
    assert roles()==[False,True]
    enter('time travel home')
    assert 'No power' in page.locator('.tty-log').inner_text()
    tap('#modal .close')
    page.evaluate("FarmGame.visitPlace('panera')")
    farm['walk'](page,'work','work','work')
    page.evaluate("FarmDesk.open('terminal')")
    enter('grep -r Woof @world','#dx-command')
    assert ':Woof' in page.locator('.tty-log').text_content() and roles()==[False,False]
    tap('[data-tty-back]')
    enter('sudo -s','#dx-command')
    enter('time travel home')
    arrived('rabbit')
    # The cable quest has a separate end-to-end test.
    page.evaluate("FarmLife.set('phoneRooted',true)")
    tap('#farm-telephone')
    tap('[data-shortcut=shell]')
    assert roles()==[True,False]
    enter('su')
    assert roles()==[True,True]
    page.evaluate("FarmLife.set('phoneRooted',false)")
    assert roles()==[True,False]
    enter('time travel 2016-05-04 12:05')
    assert page.locator('.tty-line .tty-prompt').text_content()=='~ $ '
    assert farm['data'](page)['area']=='rabbit'
    tap('[data-tty-back]')
    page.evaluate("FarmLife.set('phoneRooted',true)")
    tap('#modal .close')
    tap('#farm-telephone')
    tap('[data-shortcut=shell]')
    enter('su')
    enter('time travel 2016-05-04 12:05')
    arrived('cep-court')
    page.context.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
            unplugged(browser)
    print('Terminal on laptop, ix and phone, touch keyboard, manuals, Tab, rotation and time travel passed.')
