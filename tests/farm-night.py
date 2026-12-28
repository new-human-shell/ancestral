"""Exercise an evening, a cold launch after midnight and an uninvited visit."""
import importlib.util
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location("farm_day", Path(__file__).with_name("farm-day.py"))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def pixel_data(p, x, y, w, h):
    return p.evaluate("""([x,y,w,h]) => {
        const camera=FarmGame.inspect().camera;
        const ctx=document.querySelector('#farm-canvas').getContext('2d');
        return Array.from(ctx.getImageData(x-camera.x,y-camera.y,w,h).data);
    }""", [x, y, w, h])


def mask_pixels(p):
    # Count the pink satin at Mei's eye level, excluding the pillow and quilt.
    data = pixel_data(p, 263, 46, 18, 9)
    return sum(data[i:i+3] == [239, 159, 186] for i in range(0, len(data), 4))


def bed(p):
    farm.walk(p, "bed", "king", "bed")
    assert p.locator(".night-choices").is_visible()
    assert p.locator(".night-choices button").all_text_contents() == [
        "Stay awake", "Get the girls to sleep"
    ]


def monitor(p, status):
    farm.walk(p, "look", "baby-monitor", "modal")
    assert p.locator(".night-readout strong").inner_text() == status
    canvas = p.locator(".night-unit canvas")
    assert canvas.evaluate("""c=>{
        const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        const shades=new Set();
        for(let i=0;i<pixels.length;i+=4){
            if(pixels[i+1]<pixels[i] || pixels[i+1]<pixels[i+2])return false;
            shades.add(pixels[i+1]);
        }
        return c.width===68 && c.height===62 && shades.size>5;
    }""")
    first = canvas.evaluate("c=>c.toDataURL()")
    p.clock.run_for(550)
    assert first != canvas.evaluate("c=>c.toDataURL()")
    farm.click(p, "#modal .close")


def check_dark(p):
    s = farm.data(p)
    assert s["asleep"] and s["sitting"] == "bed" and s["time"]["lightsOut"]
    assert not p.locator(".night-choices").is_visible()
    assert p.evaluate("FarmOutings.adultShow().on === false")
    # In the visitor scene Solomon’s sprite is a file:// image, which blocks canvas reads.
    if not s["visiting"]:
        assert max(pixel_data(p, 250, 40, 80, 55)[1::4]) < 50


def test_evening(browser):
    p, errors = farm.household(browser, 21, 30)
    p.set_default_timeout(3000)
    farm.walk(p, "door", "home", "rabbit")
    bed(p)
    frames = []
    for i, name in enumerate(["SpongeBob", "South Park", "Harry Potter"]):
        farm.click(p, "#farm-stay-awake" if i == 0 else "#farm-action")
        selector = f'[data-channel="{i}"]'
        assert name in p.locator(selector).inner_text()
        farm.click(p, selector)
        assert farm.data(p)["sitting"] == "bed"
        frame = pixel_data(p, 326, 103, 40, 22)
        p.clock.run_for(750)
        assert frame != pixel_data(p, 326, 103, 40, 22)
        assert frame not in frames
        frames.append(frame)
    farm.click(p, "#farm-action")
    farm.click(p, "#farm-tv-off")
    farm.click(p, "#farm-clock")
    assert "TV is off" in p.locator("#modal").inner_text()
    farm.click(p, "#modal .close")
    monitor(p, "Asleep")
    assert farm.data(p)["sitting"] == "bed"
    for key, line in [("mei", "monitor"), ("ramya", "goyls")]:
        farm.walk(p, "person", key, "modal")
        assert line in p.locator("#modal").inner_text()
        farm.click(p, "#modal .close")
        assert farm.data(p)["sitting"] == "bed"

    assert not mask_pixels(p)
    farm.preview(p, 1350)
    bed(p)
    assert farm.actors(p)["mei"]["asleep"] and not farm.actors(p)["ramya"]["asleep"]
    assert mask_pixels(p) > 12
    farm.preview(p, 1410)
    bed(p)
    for key in ["mei", "ramya"]:
        assert farm.actors(p)[key]["asleep"]
        farm.walk(p, "person", key, "modal")
        farm.click(p, "#modal .actions [data-act=close-modal]")
        assert farm.actors(p)[key]["asleep"]
        farm.walk(p, "person", key, "modal")
        farm.click(p, "#wake-character")
        assert not farm.actors(p)[key]["asleep"]
    assert not mask_pixels(p)
    # Preview lights must not leak into the real evening.
    farm.click(p, "#farm-lights-out")
    check_dark(p)
    farm.preview(p, "")
    assert not farm.data(p)["time"].get("lightsOut")
    bed(p)
    farm.click(p, "#farm-lights-out")
    check_dark(p)
    p.clock.fast_forward(3 * 3600 * 1000)
    p.reload()
    p.clock.run_for(350)
    assert farm.data(p)["time"]["day"] == 29
    check_dark(p)
    p.keyboard.down("ArrowRight")
    p.clock.run_for(550)
    p.keyboard.up("ArrowRight")
    s = farm.data(p)
    assert not s["asleep"] and s["player"]["x"] > 307
    farm.walk(p, "look", "toothbrushes", "modal")
    farm.click(p, "#modal .close")
    farm.preview(p, 405)
    monitor(p, "Awake")
    farm.preview(p, 540)
    monitor(p, "Awake · out of room")
    assert not errors, errors
    p.close()


