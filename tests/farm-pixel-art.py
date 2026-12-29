"""Pixel art is a local preview. Only Save writes a new, block-sharp PNG."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright
from ways import reveal

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'

def run(browser):
    p,errors=farm['household'](browser,11,0)
    p.set_default_timeout(5500)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_viewport_size({'width':320,'height':568})
    ev=p.evaluate
    requests=[]
    p.on('request',lambda req:requests.append(req.method) if req.url.startswith(('http:','https:')) else None)
    def tap(id):
        b=p.locator(f'#modal [data-choice="{id}"]')
        reveal(p,b)
        b.tap()
        assert not errors,errors
    def image(label):
        return p.locator('#modal canvas[aria-label="'+label+'"]').evaluate('c=>c.toDataURL()')
    def pick(id,file):
        with p.expect_file_chooser() as picker:tap(id)
        chooser=picker.value
        assert chooser.element.get_attribute('capture') is None
        chooser.set_files(file)
    def wait():
        p.locator('#modal [aria-label="Pixel art preview"]').wait_for()
        assert p.locator('[data-choice=pixel-save]').is_visible()
        assert ev("modal.scrollWidth<=modal.clientWidth+1")
    assert ev("""()=>{
      const c=document.createElement('canvas');c.width=100;c.height=450;
      const d=c.getContext('2d');
      d.fillStyle='#d24275';d.fillRect(0,0,100,150);
      d.fillStyle='#78b693';d.fillRect(0,300,100,150);
      const before=c.toDataURL(),result=FarmPixelArt.make(c,90),q=result.getContext('2d');
      const colors=q.getImageData(0,0,20,90).data;
      return c!==result && before===c.toDataURL() && result.width===20 && result.height===90 &&
             colors[0]>colors[1] && colors[3]===255 && colors[3603]===0 && colors.at(-3)>colors.at(-4) &&
             colors.every((v,i)=>i%4===3 || colors[i-i%4+3]!==255 || Math.abs(v-Math.round(v*7/255)*255/7)<1);
    }""")
    # Browser Camera takes a photo first. Back must restore the exact frame.
    fixture=assets/'art/homestead.png'
    original=fixture.read_bytes()
    ev("FarmLife.open('phone')")
    with p.expect_file_chooser() as picker:p.locator('[data-shortcut=camera]').tap()
    assert picker.value.element.get_attribute('capture')=='environment'
    picker.value.set_files(fixture)
    before=image('Photo preview')
    tap('camera-art')
    wait()
    classic=image('Pixel art preview')
    assert classic!=before
    p.locator('[data-detail="48"]').tap()
    assert image('Pixel art preview')!=classic
    p.locator('[data-detail="144"]').tap()
    assert p.locator('[data-detail="144"]').get_attribute('aria-pressed')=='true'
    if os.getenv('PIXEL_SHOT'):p.screenshot(path=os.environ['PIXEL_SHOT'])
    tap('pixel-back')
    assert image('Photo preview')==before
    # An existing image can be selected without asking for camera access.
    ev("FarmLife.open('roll')")
    pick('pixel-art',{'name':'note.txt','mimeType':'text/plain','buffer':b'not a photo'})
    assert p.locator('[data-choice=pixel-art]').is_visible()
    pick('pixel-art',fixture)
    wait()
    assert image('Pixel art preview')==classic
    with p.expect_download() as item:tap('pixel-save')
    png=item.value.path().read_bytes()
    assert png.startswith(b'\x89PNG\r\n\x1a\n') and item.value.suggested_filename.endswith('.png')
    assert ev("""async bytes=>{
      const img=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
      const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
      const d=c.getContext('2d');d.drawImage(img,0,0);
      const p=document.querySelector('canvas[aria-label="Pixel art preview"]');
      const scale=c.width/p.width;
      if(!Number.isInteger(scale)||scale<2||scale!==c.height/p.height)return false;
      const out=new Uint32Array(d.getImageData(0,0,c.width,c.height).data.buffer);
      for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
        if(out[y*c.width+x]!==out[(y-y%scale)*c.width+x-x%scale])return false;
      }
      return true;
    }""",list(png))
    # Android's private picker returns a local thumbnail. Native saves reuse
    # the export sheet, never a game save or a recording.
    ev("""()=>{
      window.framesSaved=[];window.asked=0;
      AncestralGPT={chooseCover:()=>++asked};
      AncestralNative.clipPart=(...args)=>{framesSaved.push(args);return true;};
      window.localPic=document.querySelector('#modal canvas').toDataURL('image/jpeg');
      AncestralNative.openCamera=()=>calls.push('camera');
      FarmCamera.open();
    }""")
    assert ev("calls.at(-1)==='camera'")
    tap('camera-art')
    assert ev("asked===1")
    ev("window.dispatchEvent(new CustomEvent('record-cover',{detail:localPic}))")
    wait()
    tap('pixel-save')
    p.locator("#modal [data-choice=pixel-save]:enabled").wait_for()
    assert ev("framesSaved[0][0]==='png' && framesSaved[0][3].startsWith('iVBOR')")
    tap('pixel-back')
    tap('camera-art')
    tap('camera-done')
    ev("window.dispatchEvent(new CustomEvent('record-cover',{detail:localPic}))")
    p.wait_for_timeout(90)
    assert ev("""!modal.open && FarmLife.get('roll',[]).length===0 &&
        !JSON.stringify(localStorage).includes(localPic) && !JSON.stringify(FarmLife.copy()).includes(localPic)""")
    assert fixture.read_bytes()==original
    assert not requests,requests
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:run(browser)
    print('PASS full-frame pixel art, camera review, private picker, PNG export and original preservation')
