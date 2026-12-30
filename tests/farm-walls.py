"""Walk into the living room and turn, inspect and return on a phone."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p, errors = farm["household"](browser, 18, 15, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    wait = p.clock.run_for
    ev = p.evaluate
    ev("""FarmGame.standWhere({house:FarmGame.inspect().houseId,map:'parents',
        scene:'inside',x:543,y:275,face:'right'})""")
    wait(350)
    start = farm["data"](p)["player"]
    p.locator("#farm-look-around").tap()
    wait(350)
    canvas = p.locator(".wall-scene")
    side = p.locator(".wall-pad span")
    for wall in ("Right", "Front", "Left", "Back"):
        assert side.inner_text() == wall + " wall"
        assert p.locator("[data-wall-item]").count() == 0 and canvas.is_visible()
        p.locator('[aria-label="Turn right"]').tap()
        wait(440)
    # Hit the movie on the projected canvas itself.
    box = canvas.bounding_box()
    canvas.tap(position={"x": box["width"]*.22, "y": box["height"]*.52})
    wait(250)
    assert p.locator("#modal-title").inner_text() == "Babe"
    p.locator('[aria-label="Earlier scene"]').tap()
    wait(200)
    assert p.locator("#modal-title").inner_text() == "The Aristocats"
    ev("handleBack()")
    wait(200)
    assert p.locator("#modal-title").inner_text() == "Babe"
    ev("handleBack()")
    wait(200)
    assert side.inner_text() == "Right wall"
    p.locator('[aria-label="Zoom in"]').tap()
    wait(100)
    assert p.locator('[aria-label="Zoom out"]').is_enabled()
    p.keyboard.press("ArrowLeft")
    wait(440)
    assert side.inner_text() == "Back wall"
    p.keyboard.press("0")
    wait(100)
    assert p.locator('[aria-label="Zoom out"]').is_disabled()
    for width, height in ((640, 320), (320, 568), (960, 730)):
        p.set_viewport_size(dict(width=width, height=height))
        wait(180)
        assert ev("modal.scrollHeight<=modal.clientHeight+1 && modal.scrollWidth<=modal.clientWidth+1")
    ev("handleBack()")
    wait(150)
    assert not ev("modal.open")
    assert farm["data"](p)["player"] == start
    p.keyboard.press("v")
    wait(100)
    assert side.inner_text() == "Right wall"
    assert not errors, errors
    p.context.close()
    print("PASS four walls, projected TV tap, back, zoom, rotation and mobile layouts")


if __name__ == "__main__":
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
