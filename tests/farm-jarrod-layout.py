"""Walk both flights and the upstairs hall using the same routes as a tap."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
home, loft = "neighbor-jarrod", "neighbor-jarrod-up"


def run(browser):
    p, errors = day["household"](browser, 18, 30, vacation=True)
    ev = p.evaluate
    p.context.set_offline(True)

    def position():
        return day["data"](p)["player"]

    def tap(x, y):
        camera = day["data"](p)["camera"]
        box = p.locator("#farm-canvas").bounding_box()
        u = box["x"] + (x - camera["x"]) * box["width"] / camera["w"]
        v = box["y"] + (y - camera["y"]) * box["height"] / camera["h"]
        assert ev("([x,y])=>document.elementFromPoint(x,y)?.id", [u, v]) == "farm-canvas"
        p.touchscreen.tap(u, v)

    def wait_modal():
        for _ in range(35):
            p.clock.run_for(250)
            if ev("modal.open"):
                return
        raise AssertionError((day["data"](p)["near"], errors))

    def look(key):
        day["walk"](p, "look", "jarrod-" + key, "modal", limit=22000)
        assert not errors, errors
        ev("closeModal()")
        p.clock.run_for(100)
        return position()

    def stairs(key, destination):
        if key == "up":
            tap(240, 228)
        else:
            tap(240, 204)
        points = []
        for _ in range(80):
            p.clock.run_for(125)
            data = day["data"](p)
            if data["area"] == destination:
                return points
            points.append((data["player"]["x"], data["player"]["y"]))
        raise AssertionError((key, points[-5:], errors))

    ev("FarmGame.visitPlace('neighbor-jarrod-yard')")
    view = day["data"](p)["camera"]
    assert view["x"] <= 42 and view["x"] + view["w"] >= 261, view
    day["walk"](p, "look", "knock", "modal")
    day["click"](p, "[data-choice=enter]")
    entrance = position()
    assert entrance["face"] == "up"
    assert look("computer")["x"] < entrance["x"]

    # The office has just one way out. Coming from its chair, turn right
    # into the hall, then turn right again onto the southbound stairs.
    points = stairs("up", loft)
    via = iter(points)
    assert any(x >= 165 and y > 230 for x, y in via), points
    assert any(x > 215 and y < 185 for x, y in via), points
    assert any(x > 260 and y > 224 for x, y in via), points
    assert any(y >= 265 for x, y in via), points
    assert any(x < 255 and y < 256 for x, y in via), points
    landing = position()
    assert landing["face"] == "up"
    bath = look("bath")
    assert abs(bath["x"] - landing["x"]) < 20 and bath["y"] < landing["y"]
    sister = look("danielle")
    assert sister["x"] > landing["x"] and sister["y"] < landing["y"]
    look("carton")
    assert look("console")["x"] > sister["x"]
    tap(478, 38)
    wait_modal()
    assert ev("!!modal.querySelector('.eric-frame')")
    ev("closeModal()")
    look("bed")
    tap(330, 243)
    wait_modal()
    day["click"](p, "[data-choice=console]")
    assert ev("modal.open && !!modal.querySelector('.jarrod-shelf')") and not errors, errors
    ev("closeModal()")
    for key in ("case", "tapes", "guitar", "tracker"):
        look(key)
    stairs("exit", home)
    assert position()["face"] == "down"
    for key in ("hens", "table", "tv", "sofa"):
        look(key)
    day["walk"](p, "portal", "exit", home + "-yard")
    assert not errors, errors
    p.close()
    print("PASS Jarrod's office, switchback stairs, upstairs doors, art, games and return")


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM")) as browser:
            run(browser)
