"""Family swap meet, all 13 stalls through the ordinary mobile walking engine."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

family = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = family["Howse"], family["day"]


def stall(h, area=None):
    p = h.page
    where = day.data(p)
    if area:
        assert where["area"] == area
    assert sum(t["id"] == "family-swap" for t in where["targets"]) == 1, where["area"]
    h.walk("family-swap")


def workshop(h):
    # The same guided controls work with audio off. Each click changes one part.
    for _ in range(32):
        if h.page.locator("[data-choice=finish]").count():
            h.pick("finish")
            return
        h.pick("show", "assist")
    raise AssertionError(h.page.locator("#modal").inner_text())


def kitchen(h):
    p = h.page
    h.walk("papers")
    h.pick("swap", "start", "trail", "find")
    for key in ("sock", "cup", "truck"):
        spot = p.evaluate("k=>FarmSwapArt.shelves.indexOf(FarmLife.get('objects',{})[k])", key)
        assert spot >= 0
        h.pick("shelf" + str(spot), "trace")
        if key != "truck":
            h.pick("next")
    assert len(h.value("familySwap")["traced"]) == 3
    h.pick("book", "carry-sock")


def journeys(h):
    p = h.page
    stall(h, "row-wash")
    h.pick("give-sock", "try", "stamp0", "stamp2", "finish", "cross", "later", "later", "post", "follow")
    stall(h, "briar-kitchen")
    h.pick("work")
    box = p.locator(".swap-rub").bounding_box()
    for y in range(3):
        for x in range(3):
            p.touchscreen.tap(box["x"] + box["width"]*(x+.5)/3, box["y"] + box["height"]*(y+.5)/3)
            p.clock.run_for(80)
    h.pick("finish", "strap", "memory", "years", "age5", "travel", "years", "age8", "travel", "years", "age15", "travel", "years", "age28", "travel")
    assert "camera loop" in p.locator("#modal").inner_text()
    h.pick("years", "age3", "travel", "book", "carry-ribbon")
    stall(h, "reach-loft")
    h.pick("give-ribbon", "other")
    stall(h, "loop-counter")
    h.pick("give-cup", "try", "bag0", "undo")
    workshop(h)
    h.pick("cross", "follow")
    stall(h, "campus-tide")
    h.pick("work", "mark", "lower", "mark", "lower", "lower", "lower", "mark", "raise", "raise", "mark")
    h.pick("finish", "scoop", "memory", "book", "carry-truck")
    stall(h, "exchange-office")
    h.pick("give-truck", "try")
    workshop(h)
    h.pick("cross", "follow")
    stall(h, "campus-rink")
    p.emulate_media(reduced_motion="reduce")
    h.pick("work", "aim", "send", "aim", "send", "aim", "send", "finish", "bell", "memory", "drawer", "age28", "travel")
    assert "drawer I can still open" in p.locator("#modal").inner_text()
    assert h.value("familySwap")["mended"] == {"wash": "strap", "lunch": "scoop", "night": "bell"}
    h.pick("truck", "years", "age3", "travel", "book")


def festival(h):
    p = h.page
    stations = {
        "sail": ["ring"], "press": ["count", "dots"], "voice": ["clack", "hum"],
        "leaf": ["shade", "beat"], "wire": ["schedule", "sleeve"], "bridge": ["type", "chime"]
    }
    for name, goods in stations.items():
        h.pick("card-" + name, "go-" + name)
        stall(h)
        h.pick(*["give-" + key for key in goods], "try")
        workshop(h)
        h.pick("book")
    h.pick("card-yard", "go-yard")
    stall(h, "neighbor-yard")
    h.pick("give-seats", "give-sign", "give-arch", "begin", "stop-sign", "stop-seats", "stall", "continue")
    h.pick("stop-arch", "door", "sign", "word-here", "years", "age28", "travel", "reverse", "new-sock", "book", "mail")
    result = h.value("familySwap")
    assert len(result["done"]) == 10 and len(result["sent"]) == 18
    assert result["original"]["path"] == ["sign", "seats", "arch", "door"]
    for name in ("wash", "lunch", "night", *stations):
        h.pick("letter-" + name)
        stall(h)
        h.pick("reply", "mail")
    h.pick("letter-bridge")
    stall(h)
    h.pick("reply", "go-yard")
    stall(h, "neighbor-yard")
    h.pick("stamps", "turn", "turn", "memory", "book", "settings", "fold")
    assert not any(t["id"] == "family-swap" for t in day.data(p)["targets"])
    h.pick("settings", "fold", "present")
    assert day.data(p)["yearAge"] == 3
    assert h.value("familySwap")["under"]
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(250)
    p.evaluate("FarmLife.open('swap')")
    assert p.evaluate("!modal.open && !FarmLife.household && !FarmSwap.entry()")
    assert not h.value("familySwap") and not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        h = Howse(browser, 16)
        kitchen(h)
        journeys(h)
        festival(h)
        browser.close()
    print("Family swap meet passed.")
