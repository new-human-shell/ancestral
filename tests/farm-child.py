"""The family puts down what they are doing, and a child makes a game of the rest."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

house = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse = house["Howse"]
day = house["day"]


def hugs(browser):
    h = Howse(browser, 18)
    p = h.page
    # Pick an evening before the Wilmington trip with Luna downstairs.
    p.evaluate("FarmDay.previewDay('2026-12-16')")
    p.clock.run_for(850)
    assert "WAMYA!" in p.locator("#farm-game").inner_text()
    p.clock.run_for(7000)
    assert h.value("lastWelcome")["key"] == "ramya"
    assert "homecoming-ramya" in h.value("discoveries")
    p.clock.run_for(4500)
    for role in ("mei", "jason"):
        h.drawer("lab")
        h.pick("greet", "home-"+role)
        p.clock.run_for(12500)
        assert h.value("lastWelcome")["key"] == role, (role, day.actors(p), h.errors)
        assert "homecoming-" + role in h.value("discoveries")
    # Luna can be approached again after the doorway embrace. Their
    # close-up stays on the hug until either the player or Luna lets go.
    h.walk("luna", "person")
    h.pick("hug")
    assert "Daddy & Luna" in p.locator("#modal").inner_text()
    picture = p.locator("#modal .life-pixel")
    start = picture.evaluate("c=>c.toDataURL()")
    p.clock.run_for(1500)
    assert picture.evaluate("c=>c.toDataURL()") != start
    h.pick("longer")
    p.clock.run_for(3200)
    assert "hug-luna" in h.value("discoveries")
    h.pick("leave")
    assert p.evaluate("modal.open")
    p.clock.run_for(900)
    assert not p.evaluate("modal.open")
    p.emulate_media(reduced_motion="reduce")
    p.evaluate("""() => {
      FarmLife.start({profile:{id:'luna',name:'Luna'}});
      FarmHearth.talk({role:'jason'},FarmDay.time(),'rabbit');
    }""")
    h.pick("hug")
    held = picture.evaluate("c=>c.toDataURL()")
    p.clock.run_for(1600)
    assert held != start and held == picture.evaluate("c=>c.toDataURL()")
    assert "hug-jason" in h.value("discoveries")
    h.pick("leave")
    assert not p.evaluate("modal.open")
    assert not h.errors, h.errors
    p.close()


def weekend(browser):
    # A date jump to a Saturday at IHOP should not queue an inferred
    # greeting ahead of a parent who actually walks back in the door.
    h = Howse(browser, 8, 15)
    p = h.page
    # Advance the running device clock. The time-travel preview stays
    # fixed until another command and cannot model a family coming home.
    # An even Saturday after the trip, so Ramya goes to IHOP too.
    p.clock.set_system_time("2027-01-16T08:15:02Z")
    p.clock.run_for(950)
    assert day.data(p)["time"]["ihopBreakfast"]
    assert "ramya" in h.value("absentFromRoom")
    p.clock.fast_forward(4 * 3600 * 1000)
    p.clock.run_for(1050)
    assert "WAMYA!" in p.locator("#farm-game").inner_text()
    p.clock.run_for(8100)
    assert h.value("lastWelcome")["key"] == "ramya"
    assert not h.errors, h.errors
    p.close()


def police(browser):
    h = Howse(browser, 18)
    p = h.page
    h.walk("little-station")
    for i, (case, answer, zone) in enumerate((
        ("daddy", 0, "rabbit"), ("chair", 1, "rabbit"), ("solomon", 0, "rabbit"),
        ("picnic", 1, "yard"), ("shadow", 1, "yard"), ("blue", 0, "rabbit")
    )):
        h.pick("drive")
        assert h.value("patrolNow") == case
        if day.data(p)["area"] != zone:
            h.walk("exit" if zone == "rabbit" else "yard", "portal", zone)
        h.walk("patrol-clue")
        h.pick("guess"+str(1-answer), "guess"+str(answer), "stamp")
        assert h.value("casebook")[0]["id"] == case
        assert h.value("patrolNow") is None
        if i != 5:
            h.pick("station")
    assert "all-cases" in h.value("discoveries")
    p.close()


def preschool(browser):
    # A Monday when class is in session.
    h = Howse(browser, 14, 30, calendar_day=14)
    p = h.page
    day.back(p)
    h.walk("town", "portal", "town")
    h.walk("school", "portal", "school")
    assert "walk:Pip" in day.actors(p)
    h.walk("walk:Pip", "person")
    h.pick("friend", "make", "left", "left", "right", "test")
    assert h.value("littleClass")["Pip"]["friend"]
    h.close()
    h.walk("class-parent")
    h.pick("invite", "visit", "tea")
    h.close()
    h.walk("walk:Daisy", "person")
    h.pick("friend", "make", "fold0", "fold1", "fold1", "fold2", "fly", "parent", "invite", "visit", "tea")
    h.close()
    h.walk("class-miko")
    h.pick("make", "listen", "hit0", "hit0", "hit2", "hit1", "hit2", "go")
    assert "one-class" in h.value("discoveries")
    h.pick("parent", "invite", "visit", "tea")
    assert all(x["tea"] for x in h.value("littleClass").values())
    h.close()
    p.evaluate("FarmGame.goHome()")
    p.clock.run_for(200)
    day.preview(p, 1080)
    h.walk("yard", "portal", "yard")
    h.walk("class-parent")
    h.pick("rail")
    assert "Miko" in p.locator("#modal").inner_text()
    p.close()


def laboratory(browser):
    h = Howse(browser, 18)
    p = h.page
    h.walk("lab")
    h.pick("more-science", "water-organ", "lulu", "listen")
    h.pick("jar1", "jar0", "jar3", "jar0", "jar3", "jar2", "hang", "play")
    assert h.value("waterTune")["levels"] == [5, 2, 4, 1]
    h.pick("drawer", "bell-run")
    h.pick("drop")
    p.clock.run_for(2400)
    assert not p.locator("[data-choice=next]").count()
    for i, keys in enumerate(((0, 2, 3), (2, 4), (0, 1, 3, 4))):
        h.pick(*("tilt"+str(k) for k in keys), "drop")
        p.clock.run_for(2200)
        h.pick("finish" if i == 2 else "next")
    assert h.value("machineSong")
    h.pick("drawer", "moth-night", "flutter", "bark0", "bark1", "next", "bark2", "next", "bark0", "next")
    assert h.value("nightFlight")["tries"] == 4
    h.close()
    h.walk("yard", "portal", "yard")
    h.walk("yard-bells")
    h.pick("play")
    p.close()


def little_words(browser):
    # A day without cartoons, so Luna is in the playroom.
    h = Howse(browser, 18, calendar_day=16)
    p = h.page
    h.walk("luna", "person")
    assert h.value("littleNo")
    h.pick("words", "cards")
    for lang in range(4):
        h.pick("language"+str(lang))
        for i in range(6):
            h.pick("card"+str((3-(lang+2*i)%3)%3), "next")
    assert h.value("tongues") == [0, 1, 2, 3]
    h.pick("diary")
    assert {"杯子", "Moon", "Pelota", "Tasse"} <= set(h.value("words"))
    h.close()
    h.travel(5)
    for _ in range(4):
        h.walk("luna", "person")
        h.close()
    assert h.value("saidNo")
    h.drawer("lab")
    h.pick("words", "diary")
    assert "the last time" in p.locator("#modal").inner_text()
    p.close()


def paper(browser):
    h = Howse(browser, 18)
    p = h.page
    assert h.value("kidSketches")
    h.walk("lab")
    h.pick("little-art", "ask", "hang", "fridge", "more", "new", "hang", "wall", "more",
           "new", "hang", "page", "more", "new", "hang", "desk", "done")
    assert len(h.value("kidPins")) == 3
    assert len(h.value("kidSketches")) == 4
    h.walk("lulu-page-wall")
    h.pick("ask")
    assert "Solomon" in p.locator("#modal").inner_text()
    h.close()
    h.walk("lulu-page-page")
    h.pick("ask")
    assert "giraffe" in p.locator("#modal").inner_text()
    h.close()
    h.walk("stairs", "portal", "upstairs")
    h.walk("lulu-page-desk")
    h.pick("ask")
    assert "Tuesday" in p.locator("#modal").inner_text()
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
        hugs(b)
        weekend(b)
        police(b)
        preschool(b)
        laboratory(b)
        little_words(b)
        paper(b)
        b.close()
        print("PASS reunions, all six cases, preschool, experiments, languages and living drawings")
