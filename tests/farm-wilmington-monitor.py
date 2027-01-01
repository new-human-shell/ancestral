"""Check Luna's loft monitor from the family bed on a device set to UTC."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    # 02:00 UTC on December 29 is still 9 PM on December 28 in Wilmington.
    p, errors = farm["household"](browser, 2, 0, vacation=True, day=29)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    before = farm["data"](p)
    assert before["area"] == "parents-up" and before["sitting"] == "bed"
    people = farm["actors"](p)
    monitor = next(t for t in before["targets"] if t["id"] == "baby-monitor")
    assert monitor["x"] < people["mei"]["x"] < before["player"]["x"] < people["ramya"]["x"] < 180
    assert people["mei"]["bed"] and people["ramya"]["bed"] and "luna" not in people

    # Check the source map, not just the label on the receiver.
    p.evaluate("""() => {
        const make = FarmHouses.make;
        window.receiverRooms = [];
        FarmHouses.make = (id, t) => { receiverRooms.push(id); return make(id, t); };
    }""")
    farm["walk"](p, "look", "baby-monitor", "modal")
    assert p.evaluate("receiverRooms.includes('parents-loft') && !receiverRooms.includes('upstairs')")
    status = p.locator(".night-readout strong")
    assert status.inner_text() == "Asleep"
    assert p.locator(".night-readout time").inner_text() == "9:00 PM"
    canvas = p.locator(".night-unit canvas")
    frame = canvas.evaluate("c => c.toDataURL()")
    assert p.locator("[data-listen]").is_visible()
    farm["click"](p, "[data-listen]")
    p.clock.run_for(1400)
    assert status.inner_text() not in ("Asleep", "Room empty", "Awake · out of room")
    assert canvas.evaluate("c => c.toDataURL()") != frame
    farm["click"](p, "#modal .close")
    after = farm["data"](p)
    assert after["sitting"] == "bed" and after["player"]["x"] == before["player"]["x"]
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        run(b)
        b.close()
        print("PASS Wilmington family bed and live loft monitor")
