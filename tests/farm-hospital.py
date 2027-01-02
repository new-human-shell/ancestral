"""Meet the Stroke ward on foot. Its phone app is optional and per player."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

from ways import reveal

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
url = "https://ld0.org/go-stroke-yourself/"
icon = '[data-app="goStrokeYourself"]'
staff = ("Anita Handy", "Ophelia Cox", "Mona Little", "Jackie Offerman",
         "Anita Johnson", "Rhoda Dickson", "Felicia Goodhead")


def run(browser):
    p, errors = day["household"](browser, 11, 25, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(4500)
    ev = p.evaluate

    def simulate_native():
        ev("() => { window.books=[]; AncestralNative.openBook=url=>{books.push(url);}; }")

    def tap(selector):
        b = p.locator(selector)
        reveal(p, b)
        b.tap()
        p.clock.run_for(160)
        assert not errors, errors

    def phone(installed):
        tap("#farm-telephone")
        assert p.locator(icon).count() == int(installed)
        if installed:
            assert "Go Stroke Yourself" in p.locator(icon).get_attribute("aria-label")
            before = ev("books.length")
            tap(icon)
            assert ev("books.slice()")[before:] == [url]
        tap("#modal .close")

    def lift(floor):
        day["walk"](p, "look", "nhrmc-elevator", "modal")
        assert p.locator("button[data-floor]").count() == 5
        assert ev("modal.scrollWidth<=modal.clientWidth+2")
        tap(f"[data-floor={floor}]")
        p.clock.run_for(520)
        area = "nhrmc" if floor == "lobby" else "nhrmc-" + floor
        assert ev("FarmGame.inspect().area") == area and not ev("modal.open")

    def rounds():
        # Tap the last box on a small screen, including the long walk back to Anita.
        size = p.viewport_size
        p.set_viewport_size({"width": 320, "height": 568})
        p.clock.run_for(200)
        targets = {t["id"]: t for t in day["data"](p)["targets"] if t["kind"] == "look"}
        for i in (1, 2, 3, 4, 5, 6, 0):
            tap("[data-choice=ward-team]")
            assert ev("modal.scrollWidth<=modal.clientWidth+2")
            if i == 1:
                assert p.locator("button[data-ward-nurse]").count() == len(staff)
                for n, name in enumerate(staff):
                    assert name in p.locator(f'[data-ward-nurse="{n}"]').inner_text()
            tap(f'[data-ward-nurse="{i}"]')
            for _ in range(40):
                if ev("modal.open"):
                    break
                p.clock.run_for(500)
            assert ev("modal.open") and not errors, (staff[i], errors)
            desk = targets[f"nhrmc-nurse-{i}" if i else "nhrmc-stroke"]
            player = day["data"](p)["player"]
            assert abs(player["x"] - desk["x"]) < 32, (staff[i], player, desk)
            assert staff[i] in ev("modal.innerText"), ev("modal.innerText")
            assert ev("modal.scrollWidth<=modal.clientWidth+2")
            assert p.locator("[data-choice=stroke-install]").count() == int(i == 0)
        assert "Anita Handy, RN" in ev("modal.innerText") and "Head of Stroke" in ev("modal.innerText")
        p.set_viewport_size(size)
        p.clock.run_for(200)

    simulate_native()
    phone(False)
    for city in ("austin", "wilmington"):
        ev("city=>FarmTowns.walk(city)", city)
        tap("#farm-telephone")
        tap("[data-app=cars]")
        stop = p.get_by_label("Destination", exact=True)
        ids = stop.evaluate("e=>Array.from(e.options,o=>o.value)")
        assert ids.count("nhrmc") == int(city == "wilmington")
        assert not any(s.startswith("nhrmc-") for s in ids)
        if city == "austin":
            tap("#modal .close")
    stop.select_option("nhrmc")
    tap("[data-choice=ride]")
    p.clock.run_for(1600)
    assert ev("FarmGame.inspect().area") == "nhrmc"
    day["walk"](p, "portal", "exit", "crossroads")
    street = day["data"](p)
    door = next(t for t in street["targets"] if t["id"] == "nhrmc")
    assert door["to"] == "nhrmc" and abs(street["player"]["x"] - door["x"]) < 32
    ev("FarmTowns.walk('wilmington')")
    day["walk"](p, "portal", "nhrmc", "nhrmc", 28000)

    # Back during the ride cancels its delayed arrival.
    p.emulate_media(reduced_motion="no-preference")
    day["walk"](p, "look", "nhrmc-elevator", "modal")
    tap("[data-floor=head]")
    assert ev("handleBack()")
    p.clock.run_for(600)
    assert ev("FarmGame.inspect().area") == "nhrmc"
    lift("heart")
    p.emulate_media(reduced_motion="reduce")
    for floor in ("body", "mind", "head"):
        lift(floor)
    day["walk"](p, "look", "nhrmc-stroke", "modal")
    rounds()
    tap("[data-choice=leave]")
    phone(False)
    day["walk"](p, "look", "nhrmc-stroke", "modal")
    tap("[data-choice=stroke-real]")
    tap("[data-choice=gift-android]")
    assert ev("books.pop()") == "https://ld0.org/yhwh/android/go-stroke-yourself.apk"
    assert not ev("FarmDevices.strokeApp.installed()")
    tap("[data-choice=gift-back]")
    tap("[data-choice=stroke-install]")
    tap("[data-choice=stroke-real]")
    tap("[data-choice=gift-apple]")
    assert ev("books.pop()") == "https://ld0.org/yhwh/ios/#go-stroke-yourself"
    assert ev("handleBack()")
    assert ev("FarmDevices.strokeApp.installed() && !books.length")
    tap("[data-choice=stroke-open]")
    assert ev("books") == [url]
    tap("#modal .close")
    phone(True)
    lift("lobby")
    p.reload()
    p.clock.run_for(400)
    simulate_native()
    phone(True)
    ev("FarmKin.start('luna'); FarmGame.visitPlace('nhrmc-head')")
    p.clock.run_for(400)
    phone(False)
    day["walk"](p, "look", "nhrmc-stroke", "modal")
    assert not p.locator("[data-choice=stroke-install],[data-choice=stroke-open],[data-choice=stroke-real]").count()
    assert not errors, errors
    p.close()
    print("PASS hospital street, Cars, lift, Back, all seven nurses, opt-in, saved phone and child profile")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        run(browser)
        browser.close()
