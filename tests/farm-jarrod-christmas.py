"""A visit through Jarrod's front door, live and on the story calendar."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
home, loft = "neighbor-jarrod", "neighbor-jarrod-up"
jarrod, cindy = "past:neighbor-jarrod", "past:neighbor-cindy"


def run(browser):
    p, errors = day["household"](browser, 18, 30, vacation=True)
    ev = p.evaluate

    def enter(place):
        ev("id=>FarmGame.visitPlace(id)", place)
        p.clock.run_for(100)

    def warning():
        return "COVID" in p.locator("#farm-context").text_content()

    def talk(who):
        day["walk"](p, "person", who, "modal")
        text = p.locator("#modal .little-life").inner_text()
        day["click"](p, "#modal [data-choice=done]")
        return text

    assert ev("!FarmDay.time().preview&&FarmJarrod.christmas2026()")
    enter(home + "-yard")
    day["walk"](p, "look", "knock", "modal")
    day["click"](p, "#modal [data-choice=enter]")
    assert day["data"](p)["area"] == home and not ev("modal.open")
    note = p.locator("#farm-context").inner_text()
    assert all(word in note for word in ("Mrs. Drobot", "Jason", "Jarrod", "COVID", "catch")), note
    assert "COVID" not in talk(cindy)
    day["walk"](p, "portal", "up", loft)
    assert not warning() and jarrod in day["actors"](p)
    # Closing the opening must never redirect the next tap to small talk.
    for visit in range(3):
        day["walk"](p, "person", jarrod, "modal")
        # Returning to Jarrod must still open the explicit chooser, even when
        # there is exactly one save. Never resume on the player's behalf.
        assert p.locator(".six-progress").is_visible()
        cards = p.locator("[data-save-id]")
        assert cards.count() == min(visit, 1)
        if visit:
            assert "Jarrod’s room" in cards.first.inner_text()
            cards.first.click()
            p.locator(".six-confirm").get_by_role("button", name="Load selected save").click()
        else:
            p.locator("[data-new-run]").click()
            p.locator(".six-confirm").get_by_role("button", name="Manual saves only").click()
        p.clock.run_for(100)
        assert "COVID" in p.locator(".six-speech p").inner_text()
        day["click"](p, ".six-game [data-exit]")
        leave = "Leave without saving" if visit else "Save and leave"
        p.locator(".six-confirm").get_by_role("button", name=leave).click()
        p.clock.run_for(100)
        assert not ev("modal.open")
    assert ev("""()=>{
      const person=FarmElsewhere.locals('neighbor-jarrod-up',FarmDay.time())[0];
      const src=FarmSprites.create(person.appearance,0,person.age,false).frame('left',0);
      const c=document.createElement('canvas');c.width=c.height=48;
      const d=c.getContext('2d'),p=FarmArt.brush(d);
      const poses=new Set();
      for(let i=0;i<150;i++){
        d.clearRect(0,0,48,48);
        FarmJarrod.sprite(d,p,{person,face:'left'},src,24,40,i/10);
        poses.add(c.toDataURL());
      }
      return person.jarrodHoliday&&poses.size>=3;
    }""")
    day["walk"](p, "portal", "exit", home)
    assert not warning()
    # A change at the growth chart shifts the world year, including this visit.
    assert ev("""()=>{
      FarmLife.set('age',5);
      const active=FarmJarrod.christmas2026();
      FarmLife.set('age',3);
      return !active&&FarmJarrod.christmas2026();
    }""")

    for date, active in [("2026-12-19", False), ("2026-12-20", True),
                         ("2027-01-02", True), ("2027-01-03", False),
                         ("2027-12-25", False)]:
        day["preview_date"](p, date)
        enter(home + "-yard")
        enter(home)
        assert ev("FarmJarrod.christmas2026()") == active, date
        assert ev("!!FarmWilmingtonMusic.showtime(FarmDay.time())?.live") != active, date
        assert warning() == active, date
        enter(loft)
        assert (jarrod in day["actors"](p)) == active, date  # otherwise at his evening show
        assert not warning()

    day["preview_date"](p, "2026-12-25")
    for role in ("mei", "jason"):
        ev("""role=>FarmGame.open({visiting:true,profile:{...Homestead.actor(role),id:'visiting-'+role},
            houses:[{id:'home',name:'Home',residents:[]}]})""", role)
        enter(home + "-yard")
        enter(home)
        assert ev("FarmLife.visiting") and warning() == (role == "jason")
        enter(loft)
        assert jarrod in day["actors"](p)
        # Both are playable leads. Only Jason gets the personalized warning.
        day["walk"](p, "person", jarrod, "modal")
        assert p.locator(".six-game").is_visible()
        day["click"](p, ".six-game [data-exit]")
    assert not errors, errors
    p.close()
    print("PASS Jarrod’s Christmas visit, friends, guests and calendar boundaries")


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        run(b)
        b.close()
