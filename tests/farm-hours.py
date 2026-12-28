"""Two Mornings on a small touch screen. The real profile and key never change."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

house = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = house["Howse"], house["day"]


def local_guide(h):
    h.click("#farm-clock")
    h.click("#life-drawer")


def visit(h, place):
    p = h.page
    if p.evaluate("modal.open"):
        h.close()
    local_guide(h)
    h.pick("map", "go-"+place)
    p.clock.run_for(300)
    assert day.data(p)["area"] == "hours-"+place


def check(h, place, viewpoint):
    s = day.data(h.page)
    assert s["area"] == place, (s["area"], place)
    assert s["viewpoint"] == viewpoint, (s["viewpoint"], viewpoint)
    assert h.page.evaluate("FarmLife.role==='jason' && state.profile.name==='Jason' && !FarmKeys.held()")


def week(browser):
    h = Howse(browser, 18)
    p = h.page
    h.walk("kitchen")
    h.pick("two-mornings", "ramya", "home")
    check(h, "hours-home", "ramya")
    h.walk("coats")
    h.pick("wear1")
    assert p.evaluate("FarmYears.player(state.profile,'hours-home').id") == "hours:ramya:1"
    h.walk("exit", "portal", "hours-town")
    h.walk("panera", "portal", "hours-panera")
    h.walk("past:hours-bea", "person")
    h.pick("seat")
    h.close()
    h.walk("bread")
    h.pick("take", "next")
    h.walk("margins")
    h.pick("up", "up", "col1", "down", "down", "down", "col2", "up", "up", "read", "film")
    h.pick("next", "next", "next", "hold", "again", "margin", "caption2", "next")
    check(h, "hours-home", "ramya")
    h.walk("kettle")
    h.pick("note", "note0", "switch", "home")
    check(h, "hours-home", "mei")

    local_guide(h)
    h.pick("inbox")
    assert "mitten" in p.locator("#modal").inner_text()
    h.pick("next")
    h.walk("bus")
    h.pick("low", "low", "high", "record", "next")
    h.walk("coffee")
    h.pick("low", "high", "high", "high", "record", "next")
    h.walk("listen")
    h.pick("test", "picture", "test", "compare", "next")
    h.walk("poster")
    h.pick("call1", "next")
    h.walk("kettle")
    h.pick("note", "note0", "switch", "home")
    check(h, "hours-home", "ramya")

    visit(h, "heb")
    h.walk("groceries")
    h.pick("item1", "item0", "item3", "take", "next")
    h.walk("machine")
    h.pick("bunny", "sync")
    # Paper tape holds row zero. Mei's request delays lines one and two.
    h.pick("row1", "early", "early", "row2", "late", "late", "late", "late", "ok", "cut2", "next")
    assert h.value("duetHours")["ramya"]["patched"] == [1, 5, 8]
    h.walk("kettle")
    h.pick("note", "note0", "switch", "home")
    visit(h, "sound")
    h.walk("duet")
    h.pick("tone0", "flip", "play", "keep", "private", "next")
    assert h.value("duetHours")["mei"]["tune"] == [1, 4, 1, 2, 0, None, 0, 3]
    h.walk("kettle")
    h.pick("note", "note1", "next", "next")
    check(h, "hours-garden", "mei")
    h.walk("screen")
    h.pick("light", "light", "light", "light", "show", "private", "play")
    p.clock.run_for(1200)
    assert "Wait a second!" in p.locator("#modal").inner_text()
    p.clock.run_for(6800)
    h.pick("audience", "tin", "days", "ramya", "resume")
    check(h, "hours-garden", "ramya")
    h.walk("screen")
    assert "Bea left a sweater" in p.locator("#modal").inner_text()
    h.pick("public", "tin", "watch")
    p.clock.run_for(1200)
    assert "The bus slows down" in p.locator("#modal").inner_text()
    h.pick("read", "toggle", "rewind", "tin", "after", *(["turn"] * 6), "present")
    check(h, "rabbit", "jason")
    marks = h.value("discoveries")
    assert all(key in marks for key in ("hours-keys", "hours-two", "hours-gloves"))
    h.travel(28)
    h.walk("kitchen")
    h.pick("two-mornings", "after", *(["turn"] * 6))
    assert "I thought the keys were mine" in p.locator("#modal").inner_text()
    h.pick("present")
    # Leaving a real time jump requires the terminal, unlike leaving the story.
    assert "time travel home" in p.locator("#modal").inner_text()
    check(h, "rabbit", "luna")
    h.close()
    h.travel(3)
    check(h, "rabbit", "jason")
    assert not h.errors, h.errors
    p.close()


def solo(browser):
    h = Howse(browser, 10)
    p = h.page
    h.walk("kitchen")
    h.pick("two-mornings", "mei", "home")
    visit(h, "ihop")
    h.walk("booth")
    h.pick("rest1")
    h.close()
    h.walk("order")
    h.pick("low", "high", "record", "next")
    h.walk("bus")
    h.pick("listen", "low", "low", "high", "record", "next")
    h.walk("poster")
    h.pick("call2", "next")
    h.walk("kettle")
    h.pick("note", "note1", "pause")
    local_guide(h)
    h.pick("present")
    check(h, "rabbit", "jason")
    h.walk("kitchen")
    h.pick("two-mornings", "mei", "resume")
    check(h, "hours-sound", "mei")
    h.walk("duet")
    h.pick("keep", "cup", "next")
    h.walk("kettle")
    h.pick("note", "note1", "next", "next")
    h.walk("screen")
    h.pick("public", "tin", "mei-after")
    assert "cat behind the cat" in p.locator("#modal").inner_text()
    assert "给你！" in h.value("words")
    assert not h.value("duetHours").get("ramya")
    h.pick("present")
    check(h, "rabbit", "jason")
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(300)
    p.evaluate("FarmLife.open('two-mornings')")
    assert p.evaluate("!modal.open && !FarmLife.household && !FarmHours.view('hours-home')")
    assert not h.value("duetHours")
    assert not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        solo(browser)
        week(browser)
        browser.close()
    print("Two Mornings passed.")
