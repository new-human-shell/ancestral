"""On Time lends a role in Jarrod's story and keeps the player's own save."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    page, errors = day["household"](browser, 11, 25)
    page.context.set_offline(True)
    page.set_default_timeout(4500)
    ev = page.evaluate

    def step():
        page.clock.run_for(350)
        assert not errors, errors

    def state():
        return ev("""({...FarmDay.position(),age:FarmYears.age(),townId:FarmTowns.key,
                      role:FarmLife.role,view:FarmGame.inspect().viewpoint})""")

    def button(name, scope):
        page.locator(scope).get_by_role("button", name=name, exact=True).click()
        step()

    def launch():
        ev("() => { FarmOnTimeTrip.play(); }")
        step()

    def arrived(role):
        s = state()
        assert s["view"] == "jason" and s["role"] == role, s
        assert s["map"] == "neighbor-jarrod-yard" and s["townId"] == "wilmington", s
        assert s["previewDate"] == "2026-12-24" and s["preview"] == 960 and s["age"] == 3, s
        assert ev("!modal.open && FarmSixQuest.season() && FarmOnTimeTrip.player().name==='Jason Wilkes'")

    def account():
        return ev("""[FarmLife.keyFor(FarmLife.profile), FarmLife.role,
                      localStorage.getItem(Homestead.storyKey),
                      localStorage.getItem('ancestral.trusted-player.v1')]""")

    def visit():
        day["walk"](page, "look", "knock", "modal")
        day["click"](page, "[data-choice=enter]")
        assert state()["map"] == "neighbor-jarrod"
        assert "COVID" in page.locator("#farm-context").text_content()
        day["walk"](page, "portal", "up", "neighbor-jarrod-up")
        day["walk"](page, "person", "past:neighbor-jarrod", "modal")
        assert page.locator(".six-progress").is_visible()

    def credits():
        # Resume the final card. Use the cartridge's real save and exit UI.
        ev("""() => {
          const seed={phase:'adventure',map:5,seen:5,done:[50,51,52],wins:[1,2],items:[],wear:{},falls:0,
            reunion:true,ended:true,nameless:{completed:true,step:6}};
          FarmLife.merge({sixFeetApartSavesV1:[{id:'complete',kind:'bookmark',at:Date.now(),state:seed}],
                          sixFeetApartAuto:false});
          FarmSixQuest.open({intent:'load',id:'complete'});
        }""")
        step()
        button("Go home", ".six-controls")
        button("Save and leave", ".six-confirm")
        assert not ev("FarmOnTimeTrip.active() || modal.open")

    ev("FarmKin.start('luna'); FarmTowns.walk('seoul')")
    step()
    before, owner = state(), account()
    assert not ev("FarmDevices.strokeApp.allowed()")
    launch()
    arrived("luna")
    assert not ev("FarmDevices.strokeApp.allowed()")
    assert ev("FarmSixQuest.canStart()")
    visit()
    day["click"](page, "[data-new-run]")
    button("Manual saves only", ".six-confirm")
    assert "COVID" in page.locator(".six-speech p").inner_text()
    day["click"](page, ".six-game [data-exit]")
    button("Save and leave", ".six-confirm")
    assert ev("FarmOnTimeTrip.active() && !modal.open")
    page.reload()
    step()
    arrived("luna")
    assert owner == account() and not ev("FarmDevices.strokeApp.allowed()")
    assert ev("FarmSixProgress.entries().length") == 1
    visit()
    day["click"](page, "[data-save-id]")
    button("Load selected save", ".six-confirm")
    assert "COVID" in page.locator(".six-speech p").inner_text()
    day["click"](page, ".six-game [data-exit]")
    button("Leave without saving", ".six-confirm")
    assert owner == account() and ev("FarmOnTimeTrip.active()")
    credits()
    assert before == state(), (before, state())

    ev("""FarmKin.start('mei'); FarmLife.set('age',15);
          FarmDay.restoreClock({preview:606,previewDate:'2013-04-01',ticking:true});
          FarmGame.recast(); FarmTowns.walk('paris')""")
    step()
    before = state()
    launch()
    arrived("mei")
    for choice in ("stay", "door", "return"):
        launch()
        day["click"](page, "[data-choice=on-time-" + choice + "]")
    assert before == state(), (before, state())

    # A profile switch must not leave Christmas running on the other phone.
    launch()
    ev("FarmKin.start('jason')")
    step()
    assert not ev("FarmOnTimeTrip.active() || FarmDay.time().preview")
    ev("FarmKin.start('mei')")
    step()
    arrived("mei")
    launch()
    day["click"](page, "[data-choice=on-time-return]")
    assert before == state(), (before, state())

    ev("FarmKin.start('jason'); FarmTowns.walk('austin')")
    step()
    launch()
    arrived("jason")
    credits()
    assert state()["map"] == "neighbor-jarrod-yard" and state()["role"] == "jason"
    assert not errors, errors
    page.close()
    print("PASS On Time role, Christmas visit, save, reload, credits, return and profile isolation")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        run(browser)
        browser.close()
