"""Walk from the king bed through the bathroom into the closet on a phone."""
import importlib.util
import math
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location("farm_day", Path(__file__).with_name("farm-day.py"))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def tap(page, x, y):
    """Tap an art pixel through the live camera and touch input."""
    cam = farm.data(page)["camera"]
    rect = page.locator("#farm-canvas").bounding_box()
    u, v = (x - cam["x"]) / cam["w"], (y - cam["y"]) / cam["h"]
    assert 0 <= u < 1 and 0 <= v < 1, (cam, x, y)
    page.touchscreen.tap(rect["x"] + rect["width"] * u, rect["y"] + rect["height"] * v)
    page.clock.run_for(2200)


def switch(page, key, on, off):
    for message in (on, off):
        page.evaluate("id => FarmGame.walkTo({kind:'look', id})", key)
        for _ in range(35):
            page.clock.run_for(200)
            if message in page.locator("#toast").text_content():
                break
        else:
            raise AssertionError((key, message, farm.data(page)["player"]))


def run(browser):
    p, errors = farm.household(browser, 21, 30)
    p.set_default_timeout(3000)
    farm.walk(p, "door", "home", "rabbit")
    farm.walk(p, "bed", "king", "bed")
    farm.back(p)
    tap(p, 379, 94)
    tap(p, 412, 90)
    assert p.locator("#farm-place").inner_text() == "Master bathroom"
    tap(p, 398, 30)
    assert "Three toothbrushes" in p.locator("#modal").inner_text()
    farm.click(p, "#modal .close")

    farm.walk(p, "look", "toilet", "modal")
    farm.click(p, "#modal .close")
    assert p.locator("#farm-place").inner_text() == "Toilet"
    tap(p, 450, 144)
    assert "cat and dog" in p.locator("#modal canvas").get_attribute("aria-label")
    farm.click(p, "#modal .close")
    switch(p, "fan", "whirs on", "winds down")

    farm.walk(p, "look", "ducks", "modal")
    assert p.locator("#modal-title").inner_text() == "Are you pooping?"
    farm.click(p, "#modal .close")
    tap(p, 480, 50)  # Left jets immediately below the picture.
    assert not p.evaluate("modal.open") and "bubbling" in p.locator("#toast").text_content()
    tap(p, 480, 50)
    assert "still" in p.locator("#toast").text_content()
    switch(p, "jacuzzi", "bubbling", "still")
    switch(p, "shower", "patters", "stops")
    tap(p, 594, 141)
    assert p.locator("#modal canvas").get_attribute("aria-label") == "Too much"
    feet = farm.data(p)["player"]
    assert math.hypot(feet["x"] - 594, feet["y"] - 141) <= 7
    farm.click(p, "#modal .close")
    tap(p, 633, 141)
    assert p.locator("#farm-place").inner_text() == "Walk-in closet"
    tap(p, 685, 165)
    assert "Only the girls have the key" in p.locator("#modal").inner_text()
    farm.click(p, "#modal .close")

    for key, text in [("jason-clothes", "Two shirts"), ("wardrobe", "Both full")]:
        farm.walk(p, "look", key, "modal")
        assert text in p.locator("#modal").inner_text()
        farm.click(p, "#modal .close")
    # Crossing the scale on the way out doesn't force a weighing.
    farm.walk(p, "bed", "king", "bed")
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        run(browser)
        browser.close()
        print("PASS bathroom doors, toilet shelves, switches, ducks, scale, clothes and safe")
