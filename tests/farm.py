"""Exercise the homestead through touch, keyboard and the normal family and inbox UI."""
import json
import os
import re
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeout, expect, sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / "app/src/main/assets"
ME, ROWAN, ELLIS = "+10005550001", "+10005550002", "+10005550003"
LETTER = "The seedlings are ready <3"
FAMILY = {
    "version": 1,
    "profile": {"id": "self", "name": "Avery"},
    "members": [
        {"id": "rowan", "name": "Rowan", "relation": "Wife", "phone": ROWAN, "likes": "Peaches"},
        {"id": "piper", "name": "Piper", "relation": "Daughter", "birthday": "2021-04-09"},
        {"id": "ellis", "name": "Ellis", "relation": "Mother", "phone": ELLIS},
    ],
    "projects": [],
}


def scene(page):
    return page.evaluate("FarmGame.inspect()")


def show_settings(page):
    page.click("#farm-settings")
    page.click('#kit-family')
    expect(page.locator("#back-to-farm")).to_be_visible()


def test_family_settings(page):
    show_settings(page)
    page.click("nav [data-tab=family]")
    page.click("[data-act=farm-houses]")
    page.click('[data-act=farm-house][data-id="home"]')
    page.fill('[name="houseName"]', "Juniper Cottage")
    page.click("#editor button[type=submit]")
    assert page.evaluate("state.farm.names.home") == "Juniper Cottage"
    page.click("[data-act=farm-houses]")
    page.click('[data-act=farm-house][data-id="kin:ellis"]')
    page.click('[data-act=farm-residence][data-id="ellis"]')
    page.select_option('[name="residence"]', "home")
    page.click("#editor button[type=submit]")
    assert page.evaluate("state.farm.residence.ellis") == "home"
    page.click("[data-act=farm-houses]")
    page.click('[data-act=farm-house][data-id="home"]')
    page.click('[data-act=farm-residence][data-id="ellis"]')
    page.select_option('[name="residence"]', "")
    page.click("#editor button[type=submit]")
    assert page.evaluate("state.farm.residence.ellis || null") is None
    page.click("#back-to-farm")
    page.reload()
    expect(page.locator("#farm-settings")).to_be_visible()
    assert page.evaluate("state.farm.names.home") == "Juniper Cottage"


