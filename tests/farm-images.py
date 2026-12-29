"""Exercise the local image picker, both styles and folder navigation offline."""
from pathlib import Path
import os
import runpy
import tempfile

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
sample = Path(__file__).resolve().parents[1] / 'screenshots/wilmington.png'


def mobile(browser):
    p, errors = farm['household'](browser, 10, 30)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(6500)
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
    assert p.locator('.album-tabs button').all_inner_texts()==['Reality','Fiction']
    assert p.locator('[data-view=reality]').get_attribute('aria-pressed')=='true'
    assert p.locator('.album [type=file]').count()==1
    name='<test> ' + 'luna'*24 + '.png'
    with p.expect_file_chooser() as dialog:
        p.tap('[data-photo=choose]')
    assert dialog.value.is_multiple()
    dialog.value.set_files([
        dict(name=name,mimeType='image/png',buffer=sample.read_bytes()),
        dict(name='broken.jpg',mimeType='image/jpeg',buffer=b'not a photo'),
        dict(name='tall.svg',mimeType='image/svg+xml',buffer=b'<svg xmlns="http://www.w3.org/2000/svg" width="2100" height="4200"><rect width="100%" height="100%" fill="#347251"/></svg>')
    ])
    pixels=p.locator('.album-paper canvas')
    pixels.wait_for()
    assert pixels.evaluate('c=>c.width===128&&c.height<128&&getComputedStyle(c).imageRendering==="pixelated"')
    src=ev("document.querySelector('.album-paper img').src")
    assert src.startswith('blob:') and ev('photoUrls.size===0')
    assert p.locator('.album-caption bdi').text_content()==name and not p.locator('test').count()
    p.tap('[data-view=fiction]')
    photo=p.locator('.album-paper img')
    assert photo.is_visible() and not pixels.is_visible()
    assert photo.evaluate('e=>e.naturalWidth>128&&getComputedStyle(e).imageRendering==="auto"')
    p.tap('[data-view=reality]')
    assert pixels.is_visible() and photo.get_attribute('src')==src
    p.tap('[data-photo=next]')
    assert 'Try another' in p.locator('.album-stage [role=status]').inner_text()
    assert ev('photoUrls.size===0')
    p.tap('[data-photo=next]')
    pixels.wait_for()
    assert pixels.evaluate('c=>c.height===128&&c.width===64')
    p.tap('[data-view=fiction]')
    assert photo.evaluate('img=>img.naturalHeight===4200')
    for width,height in [(740,340),(320,568),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.wait_for_timeout(150)
        assert ev('modal.scrollWidth<=modal.clientWidth+1&&modal.scrollHeight<=modal.clientHeight+1')
        assert p.locator('.album-stage').evaluate('s=>s.clientHeight>60&&s.scrollHeight<=s.clientHeight+1&&s.scrollWidth<=s.clientWidth+1')
    p.tap('[data-photo=zoom]')
    assert p.locator('.album-stage').evaluate('s=>s.scrollHeight>s.clientHeight')
    p.tap('[data-photo=zoom]')
    assert photo.bounding_box()['height']==4200
    ev('handleBack()')
    assert photo.is_visible() and photo.bounding_box()['height']<844
    ev('handleBack()')
    assert ev('photoUrls.size===0') and p.locator('[data-entry=image]').count()==3
    p.locator('[data-entry=image]').first.tap()
    photo.wait_for()
    p.tap('.pocket-return')
    assert ev("modal.dataset.kind==='life-phone'&&!photoUrls.size")
    p.tap('[data-app=images]')
    assert not p.locator('[data-entry=image]').count()
    p.locator('.album input').set_input_files(sample)
    pixels.wait_for()
    p.tap('#modal .close')
    assert ev("!modal.open&&!photoUrls.size&&!JSON.stringify(FarmLife.copy()).includes('wilmington.png')")
    assert not errors,errors
    p.close()


def desktop(browser):
    with tempfile.TemporaryDirectory() as td:
        folder=Path(td)/'Photos'/'December'
        folder.mkdir(parents=True)
        (folder/'Home.png').write_bytes(sample.read_bytes())
        (folder/'ignore.txt').write_text('Not a picture')
        p=browser.new_page()
        p.context.set_offline(True)
        p.goto(farm['URL'])
        p.evaluate('FarmImages.open()')
        p.locator('.album [webkitdirectory]').set_input_files(folder.parent)
        p.locator('[data-entry=folder]').click()
        assert p.locator('[data-entry=image]').all_inner_texts()==['Home.png']
        p.locator('[data-entry=image]').click()
        p.locator('.album-paper canvas').wait_for()
        p.click('[data-photo=files]')
        assert p.evaluate('FarmImages.back()')
        assert p.locator('[data-entry=folder]').inner_text()=='December'
        p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            mobile(browser)
            desktop(browser)
    print('PASS Images, pixel and original views, file and folder picks, fit, zoom, errors and URL cleanup')
