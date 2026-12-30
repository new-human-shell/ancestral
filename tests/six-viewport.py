"""The portal, school and battle menus all use the opening's game frame."""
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
        window.checkFrame=()=>{
            const get=q=>modal.querySelector(q);
            const mode=()=>get('.six-game').dataset.six;
            const tap=q=>get(q).click();
            const click=text=>[...get('.six-controls').querySelectorAll('button')]
                .find(b=>b.textContent===text).click();
            const frame=()=>['.six-head','.six-display canvas','.six-controls'].map(q=>{
                const {x,y,width,height}=get(q).getBoundingClientRect();
                return [x,y,width,height];
            });
            FarmSixQuest.open();
            const original=frame(),[head,scene,tray]=original;
            if(head[1]<-1||tray[1]+tray[3]>innerHeight+1||
               scene[0]<-1||scene[0]+scene[2]>innerWidth+1||
               scene[3]+1<scene[2]*216/352||
               (innerWidth<=460&&innerHeight>=540&&scene[3]<Math.min(innerHeight-head[3]-tray[3],1.49*innerWidth)-1)||
               (innerWidth<=460&&innerHeight>=540&&scene[2]<innerWidth-1))
                throw Error('Opening does not fit '+JSON.stringify(original));
            function check(){
                const actual=frame(),controls=get('.six-controls');
                if(JSON.stringify(original)!==JSON.stringify(actual))
                    throw Error(mode()+' shifted '+JSON.stringify({original,actual}));
                if(controls.scrollWidth>controls.clientWidth+1)
                    throw Error(mode()+' horizontal overflow');
                if(['field','battle'].includes(mode())&&controls.scrollHeight>controls.clientHeight+1)
                    throw Error(mode()+' requires scrolling');
            }
            check();
            // Walk through the actual scene choices and both sides of the portal.
            for(let i=0;i<240&&mode()!=='field';i++){
                tap('.six-controls button');
                check();
            }
            if(!get('.six-head').textContent.includes('Roland Grise')||mode()!=='field')
                throw Error('Did not reach school');
            click('Party');check();
            click('Back');tap('[data-map]');check();
            const controls=get('.six-controls');
            controls.lastElementChild.scrollIntoView({block:'end'});check();
            if(controls.lastElementChild.getBoundingClientRect().bottom>
               controls.getBoundingClientRect().bottom+1)throw Error('Last map row out of reach');
            controls.scrollTop=0;
            tap('[data-yearbook]');check();
            tap('[data-school-foe]');check();
            tap('[data-act-six=run]');check();
            tap('[data-music]');check();
            tap('[data-return]');check();
            tap('[aria-label="Replay a scene"]');check();
        };
    }""")
    for width, height in [(412, 915), (360, 720), (320, 568), (390, 844),
                          (568, 320), (844, 390), (915, 412), (820, 1180)]:
        p.set_viewport_size({"width": width, "height": height})
        p.evaluate("checkFrame()")
        assert not errors, (width, height, errors)
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
    print("PASS stable opening, portal, Roland Grise, menus and battle viewport")
