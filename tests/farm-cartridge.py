"""Both GameStops share a cartridge. The game wallet pays only once."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

from ways import reveal

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
icon = '[data-app="onTimeGame"]'
buy = '[data-choice="on-time-buy"]'
play = '[data-choice="on-time-play"]'


def run(browser):
    p, errors = day["household"](browser, 11, 25)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate

    def step():
        p.clock.run_for(280)
        assert not errors, errors

    def tap(selector):
        b = p.locator(selector)
        reveal(p, b)
        b.tap()
        step()

    def walk(kind, target, dest="modal"):
        day["walk"](p, kind, target, dest, 32000)
        step()

    def counter(plaza, store):
        ev("id=>FarmGame.visitPlace(id)", plaza)
        step()
        door = next(
            t for t in day["data"](p)["targets"] if t.get("to") == store
        )
        walk("portal", door["id"], store)
        walk("look", "counter")
        assert p.locator(".ot-flip").is_visible()

    def wallet(cash, owned):
        result = ev("""[state.farm.coins,JSON.parse(localStorage.family).farm.coins,
                        FarmCartridge.owned(),FarmLife.get('onTimeCartridge',false)]""")
        assert result == [cash, cash, owned, owned], result

    def launcher(owned):
        tap("#farm-telephone")
        assert p.locator(icon).count() == int(owned)
        if owned:
            assert "On Time" in p.locator(icon).get_attribute("aria-label")
            tap(icon)
        else:
            tap("#modal .close")

    def trip():
        assert not ev("modal.open")
        assert ev("""FarmOnTimeTrip.active() && FarmGame.inspect().viewpoint==='jason' &&
                     FarmGame.inspect().area==='neighbor-jarrod-yard' &&
                     FarmDay.position().previewDate==='2026-12-24'""")
        wallet(78, True)
        launcher(True)
        tap("[data-choice=on-time-return]")
        assert not ev("FarmOnTimeTrip.active()")
        wallet(78, True)

    ev("FarmKin.start('mei')")
    step()
    launcher(False)
    assert ev("FarmOutings.persist(f=>{f.coins=20;})")
    counter("food-plaza", "food-gamestop")
    assert "$21" in p.locator(buy).inner_text()
    tap(".ot-flip")
    assert p.locator(".ot-flip").get_attribute("aria-pressed") == "true"
    assert "Isla Vista" in p.locator(".ot-flip canvas").get_attribute("aria-label")
    tap(".ot-flip")
    assert p.locator(".ot-flip").get_attribute("aria-pressed") == "false"
    tap(buy)
    wallet(20, False)
    tap("[data-choice=leave]")

    # Simulate an out-of-space item write after a successful wallet debit.
    assert ev("FarmOutings.persist(f=>{f.coins=99;})")
    walk("look", "counter")
    ev("""() => {
      const merge = FarmLife.merge;
      FarmLife.merge = values => {
        if (!values.onTimeCartridge) return merge(values);
        window.charged = state.farm.coins;
        FarmLife.merge = merge;
        return false;
      };
    }""")
    tap(buy)
    assert ev("window.charged") == 78
    wallet(99, False)
    tap(buy)
    wallet(78, True)
    assert p.locator(play).is_visible() and not p.locator(buy).count()
    tap("[data-choice=leave]")
    walk("portal", "exit", "food-plaza")
    p.reload()
    step()
    wallet(78, True)

    counter("exchange-street", "exchange-gamestop")
    assert not p.locator(buy).count()
    tap(play)
    trip()
    assert ev("FarmGame.inspect().area==='exchange-gamestop' && FarmLife.role==='mei'")
    walk("portal", "exit", "exchange-street")
    launcher(True)
    trip()
    assert ev("FarmGame.inspect().area==='exchange-street' && FarmLife.role==='mei'")
    ev("FarmKin.start('luna')")
    step()
    launcher(False)
    wallet(78, False)
    assert not errors, errors
    p.close()
    print("PASS On Time checkout, insufficient funds, rollback, reload, both stores and phone")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        run(browser)
        browser.close()
