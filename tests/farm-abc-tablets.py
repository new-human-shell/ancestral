"""Tapping actual tablet pixels should work immediately across rooms and screen sizes."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p, errors = day["household"](browser, 10, 0)
    p.context.set_offline(True)
    game = p.locator("#abc-house[open]")
    phone = p.locator("[data-app=abcHouse]")
    p.tap("#farm-telephone")
    assert not phone.count()
    p.tap("#modal .close")
    # A game at the workbench keeps the lesson without adding a phone app.
    p.evaluate("FarmLife.open('lab')")
    p.tap("[data-choice=abc-house]")
    p.evaluate('window.AncestralNative.openBook=url=>window.bookURL=url')
    p.tap("[data-choice=abc-real]")
    p.tap("[data-choice=gift-browser]")
    assert p.evaluate('window.bookURL')=='https://ld0.org/abc-house/'
    p.tap("[data-choice=gift-back]")
    p.tap("[data-choice=abc-play]")
    p.tap("[data-age='4']")
    p.tap("#abc-exit")
    assert p.locator("[data-choice=abc-house]").is_visible()
    assert not p.evaluate("FarmABCTablets.installed()")
    p.tap("#modal .close")
    # An explicit install from the cubbies works without a network or a new save.
    p.evaluate("FarmLife.open('little-preschool')")
    p.tap("[data-choice=abc-house]")
    p.tap("[data-choice=abc-install]")
    assert "Trace, count and match" in p.inner_text("[data-choice=abc-house]")
    p.tap("#modal .close")
    p.reload(timeout=30000)
    p.clock.run_for(250)
    p.tap("#farm-telephone")
    phone.tap()
    assert game.get_attribute("data-age") == "4"
    p.tap("[data-age='3']")
    p.tap("#abc-exit")
    p.tap("#modal .close")
    p.evaluate("FarmGame.visitParents()")
    wilmington = day["data"](p)["houseId"]
    p.set_default_timeout(4000)
    cases = [
        # room, tablet, player position, bottom centre of artwork
        ("rabbit", "rug", 186, 298, 117, 248),
        ("upstairs", "bedroom", 71, 141, 115, 138),
        ("upstairs", "cinema", 788, 133, 830, 101),
        ("yard", "picnic", 182, 184, 207, 236),
        ("parents", "sofa", 536, 103, 507, 79),
        ("parents-loft", "tent", 70, 172, 121, 105),
        ("parents-up", "guest", 133, 145, 80, 140),
        ("school", "class", 111, 178, 172, 110),
    ]
    for w, h in [(390, 844), (320, 568), (1024, 768)]:
        p.set_viewport_size({"width":w, "height":h})
        if w == 1024:
            p.evaluate("FarmKin.start('luna')")
            p.clock.run_for(250)
            assert p.evaluate("FarmLife.role") == "luna"
            assert p.locator("#abc-shortcut").is_visible()
            p.evaluate("FarmGame.visitParents()")
            wilmington = day["data"](p)["houseId"]
        for area, key, x, y, tx, ty in cases:
            if area == "school" and w == 1024:
                # A saved location must also work on a winter evening.
                day["preview_date"](p, "2026-12-28")
                day["preview"](p, 20 * 60)
            house = wilmington if area.startswith("parents") else "home"
            assert p.evaluate("""pic => FarmGame.standWhere(pic)""", {
                "house":house, "map":area, "scene":"inside", "x":x, "y":y, "face":"up"})
            p.clock.run_for(300)
            assert not errors, errors
            s = day["data"](p)
            assert s["area"] == area, (key, s["area"])
            target = next(t for t in s["targets"] if t["id"] == "abc-"+key)
            assert target["label"] == "ABC House"
            tag = p.locator('[data-tablet="abc-'+key+'"]')
            assert tag.get_attribute("aria-label") == "Play ABC House"
            # Use the screen of the painted object, independent of the DOM hit box.
            r = p.locator("#farm-canvas").bounding_box()
            camera = s["camera"]
            left = r["x"] + (tx-camera["x"])*r["width"]/camera["w"]
            top = r["y"] + (ty-(8 if area=="parents" else 15)-camera["y"])*r["height"]/camera["h"]
            p.touchscreen.tap(left, top)
            p.clock.run_for(120)
            assert p.locator("[data-choice=abc-real]").is_visible()
            p.tap("[data-choice=abc-open]")
            assert game.count() == 1, (w, key, tag.bounding_box(), left, top, errors)
            # A synthetic click on the newly opened screen would choose
            # another activity or pop open the library on a wide tablet.
            assert game.locator("#abc-yard").is_visible(), (w, key, errors)
            game.locator("[data-visit=trace]").tap()
            p.clock.run_for(100)
            assert game.locator("#abc-ink").is_visible(), (w, key, errors)
            assert p.evaluate("ABCHouse.back()")
            assert game.locator("#abc-yard").is_visible()
            assert p.evaluate("ABCHouse.back()")
            assert day["data"](p)["player"] == s["player"]
            # Controller navigation uses the walkable approach beside the tablet.
            if w == 390:
                p.evaluate("target => FarmGame.walkTo(target)", target)
                for _ in range(20):
                    p.clock.run_for(250)
                    if p.locator("[data-choice=abc-open]").is_visible():
                        p.tap("[data-choice=abc-open]")
                        assert p.evaluate("ABCHouse.back()")
                        break
                else:
                    raise AssertionError((key, day["data"](p)["player"], errors))
    for book in ("lab", "little-preschool"):
        p.evaluate("key => FarmLife.open(key)", book)
        p.clock.run_for(200)
        tag = p.locator('#modal [data-choice=abc-house]')
        assert tag.is_visible()
        tag.tap()
        p.tap("[data-choice=abc-open]")
        assert game.count() == 1
        assert p.evaluate("window.handleBack()")
        assert game.count() == 0 and tag.is_visible()
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
    print("PASS eight ABC House tablets, phone and tablet touch, controller paths")
