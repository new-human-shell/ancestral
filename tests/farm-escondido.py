"""One house, a much larger table, four moving labels."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

house = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse = house["Howse"]
day = house["day"]


def watch(h, goal="modal", seconds=35):
    p = h.page
    for _ in range(seconds*2):
        p.clock.run_for(500)
        assert not h.errors, h.errors
        if p.evaluate("modal.open ? 'modal' : FarmGame.inspect().area") == goal:
            return
    data = day.data(p)
    raise AssertionError((goal, data["player"], data["area"], data["near"], h.errors))


def west(browser):
    h = Howse(browser, 18)
    p = h.page
    p.evaluate("FarmLife.open('escondido')")
    watch(h, "escondido")
    h.walk("inner-door", "portal", "escondido-house")
    assert {"past:west-mei", "past:west-jason", "past:west-luna"} <= set(day.actors(p))
    return h


def rooms(browser):
    h = west(browser)
    p = h.page
    h.walk("plan")
    h.pick("room0")
    watch(h)
    for i, turns in enumerate((1, 2, 3, 1)):
        if i:
            h.pick("next")
            watch(h)
        h.pick("step3", "step4", "reset", "corner", *(["step2"]*turns), "put")
        h.pick("item"+str((i+1)%4), "item"+str(i))
        assert h.value("westRooms")["sent"][str(i)]
    h.pick("photo", "texas", "home0")
    watch(h)
    h.pick("labels", "home1")
    watch(h)
    h.pick("labels", "home2")
    watch(h, "upstairs")
    h.walk("west-tag-2")
    h.pick("labels", "home3")
    watch(h)
    h.pick("end", "future")
    watch(h)
    assert day.data(p)["yearAge"] == 28
    assert "armchair" in p.locator("#modal").inner_text()
    assert h.value("westRooms")["older"]["3"]
    h.pick("present")
    assert "west-room" in h.value("discoveries")
    assert day.data(p)["yearAge"] == 3
    p.close()


def floor(browser):
    h = west(browser)
    p = h.page
    h.walk("under", "portal", "escondido-low")
    assert not day.actors(p)
    h.walk("orange-slice")
    h.pick("wedge1", "wedge0", "wedge2", "wedge5", "map", "sense1")
    watch(h)
    h.pick("turn", "o", "smile", "map", "sense2")
    watch(h)
    h.pick("tin0", "tin2", "put", "map", "sense3")
    watch(h)
    h.pick("patch2", "patch0", "patch3", "patch1", "arch")
    watch(h)
    h.pick("keep2", "big")
    watch(h, "escondido-house")
    assert h.value("westRooms")["lowBook"]["i"] == 2
    h.walk("past:west-luna", "person")
    assert "ribbon" in p.locator("#modal").inner_text()
    h.pick("present")
    assert day.data(p)["yearAge"] == 3
    p.close()


def fragments(browser):
    h = west(browser)
    p = h.page
    h.walk("keyboard")
    h.pick("cable", "paper", "stay")
    h.walk("label")
    h.pick("lift", "box")
    watch(h)
    assert "holes" in p.locator("#modal").inner_text()
    assert {"mail-label", "old-keyboard"} <= set(h.value("traces2017"))
    h.close()
    h.walk("branch")
    h.pick("pick", "bench", "photo")
    assert h.value("westRooms")["picked"]
    h.close()
    h.walk("exit", "portal", "escondido")
    h.walk("exit", "portal", "elsewhen")
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
        rooms(b)
        print("PASS whole house, four reconstructed pieces and their destinations across years", flush=True)
        floor(b)
        print("PASS a different scale, each corner, a memory and a way home", flush=True)
        fragments(b)
        print("PASS old computer, forwarding label, fruit and walk back through the photograph")
        b.close()
