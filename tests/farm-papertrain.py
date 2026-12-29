"""Pip, Daisy, Miko and a working railway, on a small touch screen."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

family = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = family["Howse"], family["day"]


def tap(h, *codes):
    p = h.page
    for code in codes:
        box = p.locator(".pt-grid").bounding_box()
        x, y = 19+(ord(code[0])-65+.5)*24, 19+(int(code[1])-.5)*24
        p.touchscreen.tap(box["x"]+box["width"]*x/218,box["y"]+box["height"]*y/170)
        p.clock.run_for(100)
        assert not h.errors, h.errors[:2]


def begin(h):
    h.page.evaluate("FarmLife.open('little-preschool')")
    h.pick("papertrain")


def first_train(browser):
    h = Howse(browser, 16)
    p = h.page
    begin(h)
    h.pick("start", "hint")
    assert "C4" in p.locator(".pt-progress").inner_text()
    tap(h, "C4","D4")
    assert "chair" in p.locator(".pt-progress").inner_text()
    h.pick("beat")
    assert "run out" in p.locator(".pt-progress").inner_text()
    h.pick("edit")
    h.close()
    begin(h)
    h.pick("start")
    assert h.value("papertrain")["routes"]["yard"]["path"] == [25,26]
    p.locator(".pt-grid").focus()
    p.keyboard.press("ArrowUp")
    tap(h, "G3")
    h.pick("go","pause","beat","pause")
    p.clock.run_for(3600)
    h.pick("arrive","parcel1","follow")
    assert "wooden bead" in p.locator(".pt-brief").inner_text()
    h.pick("home","lines","line-cross","go")
    p.clock.run_for(1800)
    assert "same time" in p.locator(".pt-progress").inner_text()
    assert not h.value("papertrain")["ran"].get("cross")
    h.pick("edit","delay","delay","go")
    p.clock.run_for(4800)
    h.pick("arrive","parcel0","years","years","age28")
    h.travel(28)
    begin(h)
    h.pick("station")
    assert day.data(p)["yearAge"] == 28
    assert "timetable" in p.locator("#modal").inner_text()
    h.pick("present")
    assert "time travel home" in p.locator("#modal").inner_text()
    h.close()
    h.travel(3)
    assert day.data(p)["yearAge"] == 3
    assert h.value("papertrain")["ages"]["cross"] == [3,28]
    assert not h.errors, h.errors
    p.close()


def last_train(browser):
    h = Howse(browser, 9)
    p = h.page
    p.emulate_media(reduced_motion="reduce")
    begin(h)
    h.pick("platform","next","next")
    assert "Luna isn’t in this picture" in p.locator("#modal").inner_text()
    h.pick("home")
    routes = {
        "yard":"C4 C3 G3",
        "long":"C5 C3 D3 D1 F1 F2 H2 H5",
        "drums":"B4 A4 A2 D2 D3 F3 F1 G1 G2 H2 H4",
        "bridge":"C2 C4 F4 F1 H1 H3",
        "points":"D4 F2",
        "wheel":"E4 E4 E3 C3",
        "cross":"D1 D1",
        "lantern":"C5 E5 E5 E1 E1",
    }
    for i,(key,path) in enumerate(routes.items()):
        h.pick("lines","line-"+key)
        if key == "long":
            tap(h,"D5","E5")
            assert "neck" in p.locator(".pt-progress").inner_text()
            h.pick("clear")
        tap(h,*path.split())
        h.pick("go","arrive","parcel"+str(i%2))
        if key != "lantern":
            h.pick("home")
    q = h.value("papertrain")
    assert q["ran"] == {k:3 for k in routes} and len(q["parcels"]) == 8
    h.pick("new","next","next","fold","paint")
    tap(h,"B6","B4","E4","E1")
    h.pick("go","arrive")
    p.locator(".pt-input").fill("The long way <round>")
    h.pick("title","parcel1","years","years","age15")
    h.travel(15)
    begin(h)
    h.pick("station")
    assert "If lost" in p.locator("#modal").inner_text()
    h.pick("run")
    assert "The long way <round>" == p.locator("#modal-title").inner_text()
    h.pick("present")
    assert "time travel home" in p.locator("#modal").inner_text()
    h.close()
    h.travel(3)
    assert day.data(p)["yearAge"] == 3
    assert h.value("papertrain")["title"] == "The long way <round>"
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(280)
    p.evaluate("FarmLife.open('papertrain')")
    assert p.evaluate("!modal.open && !FarmLife.household && !FarmPaperTrain.entry()")
    assert not h.value("papertrain")
    assert not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox"])
        last_train(browser)
        first_train(browser)
        browser.close()
    print("One finger taller passed.")
