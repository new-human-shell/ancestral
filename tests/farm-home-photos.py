"""Check the offline illustrations, original photos and touch controls at Scarborough."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
assets = Path(__file__).resolve().parents[1] / "app/src/main/assets"


def run(browser):
    p, errors = farm["household"](browser, 14, 0, vacation=True)
    p.set_default_timeout(5000)
    p.context.set_offline(True)
    requests = []
    p.on("request", lambda req: requests.append(req.url) if "/art/scarborough/" in req.url else None)
    # The mantel and its eight portraits share one illustration, separate
    # from the multi-resolution artwork in FarmLoftArt.ids.
    places = p.evaluate("""() => {
        const ids = [...FarmLoftArt.ids, 'mantel', ...Array.from({length:8},(_,i)=>'portrait-'+i)];
        const seen = new Set();
        for (const room of ['parents', 'parents-loft']) {
            for (const item of FarmHouses.make(room, FarmDay.time()).targets)
                if (item.id?.startsWith('scar-')) seen.add(item.id.slice(5));
        }
        const shots = {};
        for (const id of seen) {
            const spot = FarmScarborough.spot(id);
            if (!spot || !ids.includes(id) || !FarmLoftArt.has(id) ||
                !(FarmLoftArt.get(id) instanceof HTMLCanvasElement)) throw Error('No art for ' + id);
            for (const key of spot.pages) seen.add(key);
            shots[id] = FarmHomePhotos.list(spot);
            if (!shots[id].length || new Set(shots[id]).size !== shots[id].length)
                throw Error('Missing or repeated photo at ' + id);
        }
        for (const id of ids) if (!seen.has(id)) throw Error('Unlinked view ' + id);
        return shots;
    }""")
    files = {path.relative_to(assets).as_posix() for path in (assets / "art/scarborough").glob("original-*.webp")}
    mapped = {path for paths in places.values() for path in paths}
    assert len(places) == 150, len(places)
    assert len(files) == 108 and files == mapped, (len(files), files ^ mapped)
    assert not errors and not requests, (errors, requests)

    stage = p.locator(".detail-stage:not([aria-busy])")
    photo = stage.locator("img")
    fit = p.get_by_role("button", name="Fit view")
    game = p.get_by_role("button", name="Game art", exact=True)
    real = p.get_by_role("button", name="Photo", exact=True)
    cdp = p.context.new_cdp_session(p)

    def ready(mode):
        p.clock.run_for(70)
        stage.wait_for()
        assert not errors, errors
        assert stage.get_attribute("data-view") == mode
        assert game.get_attribute("aria-pressed") == str(mode == "art").lower()
        assert real.get_attribute("aria-pressed") == str(mode == "photo").lower()
        assert stage.locator("canvas").is_visible() == (mode == "art")
        assert photo.is_visible() == (mode == "photo")
        assert p.evaluate("""() => modal.scrollWidth <= modal.clientWidth + 1 &&
            modal.scrollHeight <= modal.clientHeight + 1 &&
            [...modal.querySelectorAll('button:not([hidden]), .detail-count:not([hidden])')]
                .filter(el => el.offsetWidth).every(el => {
                    const b = el.getBoundingClientRect();
                    return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight;
                })"""), (p.viewport_size, mode)

    def expect_photo(index):
        ready("photo")
        assert stage.get_attribute("data-object") == "living"
        assert photo.get_attribute("src") == places["living"][index]
        assert p.locator(".detail-count").inner_text() == f"{index+1} / {len(places['living'])}"
        assert fit.inner_text() == "1×"

    def gesture(start, end):
        box = stage.bounding_box()
        x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
        for kind, offsets in (("Start", start), ("Move", end), ("End", [])):
            cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind,
                     "touchPoints": [dict(x=x+dx, y=y, id=i) for i, dx in enumerate(offsets)]})
            p.clock.run_for(60)

    def capture(name):
        if directory := os.getenv("SCARBOROUGH_SHOTS"):
            p.screenshot(path=Path(directory) / ("scarborough-" + name + ".png"))

    for name, w, h in (("phone", 320, 568), ("landscape", 640, 320)):
        p.set_viewport_size({"width": w, "height": h})
        assert p.evaluate("FarmScarborough.open('living')")
        ready("art")
        capture(name + "-art")
        stage.tap()
        assert fit.inner_text() == "2×"
        canvas = stage.locator("canvas")
        art = canvas.screenshot()
        real.tap()
        expect_photo(0)
        capture(name + "-photo")
        stage.tap()
        assert fit.inner_text() == "2×"
        fit.tap()
        gesture([-20, 20], [-100, 100])
        assert float(fit.inner_text()[:-1]) > 3
        before = photo.bounding_box()
        # Two finger events can leave the image clamped against either edge.
        dx = 44 if before["x"] < -50 else -44
        gesture([0], [dx])
        assert abs(photo.bounding_box()["x"] - before["x"] - dx) < 1, (name, before, photo.bounding_box())
        assert photo.get_attribute("src") == places["living"][0]
        fit.tap()
        gesture([35], [-35])
        expect_photo(1)
        p.get_by_role("button", name="Next original photo").tap()
        expect_photo(2)
        p.get_by_role("button", name="Previous original photo").tap()
        expect_photo(1)
        game.tap()
        ready("art")
        assert fit.inner_text() == "2×" and canvas.screenshot() == art
        assert photo.get_attribute("src") is None

    # Exercise every connection in the real viewer. Wait for the decoder
    # and discard each photo as we go, as on a phone with a small heap.
    decoded = p.evaluate("""async shots => {
        const files = new Set();
        for (const [id, paths] of Object.entries(shots)) {
            if (!FarmScarborough.open(id)) throw Error('Cannot open ' + id);
            const stage = modal.querySelector('.detail-stage');
            const image = stage.querySelector('img');
            const toggle = [...modal.querySelectorAll('.detail-mode button')].find(b => b.textContent === 'Photo');
            if (stage.dataset.view !== 'art' || image.hasAttribute('src')) throw Error('Not art first at ' + id);
            for (let n=0; n<paths.length; n++) {
                const next = modal.querySelector('[aria-label="Next original photo"]');
                (n ? next : toggle).click();
                if (stage.hasAttribute('aria-busy')) await new Promise(resolve => {
                    const observer = new MutationObserver(() => { observer.disconnect(); resolve(); });
                    observer.observe(stage, {attributes:true, attributeFilter:['aria-busy']});
                });
                const style = getComputedStyle(image);
                if (image.hidden || !image.complete || !image.naturalWidth || !image.naturalHeight ||
                    image.getAttribute('src') !== paths[n] || style.imageRendering !== 'auto' ||
                    style.filter !== 'none' || !stage.querySelector('canvas').hidden)
                    throw Error('Missing or altered photo ' + paths[n] + ' at ' + id);
                await image.decode();
                files.add(paths[n]);
            }
        }
        return [...files];
    }""", places)
    assert set(decoded) == files and not errors, (set(decoded) ^ files, errors)
    p.context.close()
    print(f"PASS {len(places)} offline views, {len(decoded)} originals, touch zoom, pan, slides and return to art")


if __name__ == "__main__":
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
