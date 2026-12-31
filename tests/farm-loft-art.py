"""Open every loft illustration offline through the player’s actual zoom controls."""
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
    # The 46 upstairs views plus the kitchen stairway leading into them.
    assert len(set(ids)) == len(ids) >= 47 and 'up' in ids, ids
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
    for key in ids:
        page.evaluate("""id => {
            if (!FarmScarborough.open(id)) throw Error('Unlinked loft object ' + id);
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
                if (!(src instanceof HTMLCanvasElement) || src !== FarmLoftArt.get(id, expected))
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
        }""", key)
        assert not errors, (key, errors)
        assert not requests, (key, requests)
    page.context.close()
    print(f'PASS {len(ids)} loft views at four resolutions through 8× and back, no photo requests')


if __name__ == '__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
