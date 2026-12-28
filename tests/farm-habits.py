"""A cardboard room, two ends of a toy telephone and a very numb arm."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

spec = importlib.util.spec_from_file_location("day", Path(__file__).with_name("farm-day.py"))
day = importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)


def travel(page, age, click):
    """Follow a ticket or the clock to the work table, then type in Terminal."""
    if page.locator('[data-choice=outlet]').count():
        assert f"time travel luna {age}" in page.locator('#modal').inner_text()
        click('[data-choice=outlet]')
    else:
        if page.evaluate("modal.open"):
            click("#modal .close")
        click("#farm-clock")
        click("#life-outlet")
    for _ in range(45):
        if page.evaluate("FarmVoid.plugged()"):
            break
        page.clock.run_for(300)
    assert page.evaluate("FarmVoid.plugged()"), day.data(page)["area"]
    click("#farm-action")
    click("[data-laptop-tab=tty]")
    assert not page.evaluate("FarmTTY.root()")
    for command in ("su", f"time travel luna {age}"):
        page.locator("#tty-input").fill(command)
        page.keyboard.press("Enter")
        page.clock.run_for(120)
        if command == "su":
            assert page.evaluate("FarmTTY.root()")
    assert day.data(page)["yearAge"] == age
    assert not page.locator("#tty-input").count()
    if page.evaluate("modal.open"):
        click("#modal .close")


class Howse:
    def __init__(self, browser, hour, minute=0, *, calendar_day=None):
        p, self.errors = day.household(browser, hour, minute, day=calendar_day)
        self.page = p
        p.set_default_timeout(2500)
        p.set_viewport_size({"width": 340, "height": 690})
        p.clock.run_for(150)
        day.walk(p, "door", "home", "rabbit")

    def value(self, key):
        return self.page.evaluate("key => FarmLife.get(key)", key)

    def click(self, selector):
        p = self.page
        assert p.locator(selector).count() == 1, (selector, p.locator("#modal").inner_text(), self.errors)
        reveal(p, p.locator(selector))
        day.click(p, selector)
        assert not self.errors, (selector, self.errors)
        assert p.evaluate("!modal.open||modal.scrollWidth<=modal.clientWidth+1"), selector

    def drawer(self, app):
        self.click("#farm-clock")
        self.click("#life-drawer")
        self.click(f'button[data-app="{app}"]')

    def travel(self, age):
        travel(self.page, age, self.click)
        assert not self.errors, self.errors

    def pick(self, *options):
        for name in options:
            self.click(f'[data-choice="{name}"]')

    def close(self):
        self.click("#modal .close")

    def walk(self, name, kind="look", goal="modal"):
        day.walk(self.page, kind, name, goal, 30000)
        assert not self.errors, (name, self.errors)

    def tap_at(self, x, y):
        p = self.page
        camera = day.data(p)["camera"]
        box = p.locator("#farm-canvas").bounding_box()
        u, v = (x-camera["x"])/camera["w"], (y-camera["y"])/camera["h"]
        assert 0 < u < 1 and 0 < v < 1, (x, y, camera)
        p.touchscreen.tap(box["x"] + u*box["width"], box["y"] + v*box["height"])
        p.clock.run_for(2800)
        assert not self.errors, self.errors


def the_box(browser):
    h = Howse(browser, 18)
    p = h.page
    h.walk("papers")
    h.pick("plans", "bring-parcel", "take", "carry-home")
    p.clock.run_for(1800)
    h.pick("put", "bring-quilt", "take", "lay", "bring-laundry", "take", "lay")
    assert h.value("objects")["laundry"] == "the rug in the library"
    h.pick("outside", "in", "iris", "right", "trace")
    h.pick("left", "left", "down", "distance", "trace")
    h.pick("right", "up", "distance", "distance", "trace")
    assert h.value("thirdWindow")
    h.pick("trace")
    assert len(h.value("windowMarks")) == 1
    h.close()
    h.tap_at(289, 261)
    assert p.locator("[data-choice=reverse]").count(), p.locator("#modal").inner_text()
    h.close()
    h.travel(28)
    h.walk("papers")
    h.pick("plans", "stitch")
    assert "window-back" in h.value("discoveries")
    p.close()


def telephone(browser):
    h = Howse(browser, 21, 30)
    p = h.page
    h.walk("baby-monitor")
    assert p.locator(".night-readout strong").inner_text() == "Asleep"
    states = set()
    for i in range(8):
        if i:
            h.click("[data-listen]")
        p.clock.run_for(2550)
        states.add(p.locator(".night-readout strong").inner_text())
    assert {"Under the covers", "Facing Teddy", "Practicing", "Calling out"} <= states, states
    h.click("[data-tune]")
    h.pick("bell1", "bell2", "bell2", "bell2", "leave-tune")
    assert h.value("ringFromThree") == [1, 2, 2, 2]
    h.pick("forward")
    h.travel(28)
    h.walk("stairs", "portal", "upstairs")
    h.walk("toy")
    h.pick("inspect", "bells", "bell1", "bell2", "bell2", "bell2")
    assert h.value("rangLater")
    h.pick("three")
    h.travel(3)
    h.walk("stairs", "portal", "upstairs")
    h.walk("toy")
    h.pick("ring")
    assert "I’m here" in p.locator("#modal").inner_text()
    p.close()


def everybody(browser):
    h = Howse(browser, 21, 30)
    p = h.page
    p.evaluate("()=>{FarmLife.set('storyFamily',true);FarmGame.refresh({houses:Homestead.layout()})}")
    assert "story:solomon" in day.actors(p)
    h.walk("king", "bed", "bed")
    h.click("#farm-lights-out")
    h.click("#farm-action")
    h.pick("arm", "paw", "fold", "pillow", "arm")
    assert h.value("quiltShift")["free"]
    h.pick("doze")
    assert day.data(p)["asleep"]
    h.click("#farm-action")
    h.pick("tiptoe")
    assert not day.data(p)["asleep"] and day.data(p)["sitting"] is None
    assert all(day.actors(p)[k]["asleep"] for k in ("mei", "ramya"))
    p.close()


def family_visit(browser):
    h = Howse(browser, 14, 30)
    p = h.page
    h.walk("safe")
    h.pick("ask", "bye")
    assert "safe" in h.value("discoveries")
    h.walk("doorbell")
    h.pick("answer", "peel", "peel", "write")
    p.fill('.little-life textarea', "For you, with <love>.")
    h.pick("keep")
    assert h.value("inscription")["line"] in p.locator("#modal").inner_text()
    h.close()
    h.walk("couch")
    h.pick("drift", "wait", "wait")
    assert "sofa-nap" in h.value("discoveries")
    h.close()
    h.walk("mei", "person")
    h.pick("hug", "goodbye", "leave")
    h.walk("mei", "person")
    h.pick("borrow", "accept")
    h.click('button[data-app="loom"]')
    h.pick("next", "flip", "walk", "name2", "name0", "next", "name1", "next", "name2", "home")
    assert "wrap-walk" in h.value("discoveries")
    assert {"小猫", "鸭子", "月亮"} <= set(h.value("words"))
    p.close()


def late_night(browser):
    # A pre-holiday Thursday when the remote is under the quilt and Ramya is home.
    h = Howse(browser, 21, 30, calendar_day=3)
    p = h.page
    p.clock.run_for(300)
    h.walk("king", "bed", "bed")
    h.click("#farm-action")
    h.pick("try1", "try0")
    assert "remote" in h.value("discoveries")
    h.click("#farm-tv-off")
    h.walk("ramya", "person")
    h.pick("talk", "answer", "again", "answer", "sleep")
    assert h.value("unfinished.ramya")
    p.evaluate("FarmDay.previewDay('2026-12-04')")
    day.preview(p, 1080)
    h.walk("ramya", "person")
    h.pick("talk")
    assert "morning-answer-ramya" in h.value("discoveries")
    p.close()


def fridge(browser):
    h = Howse(browser, 18)
    p = h.page
    h.walk("fridge")
    h.pick("take-food", "food-1-2", "split", "list")
    p.fill("[aria-label='Add to the shopping list']", "Bread <i>please</i>")
    h.click("[data-add]")
    assert not p.locator(".life-actions i").count()
    h.pick("line-0", "unpack")
    assert h.value("eaten") == []
    h.pick("magnets")
    # SEHWO -> HESWO -> HOSWE -> HOWSE. Both tap and drag.
    box = p.locator(".howse-tap").bounding_box()
    x = lambda n: box["x"] + box["width"]*(22+21*n)/144
    y = box["y"] + box["height"]*.77
    p.mouse.move(x(0), y)
    p.mouse.down()
    p.mouse.move(x(2), y, steps=6)
    p.mouse.up()
    assert h.value("fridgeMagnets") == "HESWO"
    h.pick("letter1", "letter4", "letter2", "letter3")
    assert h.value("fridgeMagnets") == "HOWSE"
    h.pick("letter0", "letter2", "letter1", "letter2")
    assert h.value("fridgeMagnets") == "WHOSE"
    h.pick("turn")
    assert "whose-howse" in h.value("discoveries")
    p.close()


def home_movies(browser):
    h = Howse(browser, 18)
    p = h.page
    h.walk("ramya", "person")
    h.pick("borrow", "accept")
    h.click('button[data-app="thoughts"]')
    h.pick("more", "keep")
    assert h.value("bunnyCount") == 2
    assert p.locator(".pocket-phone .life-pixel").count()
    h.click('button[data-app="music"]')
    h.pick("carve", "clear")
    c = p.locator(".howse-tap")
    box = c.bounding_box()
    p.touchscreen.tap(box["x"]+box["width"]*.35, box["y"]+box["height"]*.42)
    h.pick("shade", "light")
    assert h.value("pumpkin").count("1") == 2
    h.pick("director", "captions", "play")
    p.clock.run_for(4650)
    assert "Scene 2" in p.locator("[data-captions]").inner_text()
    h.pick("play", "next", "next")
    assert "little-pumpkin" in h.value("discoveries")
    h.close()
    h.drawer("family")
    h.pick("shoe")
    assert "consciousness" in p.locator(".life-chat").inner_text()
    p.fill(".life-line input", "Where is the clean sheet?")
    h.click("[data-send]")
    assert h.value("objects")["laundry"] in p.locator(".life-chat").inner_text()
    h.pick("reel")
    h.close()
    h.walk("mei", "person")
    h.pick("borrow", "accept")
    h.click('button[data-app="research"]')
    h.pick("watch", "again", "watch", "again", "switch", "watch", "again", "watch", "again", "watch", "fit")
    assert "bowl-fit" in h.value("discoveries")
    assert "0.50" in p.locator(".howse-matrix").inner_text()
    h.close()
    h.drawer("calendar")
    h.pick("dawn", "pot", "line")
    p.fill(".little-life textarea", "A very <i>early</i> line")
    h.pick("keep", "next", "bird", "next", "next", "next")
    p.clock.run_for(8000)
    assert "dawn" in h.value("discoveries")
    assert not p.locator(".life-paper i").count()
    h.pick("save")
    assert "early" in h.value("memo.jason")
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--no-sandbox"])
        the_box(b)
        telephone(b)
        everybody(b)
        home_movies(b)
        fridge(b)
        family_visit(b)
        late_night(b)
        b.close()
        print("PASS fort, monitor, bells, quilt, movie, field notes, dawn, fridge, visitor, wrap, remote and pillow talk")
