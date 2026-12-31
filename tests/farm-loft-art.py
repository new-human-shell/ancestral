"""Open the house illustrations offline through the player’s actual zoom controls."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 14, 0, vacation=True)
    requests = []
    page.on('request', lambda req: requests.append(req.url) if '/art/scarborough/' in req.url else None)
    page.context.set_offline(True)
    ids = page.evaluate('FarmLoftArt.ids')
    # The upstairs collection, rooms downstairs and individual decorations.
    assert len(set(ids)) == len(ids) >= 141 and 'up' in ids, ids
    # Observe the canvas that was actually drawn. A change in the zoom label
    # alone would still pass even if we stretched the same small bitmap.
    page.evaluate("""() => {
        const draw = CanvasRenderingContext2D.prototype.drawImage;
        window.drawn = new WeakMap();
        CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
            if (this.canvas.parentElement?.matches('.detail-stage'))
                drawn.set(this.canvas, source);
            return draw.call(this, source, ...args);
        };
    }""")
    views = [(key, -1) for key in ids] + [('tv-n64', i) for i in range(7)]
    for key, cart in views:
        page.evaluate("""([id, cart]) => {
            if (!FarmScarborough.open(id, null, cart)) throw Error('Unlinked loft object ' + id);
            const stage = document.querySelector('.detail-stage');
            const canvas = stage.querySelector('canvas');
            const plus = document.querySelector('.detail-controls [aria-label="Zoom in"]');
            const fit = document.querySelector('.detail-controls [aria-label="Fit view"]');
            let size = 0, previous = 0;
            function verify(expected) {
                if (stage.dataset.object !== id || +stage.dataset.level !== expected ||
                    stage.hasAttribute('aria-busy') || !canvas.clientWidth || !canvas.clientHeight)
                    throw Error(id + ' unavailable at level ' + expected);
                const src = drawn.get(canvas);
                const dance = id === 'aristocats' && src === FarmLoftArt.get('waltz', expected);
                if (!(src instanceof HTMLCanvasElement) || (!dance && src !== FarmLoftArt.get(id, expected, cart)))
                    throw Error(id + ' drew the wrong source at level ' + expected);
                const next = Math.max(src.width, src.height);
                if (expected > previous && next <= size)
                    throw Error(id + ' did not increase resolution at level ' + expected);
                if (expected === 1) {
                    const data = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height);
                    if (new Set(new Uint32Array(data.data.buffer)).size < 6)
                        throw Error(id + ' is blank');
                }
                size = next;
                previous = expected;
            }
            verify(1);
            for (const expected of [2,2,3,4,4]) {
                plus.click();
                verify(expected);
            }
            if (fit.textContent !== '8×') throw Error(id + ' did not reach 8×');
            fit.click();
            verify(1);
        }""", [key, cart])
        assert not errors, (key, errors)
        assert not requests, (key, requests)
    # Follow the box from a shelf, then read the selected inscription.
    page.evaluate("FarmScarborough.open('right-games')")
    stage = page.locator('.detail-stage')
    def tap_at(u, v):
        w, h = page.evaluate("""() => {
            const stage = document.querySelector('.detail-stage');
            const src = drawn.get(stage.querySelector('canvas'));
            const scale = Math.min(stage.clientWidth/src.width,stage.clientHeight/src.height);
            return [src.width*scale,src.height*scale];
        }""")
        box = stage.bounding_box()
        stage.tap(position={'x': box['width']/2 + w*(u-.5), 'y': box['height']/2 + h*(v-.5)})
        page.clock.run_for(80)
    tap_at(.75, .3)
    assert stage.get_attribute('data-object') == 'right-top'
    tap_at(.7, .16)
    assert int(stage.get_attribute('data-level')) >= 2
    caption = page.locator('.detail-caption')
    assert caption.is_hidden()
    page.locator('[aria-label="Read inscription"]').tap()
    assert 'Telestrations' in caption.inner_text()
    assert not requests and not errors, (requests, errors)
    page.context.close()
    print(f'PASS {len(views)} house views at four resolutions through 8× and back, no photo requests')


if __name__ == '__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
