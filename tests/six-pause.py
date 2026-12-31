"""The ordinary battle clock stops behind cartridge menus and hidden tabs."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = day['household'](browser, 14, 15, vacation=True)
    page.context.set_offline(True)
    ev = page.evaluate
    ev("""() => {
        FarmLife.set('sixMusic','silent');
        FarmSixProgress.setPreference(false);
        const book={term:3,at:3,intro:true,called:true,appeal:true};
        const file=FarmSixProgress.write({
            phase:'adventure',map:5,seen:5,atCollege:true,reunion:true,
            college:{lead:'jason',route:'jason',tracks:[],books:{jason:book}},
            done:[50,51,52],wins:[0,1,2,3,4,5,6,7,8,11,9,10],items:[],wear:{},falls:0
        },'manual',null);
        const start=FarmSixBattle.start;
        FarmSixBattle.start=args=>window.battle=start(args);
        window.pick=q=>{
            const el=modal.querySelector(q);
            if(!el||el.disabled)throw Error('Missing '+q+' in '+modal.innerText);
            el.click();
        };
        FarmSixQuest.open({intent:'load',id:file.id});
        for(let i=0;i<3;i++)pick('.six-controls button');
        pick('[data-act-six=hit]');
    }""")

    def inspect():
        return ev('battle.inspect()')

    page.clock.run_for(160)
    strike = inspect()
    assert strike['encounter'] == 54 and strike['action'] == 'hit'
    for selector in ['[aria-label="Story saves"]', '[data-music]', '[data-exit]']:
        ev('selector=>pick(selector)', selector)
        assert ev("modal.querySelector('.six-controls').inert")
        page.clock.fast_forward(5000)
        assert inspect() == strike, selector
        ev('handleBack()')
        assert not ev("modal.querySelector('.six-controls').inert")
        page.clock.run_for(64)
        assert inspect() == strike, 'An overlay consumed the rest of Strike'
    page.clock.run_for(600)
    assert inspect()['heroes'][0]['hp'] < strike['heroes'][0]['hp']
    page.clock.run_for(1200)
    assert not inspect()['action']
    ev('pick(\'[aria-label="Story saves"]\')')
    before = inspect()
    ev("battle.input('ok');pick('[data-act-six=hit]')")
    assert inspect() == before, 'Input reached the covered battle'
    ev('handleBack()')

    # Miss Trainer is the one opponent who can heal while the player reads
    # the action menu. A hidden tab must not spend that waiting time.
    ev("""() => {
        battle.stop();
        const canvas=modal.querySelector('.six-display canvas');
        const controls=modal.querySelector('.six-controls');
        const party=['jason','ramya','mei','luna','jarrod'].map(id=>({id,level:3,weapon:1}));
        FarmSixBattle.start({canvas,controls,party,encounter:53,background:()=>{}});
        pick('[data-act-six=hit]');
        window.hideTab=hidden=>{
            Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
        };
        hideTab(true);
    }""")
    damaged = inspect()
    assert damaged['enemies'][0]['whispers']
    page.clock.fast_forward(7000)
    assert inspect() == damaged
    ev('hideTab(false)')
    page.clock.run_for(850)
    assert inspect()['enemies'][0]['hp'] == damaged['enemies'][0]['hp']
    page.clock.run_for(1600)
    assert inspect()['enemies'][0]['hp'] > damaged['enemies'][0]['hp']
    ev('battle.stop();delete document.hidden')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS battle pause, input isolation, resumed strikes and delayed healing')
