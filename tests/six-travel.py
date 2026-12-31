"""Travel to the Christmas visit, then open the cartridge by walking up to Jarrod."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
linked = runpy.run_path(str(Path(__file__).with_name("space_access.py")))["linked"]


def run(browser):
    p, errors = day["household"](browser, 10, 0)
    linked(p)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    assert p.evaluate("FarmSpaceTime.open()")
    search = p.locator("#st input[type=search]")
    for term in ["Jarrod", "Six Feet Apart"]:
        search.fill(term)
        assert p.locator("[data-destination=jarrod-christmas]").is_visible(), term
    day["click"](p, "[data-destination=jarrod-christmas]")
    assert p.evaluate("""FarmGame.inspect().area==='neighbor-jarrod-up' &&
        FarmDogs.day()===20261225 && FarmDay.time().minutes===1079 && !modal.open &&
        FarmSixQuest.canStart()"""), errors
    day["walk"](p, "person", "past:neighbor-jarrod", "modal", limit=22000)
    assert p.locator(".six-game").is_visible(), p.locator("#modal-title").inner_text()
    def start_or_load(kind):
        if kind=='new':
            day["click"](p,'[data-new-run]')
        else:
            assert kind in p.locator('[data-save-id] strong').first.inner_text()
            day['click'](p,'[data-save-id]')
        day['click'](p,'.six-confirm [data-accept]')

    def leave():
        day["click"](p, ".six-game [data-exit]")
        day["click"](p, ".six-confirm [data-accept]")
        p.clock.run_for(250)
        assert p.evaluate("!modal.open && !FarmSixQuest.canStart()")

    # Dismissing the picker must let the player step away from Jarrod.
    day['click'](p,'[data-exit]')
    p.keyboard.down('ArrowDown')
    p.clock.run_for(120)
    p.keyboard.up('ArrowDown')
    assert not p.evaluate("modal.open")
    day["walk"](p, "person", "past:neighbor-jarrod", "modal")
    start_or_load('new')
    tray = p.locator(".six-controls")
    assert "COVID" in tray.inner_text()
    leave()
    day["walk"](p, "person", "past:neighbor-jarrod", "modal")
    start_or_load('Jarrod’s room')
    assert "COVID" in tray.inner_text()
    # Leave at the first checkpoint, then talk to Jarrod in the actual
    # house. A second visit must never silently start the opening over.
    p.evaluate("""() => {
        for(let i=0;i<64&&modal.querySelector('.six-next');i++)
            modal.querySelector('.six-next').click();
    }""")
    assert "Call Ramya" in p.locator(".six-controls").inner_text()
    leave()
    day["walk"](p, "person", "past:neighbor-jarrod", "modal")
    assert "Call Ramya" not in tray.inner_text()
    start_or_load('Phone calls')
    assert "Call Ramya" in tray.inner_text()
    assert not p.locator("[data-resume]").count()
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
    print("PASS Space Time Christmas trip, automatic quest opening and manual replay")
