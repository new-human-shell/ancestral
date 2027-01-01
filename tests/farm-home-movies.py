"""Decode real local VP8 clips through Phone → Videos offline. Requires ffmpeg with libvpx."""
from pathlib import Path
import os
import runpy
import subprocess
import tempfile

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def clip(folder, name, dimensions):
    # Write a seekable WebM with a known duration. No files from the device.
    out = folder / name
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'lavfi', '-i',
                    f'testsrc2=size={dimensions}:rate=8:duration=20',
                    '-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '8',
                    '-threads', '1', '-g', '8', str(out)], check=True)
    return dict(name=name, mimeType='video/webm', buffer=out.read_bytes())


def run(browser, wide, tall):
    p, errors = farm['household'](browser, 13, 30)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(9000)
    ev = p.evaluate
    ev("""()=>{
        const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL);
        window.movies=new Set();
        URL.createObjectURL=file=>{
            const url=create(file);
            if(file.type.startsWith('video/'))movies.add(url);
            return url;
        };
        URL.revokeObjectURL=url=>{movies.delete(url);revoke(url);};
    }""")

    def snap(name):
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/('movies-'+name+'.png'))

    def tap(key):
        p.tap('[data-movie='+key+']')

    def choose(files):
        with p.expect_file_chooser() as picker:
            tap('choose')
        assert picker.value.is_multiple()
        picker.value.set_files(files)

    video = p.locator('.movie-stage video')
    stage = p.locator('.movie-stage')
    status = p.locator('.movie-status')
    seek = p.locator('.movie-strip [type=range]')
    title = p.locator('.movie-title')
    rows = p.locator('.movie-queue button')
    dock = p.locator('#mediaDock')

    def playing(file, dimensions):
        expect(title).to_have_text(file['name'])
        expect(p.locator('[data-movie=toggle]')).to_have_attribute('aria-label', 'Pause')
        expect(video).to_have_js_property('readyState', 4)
        assert video.evaluate('v=>v.videoWidth+" × "+v.videoHeight')==dimensions
        assert video.evaluate('v=>!v.paused&&movies.size===1&&movies.has(v.src)')
        assert float(seek.get_attribute('max')) == 20

    p.tap('#farm-telephone')
    p.tap('[data-app=videos]')
    assert not p.locator('[data-film]').count()
    p.tap('[data-reels=device]')
    assert p.locator('[data-movie=choose]').is_visible()
    snap('empty')
    choose([dict(name='notes.txt', mimeType='text/plain', buffer=b'not a movie')])
    expect(status).to_contain_text('Choose a video file')
    assert ev('!movies.size')
    choose([wide, tall])
    playing(wide, '320 × 180')
    assert rows.count() == 2 and rows.first.get_attribute('aria-current') == 'true'
    assert not stage.locator('canvas').count()
    p.wait_for_function("document.querySelector('.movie-stage video').getVideoPlaybackQuality().totalVideoFrames>0")
    tap('toggle')
    assert video.evaluate('v=>v.paused')
    seek.fill('3.5')
    tap('forward')
    assert video.evaluate('v=>Math.abs(v.currentTime-8.5)<.06')
    tap('rewind')
    assert video.evaluate('v=>Math.abs(v.currentTime-3.5)<.06')
    tap('speed')
    tap('volume')
    tap('mute')
    tap('volume')
    assert video.evaluate('v=>v.muted&&v.playbackRate===1.25')
    snap('queue')
    tap('next')
    playing(tall, '180 × 320')
    assert rows.last.get_attribute('aria-current') == 'true'
    assert video.evaluate('v=>v.muted&&v.playbackRate===1.25')
    snap('portrait')
    tap('prev')
    playing(wide, '320 × 180')
    seek.fill('19.8')
    playing(tall, '180 × 320')
    rows.first.tap()
    playing(wide, '320 × 180')
    tap('size')

    # Use actual stage events, away from the overlaid controls.
    stage.tap()
    expect(p.locator('.movie-tools')).to_be_hidden()
    stage.tap()
    expect(p.locator('.movie-tools')).to_be_visible()
    seek.fill('1')
    stage.dblclick(position=dict(x=285, y=420))
    expect(stage.locator('output')).to_have_text('+5 s')
    assert video.evaluate('v=>v.currentTime>=6')
    stage.dblclick(position=dict(x=80, y=420))
    expect(stage.locator('output')).to_have_text('-5 s')
    seek.fill('1')
    tap('volume')
    tap('reset')
    tap('volume')
    for x in (80, 285):
        p.mouse.move(x, 280)
        p.mouse.down()
        p.mouse.move(x, 470, steps=4)
        p.mouse.up()
    assert video.evaluate("""v=>v.style.filter.startsWith('brightness(0.')&&
        !v.parentElement.style.filter""")
    assert video.evaluate('v=>!v.muted&&v.volume>.65&&v.volume<.75')
    for width, height in [(320,568), (740,340), (390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.wait_for_timeout(150)
        snap(str(width))
        assert video.evaluate("""v=>{
            const b=v.getBoundingClientRect();
            return Math.abs(b.width-innerWidth)<2&&Math.abs(b.height-innerHeight)<2&&
                getComputedStyle(v).objectFit==='contain';
        }"""), video.bounding_box()
        assert p.locator('.movie-tools button:visible').evaluate_all("""items=>items.every(el=>{
            const b=el.getBoundingClientRect();
            return b.left>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&b.height>=40;
        })""")
    ev('handleBack()')
    assert not p.locator('.reel-theater').count() and video.is_visible()
    # Looking at Downloads leaves the same decoder running. Return to the
    # existing queue and position without creating another blob URL.
    video.evaluate('v=>{window.clip=v;window.position=v.currentTime;window.firstURL=v.src}')
    p.tap('[data-reels=downloads]')
    expect(dock).to_be_visible()
    p.wait_for_function('()=>!clip.paused && clip.currentTime>position')
    p.tap('[data-reels=device]')
    expect(dock).to_be_hidden()
    assert rows.count() == 2 and video.evaluate('v=>v===clip && v.src===firstURL && !v.paused')
    choose([wide, dict(name='broken.webm',mimeType='video/webm',buffer=b'broken video')])
    playing(wide, '320 × 180')
    tap('size')
    tap('next')
    expect(status).to_contain_text('Try another video')
    assert not p.locator('.reel-theater').count()
    snap('error')
    choose([wide])
    playing(wide, '320 × 180')
    assert not status.inner_text() and not p.locator('[data-movie=next]').is_visible()
    # A paused video releases its blob on back.
    tap('toggle')
    ev('handleBack()')
    expect(dock).to_be_hidden()
    assert ev('!movies.size')
    assert not ev("JSON.stringify(FarmLife.copy()).includes('Riverwalk.webm')")
    ev("closeModal();FarmLife.open('phone')")
    p.tap('[data-app=videos]')
    p.tap('[data-reels=device]')
    assert not rows.count()
    choose([wide, tall])
    playing(wide, '320 × 180')
    video.evaluate('v=>{window.clip=v;window.firstURL=v.src}')
    ev('handleBack()')
    expect(dock).to_be_visible()
    assert p.locator('[data-movie=choose]').is_visible() and ev('!clip.paused && movies.has(firstURL)')
    # End the first clip while minimized. The second should take over the
    # sole URL without reopening the full player.
    ev('clip.currentTime=clip.duration-.2')
    p.wait_for_function('()=>!movies.has(firstURL) && movies.size===1 && clip.videoWidth===180 && !clip.paused')
    assert dock.is_visible()
    p.tap('[data-reels=downloads]')
    assert dock.evaluate("d=>d.matches('.farm-head > .farm-brand + #mediaDock') && !d.closest('dialog')")
    p.tap('#modal .close')
    p.tap('[data-dock=expand]')
    p.tap('[data-dock=stop]')
    expect(dock).to_be_hidden()
    assert ev('!movies.size')
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
        wide = clip(Path(td), 'Riverwalk.webm', '320x180')
        tall = clip(Path(td), 'Portrait.webm', '180x320')
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser, wide, tall)
    print('PASS offline movies, playback, queue, theater, back, errors, cleanup and tab switching')
