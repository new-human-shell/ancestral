"""Carry an actual game file from the mobile bridge to a Home Screen install and back."""
import functools
import importlib.util
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
import tempfile
import threading

from playwright.sync_api import expect, sync_playwright
from ways import reveal

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('day', Path(__file__).with_name('farm-day.py'))
day = importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)


class Host(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def activate(page, selector):
    button = page.locator(selector)
    reveal(page, button)
    button.tap() if page.viewport_size['width'] < 500 else button.click()


def pick(page, choice):
    activate(page, f'#modal [data-choice="{choice}"]')


def menu(page):
    activate(page, '#farm-clock')
    activate(page, '#life-save')
    expect(page.locator('#modal')).to_have_attribute('data-kind', 'life-transfer')


def source(browser, path):
    page, errors = day.household(browser, 10, 0)
    # The native platform writes the bytes supplied to exportBackup. Seed a real
    # journey and unrelated, synthetic family data in this isolated context.
    page.evaluate("""()=>{
        AncestralNative.exportBackup=json=>{window.exported=json};
        state.profile.notes='Owner notes only';
        state.settings.smsFooter='Private text footer';
        state.members.push({name:'Private resident',id:'private-id',relation:'Grandparent'});
        state.farm={version:1,names:{'kin:private-id':'Private cabin'},residence:{},
          notebook:'Private work notes',coins:822,story:2,pantry:['りんご','Rice']};
        save();
        localStorage.unrelated='Other app data';
        Homestead.open();
        FarmLife.set('age',8);
        FarmLife.set('londonAccount',178);
        // Already watered on the visit day, so a rain tick cannot change the yard during comparison.
        FarmLife.set('yard',{stuff:{stone:4,fish:2},water:2,energy:6,plots:{'soil:10:181':{crop:'bean',wet:Date.UTC(2027,2,12,21,5),day:Date.UTC(2027,2,12)/86400000}}});
        FarmLife.event('paper-moon','A paper moon 🌙');
        FarmDay.previewMoment(Date.UTC(2027,2,12,21,5)/60000);
        FarmNight.remember(FarmDay.time(),{profile:FarmLife.profile},false);
        FarmGame.standWhere({scene:'inside',map:'outside',house:'kin:private-id',x:0,y:124,face:'up'});
        FarmDay.rememberVisit();
        FarmLife.open('camera');
    }""")
    pick(page, 'keep')
    page.evaluate("""()=>{
        closeModal();
        FarmLife.open('row-river');
        const p=FarmLife.profile,id=JSON.stringify([p.id,p.name]);
        localStorage.setItem('ancestral.pixel.friends.'+id,JSON.stringify({studied:[0,2]}));
        localStorage.setItem('ancestral.pixel.career.'+id,JSON.stringify({posts:['Test post'],read:[2]}));
        localStorage.setItem('ancestral.pixel.mail.jason',JSON.stringify({read:[1],deleted:[3]}));
    }""")
    menu(page)
    pick(page, 'export-game')
    path.write_text(page.evaluate('window.exported'), encoding='utf-8')
    assert page.evaluate("FarmLife.get('visitsByAge')[8].label") == 'Private cabin'
    assert not errors, errors
    page.close()
    data = json.loads(path.read_text())['data']
    assert data['role'] == 'jason' and data['book']['age'] == 8
    assert 'paper-moon' in data['book']['discoveries'] and data['point']['map'] == 'row-river'
    assert data['book']['visitsByAge']['8']['house'] is None
    pic = data['book']['roll'][0]
    assert pic['src'].startswith('data:image/png') and pic['house'] is None and not pic['friends']
    assert data['point']['previewDate'] == '2027-03-12' and data['point']['preview'] == 1265
    assert data['farm']['coins'] == 822 and data['farm']['pantry'] == ['りんご', 'Rice']
    assert data['bed']['preview']['inBed'] is False
    return data


def view(page):
    return page.evaluate("""()=>({
        point:FarmDay.position(),book:FarmLife.copy(),role:FarmLife.role,
        family:state,bed:FarmNight.bedState(),player:localStorage.getItem(Homestead.storyKey)
    })""")


def verify_loaded(page, data):
    after = view(page)
    assert after['book']['yard'] == data['book']['yard']
    assert after['role'] == 'jason' and after['book']['age'] == 8
    assert 'paper-moon' in after['book']['discoveries']
    assert after['family']['farm']['coins'] == 822 and after['family']['farm']['story'] == 2
    assert after['book']['londonAccount'] == 178
    assert after['family']['farm']['pantry'] == ['りんご', 'Rice']
    for k, value in data['point'].items():
        assert after['point'][k] == value, (k, after['point'], data['point'])
    assert after['bed'] == data['bed'], after['bed']
    records = page.evaluate("""()=>{
        const p=FarmLife.profile,id=JSON.stringify([p.id,p.name]);
        return ['friends.'+id,'career.'+id,'mail.jason'].map(k=>JSON.parse(localStorage.getItem('ancestral.pixel.'+k)));
    }""")
    assert records == [data[k] for k in ['friends','career','mail']], records


def choose_file(page, path):
    with page.expect_file_chooser() as chooser:
        pick(page, 'import-game')
    chooser.value.set_files(path)


def download(page, path):
    menu(page)
    with page.expect_download() as event:
        pick(page, 'export-game')
    assert event.value.suggested_filename == 'ancestral-game.json'
    event.value.save_as(path)
    assert json.loads(path.read_text())['ancestralGame'] == 1


def browser_handoff(browser, url, src, dst, data, mobile):
    context = browser.new_context(viewport={'width':390,'height':844} if mobile else {'width':1080,'height':768},
                                  is_mobile=mobile, has_touch=True)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(7000)
    page.set_default_navigation_timeout(45000)
    # Restoring a different role must beat the live travel-day launch,
    # including on the web, where the default clock normally reads today.
    if mobile:
        page.clock.set_fixed_time("2027-01-02T17:00:00Z")
    # A paired installation with no prior save on the device.
    page.add_init_script("""
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
    """)
    page.goto(url)
    expect(page.locator('#farm-settings')).to_be_visible()
    assert page.evaluate('!!window.AncestralNative') == mobile
    assert page.evaluate("state.profile.name==='You' && !state.members.length")
    if mobile:
        page.evaluate("""async()=>{
            await navigator.serviceWorker.ready;
            if (!navigator.serviceWorker.controller) {
                await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
            }
        }""")
        context.set_offline(True)
        page.reload()
        expect(page.locator('#farm-settings')).to_be_visible()
    # A real local journey belonging to this fresh profile must survive cancel,
    # invalid imports, the other player's progress and Undo.
    page.evaluate("""()=>{
        state.farm={version:1,names:{home:'Garden cottage'},residence:{},notebook:'Local notebook',coins:19};
        save();FarmLife.event('original','Original page');
        localStorage.unrelated='Local app data';
    }""")
    before = view(page)
    menu(page)
    if mobile:
        invalid = src.with_name('invalid.json')
        copy = json.loads(src.read_text())
        copy['data']['farm']['coins'] = 999
        invalid.write_text(json.dumps(copy))
        choose_file(page, invalid)
        expect(page.locator('#toast')).to_contain_text('Nothing was changed')
        assert before == view(page)
        private = src.with_name('family-backup.json')
        private.write_text(json.dumps(before['family']))
        choose_file(page, private)
        expect(page.locator('#backup-file')).to_have_value('')
        expect(page.locator('#modal')).to_have_attribute('data-kind', 'life-transfer')
        assert before == view(page)
    choose_file(page, src)
    pick(page, 'cancel-load')
    assert before == view(page)
    choose_file(page, src)
    pick(page, 'confirm-load')
    verify_loaded(page, data)
    after = view(page)
    for k in ('profile', 'members', 'projects', 'settings'):
        assert after['family'][k] == before['family'][k]
    assert after['family']['farm']['notebook'] == 'Local notebook'
    assert after['family']['farm']['names'] == {'home':'Garden cottage'}
    download(page, dst)
    page.evaluate("closeModal();FarmLife.set('age',15)")
    menu(page)
    pick(page, 'undo-load')
    pick(page, 'confirm-undo')
    assert before == view(page), (before['point'], view(page)['point'])
    assert page.evaluate("localStorage.unrelated==='Local app data'")
    assert not page.evaluate("localStorage.getItem('ancestral.pixel.mail.jason')")
    menu(page)
    assert not page.locator('[data-choice="undo-load"]').count()
    assert not errors, errors
    context.close()


def native_return(browser, path, data):
    page, errors = day.household(browser, 8, 15)
    page.evaluate("""file=>{
        AncestralNative.importBackup=()=>window.receiveBackup(file);
        state.farm={version:1,notebook:'Mobile only',coins:22,names:{},residence:{}};
        save()
    }""", path.read_text())
    before = view(page)
    # Simulate an interrupted native write. Nothing should be committed until
    # both storage layers agree, and retrying the same file should work.
    page.evaluate("window.originalSave=AncestralNative.save;AncestralNative.save=()=>false")
    menu(page)
    pick(page, 'import-game')
    pick(page, 'confirm-load')
    assert view(page) == before
    page.evaluate("AncestralNative.save=window.originalSave")
    menu(page)
    pick(page, 'import-game')
    pick(page, 'confirm-load')
    verify_loaded(page, data)
    assert page.evaluate("state.farm.notebook==='Mobile only'")
    assert view(page)['family']['members'] == before['family']['members']
    page.reload()
    page.clock.run_for(300)
    assert page.evaluate("FarmLife.get('age')===8 && FarmLife.get('discoveries').includes('paper-moon')")
    assert not errors, errors
    page.close()


def run():
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        root = Path(tmp)
        web = root / 'web'
        subprocess.run([sys.executable, str(ROOT / 'ios-web/build.py'), str(web)], check=True)
        server = ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Host,directory=str(web)))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as browser:
                native, mobile, desktop = (root / (s+'.json') for s in ['native','mobile','desktop'])
                data = source(browser, native)
                browser_handoff(browser, f'http://127.0.0.1:{server.server_port}/', native, mobile, data, True)
                browser_handoff(browser, day.URL, mobile, desktop, data, False)
                native_return(browser, desktop, data)
                for path in (native, mobile, desktop):
                    for value in ['Owner notes only','Private text footer','Private work notes','private-id',
                                  'Private cabin','Private resident','Other app data','Garden cottage',
                                  'Local notebook','Local app data','Original page']:
                        assert value not in path.read_text(), (path.name,value)
        finally:
            server.shutdown()
            server.server_close()
    print('Game files passed mobile, offline Home Screen, desktop, return, privacy and Undo checks.')


if __name__=='__main__':
    run()
