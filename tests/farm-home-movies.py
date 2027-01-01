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
    pixels = p.locator('.movie-stage canvas')
    status = p.locator('.movie-status')
    seek = p.locator('.movie-player [type=range]')
    title = p.locator('.movie-title bdi')
    rows = p.locator('.movie-queue button')
    dock = p.locator('#mediaDock')

    def playing(file, dimensions):
        expect(title).to_have_text(file['name'])
        expect(p.locator('.movie-title small')).to_have_text(dimensions)
        expect(p.locator('[data-movie=toggle]')).to_have_attribute('aria-label', 'Pause')
        expect(video).to_have_js_property('readyState', 4)
        assert video.evaluate('v=>!v.paused&&movies.size===1&&movies.has(v.src)')
        assert float(seek.get_attribute('max')) == 20

    p.tap('#farm-telephone')
    p.tap('[data-app=videos]')
    assert p.locator('[data-film]').count() == 3
    p.tap('[data-reels=device]')
    assert p.locator('.movie-empty canvas').is_visible()
    snap('empty')
    choose([dict(name='notes.txt', mimeType='text/plain', buffer=b'not a movie')])
    expect(status).to_contain_text('Choose a video file')
    assert ev('!movies.size')
    # Observe the actual pixel intro even on machines where a screenshot
    # takes longer than the transition to full resolution.
    pixels.evaluate("""c=>{
        window.intro=[];
        new MutationObserver(()=>{
            if(!c.hidden)intro.push([c.width,c.height]);
        }).observe(c,{attributes:true,attributeFilter:['hidden']});
    }""")
    choose([wide, tall])
    playing(wide, '320 × 180')
    assert rows.count() == 2 and rows.first.get_attribute('aria-current') == 'true'
    expect(pixels).to_be_hidden()
    assert ev('intro.some(([w,h])=>w===128&&h===72)')
    assert video.evaluate('v=>v.currentTime>=.9&&v.getVideoPlaybackQuality().totalVideoFrames>0')
    tap('toggle')
    assert video.evaluate('v=>v.paused')
    seek.fill('3.5')
    tap('forward')
    assert video.evaluate('v=>Math.abs(v.currentTime-13.5)<.06')
    tap('rewind')
    assert video.evaluate('v=>Math.abs(v.currentTime-3.5)<.06')
    tap('speed')
    tap('mute')
    assert video.evaluate('v=>v.muted&&v.playbackRate===1.25')
    tap('pixels')
    pixels.wait_for()
    assert pixels.evaluate('c=>c.width===128&&c.height===72&&getComputedStyle(c).imageRendering==="pixelated"')
    snap('queue')
    tap('next')
    playing(tall, '180 × 320')
    assert rows.last.get_attribute('aria-current') == 'true'
    assert pixels.evaluate('c=>c.width===72&&c.height===128')
    assert video.evaluate('v=>v.muted&&v.playbackRate===1.25')
    snap('portrait')
    tap('prev')
    playing(wide, '320 × 180')
    seek.fill('19.8')
    playing(tall, '180 × 320')
    rows.first.tap()
    playing(wide, '320 × 180')
    tap('pixels')
    expect(pixels).to_be_hidden()
    tap('size')

    # Use actual stage events, away from the overlaid controls.
    stage.tap()
    expect(p.locator('.movie-tools')).to_be_hidden()
    stage.tap()
    expect(p.locator('.movie-tools')).to_be_visible()
    seek.fill('1')
    stage.dblclick(position=dict(x=285, y=420))
    expect(stage.locator('output')).to_have_text('+10 s')
    assert video.evaluate('v=>v.currentTime>=11')
    stage.dblclick(position=dict(x=80, y=420))
    expect(stage.locator('output')).to_have_text('-10 s')
    seek.fill('1')
    for x in (80, 285):
        p.mouse.move(x, 280)
        p.mouse.down()
        p.mouse.move(x, 470, steps=4)
        p.mouse.up()
    assert video.evaluate("""v=>v.style.filter.startsWith('brightness(0.')&&
        v.style.filter===v.nextElementSibling.style.filter&&!v.parentElement.style.filter""")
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
        assert p.locator('.movie-tools button').evaluate_all("""items=>items.every(el=>{
            const b=el.getBoundingClientRect();
            return b.left>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&b.height>=40;
        })""")
    ev('handleBack()')
    assert not p.locator('.reel-theater').count() and video.is_visible()
    # Looking at Shorts leaves the same decoder running. Return to the
    # existing queue and position without creating another blob URL.
    video.evaluate('v=>{window.clip=v;window.position=v.currentTime;window.firstURL=v.src}')
    p.tap('[data-reels=shorts]')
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
    # Revisit the tabs in reverse order, including the paused device movie.
    tap('toggle')
    ev('handleBack()')
    expect(dock).to_be_hidden()
    assert p.locator('.reel-shorts').is_visible() and video.evaluate('v=>v.paused')
    p.tap('.pocket-return')
    assert video.is_visible() and video.evaluate('v=>v.paused')
    ev('handleBack()')
    assert p.locator('.movie-empty').is_visible() and ev('!movies.size')
    p.tap('.pocket-return')
    assert p.locator('.reel-shorts').is_visible()
    ev('handleBack()')
    assert ev("modal.dataset.kind==='life-phone'&&!movies.size")
    assert not ev("JSON.stringify(FarmLife.copy()).includes('Riverwalk.webm')")

    # Reopening starts clean. Switching to a short replaces the local
    # viewer and must also revoke its one remaining blob URL.
    p.tap('[data-app=videos]')
    p.tap('[data-reels=device]')
    assert p.locator('.movie-empty').is_visible() and not rows.count()
    p.emulate_media(reduced_motion='reduce')
    choose([wide, tall])
    playing(wide, '320 × 180')
    assert pixels.is_hidden()
    video.evaluate('v=>{window.clip=v;window.firstURL=v.src}')
    ev('handleBack()')
    expect(dock).to_be_visible()
    assert p.locator('.reel-device .movie-empty').is_visible() and ev('!clip.paused && movies.has(firstURL)')
    # End the first clip while minimized. The second should take over the
    # sole URL without reopening the full player.
    ev('clip.currentTime=clip.duration-.2')
    p.wait_for_function('()=>!movies.has(firstURL) && movies.size===1 && clip.videoWidth===180 && !clip.paused')
    assert dock.is_visible()
    p.tap('[data-reels=shorts]')
    p.tap('[data-film=mail]')
    expect(dock).to_be_hidden()
    assert ev('!movies.size')
    assert 'Air mail by sea' in p.locator('.reel-head').inner_text()
    p.tap('[data-v=toggle]')
    p.tap('[data-v=forward]')
    assert float(p.locator('.reel-playing input').input_value()) >= 5
    p.tap('[data-v=list]')
    assert p.locator('[data-film]').count() == 3
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
        wide = clip(Path(td), 'Riverwalk.webm', '320x180')
        tall = clip(Path(td), 'Portrait.webm', '180x320')
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser, wide, tall)
    print('PASS offline movies, pixel reveal, playback, queue, theater, back, errors, cleanup and shorts')
