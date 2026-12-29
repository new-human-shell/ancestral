"""Walk the café route from the guide on a small touchscreen with the network off."""
import functools
import importlib.util
import os
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from ways import reveal
from playwright.sync_api import expect, sync_playwright


def try_the_story(browser, url):
    ctx = browser.new_context(viewport={"width": 360, "height": 680}, is_mobile=True,
                              has_touch=True, timezone_id="America/New_York")
    page = ctx.new_page()
    # The Friends archive is open, but the family hasn't yet left for
    # Wilmington. Keep real timers for walking, taps and service-worker startup.
    page.clock.set_fixed_time(datetime(2026, 12, 14, 14, tzinfo=timezone.utc))
    # A paired device can return to its story even with the network off.
    page.add_init_script("""if(!localStorage.getItem('ancestral.family-device.v1')){
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
    }""")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.evaluate("navigator.serviceWorker.ready")
    page.reload()
    ctx.set_offline(True)
    page.reload()
    page.set_default_timeout(6500)

    def tap(selector):
        reveal(page, page.locator(selector))
        page.locator(selector).tap()
        assert not errors, errors

    tap('[data-player="jason"]')
    assert page.evaluate("FarmLife.role === 'jason' && FarmGame.inspect().area === 'rabbit'")
    for label, destination in (("Homestead lane", "outside"), ("Town", "town"),
                               ("Panera Bread · Stone Hill", "panera"), ("Plug in & work", "work")):
        tap("#farm-clock")
        tap(f'[data-route]:text-is("{label}")')
        # Walk in real time. Only observe game state, never jump the player to a chair.
        page.wait_for_function("""expected => {
            const here = FarmGame.inspect()
            return (here.sitting || here.area || here.scene) === expected
        }""", arg=destination, timeout=40000)

    tap("#farm-action")
    tap('[data-laptop-tab="friends"]')
    tap('[data-friend="sakura"]')
    tap(".fb-earlier")
    tap(".fb-file")
    for i in range(3):
        tap(f'[data-card="{i}"]')
        tap(f'[data-guess="{i}"]')
    expect(page.locator(".fb-pages")).to_contain_text("3 of 3")
    tap(".fb-back")
    tap(".fb-back")
    tap('[data-friend="debbie"]')
    tap(".fb-earlier")
    tap(".fb-file")
    for word in ("kawa", "hon", "tsuki"):
        tap("[data-next]")
        expect(page.locator(".fb-stop")).to_contain_text(word)
        tap("[data-bell]")
    expect(page.locator(".fb-stop")).to_have_text("End of the line")
    assert not errors, errors
    ctx.close()


if __name__ == "__main__":
    build = Path(__file__).resolve().parents[1] / "ios-web/build.py"
    spec = importlib.util.spec_from_file_location("webbuild", build)
    webbuild = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(webbuild)

    class LocalFiles(SimpleHTTPRequestHandler):
        def log_message(self, *_):
            pass

    with TemporaryDirectory() as root, sync_playwright() as pw:
        webbuild.build(Path(root) / "yhwh/ios/ancestral")
        files = functools.partial(LocalFiles, directory=root)
        with ThreadingHTTPServer(("127.0.0.1", 0), files) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            try:
                browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
                try_the_story(browser, f"http://127.0.0.1:{server.server_port}/yhwh/ios/ancestral/")
                browser.close()
            finally:
                server.shutdown()
        print("PASS offline touch walk from the front door to Bagel’s cards and Debbie’s bus")