def connect(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    page.set_default_timeout(7000)
    packets = []

    def relay(op, args):
        packets.append(op)
        if op == "status":
            return {"phone": ME}
        if op == "inbox":
            return {"threads": [{"peer": ROWAN, "at": 1000, "lastId": 17}], "nextBefore": None}
        if op == "thread":
            rows = [{"id": 16, "from": ME, "to": ROWAN, "body": "My own outbound message.", "at": 900},
                    {"id": 17, "from": ROWAN, "to": ME, "body": LETTER, "at": 1000}]
            return {"messages": rows if args.get("peer") == ROWAN else [], "registered": True, "nextBefore": None}
        if op == "peer":
            return {"registered": True}
        raise AssertionError("Unexpected farm test relay operation " + op)

    page.expose_function("relayFixture", relay)
    page.add_init_script("""
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        window.AncestralNative = {
            load:()=>localStorage.family || JSON.stringify(FIXTURE),
            save:s=>{localStorage.family=s;return true},
            smsAccess:()=>'{"read":false,"send":false}',
            mailRequest:(id,op,args)=>relayFixture(op,JSON.parse(args)).then(r=>mailResult(id,true,r))
        };
    """.replace("FIXTURE", json.dumps(FAMILY)))
    return page, packets


def interact(page, kind, ident=None):
    """Walk to offscreen houses, then use the same touch target as a person playing."""
    before = scene(page)["scene"]
    canvas = page.locator("#farm-canvas")
    for _ in range(35):
        current = scene(page)
        target = next(t for t in current["targets"] if t["kind"] == kind and (ident is None or t["id"] == ident))
        near = current["near"] or {}
        if near.get("kind") == kind and near.get("id") == target["id"]:
            page.locator("#farm-action").tap()
            break
        pos_x = target["x"] - current["camera"]["x"]
        pos_y = target["y"] - current["camera"]["y"] - 4
        if 4 <= pos_x <= current["width"]-4 and 2 <= pos_y <= current["height"]-2:
            rect = canvas.bounding_box()
            page.touchscreen.tap(rect["x"]+pos_x*rect["width"]/current["width"],
                                 rect["y"]+pos_y*rect["height"]/current["height"])
            for _ in range(15):
                page.clock.run_for(200)
                if scene(page)["scene"] != before or page.locator("dialog[open]").count():
                    return
            continue
        if pos_x < 4 or pos_x > current["width"]-4:
            key = "ArrowLeft" if pos_x < 4 else "ArrowRight"
        else:
            key = "ArrowUp" if pos_y < 2 else "ArrowDown"
        page.keyboard.down(key)
        page.clock.run_for(200)
        page.keyboard.up(key)
    else:
        raise AssertionError(("Could not reach", kind, ident, scene(page)))


def test_movement_and_messages(page):
    start = scene(page)
    right = page.locator("#farm-right").bounding_box()
    cdp = page.context.new_cdp_session(page)
    point = {"x":right["x"]+right["width"]/2,"y":right["y"]+right["height"]/2}
    cdp.send("Input.dispatchTouchEvent", {"type":"touchStart","touchPoints":[point]})
    page.clock.run_for(220)
    cdp.send("Input.dispatchTouchEvent", {"type":"touchEnd","touchPoints":[]})
    assert scene(page)["player"]["x"] > start["player"]["x"]
    interact(page, "door", "home")
    inside = scene(page)
    assert inside["scene"] == "inside" and inside["houseId"] == "home"
    assert {p["id"] for p in inside["actors"]} == {"rowan","piper"}
    interact(page, "person", "rowan")
    expect(page.locator("#farm-speech")).to_have_text("I have something to tell you.")
    expect(page.locator("#farm-read")).to_have_text("Read message")
    page.locator("#farm-read").tap()
    expect(page.locator("#farm-speech")).to_have_text(LETTER)
    page.click("#modal [data-act=close-modal]")
    interact(page, "person", "piper")
    expect(page.locator("#farm-speech")).not_to_have_text("")
    expect(page.locator("#farm-read")).to_be_hidden()
    page.click("#modal [data-act=close-modal]")
    interact(page, "phone")
    assert page.locator("[data-act=farm-phone-person]").count() == 1
    page.click('[data-act=farm-phone-person][data-id="ellis"]')
    expect(page.locator("#sms-body")).to_be_visible()
    expect(page.locator("[data-act=mail-channel][data-id=app]")).to_be_visible()
    expect(page.locator("[data-act=mail-channel][data-id=sms]")).to_be_visible()
    page.click("#back-to-farm")
    if scene(page)["scene"] == "inside":
        interact(page, "exit")
    # The distant gate is hidden beyond the porch. Zoom out and let the
    # ordinary walk-to-door route take us around the sign and flower beds.
    page.locator("#farm-zoom").tap()
    assert scene(page)["width"] > start["width"]
    interact(page, "door", "kin:ellis")
    assert scene(page)["houseId"] == "kin:ellis"
    assert {p["id"] for p in scene(page)["actors"]} == {"ellis"}
    page.locator("#farm-zoom").tap()
    assert scene(page)["width"] == start["width"]


def test_controller(page):
    """Both thumbs work together. Layout stays physically consistent with RTL or rotation."""
    for width, height, direction in [(320, 568, "ltr"), (375, 667, "rtl"), (667, 375, "ltr")]:
        page.set_viewport_size({"width": width, "height": height})
        page.evaluate("dir => document.documentElement.dir = dir", direction)
        boxes = {id: page.locator("#farm-" + id).bounding_box() for id in
                 ["up", "right", "down", "left", "homes", "action", "cancel", "telephone", "start", "select", "zl", "zr"]}
        for box in boxes.values():
            assert box and box["x"] >= -1 and box["x"]+box["width"] <= width+1 and box["y"]+box["height"] <= height+1
        assert boxes["left"]["x"] < boxes["down"]["x"] < boxes["right"]["x"] < boxes["select"]["x"]
        assert boxes["select"]["x"] < boxes["telephone"]["x"] < boxes["homes"]["x"] < boxes["action"]["x"]
        assert boxes["homes"]["y"] < boxes["action"]["y"] < boxes["cancel"]["y"]
        assert boxes["zl"]["y"] < boxes["up"]["y"] and boxes["zr"]["y"] < boxes["homes"]["y"]
    page.set_viewport_size({"width":390, "height":844})
    page.evaluate("document.documentElement.dir = 'ltr'")

    page.locator("#farm-select").tap()
    assert page.evaluate("modal.open && !modal.innerText.startsWith('Farm controls') && (FarmSpaceTime.allowed()?!!modal.querySelector('.st-tabs'):!!modal.querySelector('[data-app]'))")
    assert page.locator('#farm-zl').inner_text() == 'L'
    assert page.locator('#farm-zr').inner_text() == 'R'
    page.get_by_role("button", name="Close", exact=True).tap()
    page.locator("#farm-homes").tap()
    expect(page.get_by_role("heading", name="Homes on the farm")).to_be_visible()
    page.get_by_role("button", name="Close", exact=True).tap()
    page.locator("#farm-telephone").tap()
    expect(page.get_by_role("heading", name="My phone")).to_be_visible()
    page.locator('[data-shortcut="calls"]').tap()
    expect(page.get_by_role("heading", name="Calls")).to_be_visible()
    expect(page.locator('[data-choice=voicemail]')).to_be_visible()
    page.get_by_role("button", name="Close", exact=True).tap()
    page.locator("#farm-start").tap()
    page.click('#kit-family')
    expect(page.locator("#back-to-farm")).to_be_visible()
    page.locator("#back-to-farm").tap()
    page.locator("#farm-zr").tap()
    expect(page.locator('[data-tool="axe"]')).to_have_attribute("aria-pressed","true")
    page.locator("#farm-zl").tap()
    expect(page.locator('[data-tool="phone"]')).to_have_attribute("aria-pressed","true")
    page.keyboard.press("Tab")
    expect(page.locator("#farm-action")).to_have_accessible_name("Walk to · Our house")
    # The porch signs share the same focus loop as the two front doors.
    for _ in range(2):
        page.keyboard.press("Shift+Tab")
        expect(page.locator("#farm-action")).to_have_accessible_name("Walk to · Porch sign")
    page.keyboard.press("Shift+Tab")
    expect(page.locator("#farm-action")).to_have_accessible_name("Walk to · Ellis’s house")
    page.locator("#farm-cancel").tap()
    expect(page.locator("#farm-action")).to_have_accessible_name("Enter · Our house")

    # A real second contact is non-primary and may never synthesize a click.
    session = page.context.new_cdp_session(page)
    def point(id, selector):
        box = page.locator(selector).bounding_box()
        return {"id":id, "x":box["x"]+box["width"]/2,"y":box["y"]+box["height"]/2}
    right, upper = point(1, "#farm-right"), point(1, "#farm-up")
    neutral = dict(right, x=upper["x"])
    outside = dict(right, y=right["y"]-170)
    page.evaluate("""() => {
        window.padEvents = [];
        for (const name of ['pointerdown','pointermove','pointerup','pointercancel','gotpointercapture','lostpointercapture']) {
            document.addEventListener(name,e=>window.padEvents.push({
                type:name,id:e.pointerId,x:e.clientX,y:e.clientY,target:e.target.id||e.target.className
            }),true);
        }
    }""")
    session.send("Input.dispatchTouchEvent", {"type":"touchStart","touchPoints":[right]})
    expect(page.locator("#farm-right")).to_have_class(re.compile(r"\bpressed\b"))
    # WebKit and Chromium may report the touched arrow giving up its implicit capture
    # as the D-pad takes explicit capture. That descendant notification bubbles to the pad.
    page.evaluate("""() => document.querySelector('#farm-right .farm-arrow').dispatchEvent(
        new PointerEvent('lostpointercapture',{bubbles:true,pointerId:padEvents[0].id}))""")
    expect(page.locator("#farm-right")).to_have_class(re.compile(r"\bpressed\b"))
    for contact, active in [(neutral, None), (upper, "farm-up"), (outside, None), (right, None)]:
        previous = page.evaluate("padEvents.length")
        session.send("Input.dispatchTouchEvent", {"type":"touchMove","touchPoints":[contact]})
        try:
            page.wait_for_function("""([offset,point,active]) => {
                const delivered=padEvents.slice(offset).some(e=>e.type==='pointermove'
                    && Math.abs(e.x-point.x)<2 && Math.abs(e.y-point.y)<2);
                return delivered && (document.querySelector('.farm-direction.pressed')?.id||null)===active;
            }""", arg=[previous,contact,active], polling=16, timeout=3000)
        except PlaywrightTimeout as error:
            info = page.evaluate("({events:padEvents,pressed:document.querySelector('.farm-direction.pressed')?.id})")
            raise AssertionError(("D-pad roll",contact,active,info)) from error
    session.send("Input.dispatchTouchEvent", {"type":"touchEnd","touchPoints":[]})
    page.reload()
    expect(page.locator("#farm-action")).to_have_accessible_name("Enter · Our house")

    up, action = point(2, "#farm-up"), point(3, "#farm-action")
    for event, points in [("touchStart",[up]), ("touchStart",[up,action]), ("touchEnd",[up]), ("touchEnd",[])]:
        session.send("Input.dispatchTouchEvent", {"type":event,"touchPoints":points})
    assert scene(page)["scene"] == "inside", "Second thumb failed to enter the house"
    page.locator("#farm-cancel").tap()
    assert scene(page)["scene"] == "outside"


def test_eight_way_walk(page):
    """A single thumb can start in a corner, stop, and roll around the cross."""
    page.reload()
    expect(page.locator("#farm-settings")).to_be_visible()
    session = page.context.new_cdp_session(page)
    pad = page.locator(".farm-dpad").bounding_box()
    cx, cy = pad["x"] + pad["width"]/2, pad["y"] + pad["height"]/2
    dx, dy = pad["width"]/3, pad["height"]/3
    pressed = page.locator(".farm-direction.pressed")

    def touch(event, xy=None, directions=()):
        points = [] if xy is None else [{"x": xy[0], "y": xy[1], "id": 1}]
        session.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})
        expect(pressed).to_have_count(len(directions))
        assert set(pressed.evaluate_all("buttons => buttons.map(b => b.dataset.dir)")) == set(directions)

    def after_step():
        page.clock.run_for(140)
        return scene(page)["player"]

    start = scene(page)["player"]
    touch("touchStart", (cx-dx, cy+dy), ("left", "down"))
    low = after_step()
    assert low["x"] < start["x"] and low["y"] > start["y"]
    touch("touchMove", (cx, cy))
    assert not after_step()["walking"]
    for x, y, directions in [
        (-1, 0, ("left",)), (-1, -1, ("left", "up")), (0, -1, ("up",)),
        (1, -1, ("up", "right")), (1, 0, ("right",)), (1, 1, ("right", "down")), (0, 1, ("down",)),
    ]:
        touch("touchMove", (cx+x*dx, cy+y*dy), directions)
    touch("touchEnd")
    assert not after_step()["walking"]

    # A slightly imprecise press still hits the corner even next to a screen edge.
    corner = (max(1, pad["x"]-10), min(page.viewport_size["height"]-1, pad["y"]+pad["height"]+6))
    touch("touchStart", corner, ("left", "down"))
    touch("touchCancel")
    assert not after_step()["walking"]
    session.detach()

    before = scene(page)["player"]
    page.keyboard.down("ArrowRight")
    page.keyboard.down("ArrowDown")
    moved = after_step()
    assert moved["x"] > before["x"] and moved["y"] > before["y"]
    page.keyboard.up("ArrowRight")
    page.keyboard.up("ArrowDown")
    assert not after_step()["walking"]


def run():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        page, packets = connect(browser)
        faults = []
        page.on("pageerror", lambda error: faults.append(str(error)))
        print("Farm test browser",browser.version,flush=True)
        page.goto((ASSETS / "index.html").as_uri())
        expect(page.locator("#farm-settings")).to_be_visible()
        assert scene(page)["scene"] == "outside"
        assert set(door["id"] for door in scene(page)["doors"]) == {"home", "kin:ellis"}
        test_controller(page)
        page.clock.install()
        test_family_settings(page)
        test_movement_and_messages(page)
        test_eight_way_walk(page)
        assert "thread" in packets and not faults, faults
        browser.close()
    print("PASS eight-way walking, household defaults, names, incoming letter, distant house and phone")


if __name__ == "__main__":
    run()
    # Run complete recent journeys with the same browser as the farm checks.
    import subprocess, sys
    from pathlib import Path
    tests = Path(__file__).parent
    for trip in ["rollcall","along","return","passing","row","present","wires"]:
        subprocess.run([sys.executable, str(tests / ("farm-" + trip + ".py"))], check=True)
    if os.environ.get("GITHUB_ACTIONS"):
        subprocess.run(["node", str(tests / "farm-score-book.cjs")], check=True)
