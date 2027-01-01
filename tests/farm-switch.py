"""Switch and Visit share Faces, phone icons and admin permissions."""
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

    icons = {}

    def phone(app):
        tap("#farm-telephone")
        if not icons:
            for name in ("switch", "visit"):
                icons[name] = page.locator(f"[data-app={name}] canvas").evaluate("c=>c.toDataURL()")
            assert icons["visit"] != icons["switch"]
        page.locator(f"[data-app={app}]").scroll_into_view_if_needed()
        if app == "switch":
            snap("phone")
        tap(f"[data-app={app}]")

    def check_picker():
        assert page.locator(".faces-pages button").all_text_contents() == ["Primary", "Secondary", "Tertiary"]
        for index, ids in enumerate(tiers):
            tap(f'[data-face-page="{index}"]')
            assert ev("[...modal.querySelectorAll('.faces-list button')].map(b=>b.dataset.person)") == ids
        tap('[data-face-page="0"]')

    def arrived(area, actor):
        assert ev("!modal.open && !FarmSixChurch.form() && !FarmFollow.target")
        assert ev("FarmLife.profile===realProfile && FarmLife.keyFor(realProfile)===journal")
        state = day["data"](page)
        assert state["area"] == area
        target = next(a for a in state["actors"] if a["id"] == actor)
        assert sum((target[k] - state["player"][k])**2 for k in ("x", "y")) <= 42**2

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
    check_picker()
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
    for app, pixels in icons.items():
        button = page.locator(f"[data-{app}-to=robert-young]")
        assert button.inner_text() == ""
        assert button.get_attribute("aria-label") == ("Switch to" if app == "switch" else "Visit") + " Robert Young"
        assert button.evaluate("""b=>{
            const icon=b.querySelector('canvas').getBoundingClientRect(), tap=b.getBoundingClientRect();
            return 0<icon.width && icon.width===icon.height && icon.width<=28 &&
                40<=tap.width && tap.width<=48 && 40<=tap.height && tap.height<=48;
        }""")
        assert button.locator("canvas").evaluate("c=>c.toDataURL()") == pixels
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
    phone("visit")
    check_picker()
    assert not page.locator(".faces-playing").count()
    tap("[data-person=luna]")
    arrived("school", "luna")
    phone("visit")
    page.fill(".faces-search input", "Yury Kiselev")
    tap("[data-person=yury-kiselev]")
    arrived("elsewhen", "meeting:yury-kiselev")
    phone("visit")
    tap("[data-person=robert-young]")
    arrived(ev("FarmRobert.location()"), "past:robert-young")
    assert "meeting:yury-kiselev" not in day["actors"](page)
    # A non-admin with a Jason journal cannot use an already open picker
    # after a seat change or request either admin action directly.
    phone("visit")
    ev("""()=>{
        window.trust='ancestral.trusted-player.v1';
        window.setPlayer=role=>localStorage.setItem(trust,'a'.repeat(16)+'.'+role);
        setPlayer('b'.repeat(32));
    }""")
    tap("[data-person=luna]")
    assert ev("FarmGame.inspect().area===FarmRobert.location()")
    assert ev("!FarmGame.visitFace('luna') && FarmGame.inspect().area===FarmRobert.location()")
    ev("closeModal(); setPlayer('jason')")
    phone("switch")
    ev("setPlayer('b'.repeat(32))")
    tap("[data-person=ramya]")
    assert ev("!FarmSixChurch.form() && !FarmSixChurch.selectForm('ramya')")
    tap(".pocket-return")
    assert not page.locator("[data-app=switch], [data-app=visit]").count()
    tap("[data-app=faces]")
    tap("[data-person=robert-young]")
    assert not page.locator("[data-switch-to], [data-visit-to]").count()
    ev("closeModal(); FarmLife.open('switch'); FarmLife.open('visit')")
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
    print("PASS Switch, Visit, shared profile icons, three tiers, travel, seat permissions and profile isolation")
