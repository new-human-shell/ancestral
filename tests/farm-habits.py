"""A cardboard room, two ends of a toy telephone and a very numb arm."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location("day", Path(__file__).with_name("farm-day.py"))
day = importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)


class Howse:
    def __init__(self, browser, hour, minute=0):
        p, self.errors = day.household(browser, hour, minute)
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
        day.click(p, selector)
        assert not self.errors, (selector, self.errors)
        assert p.evaluate("!modal.open||modal.scrollWidth<=modal.clientWidth+1"), selector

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
    h.click("#farm-clock")
    h.click("#life-years")
    h.pick("age28")
    if p.evaluate("modal.open"):
        h.close()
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
    if p.evaluate("modal.open"):
        h.close()
    h.walk("stairs", "portal", "upstairs")
    h.walk("toy")
    h.pick("inspect", "bells", "bell1", "bell2", "bell2", "bell2")
    assert h.value("rangLater")
    h.pick("three", "stay")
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


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--no-sandbox"])
        the_box(b)
        telephone(b)
        everybody(b)
        b.close()
        print("PASS an afternoon in the box, eight monitor moments, the bells and a careful escape")
