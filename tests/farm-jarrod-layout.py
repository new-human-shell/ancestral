"""Walk the studio, stairs, kitchen, bedrooms and carport using actual tap routes."""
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
        if key == "tapes":
            assert "The case files" in p.locator("#modal-title").inner_text()
            day["click"](p, "[data-choice=wind]")
            assert "automatic door" in p.locator("#modal").inner_text()
            assert ev("FarmLife.get('jarrodTape', false)")
        if key in ("bed", "danielle", "carton"):
            label = next(t["label"] for t in day["data"](p)["targets"] if t["id"] == "jarrod-" + key)
            assert "room" not in label.lower()
            assert p.locator("#modal-title").inner_text() == label
        ev("closeModal()")
        p.clock.run_for(100)
        return position()

    def stairs(key, destination):
        if key == "up":
            tap(240, 456)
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
    for key in ("case", "tapes", "guitar", "tracker", "computer"):
        assert look(key)["x"] < entrance["x"]

    # The office has just one way out. Coming from its chair, turn right
    # into the hall, then turn right again onto the southbound stairs.
    points = stairs("up", loft)
    via = iter(points)
    assert any(x >= 165 and y > 458 for x, y in via), points
    assert any(x > 215 and y < 413 for x, y in via), points
    assert any(x > 260 and y > 452 for x, y in via), points
    assert any(y >= 493 for x, y in via), points
    assert any(x < 255 and y < 484 for x, y in via), points
    landing = position()
    assert landing["face"] == "up"
    bath = look("bath")
    assert abs(bath["x"] - landing["x"]) < 20 and bath["y"] < landing["y"]
    sister = look("danielle")
    assert sister["x"] > landing["x"] and sister["y"] < landing["y"]
    look("carton")
    assert look("console")["x"] > sister["x"]
    # Looking at the painting is immediate, even from across the room.
    before = position()
    tap(478, 38)
    assert ev("modal.open") and position() == before
    assert ev("!!modal.querySelector('.eric-frame')")
    ev("closeModal()")
    look("bed")
    tap(330, 243)
    wait_modal()
    day["click"](p, "[data-choice=console]")
    assert ev("modal.open && !!modal.querySelector('.jarrod-shelf')") and not errors, errors
    ev("closeModal()")
    assert not ev("FarmGame.inspect().targets.some(t=>t.id==='jarrod-tracker')")
    stairs("exit", home)
    assert position()["face"] == "down"
    look("eggs")
    look("table")
    kitchen = look("hens")
    bath = look("washroom")
    assert look("laundry")["x"] < bath["x"] < kitchen["x"]
    sofa = look("sofa")
    tv = look("tv")
    assert tv["x"] > sofa["x"] and tv["y"] < kitchen["y"]
    day["walk"](p, "portal", "side-door", home + "-yard")
    assert 319 < position()["x"] < 345
    tap(332, 127)
    for _ in range(20):
        p.clock.run_for(150)
        if day["data"](p)["area"] == home:
            break
    assert day["data"](p)["area"] == home and position()["x"] > tv["x"]
    assert "COVID" in p.locator("#farm-context").inner_text()
    day["walk"](p, "portal", "exit", home + "-yard")
    assert not errors, errors
    p.close()
    print("PASS Jarrod's studio, switchback, bedrooms, art, games, kitchen, living room and carport")


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM")) as browser:
            run(browser)
