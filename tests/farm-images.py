"""Exercise the original photo, local filmstrip, swipes and folder navigation offline."""
from pathlib import Path
import os
import runpy
import tempfile

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
reveal = runpy.run_path(str(Path(__file__).with_name('ways.py')))['reveal']
sample = Path(__file__).resolve().parents[1] / 'screenshots/wilmington.png'


def snap(p, name):
    if 'SNAPS' in os.environ:
        folder = Path(os.environ['SNAPS'])
        folder.mkdir(parents=True, exist_ok=True)
        p.screenshot(path=folder / ('images-' + name + '.png'))


def mobile(browser):
    p, errors = farm['household'](browser, 10, 30)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(30000)
    ev = p.evaluate
    ev("""()=>{
      const create=URL.createObjectURL.bind(URL), revoke=URL.revokeObjectURL.bind(URL);
      window.photoUrls=new Set();
      URL.createObjectURL=file=>{
        const url=create(file);if(file.type.startsWith('image/'))photoUrls.add(url);return url;
      };
      URL.revokeObjectURL=url=>{photoUrls.delete(url);revoke(url);};
    }""")
    p.tap('#farm-telephone')
    p.tap('[data-app=images]')
    assert not p.locator('.album-tabs,[data-view]').count()
    name='<test> ' + 'luna'*24 + '.png'
    with p.expect_file_chooser() as dialog:
        p.tap('[data-photo=choose]')
    assert dialog.value.is_multiple()
    dialog.value.set_files([
        dict(name=name,mimeType='image/png',buffer=sample.read_bytes()),
        dict(name='broken.jpg',mimeType='image/jpeg',buffer=b'not a photo'),
        dict(name='tall.svg',mimeType='image/svg+xml',buffer=b'<svg xmlns="http://www.w3.org/2000/svg" width="2100" height="4200"><rect width="100%" height="100%" fill="#347251"/></svg>')
    ])
    photo=p.locator('.album-paper img')
    photo.wait_for()
    assert not p.locator('.album-paper canvas').count()
    assert photo.evaluate('e=>e.naturalWidth>128&&getComputedStyle(e).imageRendering==="auto"')
    assert p.locator('.album-caption bdi').text_content()==name and not p.locator('test').count()
    thumbs=p.locator('.album-strip button')
    assert thumbs.count()==3 and thumbs.first.get_attribute('aria-current')=='true'
    thumbs.last.locator('img').wait_for()
    p.locator('.album-unreadable').wait_for()
    assert ev("document.querySelector('.album-paper img').src.startsWith('blob:')&&!photoUrls.size")
    snap(p,'portrait')
    session = p.context.new_cdp_session(p)

    def swipe(direction):
        rect=p.locator('.album-stage').bounding_box()
        for i in range(5):
            x=rect['x']+rect['width']*(.5+direction*(i-2)*.15)
            y=rect['y']+rect['height']*.5
            session.send('Input.dispatchTouchEvent', {'type':'touchStart' if not i else 'touchMove',
                         'touchPoints':[{'x':x,'y':y}]})
        session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})

    swipe(-1)
    p.get_by_text('Can’t open this image. Try another file.',exact=True).wait_for()
    assert ev('photoUrls.size===0')
    swipe(-1)
    photo.wait_for()
    assert photo.evaluate('img=>img.naturalHeight===4200')
    swipe(1)
    assert thumbs.nth(1).get_attribute('aria-current')=='true'
    p.get_by_text('Can’t open this image. Try another file.',exact=True).wait_for()
    thumbs.last.tap()
    photo.wait_for()
    for width,height in [(740,340),(568,320),(320,568),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.wait_for_timeout(180)
        assert ev('modal.scrollWidth<=modal.clientWidth+1&&modal.scrollHeight<=modal.clientHeight+1')
        assert p.locator('.album-stage').evaluate('s=>s.clientHeight>60&&s.scrollHeight<=s.clientHeight+1&&s.scrollWidth<=s.clientWidth+1')
        if width==568:
            snap(p,'landscape')
    p.tap('[data-photo=zoom]')
    assert p.locator('.album-stage').evaluate('s=>s.scrollHeight>s.clientHeight')
    swipe(1)
    assert thumbs.last.get_attribute('aria-current')=='true'
    p.tap('[data-photo=zoom]')
    assert photo.bounding_box()['height']==4200
    ev('handleBack()')
    assert photo.is_visible() and photo.bounding_box()['height']<844
    ev('handleBack()')
    assert ev('photoUrls.size===0') and p.locator('[data-entry=image]').count()==3
    p.locator('[data-entry=image]').first.tap()
    photo.wait_for()
    p.tap('.pocket-return')
    assert p.locator('[data-entry=image]').count()==3 and ev('!photoUrls.size')
    assert ev("document.activeElement.dataset.entry==='image'")
    p.tap('.pocket-return')
    assert ev("modal.dataset.kind==='life-phone'&&!photoUrls.size")
    p.tap('[data-app=images]')
    assert not p.locator('[data-entry=image]').count()
    p.locator('.album input[accept="image/*"]:not([webkitdirectory])').set_input_files(sample)
    photo.wait_for()
    assert thumbs.count()==1 and p.locator('[data-photo=next]').is_disabled()
    assert p.locator('[data-photo=folder]').is_visible()
    p.tap('#modal .close')
    assert ev("!modal.open&&!photoUrls.size&&!JSON.stringify(FarmLife.copy()).includes('wilmington.png')")
    # Local camera and generated copies remain available when we return.
    def choose(action):
        button=p.locator('[data-choice='+action+']')
        reveal(p,button)
        button.tap()

    ev("FarmLife.open('phone')")
    with p.expect_file_chooser() as dialog:
        p.locator('[data-shortcut=camera]').tap()
    dialog.value.set_files(sample)
    preview=p.locator('canvas[aria-label="Photo preview"]')
    before=preview.evaluate('c=>c.toDataURL()')
    width=preview.evaluate('c=>c.width')
    choose('camera-view')
    photo.wait_for()
    assert photo.evaluate('img=>img.naturalWidth') == width
    p.tap('[data-photo=files]')
    assert preview.evaluate('c=>c.toDataURL()') == before
    choose('camera-art')
    p.tap('[data-detail="144"]')
    choose('pixel-view')
    photo.wait_for()
    assert photo.get_attribute('alt').startswith('Ancestral-pixels-')
    ev('handleBack()')
    assert p.locator('[data-detail="144"]').get_attribute('aria-pressed')=='true'
    assert ev('photoUrls.size===0')
    p.tap('.pocket-return')
    assert preview.evaluate('c=>c.toDataURL()') == before
    assert p.locator('[data-choice=camera-art]').is_visible()
    ev('handleBack()')  # Exit More choices before leaving photo review.
    assert preview.is_visible() and p.locator('[data-choice=camera-view]').is_visible()
    ev('handleBack()')
    assert p.locator('[data-choice=camera-again]').is_visible() and not preview.count()
    p.tap('.pocket-return')
    assert ev("modal.dataset.kind==='life-phone'&&document.activeElement.dataset.app==='camera'")
    assert not errors,errors
    p.close()


def desktop(browser):
    with tempfile.TemporaryDirectory() as td:
        folder=Path(td)/'Photos'/'December'
        folder.mkdir(parents=True)
        for i in range(24):
            (folder/f'Home-{i:02}.png').write_bytes(sample.read_bytes())
        (folder/'ignore.txt').write_text('Not a picture')
        (folder.parent/'Elsewhere.png').write_bytes(sample.read_bytes())
        p=browser.new_page(viewport=dict(width=1024,height=700))
        p.set_default_timeout(120000)
        p.context.set_offline(True)
        p.goto(farm['URL'])
        p.evaluate('FarmImages.open()')
        chooser=p.locator('.album input:not([webkitdirectory])')
        tree=p.locator('.album [webkitdirectory]')
        thumbs=p.locator('.album-strip button')
        photo=p.locator('.album-paper img')
        tree.set_input_files(folder.parent)
        p.locator('[data-entry=folder]').click()
        assert p.locator('[data-entry=image]').count()==24
        p.get_by_text('Home-13.png',exact=True).click()
        photo.wait_for()
        assert thumbs.count()==24 and p.locator('.album-caption span').inner_text()=='14 / 24'
        assert p.locator('.album-strip [aria-current]').get_attribute('aria-label')=='Home-13.png'
        assert p.locator('.album-strip').evaluate('e=>e.scrollWidth>e.clientWidth')
        snap(p,'desktop')
        thumbs.last.click()
        photo.wait_for()
        p.keyboard.press('ArrowRight')
        assert thumbs.first.get_attribute('aria-current')=='true'
        assert thumbs.first.evaluate('e=>e===document.activeElement')
        p.keyboard.press('ArrowLeft')
        assert thumbs.last.get_attribute('aria-current')=='true'
        p.click('[data-photo=files]')
        assert p.evaluate('FarmImages.back()')
        assert p.locator('[data-entry=folder]').inner_text()=='December'
        chooser.set_input_files(folder/'Home-19.png')
        photo.wait_for()
        assert thumbs.count()==24 and photo.get_attribute('alt')=='Home-19.png'
        # A fresh single-file grant cannot imply permission to list the disk.
        p.evaluate('FarmImages.open()')
        chooser.set_input_files(folder/'Home-07.png')
        photo.wait_for()
        assert thumbs.count()==1
        with p.expect_file_chooser() as dialog:
            p.click('[data-photo=folder]')
        dialog.value.set_files(folder.parent)
        photo.wait_for()
        assert thumbs.count()==24 and photo.get_attribute('alt')=='Home-07.png'
        p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            mobile(browser)
            desktop(browser)
    print('PASS original photos, filmstrip, swipes, keyboard, same-folder picks, fit, zoom, errors and cleanup')
