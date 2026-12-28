"""Real canvas recordings, Chromium's synthetic camera, and local phone handoffs."""
import os
import runpy
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

root = Path(__file__).resolve().parents[1]
farm = runpy.run_path(str(root / 'tests/farm-day.py'))


def run(browser):
    p, errors = farm['household'](browser, 14, 15)
    p.context.set_offline(True)
    p.set_default_timeout(6000)
    # MediaRecorder and camera playback use real time.
    p.clock.resume()
    ev = p.evaluate

    def choose(key):
        button = p.locator('#modal [data-choice="' + key + '"]')
        reveal(p, button)
        button.tap()

    def ready():
        end = time.monotonic() + 6
        while time.monotonic() < end:
            if ev("document.querySelector('#modal video')?.readyState >= 2"):
                return
            p.wait_for_timeout(100)
        raise AssertionError((p.locator('#modal').inner_text(), errors))

    ev("""()=>{
      AncestralNative.openCamera=()=>calls.push('device');
      FarmCamera.open();
      delete AncestralNative.openCamera;
    }""")
    assert ev("calls.filter(x=>x==='device').length") == 1
    ev("FarmLife.open('phone')")
    with p.expect_file_chooser() as picker:
        p.locator('[data-shortcut=camera]').tap()
    assert picker.value.element.get_attribute('capture') == 'environment'
    picker.value.set_files(str(root / 'ios-web/apple-touch-icon.png'))
    p.wait_for_selector('#modal canvas')
    with p.expect_download() as photo:
        choose('camera-save')
    assert photo.value.path().read_bytes().startswith(b'\xff\xd8')
    ev("""Object.defineProperty(navigator,'maxTouchPoints',{value:0});FarmCamera.open()""")
    ready()
    ev("window.camTrack=document.querySelector('#modal video').srcObject.getVideoTracks()[0]")
    choose('camera-shutter')
    p.wait_for_selector('#modal canvas')
    assert ev('camTrack.readyState') == 'ended'
    choose('camera-retake')
    ready()
    ev("window.camTrack=document.querySelector('#modal video').srcObject.getVideoTracks()[0]")
    ev("FarmLife.open('phone')")
    p.locator('[data-shortcut=record]').tap()
    assert ev('camTrack.readyState') == 'ended'
    choose('record-game')
    p.wait_for_selector('#stop-recording')
    p.keyboard.down('ArrowRight')
    p.wait_for_timeout(1500)
    p.keyboard.up('ArrowRight')
    p.locator('#stop-recording').tap()
    ready()
    assert ev("FarmRecorder.latest().size > 500")
    with p.expect_download() as clip:
        choose('save-clip')
    assert clip.value.path().read_bytes().startswith(b'\x1aE\xdf\xa3')
    assert clip.value.path().stat().st_size == ev('FarmRecorder.latest().size')
    choose('clip-change')
    assert ev('FarmRecorder.latest().name') in p.locator('#modal').inner_text()
    with p.expect_download() as attached:
        p.get_by_role('button', name='Save clip', exact=True).tap()
    assert attached.value.path().read_bytes() == clip.value.path().read_bytes()
    ev("FarmRecorder.open()")
    choose('review-clip')
    ready()
    # Exercise multi-part export even if this particular clip is tiny.
    chunks = ev("""async()=>{
      const parts=[];
      AncestralNative.clipPart=(ext,offset,size,raw)=>{parts.push([ext,offset,size,atob(raw).length]);return true;};
      await FarmRecorder.save(new File([new Uint8Array(257200)],'test.webm',{type:'video/webm'}));
      return parts;
    }""")
    assert chunks == [['webm', 0, 257200, 98304], ['webm', 98304, 257200, 98304], ['webm', 196608, 257200, 60592]]
    choose('discard-clip')
    assert ev('FarmRecorder.latest()') is None
    # Do not capture the host display. Stub the browser chooser's result.
    ev("""()=>{
      navigator.mediaDevices.getDisplayMedia=async opts=>{
        window.captureOptions=opts;
        const s=document.getElementById('farm-canvas').captureStream(20);
        window.track=s.getVideoTracks()[0];
        return s;
      };
      FarmRecorder.open();
    }""")
    choose('record-screen')
    p.wait_for_selector('#stop-recording')
    assert ev('captureOptions') == {'video': True, 'audio': False}
    p.wait_for_timeout(700)
    ev("track.dispatchEvent(new Event('ended'))")
    ready()
    assert ev('track.readyState') == 'ended'
    assert not errors, errors
    p.close()
    # The real iOS JS shim only hands arguments to UIKit, never sends an SMS.
    ios = browser.new_page()
    ios.evaluate("window.webkit={messageHandlers:{homestead:{postMessage:m=>(window.last=m)}}}")
    ios.add_script_tag(path=str(root / 'ios/Ancestral/Bridge.js'))
    assert ios.evaluate("AncestralNative.openCamera();window.last") == {'op':'camera','args':[]}
    assert ios.evaluate("PorchNative.draft('+12025550123','Example');window.last") == {
        'op':'porchDraft','args':['+12025550123','Example']}
    assert ios.evaluate("PorchNative.email('abc@example.invalid','Example');window.last") == {
        'op':'porchEmail','args':['abc@example.invalid','Example']}
    assert ios.evaluate("AncestralNative.clipPart('mp4',0,3,'YWJj');window.last") == {
        'op':'clipPart','args':['mp4','0','3','YWJj']}
    ios.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
            args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']) as browser:
            run(browser)
    print('PASS private camera, live preview, real game recordings, local file and iOS handoffs')
