"""Dawn Chorus from the kitchen, with touch controls and the walking engine."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

family = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = family["Howse"], family["day"]


def whistle(browser):
    h = Howse(browser, 6, 45)
    p = h.page
    state = lambda: h.value("dawnwatch")
    h.walk("kitchen")
    h.pick("dawn", "bird", "dawnwatch", "start")
    assert day.data(p)["area"] == "dawn-porch"
    h.walk("glass")
    h.pick("comma")
    assert p.locator("[data-choice=print]").is_disabled()
    # Tap the red bird, which is one notch left of center. Refocus independently.
    box = p.locator(".dawn-touch").bounding_box()
    p.touchscreen.tap(box["x"] + box["width"]*75/188, box["y"] + box["height"]*54/114)
    p.clock.run_for(140)
    assert "nearer" in p.locator(".dawn-hint").inner_text()
    h.pick("near", "print", "caption", "caption1")
    assert state()["prints"]["comma"]["caption"] == 1
    h.pick("call", "key0")
    assert "Another try" in p.locator(".dawn-hint").inner_text()
    h.pick(*["key" + i for i in "1313210"])
    assert state()["answered"]
    h.pick("book", "company", "with-ramya", "share", "ask", "close", "linger", "company",
           "with-luna", "together")
    assert state()["held"]["ramya"]
    assert any(a["id"] == "past:dawn-luna" for a in day.data(p)["actors"])
    h.walk("wood", "portal", "dawn-wood")
    h.walk("bridge", "portal", "dawn-bridge")
    h.click("#farm-telephone")
    h.pick("light", "phase1", "fog", "book", "to-hill")
    h.walk("table")
    h.pick("later")
    assert p.locator("[data-choice=mark]").is_disabled()
    h.pick("sun", "mark", "to-reed")
    h.walk("table")
    h.pick("path0", "path2", "path0", "path1")
    assert state()["track"] and state()["sun"]
    h.pick("to-porch")
    h.click("#farm-telephone")
    for season in (0, 1):
        h.pick("light", "season" + str(season), "book", "glass", "comma", "left", "near", "print", "book")
    assert len(state()["seasons"]) == 3 and state()["marked"]
    h.pick("dawn-sill", "answer", "draw", "notes", "present")
    assert day.data(p)["area"] == "rabbit"
    assert state()["mark"] == "notes" and state()["reunion"]
    assert p.evaluate("FarmDawn.messages(FarmLife.today()).some(m=>m.id==='reunion')")
    h.walk("kitchen")
    h.pick("dawn-sill", "answer", "close", "present")
    p.evaluate("FarmLife.open('era',28)")
    h.close()
    p.evaluate("FarmLife.open('dawnwatch')")
    h.pick("dawn-sill", "answer")
    assert "tiptoe" in p.locator("#modal").inner_text()
    h.pick("present")
    assert day.data(p)["yearAge"] == 3
    assert not h.errors, h.errors
    p.close()


def chorus(browser):
    h = Howse(browser, 16)
    p = h.page
    p.emulate_media(reduced_motion="reduce")
    p.evaluate("FarmLife.open('dawnwatch')")
    h.pick("guide", "light", "phase5", "season2", "rain", "book")
    everywhere = {
        "porch": (("comma", "left near"), ("wren", "right right down")),
        "wood": (("jay", "left left up far"), ("tap", "right right right")),
        "bridge": (("king", "right right up near"), ("duck", "left down far")),
        "reed": (("heron", "right right right far"), ("frog", "left left down near")),
        "hide": (("swallow", "right up"), ("firefly", "left down down near")),
        "hill": (("hawk", "right right up far"), ("owl", "left left")),
        "orchard": (("finch", "left left up far"), ("bee", "right right right down near"))
    }
    for place, pair in everywhere.items():
        h.pick("to-" + place)
        h.click("#farm-telephone")
        for name, actions in pair:
            h.pick("glass", name, *actions.split(), "print", "book")
        if place in ("porch", "wood", "bridge", "orchard"):
            h.close()
            h.walk("table")
            h.pick("try0", "try1", "try2", "book")
    assert len(h.value("dawnwatch")["tried"]) == 4
    assert len(h.value("dawnwatch")["prints"]) == 14
    assert day.data(p)["time"]["minutes"] // 60 == 16
    h.pick("album", "to-hide")
    h.walk("table")
    h.pick("next", "chorus", "window", "present")
    assert h.value("dawnwatch")["chorus"]
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(300)
    p.evaluate("FarmLife.open('dawnwatch')")
    assert p.evaluate("!modal.open && !FarmLife.household && !FarmDawn.entry()")
    assert not h.value("dawnwatch")
    assert not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        whistle(browser)
        chorus(browser)
        browser.close()
    print("Dawn Chorus passed.")
