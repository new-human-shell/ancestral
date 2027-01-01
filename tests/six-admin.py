"""Jump to chapters in mid-conversation without overwriting the player's save."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p, errors = day["household"](browser, 14, 15, vacation=True)
    p.context.set_offline(True)
    p.evaluate("""() => {
        FarmLife.set('sixMusic','silent');
        const farm=document.querySelector('#farm-game'),parent=farm.parentElement;
        window.restored=()=>!modal.open&&farm.parentElement===parent&&
            !farm.classList.contains('cartridge')&&!farm.querySelector('.six-game')&&
            getComputedStyle(farm.querySelector('.farm-stage')).visibility==='visible';
        window.saveData=()=>FarmLife.get('sixFeetApart',null);
        window.mode=()=>modal.querySelector('.six-game').dataset.six;
        window.line=()=>modal.querySelector('.six-speech')?.textContent;
        window.pick=q=>{
            const el=modal.querySelector(q);
            if(!el||el.disabled)throw Error('Missing button '+q+' in '+mode());
            el.click();
        };
        window.advance=()=>{
            for(let i=0;i<100&&mode()==='say';i++)pick('.six-controls button');
        };
        FarmSixProgress.setPreference(true);
        FarmSixQuest.open({intent:'new'});
    }""")
    initial = p.evaluate("line()")
    # Earn a real checkpoint beyond the opening. Open chapter select on the
    # next conversation, where a restart would otherwise rewind that save.
    p.evaluate("advance()")
    p.clock.run_for(80)
    saved = p.evaluate("saveData()")
    assert initial and saved["phase"] == "phone", (initial, saved)
    p.evaluate("pick('.six-controls button')")
    p.clock.run_for(80)
    assert p.locator('[aria-label="Story saves"]').count()
    p.evaluate("FarmSixQuest.open('calls');pick('.six-controls button')")
    mid = p.evaluate("line()")
    assert mid and mid != initial

    def replay():
        p.evaluate("""pick('[aria-label="Replay a scene"]')""")
        assert p.locator(".six-admin").is_visible()

    replay()
    assert p.locator('.six-sections [aria-pressed=true]').inner_text() == 'Opening'
    p.evaluate("pick('[data-begin]'); handleBack()")
    assert p.evaluate("modal.open && line()") == mid
    assert not p.locator(".six-admin").count()
    replay()
    p.evaluate("pick('[data-begin]')")
    assert p.locator('.six-confirm .six-primary:focus').inner_text() == 'Start test'
    p.evaluate("pick('.six-confirm [data-cancel]')")
    assert not p.locator(".six-admin").count()
    assert p.evaluate("line()") == mid
    replay()
    p.evaluate("pick('[data-begin]');pick('[data-restart]')")
    assert p.evaluate("line()") == initial
    assert p.evaluate("saveData()") == saved
    assert p.locator('.six-pct').inner_text() == 'TEST'
    assert p.locator('.six-pct progress').is_hidden()
    assert p.locator('[data-exit]').get_attribute('aria-label') == 'Leave test'
    assert not p.locator('[data-resume]').count()

    for stage,needle in [('calls','Call Ramya'),('visit','giant frog'),('shop','INDEPENDENCE MALL'),
                         ('portal','school in the window')]:
        replay()
        p.get_by_role("button",name="Opening",exact=True).tap()
        p.locator("[data-chapter="+stage+"]").tap()
        p.locator('.six-confirm [data-accept]').tap()
        assert needle in p.locator(".six-controls").inner_text()
        assert p.evaluate("saveData()") == saved

    replay()
    p.get_by_role("button",name="Bosses",exact=True).tap()
    p.locator('[data-chapter=final]').tap()
    p.clock.fast_forward(350)  # The confirmation may overlap the previous tap.
    p.locator('.six-confirm [data-accept]').tap()
    assert p.evaluate("mode()") == "stretch"
    p.clock.run_for(3400)
    p.evaluate("advance()")
    assert "Face the man in the hood" in p.locator(".six-controls").inner_text()
    assert p.evaluate("saveData()") == saved

    replay()
    assert p.locator('.six-sections [aria-pressed=true]').inner_text() == 'Bosses'
    p.get_by_role('button',name='Hoggard & home',exact=True).tap()
    p.locator('[data-chapter=label]').tap()
    p.locator('.six-confirm [data-accept]').tap()
    p.evaluate("advance()")
    assert "Check the call log" in p.locator(".six-controls").inner_text()
    # Carry the paradox past its own end-of-game save call.
    p.evaluate("""() => {
        for(let i=0;i<3;i++){
            pick('.six-controls button');
            advance();
        }
    }""")
    assert 'Follow Jason' in p.locator('.six-controls').inner_text()
    p.locator('.six-controls').get_by_text('Follow someone else').tap()
    assert 'GPT' in p.locator('.six-controls').inner_text()
    p.locator('.six-controls').get_by_text('Jarrod',exact=True).tap()
    assert p.evaluate("mode()") == "record"
    assert p.evaluate("saveData()") == saved
    replay()
    assert p.locator('.six-sections [aria-pressed=true]').inner_text() == 'College'
    p.locator('[data-chapter=board]').tap()
    p.locator('.six-confirm [data-accept]').tap()
    assert p.get_by_role('button',name='Leave test',exact=True).filter(has_text='Leave test').count()
    assert 'Save & leave' not in p.locator('.six-controls').inner_text()
    replay()
    p.locator('[data-chapter=nameless]').tap()
    p.locator('.six-confirm [data-accept]').tap()
    replay()
    assert p.locator('.six-sections [aria-pressed=true]').inner_text() == 'College'
    # Categories and Resume remain accessible while scrolling long lists.
    p.get_by_role('button', name='Friends’ notes', exact=True).tap()
    p.get_by_label('Find a friend').fill('mullis')
    assert p.locator('[data-chapter^="listen-"]:visible').all_text_contents() == ['Jason Mullis']
    p.get_by_label('Find a friend').fill('')
    p.locator('[data-chapter=listen-pearson]').scroll_into_view_if_needed()
    for width, height in [(320, 568), (844, 390), (390, 844)]:
        p.set_viewport_size({'width': width, 'height': height})
        p.clock.run_for(64)
        assert p.evaluate("""() => {
            const panel=modal.querySelector('.six-replay');
            return panel.scrollWidth<=panel.clientWidth&&
                [...panel.querySelectorAll('.six-sections button,.six-primary')].every(b=>{
                    const r=b.getBoundingClientRect();
                    return r.top>=0&&r.bottom<=innerHeight&&r.height>=44;
                });
        }""")
    # The intro and actual battle are separate jumps. Neither touches the save.
    p.evaluate("""() => {
        const start=FarmSixFinal.start;
        window.fights=[];
        FarmSixFinal.start=args=>{
            fights.push(args.preview||'battle');
            return start(args);
        };
    }""")
    def jump(tab, stage):
        p.locator('.six-sections').get_by_role('button', name=tab, exact=True).tap()
        p.locator('[data-chapter="'+stage+'"]').tap()
        p.clock.fast_forward(350)
        p.locator('.six-confirm [data-accept]').tap()
        p.clock.run_for(64)
        assert p.evaluate('saveData()') == saved
        replay()
        assert p.locator('.six-sections [aria-pressed=true]').inner_text() == tab

    jump('Bosses', 'wing')
    assert p.evaluate('fights') == []
    jump('Bosses', 'netanyahu')
    assert p.evaluate('fights') == ['battle']
    jump('Campus bosses', 'dean-boone')
    assert p.evaluate('mode()') == 'college'
    search = p.get_by_label('School, student, boss or move')
    fights = p.locator('[data-chapter^="dean-"]:visible')
    assert fights.count() == 17
    assert p.evaluate('''() => new Set([...modal.querySelectorAll('[data-chapter^="dean-"] canvas')]
        .map(c=>c.toDataURL())).size===17''')
    for text,expected in [('CFCC', ['river']), ('ELAC',['elac']), ('UCsb Mei',['ucsb']),
                          ('孙语筝',['ilam']), ('late fee',['chapel']), ('MUSC',['musc']),
                          ('The End of Education GPT',['void']),('owl YHWH',['void']),('Borrowed Time',['void']),
                          ('Jason Wilkes',['boone','ucsb','alberta']),
                          ('Jason Mullis',['river']), ('Appalachian Pearson',['boone']),
                          ('Jason Pearson',['boone','chapel']),('Rob Waterloo',[])]:
        search.fill(text)
        assert fights.evaluate_all('bs=>bs.map(b=>b.dataset.chapter.slice(5))') == expected, text
        assert p.get_by_text('No matching campus battles.').is_visible() == (not expected)
    search.fill('UNC Pearson')
    search.press('Enter')
    assert p.evaluate("document.activeElement.dataset.chapter==='dean-chapel'")
    p.locator('[data-chapter=dean-chapel]').tap()
    picker = p.locator('.six-student select')
    assert picker.locator('option').count() >= 3
    assert picker.input_value()=='pearson'
    picker.select_option('judy')
    p.clock.fast_forward(350)
    p.locator('.six-confirm [data-accept]').tap()
    p.clock.run_for(64)
    assert 'Judy' in p.locator('.six-head small').inner_text()
    assert p.evaluate('saveData()') == saved
    replay()
    previews = p.evaluate('(FarmSixFinal.previews||[]).map(([id])=>id)')
    if previews:
        assert p.locator('[data-chapter^="attack-"]').count() == len(previews)
        jump('Attacks', 'attack-'+previews[-1])
        assert p.evaluate('fights.at(-1)') == previews[-1]
    p.locator('.six-admin .six-primary').tap()
    p.evaluate("pick('[data-exit]');pick('.six-confirm [data-accept]')")
    p.clock.run_for(48)
    assert p.evaluate("restored()")
    assert p.evaluate("saveData()") == saved
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
    print("PASS chapter confirmation, final and paradox rehearsals, save and undock")
