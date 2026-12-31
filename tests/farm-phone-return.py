"""Return to the right phone icon after a full-screen family app or a nested sheet."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.context.set_offline(True)
    p.set_default_timeout(6000)
    ev=p.evaluate
    # The household fixture has no stored relation or age for the player.
    ev("state.profile.birthday='1987-01-14'")

    def step():
        p.clock.run_for(180)
        assert not errors,errors

    def tap(selector):
        p.locator(selector).first.tap()
        step()

    def returned(app):
        assert ev("modal.open&&modal.dataset.kind==='life-phone'")
        assert ev('document.activeElement.dataset.app')==app, app
        assert ev("""()=>{
            const button=document.activeElement.getBoundingClientRect();
            const grid=document.activeElement.parentElement.getBoundingClientRect();
            return button.top>=grid.top-1&&button.bottom<=grid.bottom+1;
        }"""),app

    def family_rows():
        def row(person):
            return p.locator('.family-profile[data-id='+person+']')

        def columns(card):
            # Compare the rendered rows on the current phone, including the
            # avatar's offset from the top edge and both lines of text.
            return card.evaluate("""button=>{
              const box=button.getBoundingClientRect();
              const parts=['.avatar','.family-summary strong','.family-summary .muted'].map(selector=>{
                const el=button.querySelector(selector), rect=el.getBoundingClientRect();
                const style=getComputedStyle(el);
                return [rect.left,rect.top-box.top,rect.width,rect.height,style.font,style.color];
              });
              return [box.height,...parts];
            }""")

        player,mei=row('self'),row('mei')
        assert player.locator('.family-summary .muted').text_content()=='Self · 39 years old'
        assert not player.locator('.heart-track,.heart').count()
        assert mei.locator('.heart-track .heart').count()>0
        a,b=columns(player),columns(mei)
        assert a==b,(p.viewport_size,a,b)

    start=farm['data'](p)
    tap('#farm-telephone')
    for w,h in [(320,568),(568,320),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        step()
        for app in ('familyBook','ideas','projects'):
            tap('[data-app='+app+']')
            assert not ev('FarmGame.isOpen()')
            assert ev("""['admin-back','back-to-farm','admin-phone','agent-connect','profile','admin-settings'].every(id=>{
                const button=document.getElementById(id),r=button.getBoundingClientRect();
                return r.width>=40&&r.left>=0&&r.right<=innerWidth&&
                    button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
            })"""),(app,w,h)
            if os.getenv('SNAPS'):
                p.screenshot(path=Path(os.environ['SNAPS'])/f'{app}-{w}.png')
            if app=='familyBook':
                family_rows()
                tap('.family-profile[data-id=mei]')
                assert ev('handleBack()')
                assert p.inner_text('main h1')=='Family'
                assert ev('handleBack()')
                step()
            else:
                tap('#admin-phone')
            returned(app)
    for app,choice in [('field','help'),('field','save'),('messages','message-history'),('messages','family')]:
        tap('[data-app='+app+']')
        if app=='field':
            tap('.way-choice:has-text("Help and saves")')
        tap('[data-choice='+choice+']')
        assert p.locator('.pocket-return').count()==1,(app,choice)
        tap('.pocket-return')
        assert p.locator('[data-choice='+choice+']').first.is_visible(),(app,choice)
        if app=='field':
            tap('.game-return')
            assert p.locator('.way-choice:has-text("Help and saves")').is_visible()
        tap('.game-return')
        returned(app)
    p.set_viewport_size({'width':320,'height':568})
    step()
    # Back dismisses a detail before it leaves its app.
    for app,child,parent in [('system','[data-system=permissions]','[data-system=family]'),
                             ('notes','[data-note-index]','[data-note-index]'),
                             ('roads','[data-map=pins]','[data-map=pins][aria-pressed=false]')]:
        tap('[data-app='+app+']')
        tap(child)
        assert ev('handleBack()')
        step()
        assert p.locator(parent).is_visible(),app
        tap('.pocket-return')
        returned(app)
    for app,child in [('system','[data-system=family]'),('messages','[data-choice=phone-texts]')]:
        tap('[data-app='+app+']')
        tap(child)
        assert p.locator('#admin-phone').is_visible()
        tap('#admin-back')
        assert p.locator(child).is_visible(),app
        tap('.game-return')
        returned(app)
    tap('[data-app=familyBook]')
    tap('#back-to-farm')
    assert ev('FarmGame.isOpen()&&!modal.open')
    end=farm['data'](p)
    assert [start[k] for k in ('scene','area')]==[end[k] for k in ('scene','area')]
    ev("FarmAdmin.open('family')")
    assert not p.locator('#admin-phone').is_visible()
    assert ev('handleBack()')
    # Direct launch from the world has no phone or family home page underneath.
    assert ev('FarmGame.isOpen()&&!modal.open')
    assert not errors,errors

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS phone return, focus, nested sheets and separate World and Settings exits')
