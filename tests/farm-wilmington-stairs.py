"""Walk both Wilmington staircases in both directions and interrupt a climb."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p, errors = farm["household"](browser, 14, 0, vacation=True)
    p.context.set_offline(True)
    state = lambda: farm["data"](p)
    assert state()["area"] == "parents"
    home = state()["houseId"]

    def cross(key, dest, arrival, direction=None):
        src = state()["area"]
        if direction:
            p.clock.run_for(550)
            p.keyboard.down(direction)
        else:
            p.evaluate("id=>FarmGame.walkTo({kind:'portal',id})", key)
        frames = []
        for _ in range(210):
            p.clock.run_for(100)
            assert not errors, errors
            current = state()
            if current["area"] == dest:
                break
            assert current["area"] == src
            step = current.get("stairs")
            if step:
                assert step["walking"] and step["to"] == dest
                frames.append(step)
                if len(frames) == 3:
                    # Repeated activation cannot start a second trip.
                    p.keyboard.press("Enter")
        if direction:
            p.keyboard.up(direction)
        assert len(frames) >= 12 and current["area"] == dest, (current["area"], frames)
        assert all(a["stride"] < b["stride"] for a, b in zip(frames, frames[1:]))
        assert max(s["y"] for s in frames) - min(s["y"] for s in frames) >= 50
        if key == "loft":
            assert max(s["y"] for s in frames) - min(s["y"] for s in frames) >= 190
            assert ("up" if src == "parents" else "down") in {s["face"] for s in frames}
            assert max(s["x"] for s in frames) - min(s["x"] for s in frames) >= 160
            assert ("left" if src == "parents" else "right") in {s["face"] for s in frames}
        assert not current.get("stairs")
        assert (current["player"]["x"], current["player"]["y"]) == arrival
        assert p.locator(".farm-labels").get_attribute("hidden") is None

    cross("stairs", "parents-up", (377, 225))
    cross("stairs", "parents", (396, 271), "ArrowUp")
    for _ in range(6):
        p.keyboard.press("+")
    cross("loft", "parents-loft", (50, 207))
    cross("loft", "parents", (198, 107), "ArrowRight")
    p.keyboard.press("0")
    # Walk directly through the south-facing doorway beside the garage.
    p.clock.run_for(550)
    p.keyboard.down("ArrowDown")
    p.clock.run_for(400)
    p.keyboard.up("ArrowDown")
    assert state()["stairs"]
    assert p.evaluate("""house=>FarmGame.standWhere({
        scene:'inside',house,map:'parents-up',x:377,y:225,face:'down'
    })""", home)
    p.clock.run_for(2500)
    assert state()["area"] == "parents-up" and not state().get("stairs")
    p.evaluate("FarmGame.back()")
    assert state()["area"] == "parents" and not state().get("stairs")
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get("CHROMIUM")) as browser:
            run(browser)
    print("PASS Wilmington stair travel, paired arrivals, loft turn and direct restore")