def blocked(p):
    p.evaluate("FarmGame.walkTo({kind:'door',id:'home'})")
    p.clock.run_for(1600)
    assert farm.data(p)["scene"] == "outside"
    assert "Visiting hours" in p.locator("#farm-context").text_content()
    farm.click(p, "#farm-clock")
    status = p.locator("#editor > p").first.inner_text()
    assert "Visiting hours" in status and "Luna" not in status and "TV" not in status
    farm.click(p, "#modal .close")


def test_key_resume(browser):
    p, errors = farm.household(browser, 23, 45)
    # The invitation handshake is covered by farm-keys.py. Start with the redeemed key.
    p.evaluate("""() => localStorage.setItem('ancestral.farm.house-key.v1', JSON.stringify({role:'jason'}))""")
    p.reload()
    p.clock.run_for(350)
    assert not farm.data(p)["visiting"]
    farm.click(p, "#farm-clock")
    farm.click(p, "#farm-visit")
    farm.walk(p, "door", "home", "rabbit")
    bed(p)
    farm.click(p, "#farm-lights-out")
    check_dark(p)
    p.clock.fast_forward(3600000)
    p.reload()
    p.clock.run_for(350)
    assert farm.data(p)["visiting"] and farm.data(p)["role"] == "jason"
    check_dark(p)
    farm.click(p, "#farm-clock")
    farm.click(p, "#farm-return-home")
    assert not farm.data(p)["visiting"]
    p.reload()
    p.clock.run_for(350)
    assert not farm.data(p)["visiting"] and not farm.data(p)["asleep"]
    assert not errors, errors
    p.close()


def test_guest(browser):
    p, errors = farm.household(browser, 6, 44)
    p.evaluate("""() => { state.profile={name:'Visitor',id:'other'}; FarmDay.visit(); }""")
    assert farm.data(p)["visiting"]
    farm.click(p,"#farm-clock")
    farm.click(p,"#life-phone")
    assert 'Back to the phone' not in p.locator('#modal').inner_text()
    farm.click(p,'[data-choice="back"]')
    assert p.locator('#life-phone').inner_text() == 'Pocket guide'
    for route in ('phone','family','borrow'):
        p.evaluate("k=>FarmLife.open(k,'jason')",route)
        assert p.locator('#life-phone').count() and not p.locator('.pocket-phone').count()
    farm.click(p,'#modal .close')
    blocked(p)
    farm.preview(p, 540)
    blocked(p)  # A daytime preview cannot override actual closing hours.
    farm.preview(p, "")
    p.clock.fast_forward(60000)
    p.clock.run_for(1300)
    farm.walk(p, "door", "home", "rabbit")
    farm.walk(p, "person", "visit:solomon", "modal")
    assert "shin" in p.locator("#modal").inner_text()
    farm.click(p, "#modal .close")
    farm.preview(p, 1245)
    assert farm.data(p)["scene"] == "outside"
    blocked(p)  # A night preview cannot show the private household either.
    farm.preview(p, "")
    p.clock.fast_forward((13 * 60 + 44) * 60000)
    p.clock.run_for(1300)
    farm.walk(p, "door", "home", "rabbit")
    farm.walk(p, "look", "baby-monitor", "modal")
    p.clock.fast_forward(60000)
    p.clock.run_for(1300)
    assert not p.evaluate("modal.open")
    assert farm.data(p)["scene"] == "outside"
    blocked(p)
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        test_evening(b)
        test_guest(b)
        test_key_resume(b)
        b.close()
        print("PASS TV, monitor, mask, bedtime dialogue, wake options, overnight reload and visiting hours")
