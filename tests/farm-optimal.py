"""Mei's workshop, a drawing that lasts 25 years and a private afternoon."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

house = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse = house["Howse"]
day = house["day"]


def open_place(h, name):
    h.page.evaluate("name=>FarmLife.open(name)", name)
    h.page.clock.run_for(600)
    assert not h.errors, h.errors


def weave(h, line, check=False):
    p = h.page
    job = h.value("loomRoom")["job"]
    for i, v in enumerate(job["cloth"]["design"][:8]):
        if v == "0":
            h.pick("shaft"+str(i))
    h.pick("throw")
    p.clock.run_for(600)
    assert h.value("loomRoom")["job"]["rows"] == 1
    if check:
        h.close()
        h.walk("op-loom")
    h.pick("auto")
    p.clock.run_for(3150)
    h.pick("cut", "left", "left", "left", "cut")
    assert h.value("optimalOffcut") == job["cloth"]
    if check:
        h.pick("sew0", "sew1", "undo")
        h.close()
        h.walk("op-machine")
    paths = [
        [0, -1, 0, 1, 1, 0, -1, 0, 0],
        [0, 1, 0, 0, -1, 0, 1, 1, 0],
        [0, -1, 0, -1, 0, 1, 0, 1, 0]
    ]
    head = 0
    for y in paths[line]:
        h.pick("sew"+str(1+y-head))
        head = y
    h.pick("snip")


def first_wrap(browser):
    h = Howse(browser, 18)
    p = h.page
    open_place(h, "workshop")
    h.click('[data-thread="4"]')
    for button in ["palette", "warp", "lift", "shuttle", "repeat", "give", "to-optimal-studio"]:
        h.click('[data-bk="'+button+'"]')
    p.clock.run_for(600)
    assert day.data(p)["area"] == "optimal-studio"
    assert "past:optimal-mei" in day.actors(p)
    h.walk("op-sketch")
    h.pick("sketch1", "mirror", "reverse", "color", "sample")
    p.locator('[aria-label="Name this pattern"]').fill("Cat & <rabbit>")
    h.pick("begin")
    cloth = h.value("loomRoom")["job"]["cloth"]
    assert cloth == {**h.value("wrapPattern"), "title": "Cat & <rabbit>"}
    h.pick("right", "right", "lock", "next")
    h.pick(*(["right"]*5), "turn", "lock", "next")
    h.pick("right", "turn", "lock", "next", "relay")
    h.pick("magnet0", "magnet3", "spin")
    p.clock.run_for(1750)
    assert not p.locator("[data-choice=connect]").count()
    h.pick("magnet5", "spin")
    p.clock.run_for(1750)
    h.pick("connect", "remove", "remove", "resume")
    weave(h, 0, check=True)
    h.pick("reverse", "home")
    assert h.value("loomRoom")["worn"]["design"] == cloth["design"]
    assert h.value("weft")
    assert not p.locator("rabbit").count()
    h.pick("wear", "walk", "name0", "next", "name1", "next", "name2", "home")
    h.close()
    p.evaluate("FarmLife.open('era',28)")
    open_place(h, "optimal")
    h.pick("cloth", "sample0", "edge", "lift")
    assert "op-edge" in h.value("discoveries")
    assert day.data(p)["yearAge"] == 28
    p.close()


def commissions(browser):
    h = Howse(browser, 17)
    p = h.page
    p.evaluate("FarmLife.set('loomRoom',{frame:true,sensor:true})")
    open_place(h, "optimal")
    h.pick("solo", "write", "cue1", "cue3", "cue0", "open")
    h.pick("evening", "back", "orders")
    for i in range(4):
        h.pick("order"+str(i), "accept")
        if i == 2:
            h.pick("begin")
            assert h.value("loomRoom").get("job") is None
            h.pick("reverse")
        elif i == 3:
            h.pick("color", "color", "color")
        h.pick("begin")
        weave(h, (i+1)%3)
        h.pick("deliver", "orders")
    assert h.value("desk")["balance"] == 2050+25+38+51+43
    assert "op-orders" in h.value("discoveries")
    h.pick("order0", "orders", "solo")
    assert h.value("desk")["balance"] == 2207
    h.pick("back", "orders", "order0", "visit", "sew")
    assert h.value("sewnPocket") == h.value("loomRoom")["orders"]["0"]["cloth"]
    p.evaluate("FarmLife.set('littleClass',{Miko:{friend:true}})")
    open_place(h, "little-preschool")
    h.pick("rail")
    assert "Twelve" in p.locator("#modal").inner_text()
    p.evaluate("FarmLife.open('era',28)")
    open_place(h, "four-lights")
    h.pick("arcade", "friend-Nia", "take", "right", "earlier", "take")
    h.pick("right", "earlier", "take", "right", "earlier", "take")
    h.pick("program", "sing", "nia", "later-present")
    assert "op-program" in h.value("discoveries")
    assert day.data(p)["yearAge"] == 3
    p.close()


def little_loom(browser):
    h = Howse(browser, 15)
    p = h.page
    p.evaluate("FarmLife.merge({desk:{projects:{optimal:{stage:3}}},loomRoom:{frame:true,sensor:true}})")
    open_place(h, "optimal")
    h.pick("draw", "begin", "auto")
    p.clock.run_for(3400)
    assert h.value("loomRoom")["job"]["rows"] == 7
    assert p.locator("[data-choice=patch]").count() == 1
    p.evaluate("FarmLife.set('desk',{projects:{optimal:{stage:3,fixed:true}}})")
    h.pick("back", "resume", "auto")
    p.clock.run_for(500)
    assert h.value("loomRoom")["job"]["rows"] == 8
    p.close()


def afternoon(browser):
    h = Howse(browser, 14)
    p = h.page
    open_place(h, "bindery")
    h.walk("optimal", "portal", "optimal-studio")
    h.walk("past:optimal-mei", "person")
    h.pick("solo", "write", "cue1", "cue0", "cue2", "undo", "cue3", "open")
    p.clock.run_for(4250)
    h.pick("again", "evening", "cat", "test", "lamp", "test", "compare")
    h.pick("evening", "tea", "window")
    state = h.value("loomRoom")
    assert state["show"]["cues"] == [1, 0, 3]
    assert state["tea"] and state["cat"]
    assert {"op-show", "op-cat"} <= set(h.value("discoveries"))
    h.close()
    h.walk("exit", "portal", "bindery")
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
        first_wrap(b)
        print("PASS school, joints, magnet switch, cloth, cut, hem, a walk and an edge at 28", flush=True)
        commissions(b)
        print("PASS four commissions, receipts and LD ledger", flush=True)
        little_loom(b)
        print("PASS patched and unpatched LD previews", flush=True)
        afternoon(b)
        print("PASS theater, the cat in the front row, afternoon tea and both doors")
        b.close()
