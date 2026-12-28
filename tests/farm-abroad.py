"""Walk twelve new maps and carry keepsakes between them while offline."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

elsewhere = runpy.run_path(str(Path(__file__).with_name("farm-elsewhere.py")))
farm = elsewhere["farm"]


def run(browser):
    p, errors = farm.household(browser, 10, 30)
    p.context.set_offline(True)
    p.set_viewport_size({"width": 360, "height": 740})
    p.set_default_timeout(3000)
    places = ("losangeles-street losangeles-home newyork-street newyork-home "
              "waterloo-campus waterloo-home seattle-street seattle-home "
              "london-street london-river paris-street paris-river").split()
    check = elsewhere["check_maps"]
    check.__globals__["AREAS"] = places
    check(p)

    def snap(name):
        if os.getenv("ABROAD_SHOTS"):
            p.screenshot(path=str(Path(os.environ["ABROAD_SHOTS"])/(name + ".png")))

    def visit(place, day):
        farm.preview_date(p, day)
        p.evaluate("k => FarmGame.visitPlace(k)", place)
        p.clock.run_for(160)
        assert farm.data(p)["area"] == place
        assert not errors, errors

    def walk(key, kind="look", after="modal"):
        farm.walk(p, kind, key, after, 30000)
        assert not errors, errors

    def choose(*keys):
        for key in keys:
            selector = f'#modal [data-choice="{key}"]'
            assert p.locator(selector).is_visible(), (key, body(), errors)
            farm.click(p, selector)
            assert not errors, errors

    def body():
        return p.locator("#modal").inner_text()

    def close():
        farm.click(p, "#modal .close")

    visit("newyork-street", "2001-05-22")
    walk("home", "portal", "newyork-home")
    assert "history:ramya" in farm.actors(p), farm.actors(p)
    walk("crib")
    choose("stay")
    assert "fingers" in body()
    close()
    walk("street", "portal", "newyork-street")
    walk("exchange", "portal", "trading")
    assert p.evaluate("FarmTowns.key") == "newyork"

    visit("losangeles-street", "2014-09-10")
    snap("griffith")
    walk("griffith")
    choose("focus", "right", "right", "right")
    assert "Saturn" in body()
    snap("saturn")
    choose("sketch")
    close()
    walk("home", "portal", "losangeles-home")
    assert "history:mei" in farm.actors(p)
    walk("chart")
    assert "graphite" in body()
    close()
    walk("history:mei", "person")
    close()

    visit("waterloo-campus", "2020-11-04")
    walk("davis")
    choose("lab", "red", "retry", "green", "blue", "retry", "red")
    assert "last in, first out" in body()
    close()
    walk("home", "portal", "waterloo-home")
    walk("notebook")
    assert "remember" in body()
    close()

    visit("seattle-street", "2023-08-17")
    walk("market")
    choose("flowers", "carry")
    assert p.evaluate("FarmLife.get('abroadFlowers')") == "carry"
    walk("home", "portal", "seattle-home")
    walk("vase")
    choose("arrange")
    assert p.evaluate("FarmLife.get('abroadFlowers')") == "home"
    close()
    walk("remote")
    assert "San Diego" in body()
    close()

    visit("london-street", "2023-09-21")
    walk("big-ben")
    choose("photo", "keep")
    close()
    walk("river", "portal", "london-river")
    snap("thames")
    walk("bridge")
    choose("photo", "keep")
    snap("postcard")
    close()
    walk("street", "portal", "london-street")
    visit("paris-street", "2024-02-25")
    walk("river", "portal", "paris-river")
    walk("cathedral")
    choose("photo", "keep", "next-card")
    assert "Thames" in body()
    close()
    walk("louvre")
    choose("photo", "keep")
    assert p.evaluate("FarmLife.get('abroadCards').length") == 3
    close()
    walk("exit", "portal", "crossroads")
    assert p.evaluate("FarmTowns.key") == "paris"

    p.reload()
    p.clock.run_for(200)
    assert p.evaluate("FarmLife.get('abroadFlowers')") == "home"
    assert p.evaluate("FarmLife.get('abroadCards').length") == 3
    assert p.evaluate("FarmLife.get('abroadStack') && FarmLife.get('abroadRings')")
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        run(browser)
        browser.close()
    print("PASS six cities, routes, telescope, CS exercise, bouquet and postcard tin")
