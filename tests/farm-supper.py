"""Cook, make a seat for a cook, and reconstruct the dish many years later."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

house = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = house["Howse"], house["day"]


def choose(h, *steps):
    h.pick(*["key"+str(i) for i in steps])


def tap(h, x, y):
    el = h.page.locator("#modal .life-pixel")
    b = el.bounding_box()
    h.page.touchscreen.tap(b["x"]+x*b["width"]/182, b["y"]+y*b["height"]/112)
    h.page.clock.run_for(180)
    assert not h.errors, h.errors


def watch(h, location):
    s = day.data(h.page)
    assert s["area"] == location, (location, s["area"], h.errors)


def chairs(h, guest, both=False):
    h.pick("serve", "chairs-"+guest)
    if guest == "alone":
        h.pick("pass1", "pass2", "pass3")
    elif both:
        h.pick("help", "pass3", "pass4", "pass1", "pass2", "pass5")
    else:
        h.pick("pass1", "pass2", "pass3", "pass4", "pass5")
    h.pick("sit", "hear0", "next", "next", "next")
    if guest == "alone":
        h.pick("next", "end")
    elif both:
        h.pick("hear1", "next", "next", "next")
    assert h.value("familySupper")["now"]["stage"] == "clear"


def take(h, shop, person):
    h.pick("pack", "deliver", "take-"+shop)
    if shop == "school":
        h.pick("visit")
    watch(h, "town")
    h.walk(shop, "portal", shop)
    h.walk("walk:"+person, "person")
    h.pick("blue-plate", "give0", "return")
    watch(h, "rabbit")
    assert not h.value("familySupper")["pack"]


def blue_plate(browser):
    h = Howse(browser, 18)
    p = h.page
    h.walk("kitchen")
    h.pick("supper", "cook", "moon", "add-chive")
    tap(h, 91, 39)
    assert h.value("familySupper")["now"]["steps"] == [3]
    choose(h, 2, 4, 1)
    h.close()
    h.walk("kitchen")
    h.pick("supper", "resume")
    choose(h, 5, 0, 6)
    assert not h.value("eaten")
    chairs(h, "train", both=True)
    description = 'Lulu <pic> & a dumpling'
    p.locator(".sup-title input").fill(description)
    take(h, "ihop", "Chef")
    assert "plate-across" in h.value("discoveries")
    assert h.value("familySupper")["cards"]["moon"]["title"] == description
    assert not p.locator("#modal pic").count()

    h.pick("cook", "pan", "add-berry", "key0", "undo")
    choose(h, 1, 1, 2)
    p.clock.run_for(620)
    choose(h, 0, 1)
    chairs(h, "alone")
    take(h, "panera", "Jo")
    assert "Strawberries" in h.value("eaten")
    assert h.value("familySupper")["recent"][0]["result"] == [4, 3]

    h.pick("cook", "iron", "add-ginger", "key8", "reset")
    tap(h, 57, 33)
    choose(h, 3, 5, 7)
    chairs(h, "parents")
    take(h, "school", "Ms. Rose")
    assert h.value("familySupper")["cards"]["iron"]["met"]
    assert day.data(p)["time"]["preview"]
    h.pick("slip-ihop", "slip-panera", "slip-school", "slip-ihop", "open")
    h.pick("seat-mei", "seat-jason", "seat-ramya", "seat-luna", "what", "book", "dish-1")
    assert description in p.locator("#modal").inner_text()
    assert not p.locator("#modal pic").count()
    assert "plate-lulu" in h.value("discoveries")
    h.close()
    h.click("#farm-now")
    watch(h, "rabbit")

    # The first recipe is the same across years. A new attempt in one
    # year does not move or overwrite a plate in the present.
    h.walk("fridge")
    h.pick("supper", "cook", "red", "add-ginger")
    choose(h, 0, 3)
    h.close()
    for age in (5, 28):
        p.evaluate("age=>FarmLife.open('era',age)", age)
        if p.evaluate("modal.open"):
            h.close()
        h.walk("kitchen")
        h.pick("supper", "dish-1", "try", "hint")
        choose(h, 3, 2, 4, 1, 5, 6, 0)
        assert p.locator("[data-choice=serve]").count() == 0
        h.pick("undo", "undo", "key0", "key6", "serve")
        if age == 28:
            assert "One myself wide" in p.locator("#modal").inner_text()
            h.pick("hatch", "seat-luna", "what")
            assert "At the very bottom" in p.locator("#modal").inner_text()
        h.pick("present")
        watch(h, "rabbit")
    assert h.value("familySupper")["now"]["steps"] == [0, 3]
    assert list(h.value("familySupper")["hands"]["1"]) == ["5", "28"]
    h.walk("table")
    h.pick("supper", "resume")
    choose(h, 3, 1, 3, 3, 2, 3)
    chairs(h, "cafe")
    h.pick("save", "card")
    assert h.value("familySupper")["cards"]["red"]["result"] == [5, 3, 1]
    assert not h.errors, h.errors
    h.close()
    p.evaluate("FarmDay.previewDay('2026-12-29')")
    p.clock.run_for(180)
    h.walk("kitchen")
    h.pick("supper", "morning")
    assert "that program thirty times" in p.locator("#modal").inner_text()
    h.pick("tuck", "book")
    h.close()
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(180)
    p.evaluate("FarmLife.open('blue-plate')")
    assert p.evaluate("!modal.open && !FarmLife.household && !FarmSupper.entry()")
    assert not h.value("familySupper") and not h.errors, h.errors
    p.close()


def brought_home(browser):
    h = Howse(browser, 12)
    p = h.page
    p.emulate_media(reduced_motion="reduce")
    p.evaluate("""() => {
        if(window.FarmLoop)FarmLoop.save('lunch',{apple:'two-color',half:'A grilled cheese'});
        FarmLife.set('books',{fold:{paths:{we:{recipe:true}}}});
    }""")
    h.walk("kitchen")
    h.pick("supper", "cook", "red")
    if p.evaluate("!!window.FarmLoop"):
        assert p.locator("[data-choice=add-two-color]").count()
        assert p.locator("[data-choice=add-toast]").count()
    h.pick("add-bean")
    choose(h, 0, 3, 3, 3, 1, 3, 3, 2, 3)
    h.pick("serve")
    assert h.value("familySupper")["now"]["plate"]["result"] == [6, 3, 1]
    assert not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        blue_plate(browser)
        brought_home(browser)
        browser.close()
    print("The blue plate came back.")
