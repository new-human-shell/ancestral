"""Visit both cafeterias, eat outside and use the Hoggard halls on mobile."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 14, 15, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    ev = p.evaluate
    ev("""() => {
      const create=FarmSixWalk.create;
      FarmLife.set('sixMusic','silent');
      window.replaySave=JSON.stringify(FarmLife.get('sixFeetApart'));
      window.mode=()=>modal.querySelector('.six-game').dataset.six;
      window.current=()=>mode()==='field'?campus:inside;
      window.place=n=>{
        const q=current(),i=typeof n==='number'?n:q.opts.points().find(p=>p.tag===n).i;
        const [x,y]=q.map.points[i];
        q.walk.replant(x,y);
      };
      FarmSixWalk.create=opts=>{
        const ctx={walk:create(opts),opts,map:opts.area||FarmSixPlaces.get(opts.index)};
        if(opts.area)window.inside=ctx;else window.campus=ctx;
        const {w,h,walk,spawn,points,classmates=[]}=ctx.map;
        const floor=new Uint8Array(w*h),queue=new Int32Array(w*h);
        for(let i=0;i<w*h;i++)floor[i]=walk(i%w,Math.floor(i/w))?1:0;
        for(const q of classmates)for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++)
          if(a*a+b*b<100)floor[q.x+a+(q.y+b)*w]=0;
        const first=spawn[0]+spawn[1]*w;
        let head=0,tail=1;
        queue[0]=first;floor[first]=2;
        while(head<tail){
          const k=queue[head++];
          for(const q of [k-1,k+1,k-w,k+w])if(floor[q]===1){floor[q]=2;queue[tail++]=q;}
        }
        const checks=opts.area?opts.points().map(p=>points[p.i]):points.slice();
        if(opts.index===3&&!opts.area)checks.push([51,79],[589,141],[878,106],[927,208],[1028,397]);
        for(const [x,y] of checks)if(floor[x+w*y]!==2)throw Error('Unreachable: '+[opts.index,x,y]);
        return ctx.walk;
      };
    }""")
    def step():
        p.clock.fast_forward(80)
        assert not errors, errors

    def shot(name):
        step()
        if os.getenv('LUNCH_SHOTS'):
            p.screenshot(path=f'/tmp/lunch-{name}.png')

    def click(key):
        p.locator('[data-lunch="'+key+'"]').tap()
        step()

    def locate(identifier):
        ev("place",identifier)
        step()

    def use():
        p.locator('#farm-action').tap()
        step()

    def visit(chapter,door):
        ev('id=>FarmSixQuest.open(id)',chapter)
        # A tap can reveal the current line before the next tap advances.
        for _ in range(40):
            step()
            if ev("mode()")=='field':
                break
            p.locator('.six-controls button').first.tap()
        assert ev("mode()")=='field'
        locate(door)
        shot(chapter+'-'+str(door))
        use()
        assert ev("mode()") in ('griseLunch','hoggardLunch'), p.locator('.six-head').inner_text()

    visit('school',13)
    assert p.locator('.farm-dpad').is_visible()
    shot('grise')
    locate('frances')
    begin=ev("inside.map.points.at(-1)[0]")
    for _ in range(8):
        step()
    assert 0 < ev("inside.map.points.at(-1)[0]")-begin < 12
    shot('frances')
    use()
    assert p.locator('.six-controls p').inner_text()=='Beep beep beep.'
    click('next')
    locate('register')
    use()
    click('both')
    shot('tray')
    click('back')
    locate('sit')
    use()
    click('eat')
    assert 'extra snack' in p.locator('.six-controls').inner_text()
    click('back')
    locate('exit')
    use()
    assert ev('mode()')=='field'
    visit('high',12)
    shot('hall')
    # Hold left just off the aisle by the book-return desks. The chair
    # legs leave room to turn, but the desks themselves still stop us.
    ev("inside.walk.replant(189,235)")
    p.keyboard.down('ArrowLeft')
    p.clock.run_for(1350)
    p.keyboard.up('ArrowLeft')
    x,y = ev("inside.walk.position()")
    assert 77<=x<=97 and 239<=y<=245, (x,y)
    p.keyboard.down('ArrowUp')
    p.clock.run_for(500)
    p.keyboard.up('ArrowUp')
    assert ev("inside.walk.position()[1]")>=238
    for name in ('office','trophy','books'):
        locate(name)
        use()
        click('next')
    locate('lunch')
    use()
    shot('high')
    # The path from the entrance up the center aisle leads to the cashier.
    p.keyboard.down('ArrowUp')
    for _ in range(40):
        step()
    p.keyboard.up('ArrowUp')
    assert ev('inside.walk.position()[1]')<110, ev('inside.walk.position()')
    shot('counter')
    use()
    assert 'Social Security number?' in p.locator('.six-controls').inner_text()
    for _ in range(3):
        assert not p.locator('.six-controls :is(input, textarea, [contenteditable])').count()
        click('next')
    click('cash')
    shot('cash')
    click('pizza')
    click('back')
    use()
    click('milk')
    shot('food')
    click('picnic')
    shot('pit')
    click('eat')
    click('back')
    assert ev("mode()==='field'")
    locate(13)
    use()
    assert ev("mode()==='hoggardLunch'")
    p.locator('#farm-homes').tap()
    click('exit')
    locate(14)
    use()
    assert 'bell' in p.locator('.six-controls p').inner_text()
    click('next')
    assert ev("mode()==='field'&&JSON.stringify(FarmLife.get('sixFeetApart'))===replaySave")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS school grounds, Frances, both cafeterias, cash purchases, Hoggard halls and pit')
