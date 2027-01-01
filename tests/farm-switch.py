"""Switch shares Faces, keeps the real player and hides the local stand-in."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    page, errors = day["household"](browser, 11, 30)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    ev = page.evaluate

    def step():
        page.clock.run_for(150)
        assert not errors, errors

    def tap(selector):
        page.locator(selector).tap()
        step()

    def snap(name):
        if os.getenv("FACES_SHOTS"):
            page.screenshot(path=Path(os.environ["FACES_SHOTS"]) / ("switch-" + name + ".png"))

    def phone(app):
        tap("#farm-telephone")
        page.locator(f"[data-app={app}]").scroll_into_view_if_needed()
        if app == "switch":
            snap("phone")
        tap(f"[data-app={app}]")

    ev("""()=>{
        window.realProfile=FarmLife.profile;
        window.journal=FarmLife.keyFor(realProfile);
        FarmGame.visitPlace(FarmRobert.location());
    }""")
    step()
    original = ev("FarmGame.inspect().player")
    npc = "FarmGame.inspect().actors.some(a=>a.id==='past:robert-young')"
    assert ev(npc)
    phone("switch")
    tiers = ev("FarmFaces.pages().map(group=>group.filter(id=>id!==FarmSunrise.id))")
    assert "robert-young" in tiers[0]
    assert page.locator(".faces-pages button").all_text_contents() == ["Primary", "Secondary", "Tertiary"]
    for index, ids in enumerate(tiers):
        tap(f'[data-face-page="{index}"]')
        assert ev("[...modal.querySelectorAll('.faces-list button')].map(b=>b.dataset.person)") == ids
    tap('[data-face-page="0"]')
    snap("grid")
    assert tiers[0][-3:] == ["robert-young", "gpt", "yhwh"]
    page.locator("[data-person=robert-young]").scroll_into_view_if_needed()
    assert page.locator("[data-person=robert-young]").evaluate(
        "b=>b.getBoundingClientRect().bottom<=b.closest('.faces-app').getBoundingClientRect().bottom")
    tap("[data-person=robert-young]")
    assert ev("FarmSixChurch.form()==='robert-young' && !modal.open")
    assert not ev(npc)
    assert ev("FarmLife.profile===realProfile && FarmLife.role==='jason' && FarmLife.keyFor(realProfile)===journal")
    assert ev("FarmGame.inspect().player") == original
    assert ev("FarmSixChurch.actor('robert-young').appearance.bandSuit")
    snap("playing")
    tap("#farm-self-return")
    assert ev(npc) and not ev("FarmSixChurch.form()")
    phone("faces")
    tap("[data-person=robert-young]")
    snap("profile")
    tap("[data-switch-to=robert-young]")
    assert ev("FarmSixChurch.form()==='robert-young'") and not ev(npc)
    phone("switch")
    assert page.locator(".faces-playing strong").inner_text() == "Robert Young"
    tap("[data-switch-self]")
    assert ev(npc)
    for index in [1, 2]:
        phone("switch")
        tap(f'[data-face-page="{index}"]')
        who = tiers[index][0]
        tap(f'[data-person="{who}"]')
        assert ev("FarmSixChurch.form()") == who
    assert ev("""()=>FarmFaces.ids.every(id=>{
        if(['gpt','yhwh'].includes(id))return true;
        const p=FarmSixChurch.actor(id);
        return FarmSprites.create(p.appearance,p.avatar,p.age).frame('down',2).width===24;
    })""")
    tap("#farm-self-return")
    # A non-admin with a Jason journal still cannot request an admin form
    # directly or by tapping an already open picker after a seat change.
    phone("switch")
    ev("""()=>{
        window.trust='ancestral.trusted-player.v1';
        window.setPlayer=role=>localStorage.setItem(trust,'a'.repeat(16)+'.'+role);
        setPlayer('b'.repeat(32));
    }""")
    tap("[data-person=ramya]")
    assert ev("!FarmSixChurch.form() && !FarmSixChurch.selectForm('ramya')")
    tap(".pocket-return")
    assert not page.locator("[data-app=switch]").count()
    tap("[data-app=faces]")
    tap("[data-person=robert-young]")
    assert not page.locator("[data-switch-to]").count()
    ev("closeModal(); FarmLife.open('switch')")
    assert ev("!modal.open && !FarmSixChurch.forms().length")
    ev("FarmLife.set('weForm','robert-young')")
    assert not ev("FarmSixChurch.form()")
    for role in ["mei", "ramya", "jason"]:
        ev("role=>setPlayer(role)", role)
        assert ev("FarmSixChurch.admin()")
    assert ev("""()=>{
        const key='ancestral.joined-world.v1';
        const roles=['luna','p1234567890ab','mei','ramya','jason'];
        const result=roles.map(role=>{
            localStorage.setItem(key,JSON.stringify({group:'home',role,key:'c'.repeat(64)}));
            return FarmSixChurch.admin();
        });
        localStorage.removeItem(key);
        return result;
    }""") == [False, False, True, True, True]
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or os.getenv("CHROMIUM_EXECUTABLE")) as browser:
        run(browser)
    print("PASS Switch, Faces, three tiers, seat permissions, same-room return and profile isolation")
