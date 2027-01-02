"""Apply a real waiting worker, reject a partial rollout and exercise both native prompts."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import runpy
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
build = runpy.run_path(str(ROOT / 'ios-web/build.py'))['build']


# Start with an existing test household so update tests are independent of onboarding.
def household(page):
    page.add_init_script("""
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
    """)


class Host(SimpleHTTPRequestHandler):
    def do_GET(self):
        if '/six-music/' in self.path:
            self.server.tracks.append(self.path)
        super().do_GET()

    def copyfile(self,*args):
        try:
            super().copyfile(*args)
        except (ConnectionResetError,BrokenPipeError):
            pass  # A failed integrity check cancels the other requests.

    def log_message(self, *args):
        pass


def refresh(browser, directory):
    # Exercise real builds, including the page and worker hashes. Keep the
    # source tree untouched while publishing successive releases to one URL.
    source = directory / 'fixture'
    shutil.copytree(ROOT / 'ios-web', source / 'ios-web')
    (source / 'ios').mkdir()
    for name in ('ios/scripts', 'desktop', 'app'):
        (source / name).symlink_to(ROOT / name, target_is_directory=True)
    package = runpy.run_path(str(source / 'ios-web/build.py'))['build']
    root = directory / 'yhwh/ios/ancestral'

    def publish(version):
        (source / 'ios/Build.xcconfig').write_text(f'MARKETING_VERSION = {version}\n')
        package(directory / 'next')
        if root.exists():
            shutil.rmtree(root)
        root.parent.mkdir(parents=True, exist_ok=True)
        (directory / 'next').rename(root)

    publish('1.0.0')
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Host, directory=str(directory))) as server:
        server.tracks = []
        threading.Thread(target=server.serve_forever,daemon=True).start()
        page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
        errors = []
        page.on('pageerror',lambda err:errors.append(str(err)))
        household(page)
        version = page.locator('meta[name=ancestral-version]')
        try:
            page.goto(f'http://127.0.0.1:{server.server_port}/yhwh/ios/ancestral/')
            page.evaluate('''async () => {
                await navigator.serviceWorker.ready;
                if(!navigator.serviceWorker.controller)
                    await new Promise(done=>navigator.serviceWorker.addEventListener('controllerchange',done,{once:true}));
            }''')
            expect(page.locator('#farm-settings')).to_be_visible()
            page.evaluate("FarmTowns.walk('seattle');FarmLife.set('update-test',42)")
            page.evaluate("caches.open('another-app')")
            initial_tracks = set(server.tracks)
            assert initial_tracks
            server.tracks.clear()
            publish('1.1.0')
            page.reload()
            expect(version).to_have_attribute('content','1.1.0',timeout=30000)
            page.wait_for_load_state()
            assert page.evaluate('FarmGame.inspect().area') == 'crossroads'
            assert page.evaluate('FarmTowns.key') == 'seattle'
            assert page.evaluate('FarmLife.get("update-test")') == 42
            # A player already using this tab must not be interrupted.
            page.keyboard.press('Shift')
            publish('1.2.0')
            page.evaluate('FarmUpdates.open()')
            expect(page.locator('[data-choice=apply-update]')).to_be_visible(timeout=20000)
            expect(version).to_have_attribute('content','1.1.0')
            # Return to the game before switching. Even a manual check must
            # leave our session alone if we changed our mind in the meantime.
            publish('1.2.1')
            page.evaluate("""()=>{
                document.querySelector('[data-choice=apply-update]').click();
                closeModal();
                // Reopening before the download completes does not restore
                // permission to refresh from the previous visit.
                FarmUpdates.open();
            }""")
            # Playwright's string polling calls eval on each frame. Poll
            # the same readiness predicate without weakening the app CSP.
            assert page.evaluate("""async () => {
                const end=performance.now()+20000;
                while(!FarmUpdates.ready() && performance.now()<end)
                    await new Promise(resolve=>setTimeout(resolve,50));
                return FarmUpdates.ready();
            }"""), 'Returning to the game lost the waiting update'
            expect(version).to_have_attribute('content','1.1.0')
            expect(page.locator('[data-choice=apply-update]')).to_be_visible()
            page.evaluate('closeModal()')
            publish('1.2.2')
            page.evaluate('''async () => {
                const reg=await navigator.serviceWorker.getRegistration();
                window.beforeReopen=reg.waiting;
                FarmUpdates.open();
            }''')
            expect(page.locator('[data-choice=apply-update]')).to_be_visible(timeout=20000)
            assert page.evaluate('navigator.serviceWorker.getRegistration().then(r=>!!r.waiting&&r.waiting!==beforeReopen)')
            # Another build lands after the page opened. The shortcut should
            # go directly to the newest complete copy, with one reload.
            publish('1.2.3')
            with page.expect_navigation(timeout=20000):
                page.evaluate('FarmUpdates.quick()')
            assert page.locator('meta[name=ancestral-version]').get_attribute('content') == '1.2.3'
            assert page.evaluate('FarmTowns.key') == 'seattle'
            page.keyboard.press('Shift')
            publish('1.2.4')
            page.evaluate('FarmUpdates.open()')
            expect(page.locator('[data-choice=apply-update]')).to_be_visible(timeout=20000)
            # Another push overtakes the staged copy before the player refreshes.
            publish('1.3.0')
            page.reload()
            expect(version).to_have_attribute('content','1.3.0',timeout=30000)
            page.wait_for_load_state()
            assert page.evaluate('FarmLife.get("update-test")') == 42
            assert page.evaluate("caches.has('another-app')")
            assert not server.tracks, server.tracks  # Unchanged music was already verified.
            assert not errors, errors

            # An empty invitation form may switch on refresh. Preserve any
            # input typed while the next package is downloading.
            url=page.url
            page.close()
            page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
            page.on('pageerror',lambda err:errors.append(str(err)))
            page.goto(url)
            entry=page.locator('.invite-entry')
            version=page.locator('meta[name=ancestral-version]')
            expect(entry).to_be_visible()
            page.evaluate('navigator.serviceWorker.ready.then(r=>!!r.active)')
            publish('1.4.0')
            page.reload()
            expect(version).to_have_attribute('content','1.4.0',timeout=30000)
            expect(entry).to_be_visible()
            publish('1.5.0')
            entry.fill('123')
            page.evaluate('''async () => {
                const reg=await navigator.serviceWorker.getRegistration();
                await reg.update();
                if(reg.installing)await new Promise(done=>{
                    const worker=reg.installing;
                    worker.addEventListener('statechange',()=>{
                        if(['installed','activated','redundant'].includes(worker.state))done();
                    });
                });
            }''')
            assert page.evaluate('navigator.serviceWorker.getRegistration().then(reg=>!!reg.waiting)')
            expect(version).to_have_attribute('content','1.4.0')
            expect(entry).to_have_value('123')
            assert not errors,errors
        finally:
            page.close()
            server.shutdown()


def web(browser, directory):
    root = directory / 'yhwh/ios/ancestral'
    build(root)
    worker = root / 'sw.js'
    release = worker.read_text()
    worker.write_text(release.replace("const cacheName = prefix + '", "const cacheName = prefix + 'old-"))
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Host, directory=str(directory)))
    server.tracks = []
    threading.Thread(target=server.serve_forever,daemon=True).start()
    page = browser.new_page(viewport={'width':390,'height':844})
    household(page)
    errors = []
    page.on('pageerror',lambda err:errors.append(str(err)))
    try:
        page.goto(f'http://127.0.0.1:{server.server_port}/yhwh/ios/ancestral/')
        page.evaluate('navigator.serviceWorker.ready')
        assert page.evaluate("""async () => {
            const service=navigator.serviceWorker;
            if(service.controller)return true;
            return new Promise(resolve=>{
                const timeout=setTimeout(()=>resolve(false),20000);
                service.addEventListener('controllerchange',()=>{
                    clearTimeout(timeout);resolve(!!service.controller);
                },{once:true});
            });
        }"""), 'Worker did not take control'
        expect(page.locator('#farm-settings')).to_be_visible()
        page.evaluate("FarmTowns.walk('shanghai');FarmGame.visitPlace('shanghai-bund');FarmLife.set('update-test',23)")
        position=page.evaluate("FarmDay.position()")
        assert position['map']=='shanghai-bund'
        # Publish the manifest while a style is still missing its expected hash.
        css = root / 'homestead.css'
        original = css.read_bytes()
        css.write_bytes(b'/* incomplete */')
        worker.write_text(release)
        page.evaluate('FarmUpdates.open()')
        expect(page.locator('#modal [role=status]')).to_contain_text('Couldn’t verify', timeout=18000)
        assert page.evaluate('FarmLife.get("update-test")') == 23
        assert not page.evaluate('navigator.serviceWorker.ready.then(reg=>!!reg.waiting)')
        css.write_bytes(original)
        # If storage evicts one track, recover just that file. Reject a
        # partial download and keep the currently playing session alive.
        track = next((root / 'six-music').glob('*.opus'))
        good_track = track.read_bytes()
        assert page.evaluate("""async path=>{
            const name=(await caches.keys()).find(key=>key.includes(':score-'));
            return (await caches.open(name)).delete(path);
        }""", 'six-music/' + track.name)
        track.write_bytes(b'partial')
        page.locator('[data-choice=check-update]').click()
        expect(page.locator('#modal [role=status]')).to_contain_text('Couldn’t verify', timeout=18000)
        assert not page.evaluate('navigator.serviceWorker.ready.then(reg=>!!reg.waiting)')
        track.write_bytes(good_track)
        server.tracks.clear()
        page.locator('[data-choice=check-update]').click()
        expect(page.locator('[data-choice=apply-update]')).to_be_visible(timeout=18000)
        assert page.evaluate('navigator.serviceWorker.ready.then(reg=>!!reg.waiting)')
        assert server.tracks == ['/yhwh/ios/ancestral/six-music/' + track.name]
        page.context.set_offline(True)
        with page.expect_navigation(timeout=12000):
            page.locator('[data-choice=apply-update]').click()
        assert page.evaluate('FarmLife.get("update-test")') == 23
        assert page.evaluate('[FarmTowns.key,FarmGame.inspect().area]')==['shanghai','shanghai-bund']
        assert page.evaluate("FarmDay.position()")==position
        assert page.evaluate("path=>fetch(path).then(r=>r.arrayBuffer()).then(b=>b.byteLength)",
                             'six-music/' + track.name) == len(good_track)
        page.reload()
        assert page.evaluate('FarmLife.get("update-test")') == 23
        assert not errors, errors
    finally:
        page.close()
        server.shutdown()


def native(browser, ios):
    page = browser.new_page(viewport={'width':320,'height':568}, is_mobile=True)
    household(page)
    errors = []
    page.on('pageerror',lambda err: errors.append(str(err)))
    base = 'window.traces=[];window.firstCheck=null;'
    if ios:
        base += """window.AncestralNative={platform:'ios',load:()=>'',save:()=>true};
        window.webkit={messageHandlers:{homestead:{postMessage(message){
          if(message.op!=='release')return;
          traces.push(message);
          firstCheck??=document.readyState;
          window.spot=window.FarmLife?JSON.parse(localStorage.getItem('ancestral.after-update.'+FarmLife.keyFor(FarmLife.profile))):null;
        }}}};"""
    else:
        base += """window.AncestralUpdates={check(allow){
            firstCheck??=document.readyState;
            traces.push(allow?'metered':'check');
        },install:()=>traces.push('install')};"""
    page.add_init_script(base)
    page.context.set_offline(True)
    page.goto((ROOT/'app/src/main/assets/index.html').as_uri())
    assert page.evaluate('firstCheck') == 'loading'
    assert page.evaluate('traces.length===1 && !modal.open && !FarmUpdates.ready()')
    wifi = page.locator('[data-option=updateWifi]')
    wifi_on = page.locator('[data-option=updateWifi][data-value=on]')
    wifi_off = page.locator('[data-option=updateWifi][data-value=off]')
    if not ios:
        page.evaluate("FarmUpdates.reply('downloading','1.0.0','1.0.1'); FarmUpdates.resume()")
        assert not page.locator('#farm-settings[data-update-ready]').count()
        assert page.evaluate('traces') == ['metered']
        page.evaluate("FarmUpdates.reply('ready','1.0.0','1.0.1')")
        expect(page.locator('#farm-settings[data-update-ready]')).to_be_visible()
        assert page.evaluate('!modal.open && FarmUpdates.ready()')
        page.locator('#farm-settings').click()
        quick=page.locator('[data-kit-action=install-update]')
        expect(quick).to_have_text('Update All · 1.0.1')
        assert page.evaluate('traces') == ['metered']
        quick.click()
        assert page.evaluate('traces') == ['metered','install']
        page.evaluate("FarmUpdates.reply('ready','1.0.0','1.0.1')")
        expect(page.locator('#modal input[type=checkbox], #modal [data-option=updateWifi]')).to_have_count(0)
        page.locator('[data-choice=later]').click()
        page.locator('#farm-settings').click()
        page.locator('#kit-tab-system').click()
        expect(wifi_off).to_have_attribute('aria-pressed','true')
        expect(page.locator('#kit-updateWifi')).to_have_text('Wi-Fi only for automatic app updates')
        wifi_on.click()
        expect(wifi_on).to_have_attribute('aria-pressed','true')
        page.reload()
        assert page.evaluate('traces') == ['check']
    page.evaluate("FarmKit.open('system')")
    if ios:
        expect(wifi).to_have_count(0)
    else:
        expect(wifi_on).to_have_attribute('aria-pressed','true')
    page.evaluate('closeModal()')
    page.evaluate('FarmUpdates.open()')
    expect(wifi).to_have_count(0)
    if ios:
        def messages(*commands):
            assert page.evaluate('traces.splice(0)') == [{'op':'release','args':[c]} for c in commands]

        status = page.locator('#modal [role=status]')
        install = page.locator('[data-choice=install-update]')
        family = page.get_by_role('button', name='Open family installs')
        messages('check')
        assert page.evaluate('spot') is None
        page.evaluate("FarmUpdates.reply('current','1.0.0')")
        expect(status).to_contain_text('up to date')
        expect(install).to_have_count(0)
        page.evaluate('FarmUpdates.quick()')
        messages('check')
        page.evaluate("FarmUpdates.reply('failed','1.0.0')")
        expect(status).to_contain_text('Couldn’t verify')
        expect(install).to_have_count(0)
        page.locator('[data-choice=check-update]').click()
        messages('check')
        page.evaluate("FarmUpdates.reply('ready','1.0.0','1.0.1');FarmUpdates.resume()")
        expect(status).to_contain_text('iOS will ask you to confirm')
        expect(install).to_have_text('Update All')
        expect(page.locator('#modal')).not_to_contain_text('Android')
        expect(page.locator('#modal')).not_to_contain_text('IPA')
        messages()  # A verified release never opens the installer on its own.
        install.click()
        messages('install')
        assert page.evaluate('spot.key===FarmLife.keyFor(FarmLife.profile) && spot.point.map===FarmDay.position().map')
        expect(install).to_have_count(0)
        page.evaluate("FarmUpdates.reply('requested','1.0.0','1.0.1')")
        expect(status).to_contain_text('Tap Install')
        expect(family).to_be_visible()
        expect(install).to_have_text('Try again')
        messages()
        install.click()
        messages('install')
        page.evaluate("FarmUpdates.reply('family','1.0.0','1.0.1')")
        expect(status).to_contain_text('Safari')
        expect(install).to_have_count(0)
        messages()
        family.click()
        messages('family')
        page.evaluate("FarmUpdates.reply('ready','1.0.0','1.0.1');closeModal();FarmUpdates.quick()")
        messages('install')
    else:
        assert page.evaluate('traces') == ['check']
        page.evaluate("FarmUpdates.reply('metered','1.0.0','1.0.1')")
        assert not page.locator('#farm-settings[data-update-ready]').count()
        expect(page.locator('#modal [role=status]')).to_contain_text('Data charges')
        page.locator('[data-choice=download-update]').click()
        page.locator('[data-choice=later]').click()
        page.evaluate('FarmUpdates.open()')
        expect(page.locator('#modal [role=status]')).to_contain_text('Downloading')
        progress = page.locator('#modal [data-update-progress]')
        page.evaluate("FarmUpdates.reply('downloading','1.0.0','1.0.1',43400000,96000000)")
        expect(progress).to_have_text('45% · 52.6 MB left')
        assert 'Ancestral Pixel' in progress.evaluate('el => getComputedStyle(el).fontFamily')
        page.evaluate("FarmUpdates.reply('downloading','1.0.0','1.0.1',44000000)")
        expect(progress).to_have_text('44.0 MB downloaded')
        page.evaluate("FarmUpdates.reply('ready','1.0.0','1.0.1')")
        page.evaluate('closeModal(); FarmUpdates.open()')
        assert page.evaluate('traces') == ['check','metered']
        page.locator('[data-choice=install-update]').click()
        assert page.evaluate('traces') == ['check','metered','install']
        # Download now overrides Wi-Fi only once. Both settings paths share
        # the device preference, and turning it off resumes a waiting update.
        page.reload()
        assert page.evaluate('traces') == ['check']
        page.evaluate("FarmUpdates.reply('metered','1.0.0','1.0.1'); FarmSystem.open()")
        expect(wifi_on).to_have_attribute('aria-pressed','true')
        wifi_off.click()
        expect(wifi_off).to_have_attribute('aria-pressed','true')
        assert page.evaluate('traces') == ['check','metered']
        page.reload()
        assert page.evaluate('traces') == ['metered']
        page.add_init_script("""{
            const read = Storage.prototype.getItem;
            Storage.prototype.getItem = function(key) {
                if(key==='ancestral.updates.wifi-only')throw Error('Unavailable');
                return read.call(this,key);
            };
        }""")
        page.reload()
        assert page.evaluate('traces') == ['metered']
    assert not errors, errors
    page.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            web(browser,Path(tmp))
            refresh(browser,Path(tmp)/'refresh')
            native(browser,False)
            native(browser,True)
    print("PASS browser refresh across releases, partial rollout rejection, in-session refresh, offline saves and native handoff prompts")
