"""Star real players and old cards independently. No network, no device contact picker."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p, errors = farm["household"](browser, 12, 0, day=28)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    ev = p.evaluate
    cdp = p.context.new_cdp_session(p)

    def tick(ms=90):
        p.clock.run_for(ms)
        assert not errors, errors
        assert ev("modal.scrollWidth<=modal.clientWidth+1")

    def tap(selector):
        p.locator(selector).tap()
        tick()

    def choice(key):
        tap(f'[data-choice="{key}"]')

    def rows():
        return p.locator(".directory-entry").evaluate_all("buttons=>buttons.map(b=>b.dataset.choice)")

    def hold(key, drag=False):
        node = p.locator(f'[data-choice="{key}"]')
        node.scroll_into_view_if_needed()
        box = node.bounding_box()
        point = {"x": box["x"] + 10, "y": box["y"] + box["height"] / 2}
        def touch(phase):
            cdp.send("Input.dispatchTouchEvent", {"type": "touch" + phase,
                     "touchPoints": [] if phase == "End" else [point]})
        touch("Start")
        if drag:
            point["x"] += 23
            touch("Move")
        tick(610)
        touch("End")
        tick(150)
        assert p.locator(".directory").count() == 1

    # Keep the real card exchange, private number link and historical gates.
    farm["preview_date"](p, "2017-03-30")
    ev("FarmCards.exchange(FarmIV.actor('avery'),'iv-houses',FarmDay.time())")
    choice("exchange")
    choice("link")
    p.locator('[name=fullname]').fill("Avery on my phone")
    p.locator('[name=number]').fill("(202) 555-0119")
    choice("keep")
    choice("contacts")
    # A private card is not evidence of an OS address-book match.
    assert 'card-avery' in rows()
    assert "555" not in p.locator("#modal").inner_text()
    tap('[data-shelf="joined"]')
    assert not rows()
    tap('[data-shelf="potential"]')
    assert not rows()
    p.fill('.directory-search input','Avery')
    choice('matches')
    assert p.input_value('.directory-search input')=='Avery'
    assert p.locator('[data-shelf=game][aria-pressed=true]').is_visible()
    p.fill('.directory-search input','')
    choice("card-avery")
    assert "Avery on my phone" not in p.locator("#modal").inner_text()
    assert not p.locator('[data-choice=link],[data-choice=invite-character]').count()
    ev("FarmCards.exchange(FarmIV.actor('avery'),'iv-houses',FarmDay.time())")
    choice("link")
    assert p.locator('[name=fullname]').input_value() == "Avery on my phone"
    assert p.locator('[name=number]').input_value() == "+12025550119"
    choice("unlink")
    choice("call")
    assert "awake" in p.locator("#modal").inner_text()
    ev("closeModal()")
    farm["preview_date"](p, "2017-03-29")
    ev("FarmPocket.calls()")
    assert not rows()
    assert p.locator('.directory-tabs button').all_text_contents()==['Players','Characters']
    tap('[data-shelf="joined"]')
    assert 'Invite' in p.inner_text('.directory-hint')
    choice('invite')
    assert p.get_by_role('searchbox',name='Name').is_visible()
    ev("closeModal()")
    farm["preview_date"](p, "2026-12-28")
    # A mock transport roster is the only source of joined players.
    ev("""()=>{
        const extra=['Zoe','Fred','AMY','Carl','Ari','Ramya','Nash','Wren'];
        FarmLife.set('exchanges',[...FarmLife.get('exchanges'), ...extra.map(name=>({
          key:name.toLowerCase(),name,year:2019,place:'Town'
        }))]);
        window.roster=[];window.live='';window.reached=[];
        FarmTogether.members=()=>roster;
        FarmTogether.peerRole=()=>live;
        FarmTogether.contact=k=>reached.push(k);
        FarmCards.book();
    }""")
    tick()
    # Unlinking Avery removes the device number but preserves her story card.
    tap('[data-shelf=game]')
    assert 'card-avery' in rows()
    assert '555' not in p.locator('#modal').inner_text()
    choice('card-avery')
    assert p.locator('[data-choice=call]').is_visible()
    choice('contacts')
    tap('[data-shelf=game]')
    assert {'card-'+k for k in 'amy ari carl fred nash ramya wren zoe'.split()} <= set(rows())
    assert len(rows()) == len(set(rows())) and 'card-jason' not in rows()
    assert not p.locator('.way-choice').count()
    before=rows()
    hold('card-zoe', drag=True)
    assert rows()==before
    hold('card-zoe')
    assert rows()[0] == 'card-zoe'
    ev("FarmPocket.calls()")
    assert rows()[0] == 'to-zoe'
    # Seeing names, sharing a number or a temporary online indicator is insufficient.
    ev("live='ramya';FarmDirectory.refresh()")
    assert 'player-ramya' not in rows()
    ev("roster=['ramya','mei','jason','ramya'];FarmDirectory.refresh()")
    tick()
    assert rows() == ['player-mei','player-ramya']
    assert 'porch lights' in p.locator('.directory-award').inner_text()
    assert p.locator('[data-player=ramya]').inner_text() == 'Here now'
    hold('player-ramya')
    assert rows() == ['player-ramya','player-mei']
    assert not ev('reached.length')
    choice('player-ramya')
    assert ev('reached') == ['ramya']
    ev("FarmCards.book()")
    assert p.locator('.directory-award').is_hidden()
    assert rows()[0] == 'player-ramya'
    tap('[data-shelf=game]')
    assert rows()[0] == 'card-zoe'
    assert 'card-ramya' not in rows()
    ev("FarmPocket.calls('game')")
    assert not p.locator('[data-choice=to-ramya]').evaluate("e=>e.parentElement.hasAttribute('data-starred')")
    choice("to-ramya")
    choice("end")
    assert rows()[0] == 'to-zoe'
    assert ev('reached') == ['ramya']
    ev('FarmPocket.messages()')
    assert rows()[0] == 'player-ramya'
    hold('player-ramya')
    assert rows()[0] == 'player-mei'
    p.locator('[data-choice=player-ramya]').press('f')
    assert rows()[0] == 'player-ramya'
    ev("roster=['mei'];FarmDirectory.refresh()")
    assert rows() == ['player-mei']
    ev("roster=[];FarmDirectory.refresh()")
    assert rows()[0] == 'to-zoe'
    assert '5550119' not in ev("JSON.stringify(FarmLife.copy())")
    p.set_viewport_size({"width": 320, "height": 568})
    tick()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS flat directories, roster updates, held favourites, Avery and private number links')
