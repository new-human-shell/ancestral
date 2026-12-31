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
    p.evaluate("pick('[data-begin]');pick('.six-confirm .six-primary')")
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
    p.locator('.six-confirm [data-accept]').tap()
    assert p.evaluate("mode()") == "stretch"
    p.clock.run_for(3400)
    p.evaluate("advance()")
    assert "Face the man in the hood" in p.locator(".six-controls").inner_text()
    assert p.evaluate("saveData()") == saved

    replay()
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
