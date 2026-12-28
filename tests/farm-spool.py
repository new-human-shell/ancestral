"""Walk to both desks, change a real boot file, repair a machine, deliver
a homebrew game and find its disk in a new generation's computer."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,11,0)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    def body(): return p.locator('#modal').inner_text()
    def name(k):return p.evaluate('k=>FarmLife.get(k)',k)
    def save():return name('spool')
    def code():return p.locator('.sp-code')
    def desk(k='Pip'):return save()['boards'][k]
    def take(label):
        if os.environ.get('SPOOL_SHOTS'):
            p.screenshot(path='/tmp/spool-'+label+'.png')
    def pause(n=100):
        p.clock.run_for(n)
        assert not errors,errors
        if p.locator('.spool').count():
            assert p.locator('.spool').evaluate('n=>n.scrollWidth<=n.clientWidth+2'),body()
    def tap(target):
        el=p.locator(target)
        assert el.count()==1,(target,body())
        reveal(p, el)
        el.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
        r=el.bounding_box()
        p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
        pause(125)
    def select(*keys):
        for k in keys:tap(f'#modal [data-choice="{k}"]')
    def close():tap('#modal .close')
    def op(k):
        p.evaluate('k=>FarmLife.open(k)',k)
        pause()
    def reload():
        p.reload()
        pause(350)
    def bench(area):
        op(area)
        assert farm.data(p)['area']==area
        farm.walk(p,'look','spool','modal',24000)
        pause()
    def retry():
        select('again')
        pause(250)
    def hit(*nums):
        for n in nums:select('key-'+str(n))

    # These are actual text programs, including the splash screen. Check
    # arithmetic, calls, bad jumps, recursion, trapping and a busy loop.
    result=p.evaluate(r"""()=>{
        const c=FarmSpoolCore,run=src=>{
          const m=c.make(src);m.next();return m;
        };
        const bad=['',':a\ngo a','do nest\n:nest\ndo nest','go gone','add x 10000','set f 6\ndiv f 0','back',
          'set __proto__ 9','constructor','flip 2 2\n:again\n:again',Array(160).fill('wipe').join('\n')];
        const math=run('set x 3\ndo double\nmod x 5\nsub x 1\nend\n:double\nmul x 2\nback');
        const row=run('stamp 0 0 2\nsave 3\nwipe\nload 3\npeek a 0 0');
        const boot=run('say First disk\nmenu\nopen');boot.next(3);
        const mov=c.make('grab\nmove 5\ndrop',{car:c.carriage()});
        mov.next();mov.next();
        const middle=mov.car.at;
        for(let j=0;j<10;j++)mov.next();
        return [Object.values(c.disks).every(d=>!c.compile(d).msg),bad.every(d=>!!run(d).error),
          math.regs.x,row.regs.a,boot.page,boot.launch,middle,mov.car.delivered]
    }""")
    assert result==[True,True,0,2,3,True,1,True],result
    bench('bits')
    take('desk')
    select('insert')
    assert 'Pip · Spool' in body()
    take('shelf')
    select('file-pond')
    pause(450)
    hit(4,4,4,3,3,3,5)
    pause(150)
    hit(4,4,3,3,5)
    pause(200)
    assert 'Still water' in body() and desk()['best']['pond']==2,body()
    select('home','file-tally')
    p.keyboard.press('ArrowUp')
    p.keyboard.press('ArrowRight')
    assert p.locator('.sp-readout').inner_text()=='11'
    hit(5)
    assert p.locator('.sp-readout').inner_text()=='0'
    select('home','file-draw')
    hit(4,5,3,5)
    assert desk()['pages']['0'][1]=='1' and desk()['pages']['0'][9]=='1'
    select('weave','trace')
    assert name('books')['workshop']['draft']==desk()['pages']['0']
    close()
    op('spool')
    select('file-music')
    hit(2,4,4,3,5)
    pause(3200)
    select('roll','cut')
    assert name('paperRoll')=='10100000'
    close()
    op('spool')
    select('board','unplug')
    assert 'battery is out' in body()
    assert name('experiment.device.Pip')['broken']
    select('on','board','clock-switch','glass','boot-switch','boot-switch','on')
    assert 'Catch six seeds' in body()
    take('rain')
    select('board','rom-reset','on')
    assert 'Pip · Spool' in body()
    select('code')
    code().fill('say Test machine\nmenu\nopen')
    select('run')
    assert 'Test machine' in body()
    select('code')
    code().fill('go gone')
    select('run')
    assert 'Line 1' in body() and ':gone' in body()
    select('save','home')
    assert 'Line 1' in body()
    select('drawer','edit-start','restore','run')
    assert 'Pip · Spool' in body()
    select('file-new','slow','switches')
    select('bit-1')
    take('bits')
    select('write')
    assert not code().input_value().startswith('say')
    p.locator('.spool input').fill('Cat <b>& moon')
    code().fill('say Tap to grow\n:go\nkey k\nadd x k\nshow x\ndo light\ngo go\n:light\nflip x 2\nback')
    select('run')
    hit(1,4)
    assert 'Tap to grow · 5' in body()
    select('home')
    assert 'Cat <b>& moon' in body() and not p.locator('.spool button b').count()
    close()
    # Hand-cranking is always possible. A real delivery must be programmed.
    bench('bindery')
    select('shape-1','fit','magnet')
    assert 'bare nail' in body()
    select('coil','polarity','right')
    assert 'left post' in body()
    select('polarity','gears','magnet','right')
    assert 'Bird 2 · carrying' in body()
    select('gears','right','right','right','magnet')
    assert 'Right box' in body() and not save()['sent']
    select('pack')
    p.locator('.spool input').fill('A note <img> with the disk.')
    select('pack-new','trial')
    pause(1400)
    assert 'minus sign' in body()
    take('stuck')
    select('slow','next-instruction','next-instruction')
    assert 'minus sign' in body()
    select('code','flip')
    close()
    reload()
    op('spool-bird')
    select('program')
    assert code().input_value()=='grab\nmove 5\ndrop'
    select('run')
    pause(2400)
    assert len(save()['sent'])==1
    assert save()['bug']['src']=='grab\nmove -5\ndrop'
    assert desk('Ada')['files']['gift']['name']=='Cat <b>& moon'
    select('letter')
    assert '9 AM' in body() and 'A note <img>' in body() and not p.locator('.spool img').count()
    select('gift')
    hit(5,3)
    assert 'Tap to grow · 8' in body()
    select('code')
    code().fill('say Changed by Ada')
    select('run')
    assert 'Changed by Ada' in body()
    assert desk()['files']['new']['src'].startswith('say Tap')
    close()
    op('spool-tray')
    select('tomorrow')
    assert 'return ticket' in body() and p.evaluate('FarmDay.time().preview')
    select('bug','replay')
    pause(1100)
    assert 'Stopped at the left post.' in body() and len(save()['sent'])==1
    select('bug','letter','return')
    pause(3100)
    assert 'magnet is still on' in body()
    take('stuck-magnet')
    select('code','drop','run')
    pause(3200)
    assert len(save()['sent'])==2
    select('coda')
    take('second')
    assert 'Cat <b>& moon' in body()
    select('fork')
    take('wire')
    select('to-4','to-0')
    assert desk('Bo')['keys']==[5,2,3,4,1]
    assert 'spool-built' in name('discoveries')
    select('on','file-gift')
    hit(1)
    assert 'Tap to grow · 5' in body()
    select('home','coda','round')
    pause(3600)
    select('code')
    code().fill('move mail\ngrab\nset a goal\nsub a at\nmove a\ndrop')
    select('run')
    for j in range(1,9):
        pause(3500)
        assert save().get('run')==j,(j,body())
        if j<8: select('round')
    assert save()['all'] and 'spool-all' in name('discoveries')
    close()
    reload()
    p.set_viewport_size({'width':320,'height':605})
    op('spool')
    assert 'Bo · Spool' in body()
    select('file-draw')
    hit(1)
    assert desk('Bo')['pages']['0'][0]=='1'
    select('board','wire','reset','on','desks','sit-Ari')
    assert 'Ari · Spool' in body()
    select('file-bird')
    p.set_viewport_size({'width':736,'height':330})
    pause()
    take('narrow')
    select('program')
    assert 'One instruction per line' in body()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(browser)
        browser.close()
    print('PASS Spool disks, programs, hardware, letter bird, mistakes, morning reply, Bo and school post')
