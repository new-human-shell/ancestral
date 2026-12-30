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
    day["click"](p, ".six-game [data-exit]")
    p.clock.run_for(250)
    assert p.evaluate("!modal.open && !FarmSixQuest.canStart()")
    day["walk"](p, "person", "past:neighbor-jarrod", "modal")
    assert p.locator(".six-game").is_visible()
    assert p.locator('[aria-label="Replay a scene"]').is_visible()
    tray = p.locator(".six-controls")
    assert "Load checkpoint · Jarrod’s room" in tray.inner_text(), tray.inner_text()
    tray.get_by_text("Load checkpoint",exact=False).click()
    assert "COVID" in tray.inner_text()
    # Leave at the first checkpoint, then talk to Jarrod in the actual
    # house. A second visit must never silently start the opening over.
    p.evaluate("""() => {
        for(let i=0;i<64&&modal.querySelector('.six-next');i++)
            modal.querySelector('.six-next').click();
    }""")
    assert "Call Ramya" in p.locator(".six-controls").inner_text()
    day["click"](p, ".six-game [data-exit]")
    p.clock.run_for(250)
    day["walk"](p, "person", "past:neighbor-jarrod", "modal")
    assert "Load checkpoint · Phone calls" in tray.inner_text()
    assert "Call Ramya" not in tray.inner_text()
    tray.get_by_text("Load checkpoint",exact=False).click()
    assert "Call Ramya" in tray.inner_text()
    assert not p.locator("[data-resume]").count()
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
    print("PASS Space Time Christmas trip, automatic quest opening and manual replay")
