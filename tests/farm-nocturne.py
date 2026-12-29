"""The night walk, its two sides, the late idea and the living house."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

family = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = family["Howse"], family["day"]
streets = ["frame", "glass", "scale", "patch", "road", "breath"]


def has(h, name):
    return bool(h.page.locator(f'[data-choice="{name}"]').count())


def help_until(h, target, *buttons):
    for _ in range(14):
        if has(h, target):
            return
        h.pick(*buttons)
    raise AssertionError((target, h.errors, h.page.locator("#modal").inner_text()))


def pillow(browser):
    h = Howse(browser, 21, 30, calendar_day=3)
    p = h.page
    p.clock.run_for(300)
    h.walk("king", "bed", "bed")
    h.walk("ramya", "person")
    h.pick("talk", "answer", "again", "answer")
    sentence = h.value("unfinished.ramya")
    assert sentence
    h.pick("nocturne", "walk")
    assert day.data(p)["area"] == "nocturne-glass"
    h.click("#farm-clock")
    h.click("#life-drawer")
    h.pick("here", "step1", "present")
    assert h.value("unfinished.ramya") == sentence
    assert h.value("nocturne")["paths"]["glass-ramya"]["keys"] == [1]
    assert day.data(p)["area"] == "rabbit"
    p.close()


def lamp(h):
    p = h.page
    h.walk("kitchen")
    h.pick("nocturne", "paper", "ideas")
    p.fill('.little-life textarea', "A paper <i>light</i>")
    h.pick("save", "nocturne", "fold0")
    assert not p.locator(".little-life i").count()
    help_until(h, "carry", "hint", "assist")
    h.pick("carry", "walk")
    assert "A paper" not in str(h.value("nocturne"))
    assert day.data(p)["area"] == "nocturne-landing"
    h.walk("roof-note")
    assert has(h, "stairs")
    p.evaluate("closeModal()")
    h.walk("roof", "look", "nocturne-eaves")
    h.walk("roof", "look", "nocturne-landing")
    h.walk("frame", "portal", "nocturne-frame")


def feet(h):
    p = h.page
    for i in (0, 1, 2):
        p.evaluate("i=>FarmGame.walkTo({id:'step'+i,kind:'look'})", i)
        for _ in range(32):
            p.clock.run_for(350)
            saved = h.value("nocturne")
            if i in saved.get("paths", {}).get("frame-mei", {}).get("keys", []):
                break
        else:
            raise AssertionError((i, day.data(p)["near"], h.errors))
    walk = h.value("nocturne")["paths"]["frame-mei"]
    assert sorted(walk["keys"]) == [0, 1, 2] and 3 < len(walk["pts"]) <= 73
    h.walk("work")
    assert has(h, "clip")


def workshop(h, k, role):
    if k == "frame":
        help_until(h, "finish", "assist", "clip")
    elif k == "glass":
        help_until(h, "finish", "hint", "assist")
    elif k == "scale":
        if role == "mei":
            h.pick("test", "assist", "test", "assist", "test", "assist", "test")
        else:
            h.pick("line3")
    elif k == "patch":
        for _ in range(8):
            if not has(h, "hint"):
                break
            h.pick("hint", "assist")
        h.pick("send")
    elif k == "road":
        if role == "mei":
            h.pick("turn2", "turn0", "turn1", "turn0", "turn2")
        else:
            h.pick("assist", "run")
    elif k == "breath":
        help_until(h, "finish", "assist")
    h.pick("finish", "answer1" if role == "mei" else "answer0")


def sides(h):
    p = h.page
    for role in ("mei", "ramya"):
        for k in streets:
            if (k, role) != ("frame", "mei"):
                h.pick("book", role, k, "step2", "step0", "step1", "play")
            workshop(h, k, role)
            h.pick("see")
            if role == "mei":
                h.pick("talk", "join", "visit", "teach")
                box = p.locator(".nc-touch").bounding_box()
                p.touchscreen.tap(box["x"] + box["width"]*.2, box["y"] + box["height"]*.50)
                p.clock.run_for(150)
                h.pick("note1", "note2", "undo", "note0", "save", "reply")
            else:
                h.pick("duet", "ramya", "other", "flip")
    state = h.value("nocturne")
    assert len(state["found"]) == 12
    assert len(state["woven"]) == len(state["songs"]) == 6
    assert state["songs"]["glass-mei"] == [0, 1, 0]
    assert p.evaluate("FarmNocturne.messages(FarmLife.today()).length") == 3
    assert p.evaluate("FarmNocturne.plan('mei',{minutes:785},2).shimmer") == "breath"
    assert p.evaluate("!FarmNocturne.plan('mei',{breakfast:true},2)")


def benches(h):
    p = h.page
    h.pick("book", "mei", "frame", "between", "listen", "now", "walk")
    assert day.data(p)["area"] == "nocturne-road"
    h.walk("bench")
    h.pick("play", "right", "right", "right", "stay", "toy")
    h.pick("book", "ramya", "breath", "between", "morning")
    assert p.evaluate("FarmNocturne.hello('ramya')[0]") == "What you were going to ask me"
    h.pick("play", "assist", "read", "toy")
    h.pick("book", "mei", "scale", "between", "listen", "now", "play")
    h.pick("bag0", "bag2", "bread")
    visits = h.value("nocturne")["visits"]
    assert visits["parked"]["station"] == "95.3"
    assert visits["booklight"]["beam"] == [5, 1]
    assert visits["bags"]["reply"] == 2


def movie(h):
    p = h.page
    h.pick("book", "eaves", "stairs")
    assert day.data(p)["area"] == "nocturne-eaves"
    h.walk("work")
    h.pick("arrange", "scene3", "scene3", "scene0", "scene4", "scene2", "scene1", "scene5")
    h.pick("run", "next", "prev", *(["next"]*6), "hall", "extra")
    help_until(h, "finish", "assist")
    h.pick("finish", "open", "return")
    assert day.data(p)["area"] == "rabbit"
    state = h.value("nocturne")
    assert state["window"] == "open" and state["film"]["parts"]["patch"] == "ramya"
    ids = [t["id"] for t in day.data(p)["targets"]]
    for k in streets:
        key = "nocturne-object-" + k
        assert ids.count(key) == 1
        h.walk(key)
        h.pick("speed")
        h.close()
    h.walk("nocturne-projector")
    h.pick("move", "bedroom", "return")
    assert h.value("nocturne")["film"]["where"] == "bedroom"
    h.walk("nocturne-projector")
    h.pick("move", "away")
    assert "nocturne-projector" not in [t["id"] for t in day.data(p)["targets"]]
    h.close()
    p.evaluate("FarmLife.open('era',28)")
    if p.evaluate("modal.open"):
        h.close()
    h.walk("nocturne-object-frame")
    h.pick("lulu")
    assert "age 3" in p.locator(".little-life").inner_text()
    h.pick("present")
    assert day.data(p)["yearAge"] == 3
    # Simulate restoring a shelf without the attached sheet.
    p.evaluate("()=>{FarmLife.set('thoughts',[]);FarmLife.open('nocturne-light')}")
    assert not has(h, "fold0") and not has(h, "down")
    h.close()
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(250)
    p.evaluate("FarmLife.open('nocturne')")
    assert p.evaluate("!modal.open&&!FarmLife.household&&!FarmNocturne.entry()")
    assert not h.value("nocturne") and not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        pillow(browser)
        house = Howse(browser, 14, 10)
        house.page.emulate_media(reduced_motion="reduce")
        lamp(house)
        feet(house)
        sides(house)
        benches(house)
        movie(house)
        browser.close()
    print("Night walk passed.")
