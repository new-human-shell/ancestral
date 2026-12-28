"""The Long Receiver, played with a touch screen, Y, and the regular walking engine."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

family = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = family["Howse"], family["day"]


def arrive(page):
    for _ in range(36):
        if page.evaluate("modal.open"):
            return
        page.clock.run_for(500)
    raise AssertionError(day.data(page)["player"])


def both_ends(browser):
    h = Howse(browser, 19)
    p = h.page
    state = lambda: h.value("longReceiver")

    h.walk("stairs", "portal", "upstairs")
    h.walk("toy")
    assert not p.locator('[data-choice="cord"]').count()
    h.pick("ring", "ring", "ring", "cord", "follow")
    assert day.data(p)["area"] == "cord-office"
    assert state()["phrase"] == [3, 2, 0, 2]
    h.walk("stairs")
    h.pick("go-moon")
    h.walk("west")
    h.pick("up", "next")
    arrive(p)
    h.pick("down", "next")
    arrive(p)
    h.pick("ring", "keys", "go-cup")
    assert state()["tides"] == [0, 2]
    h.walk("bend")
    h.pick("spoon0", "spoon3", "spoon4", "spoon5", "ring", "keys", "go-cat")
    h.walk("chimney")
    h.pick("step", "step", "step", "chimney0")
    assert not state().get("roofRound")
    h.pick("step", "step", "step", "chimney2", "again")
    h.pick("step", "step", "step", "step", "chimney1", "keys", "go-house")
    h.walk("front")
    h.pick("lamp1", "lamp3", "ring", "dial")
    assert state()["marks"] == [0, 1, 2, 3]
    h.pick("tone1", "tone1", "tone2", "tone3")
    assert not state().get("dialed")
    h.pick("tone3", "tone2", "tone0", "tone2", "join")
    assert day.data(p)["area"] == "cord-stairs"

    h.walk("grip0")
    h.pick("hold")
    assert state()["folded"] and state()["held"] == 0
    h.walk("grip1")
    h.pick("cross")
    arrive(p)
    h.pick("together", "stay")
    assert not state()["folded"] and state()["held"] is None
    h.walk("grip1")
    h.pick("hold")
    h.walk("grip5")
    h.pick("together", "stay")
    h.walk("grip3")
    h.pick("hold")
    h.walk("grip2")
    h.pick("together", "stay")
    assert state()["paired"] and state()["grips"] == [0, 1, 3]
    h.walk("far", "portal", "cord-far")
    h.walk("end")
    h.pick("room", "listen", "handset", "go-paper")
    assert state()["answered"] == "room"

    # Both optional trails can be solved after the last stair.
    h.walk("glass")
    h.pick("look", "look", "scrap0", "scrap2", "stay")
    h.walk("glass")
    h.pick("scrap1", "scrap3", "scrap2", "scrap5", "scrap3", "scrap5", "turn", "go-field")
    h.walk("bar")
    h.pick("clap", "undo", "hint", "clap", "whistle", "whistle", "whistle", "catch")
    h.pick("ledger", "fifth", "present")
    assert all(state()[k] for k in ["wire", "ink", "fifth"])
    assert day.data(p)["area"] == "rabbit"

    h.click("#farm-clock")
    h.click("#life-years")
    h.pick("clocks", "marks")
    h.pick("age28")
    if p.evaluate("modal.open"):
        h.close()
    h.walk("stairs", "portal", "upstairs")
    h.walk("toy")
    h.pick("inspect", "cord", "end")
    h.walk("end")
    h.pick("minute", "present")
    assert day.data(p)["area"] == "rabbit" and day.data(p)["yearAge"] == 3
    assert state()["later"] == "minute" and state()["answered"] == "room"
    h.walk("stairs", "portal", "upstairs")
    h.walk("toy")
    h.pick("echo")
    assert "drawing being held up" in p.locator("#modal").inner_text()
    h.pick("present")
    assert {"receiver-start", "receiver-gap", "receiver-later"} <= set(h.value("discoveries"))
    assert not h.errors, h.errors
    p.close()


def second_household(browser):
    h = Howse(browser, 19)
    p = h.page
    p.emulate_media(reduced_motion="reduce")
    p.evaluate("""FarmLife.merge({drawings:[{cells:'1240'.repeat(384),caption:'Outside'}],
                                    words:['test word']})""")
    h.walk("stairs", "portal", "upstairs")
    h.walk("toy")
    h.pick("ring", "bells", "bell1", "bell3", "bell0", "bell0", "leave-tune")
    h.close()
    h.walk("toy")
    h.pick("ring", "bells", "bell3", "bell2", "bell0", "bell2", "cord", "follow")
    q = h.value("longReceiver")
    assert (q["word"], q["phrase"], q["cells"]) == ("test word", [1, 3, 0, 0], "1240"*384)
    h.click("#farm-telephone")
    h.pick("paper-lead", "change")
    assert h.value("longReceiver")["folded"]
    h.click("#farm-telephone")
    h.pick("go-paper")
    h.walk("rack")
    assert "Outside" in p.locator("#modal").inner_text()
    h.pick("go-house")
    h.walk("front")
    h.pick("lamp2", "lamp4", "ring", "keys", "go-cat")
    assert h.value("longReceiver")["marks"] == [3]
    h.walk("chimney")
    assert not p.locator('[data-choice="run"]').count()
    h.pick("step", "step", "step", "chimney2", "present")
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(250)
    p.evaluate("FarmLife.open('long-receiver')")
    assert p.evaluate("!FarmLife.household && !modal.open && !FarmCord.entry() && !FarmCord.echo()")
    assert not h.value("longReceiver")
    assert not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        second_household(browser)
        both_ends(browser)
        browser.close()
    print("The Long Receiver passed.")
