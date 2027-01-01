"""Touch the field case. Check local settings, real campus stamps and dated awards."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def tap(page, selector):
    control = page.locator(selector)
    assert control.count() == 1, selector
    control.evaluate("node=>node.scrollIntoView({block:'center',behavior:'instant'})")
    box = control.bounding_box()
    assert box, selector
    page.touchscreen.tap(box['x'] + box['width']/2, box['y'] + box['height']/2)
    page.clock.run_for(65)


def run(browser):
    p, errors = farm["household"](browser, 12, 34)
    gear = "#farm-settings"
    close = "#modal .close"

    def tab(name):
        tap(p, "#kit-tab-"+name)
        assert p.evaluate("FarmGame.isOpen() && modal.open && modal.dataset.kind==='farm-kit'")
        assert p.locator('#kit-panel').get_attribute('data-page') == name
        assert p.locator(".kit-tab[aria-selected=true]").count() == 1
        assert p.evaluate("""[modal,document.querySelector('#kit-panel'),...document.querySelectorAll('.kit-slot')]
            .every(n=>n.scrollWidth<=n.clientWidth+1)"""), name

    tap(p, gear)
    assert p.locator('.kit-tab').count() == 7
    tap(p,'[data-kit-action=guide]')
    assert p.locator('.farm-controls-guide:first-child dt').all_text_contents()==['✚','A','B','Y']
    for more in p.locator('#editor summary').all():
        more.tap()
    assert p.evaluate('modal.scrollWidth<=modal.clientWidth+1')
    tap(p,'#editor [data-act=close-modal]')
    assert not p.evaluate('modal.open')
    tap(p,gear)
    tab('family')
    tap(p,'[data-kit-action=invite]')
    assert p.locator('.invite-picker').is_visible()
    tap(p,close)
    assert p.locator("#kit-panel").get_attribute("data-page") == "family"
    tap(p,".game-return")
    assert p.evaluate("[FarmKit.option('text'),FarmKit.option('belt')]") == ['quick', 'full']
    for k, v in [('text', 'slow'), ('text', 'instant'), ('belt', 'full'), ('belt', 'small')]:
        choice = f'[data-option={k}][data-value={v}]'
        tap(p, choice)
        assert p.locator(choice).get_attribute('aria-pressed') == 'true'
        assert p.evaluate("key=>FarmKit.option(key)", k) == v
        if k == 'belt':
            assert p.locator('.yard-belt').get_attribute('data-mode') == v
            assert p.locator('.yard-belt.folded').count() == int(v == 'small')
    p.evaluate("""()=>{
        FarmLife.set('yard',{stuff:{fish:11,wood:3,sunflower:4},water:2});
        for(let i=0;i<4;i++)FarmLife.event('kit'+i,'Discovery '+i+' <b>seed</b>');
    }""")
    tab('bag')
    for key, count in [('fish', 11), ('wood', 3), ('can', 2), ('bean', 0)]:
        assert p.locator(f'.kit-slot[data-item={key}] .kit-qty').inner_text() == str(count)
    assert not p.locator('.kit-snack').count()
    p.evaluate("FarmYard.pour(false)")
    tab('bag')
    assert p.locator('.kit-snack').count() == 1
    p.evaluate("FarmYard.pour(true)")
    tab('bag')
    assert p.locator('[data-item=coffee] .kit-qty').inner_text() == '2'
    assert p.locator('[data-item=pastry] .kit-qty').inner_text() == '1'
    tab('journal')
    assert "Discovery 3" not in p.locator("#kit-panel").inner_text()
    tap(p, "[data-kit-action=switch-journal]")
    assert p.locator('.kit-entry').count() == 3
    assert p.locator('.kit-entry b').count() == 0
    assert 'Discovery 3 <b>seed</b>' in p.locator('.kit-entry').first.inner_text()
    tap(p, '.kit-pages [data-page="1"]')
    assert 'Discovery 0' in p.locator('#kit-panel').inner_text()
    tap(p, '.kit-pages [data-page="-1"]')
    assert 'Discovery 3' in p.locator('#kit-panel').inner_text()

    for w, h in [(320, 610), (655, 345), (390, 844)]:
        p.set_viewport_size({'width': w, 'height': h})
        p.clock.run_for(100)
        origin = p.locator('.kit-tabs').bounding_box()['y']
        for name in ['settings', 'family', 'audio', 'system', 'bag', 'journal', 'degrees']:
            tab(name)
            assert p.locator('.kit-tabs').bounding_box()['y'] == origin
    p.keyboard.press('ArrowLeft')
    assert p.locator('#kit-panel').get_attribute('data-page') == 'journal'
    tap(p, close)

    for stamp, place, total in [('2009-05-30', 'boone', 0), ('2009-05-31', 'boone', 1),
                                 ('2011-11-16', 'ualberta-cab', 1), ('2011-11-17', 'ualberta', 2),
                                 ('2015-06-11', 'cep-court', 2), ('2015-06-12', 'santabarbara', 3),
                                 ('2009-01-01', 'boone', 0)]:
        farm['preview_date'](p, stamp)
        p.evaluate("id=>FarmLife.open(id)", place)
        p.clock.run_for(120)
        assert farm['data'](p)['area'] == place, place
        tap(p, gear)
        tab('degrees')
        assert p.locator('.kit-award[data-earned=true]').count() == total, stamp
        tap(p, close)
    visits = {'boone': 20090530, 'edmonton': 20111116, 'ucsb': 20150611}
    assert p.evaluate("FarmLife.snapshot(1,true).data.kit.visits") == visits
    p.reload(timeout=30000)
    p.clock.run_for(275)
    assert p.evaluate("FarmLife.get('kit')") == {'text':'instant', 'belt':'small', 'visits':visits}
    tap(p, gear)
    tab('system')
    tap(p,'[data-option=pad][data-value=left]')
    assert p.evaluate("document.querySelector('.farm-dpad').getBoundingClientRect().left>document.querySelector('.farm-faces').getBoundingClientRect().left")
    tap(p,'[data-option=calendar][data-value=old]')
    assert 'old calendar' in p.locator('#farm-era').inner_text()
    assert p.locator('[data-option=calendar][aria-pressed=true]').inner_text() in p.locator('#farm-era').inner_text()
    tap(p,'[data-option=calendar][data-value="P.A."]')
    assert p.locator('[data-option=calendar][aria-pressed=true]').inner_text()==p.locator('#farm-era').inner_text()
    tab('audio')
    tap(p,'[data-option=music][data-value=quiet]')
    assert p.evaluate('FarmScore.inspect().enabled && FarmScore.inspect().quiet')
    tap(p,'[data-option=music][data-value=off]')
    assert not p.evaluate('FarmScore.inspect().enabled')
    p.evaluate('FarmKit.pad(i=>i===5,0,1)')
    assert p.locator('#kit-panel').get_attribute('data-page')=='system'
    p.evaluate('FarmKit.pad(i=>i===13,0,1)')
    assert p.evaluate("document.activeElement.dataset.option==='pad'")
    p.evaluate('FarmKit.pad(i=>i===0,0,1)')
    assert p.evaluate("FarmKit.option('pad')==='left'")
    tap(p,'[data-kit-action=system]')
    tap(p,'[data-system=game]')
    tap(p,'[data-option=pad][data-value=right]')
    tap(p,'.game-return')
    tap(p,'.game-return')
    assert p.evaluate("FarmKit.option('pad')==='right'")
    assert p.locator('#kit-panel [data-option=pad][aria-pressed=true]').inner_text()=='Right'
    tab('degrees')
    assert p.locator('.kit-visit').count() == 3
    for action, kind in [('pack', 'life-yard'), ('save', 'life-transfer')]:
        tab('bag')
        tap(p, f'[data-kit-action={action}]')
        assert p.locator('#modal').get_attribute('data-kind') == kind
        tap(p, close)
        tap(p, gear)
    tap(p, '#kit-family')
    assert not p.evaluate("FarmGame.isOpen()")
    assert p.locator('#back-to-farm').is_visible()
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(150)
    tap(p, gear)
    tab('degrees')
    assert p.evaluate("FarmLife.visiting && !FarmKit.awards().length")
    assert not p.locator('.kit-visit').count()
    tab('bag')
    assert not p.locator('[data-kit-action=save]').count()
    assert not errors, errors
    p.close()
    print("PASS field case, touch tabs, settings, inventory, journal, award dates, campus stamps and visitors")


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(b)
        b.close()
