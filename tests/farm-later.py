"""A single sheet of paper, both sides, the long way home."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

house = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse = house["Howse"]
day = house["day"]


def wait_for_walk(h, age):
    p = h.page
    if p.locator("[data-choice=travel]").count(): h.pick("travel")
    for _ in range(42):
        if p.evaluate("modal.open"):
            break
        p.clock.run_for(500)
    assert not h.errors, h.errors
    assert p.evaluate("modal.open"), (age, day.data(p)["area"], day.data(p)["player"], day.data(p)["near"])
    assert day.data(p)["yearAge"] == age
    assert day.data(p)["area"] == "rabbit"


def four_lights(browser):
    h = Howse(browser, 18)
    p = h.page
    h.click("#farm-clock")
    h.click("#life-years")
    h.pick("clocks", "marks")
    h.pick("age28", "four-lights", "ride", "view0", "right", "view2", "right", "view1", "right", "view2", "keep", "home")
    assert len(h.value("fourLights")["views"]) == 3
    h.pick("side0", "walk")
    wait_for_walk(h, 3)
    h.pick("play", "listen", "left", "left", "next", "right", "right", "right", "next", "choice1", "more", "next", "walk")
    wait_for_walk(h, 5)
    h.pick("play", "row0", "row1", "row1", "row3", "row2", "row3", "read", "fox", "again", "both", "keep", "choice0", "more", "next", "walk")
    wait_for_walk(h, 8)
    h.pick("play", "add0", "add0", "add0", "add0")
    assert not p.locator('[data-choice="keep"]').count()
    h.pick("undo", "undo", "add3", "add3", "keep", "choice1", "more", "next", "walk")
    wait_for_walk(h, 15)
    h.pick("play", "hit3", "hit1", "hit0", "hit3", "play", "undo", "hit2", "keep", "choice1", "more", "fold")
    h.pick("fold1", "fold0", "fold2", "fold3", "undo", "fold3", "close", "bind", "play", "turn", "turn", "send", "post")
    wait_for_walk(h, 3)
    h.pick("sheet", "hang", "invite0", "again", "invite1", "again", "invite2", "again", "invite3", "future", "travel", "last", "turn")
    assert "four-return" in h.value("discoveries")
    assert day.data(p)["viewpoint"] == "luna"
    assert len(h.value("fourLights")["echo"]) == 4
    h.pick("later-present")
    assert not p.evaluate("modal.open")
    assert day.data(p)["yearAge"] == 3 and not day.data(p)["time"]["preview"]
    h.walk("four-reply")
    h.pick("sheet", "later-back", "side3", "open", "private")
    s = h.value("fourLights")
    assert s["faces"]["3"]["closed"] and s["sent"]["faces"]["3"]["notes"]
    p.close()


def wax(browser):
    h = Howse(browser, 18)
    p = h.page
    h.click("#farm-clock")
    h.click("#life-years")
    h.pick("clocks", "marks")
    h.pick("capsule", "write")
    p.locator("textarea").fill("Only here. <b>Read once</b>")
    h.pick("fold", "stamp", "stamp1", "seal", "done")
    h.click("#farm-clock")
    h.click("#life-years")
    h.pick("clocks", "marks")
    h.pick("age15", "letters", "letter1")
    assert "Only here" not in p.locator("#modal").inner_text()
    h.pick("visit", "travel", "letters", "letter1", "stay")
    assert not h.value("fourLetters")[0].get("opened")
    h.walk("stairs", "portal", "upstairs")
    h.walk("capsule")
    h.pick("letter1", "unseal", "read")
    assert "<b>Read once</b>" in p.locator("#modal").inner_text()
    h.pick("respond", "stamp2")
    p.locator("textarea").fill("Can I bring my side of the paper? <em>Yes</em>")
    h.pick("fold", "edit", "fold", "save")
    wait_for_walk(h, 3)
    h.pick("reply1")
    assert "<em>Yes</em>" in p.locator("#modal").inner_text()
    h.pick("letters", "travel", "letter1", "respond")
    assert h.value("fourLetters")[0]["opened"]
    assert p.locator("#modal").inner_text().count("Can I bring") == 1
    h.pick("later-present")
    assert day.data(p)["yearAge"] == 3
    p.close()


def arcade(browser):
    h = Howse(browser, 18)
    p = h.page
    h.click("#farm-clock")
    h.click("#life-years")
    h.pick("clocks", "marks")
    h.pick("age28", "stay")
    day.back(p)
    h.walk("town", "portal", "town")
    h.walk("four-arcade")
    h.pick("friend-Nia", "hint", "take", "right", "take", "earlier", "take")
    h.close()
    h.walk("four-arcade")
    h.pick("friend-Nia", "right", "earlier", "take", "right", "earlier")
    p.clock.run_for(1400)
    h.pick("take", "drawings", "take", "home")
    assert "four-arcade-Nia" in h.value("discoveries")
    assert len(h.value("fourLights")["views"]) == 3
    h.pick("later-present")
    assert not p.evaluate("modal.open")
    assert day.data(p)["area"] == "rabbit"
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
        arcade(b)
        print("PASS station arcade resumption, the missing hour and return to town", flush=True)
        four_lights(b)
        print("PASS four lights across five ages, the train, the book and four replies", flush=True)
        wax(b)
        print("PASS sealed letter, delayed opening, a reply and a way home")
        b.close()
