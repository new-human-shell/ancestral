"""Walk the city maps and carry keepsakes between them while offline."""
import importlib.util
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location("farm_elsewhere", Path(__file__).with_name("farm-elsewhere.py"))
elsewhere = importlib.util.module_from_spec(spec)
spec.loader.exec_module(elsewhere)
farm = elsewhere.farm


def run(browser):
    p, errors = farm.household(browser, 10, 30)
    p.context.set_offline(True)
    p.set_viewport_size({"width": 360, "height": 740})
    p.set_default_timeout(3000)
    p.set_default_navigation_timeout(60000)
    elsewhere.AREAS = ("losangeles-street losangeles-home losangeles-monterey losangeles-elac "
                       "newyork-street newyork-home "
                       "waterloo-campus waterloo-home seattle-street seattle-home "
                       "london-street london-river paris-street paris-river").split()
    elsewhere.check_maps(p)
    assert p.evaluate("""places => places.every(id => {
      const city = FarmTowns.cityFor(id);
      return id.split('-')[0] === city && FarmTowns.routable(id) &&
        FarmTowns.route('austin', city).at(-1).to.id === city;
    })""", elsewhere.AREAS)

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

    visit("newyork-street", "2001-05-21")
    walk("home", "portal", "newyork-home")
    assert "history:ramya" not in farm.actors(p)
    farm.preview_date(p, "2001-05-22")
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
    assert "history:mei" not in farm.actors(p)
    assert p.evaluate("FarmFamilyHistory.find('mei', FarmDay.time()).door") == "losangeles-elac"
    walk("chart")
    assert "graphite" in body()
    close()
    walk("north")
    choose("mei")
    assert p.evaluate("FarmTowns.guiding") == "losangeles"
    walk("north")
    choose("coast")
    assert p.evaluate("FarmTowns.guiding") == "santabarbara"
    p.evaluate("FarmTowns.guide('')")
    walk("exit", "portal", "crossroads")
    assert p.evaluate("FarmTowns.key") == "losangeles"

    visit("waterloo-campus", "2020-11-04")
    assert "history:ramya" in farm.actors(p)
    walk("davis")
    choose("lab", "red", "retry", "green", "blue", "retry", "red")
    assert "last in, first out" in body()
    close()
    walk("home", "portal", "waterloo-home")
    assert "history:uncle" in farm.actors(p) and "history:ramya" not in farm.actors(p)
    farm.preview(p, 17*60)
    assert "history:ramya" in farm.actors(p)
    walk("notebook")
    assert "remember" in body()
    close()
    farm.preview(p, 10*60 + 30)

    visit("seattle-street", "2023-08-17")
    walk("market")
    choose("flowers", "carry")
    assert p.evaluate("FarmLife.get('abroadFlowers')") == "carry"
    walk("home", "portal", "seattle-home")
    assert {"history:aunt", "history:cousin", "history:ramya"} <= set(farm.actors(p))
    walk("vase")
    choose("arrange")
    assert p.evaluate("FarmLife.get('abroadFlowers')") == "home"
    close()
    walk("remote")
    assert "San Diego" in body()
    close()
    farm.preview_date(p, "2023-08-19")
    assert "history:ramya" not in farm.actors(p)
    walk("street", "portal", "seattle-street")
    assert "history:ramya" in farm.actors(p)

    visit("london-street", "2023-09-21")
    walk("history:ramya", "person")
    assert "London" in body()
    choose("stay")
    close()
    walk("big-ben")
    choose("photo", "keep")
    assert "With Ramya" in body()
    clock_card = p.locator(".life-pixel").evaluate("c => c.toDataURL()")
    choose("back")
    assert "October 20" in body()
    choose("front")
    close()
    farm.preview(p, 16*60)
    assert "history:ramya" not in farm.actors(p)
    walk("river", "portal", "london-river")
    assert "history:ramya" in farm.actors(p)
    snap("thames")
    walk("bridge")
    choose("photo", "keep")
    snap("postcard")
    close()
    walk("street", "portal", "london-street")
    farm.preview(p, 10*60 + 30)
    for day, present in (("2023-10-01", False), ("2023-10-20", True), ("2023-11-19", False)):
        farm.preview_date(p, day)
        assert ("history:ramya" in farm.actors(p)) == present
    farm.preview(p, 19*60)
    visit("paris-street", "2024-02-25")
    walk("river", "portal", "paris-river")
    walk("cathedral")
    choose("photo", "keep", "next-card")
    assert "Thames" in body()
    choose("next-card")
    assert "With Ramya" in body()
    assert p.locator(".life-pixel").evaluate("c => c.toDataURL()") == clock_card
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
