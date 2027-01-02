"""Test the native LuTube iframe wrapper offline, including delayed volume updates."""
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


assets = Path(__file__).resolve().parents[1] / 'app/src/main/assets/lutube'
template = (assets / 'player.html').read_text()
video = json.loads((assets / 'catalog.json').read_text())[0]['id']
origin = 'https://org.ld0.lutube/'

# Record every transition that could produce sound, including brief bursts before
# an async volume change takes effect. The fake intentionally starts at full gain.
api = """
window.YT = {
  PlayerState: {UNSTARTED:-1, ENDED:0, PLAYING:1, PAUSED:2, BUFFERING:3, CUED:5},
  Player: class {
    constructor(id, {events}) {
      window.fake = this;
      this.events = events;
      this.state = -1;
      this.volume = 100;
      this.muted = false;
      this.time = 0;
      this.trace = [];
      setTimeout(() => events.onReady({target:this}), 0);
    }
    record(action) {
      const audible = this.state === 1 && !this.muted ? this.volume : 0;
      this.trace.push([action, audible]);
    }
    change(state) {
      this.state = state;
      this.record('state:' + state);
      this.events.onStateChange({target:this, data:state});
    }
    getPlayerState() { return this.state; }
    playVideo() { this.change(1); }
    pauseVideo() { this.change(2); }
    stopVideo() { this.change(-1); }
    destroy() { this.state = -1; }
    getDuration() { return 120; }
    getCurrentTime() { return this.time; }
    seekTo(seconds) { this.time = seconds; this.record('seek'); }
    mute() { this.muted = true; this.record('mute'); }
    unMute() { this.muted = false; this.record('unmute'); }
    isMuted() { return this.muted; }
    getVolume() { this.record('read:' + this.volume); return this.volume; }
    setVolume(value) {
      this.record('request:' + value);
      if (!window.ignoreGain) setTimeout(() => {
        this.volume = value;
        this.record('applied:' + value);
      }, 50);
    }
  }
};
onYouTubeIframeAPIReady();
"""


def exercise(browser, percent, ignore_gain=False):
    page = browser.new_page(service_workers='block')
    page.set_default_timeout(3500)
    errors, embeds = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    html = template.replace('__VIDEO_ID__', video).replace('__MAX_VOLUME__', str(percent))

    def respond(route):
        url = route.request.url
        if url == origin:
            route.fulfill(content_type='text/html', body=html)
        elif url == 'https://www.youtube.com/iframe_api':
            route.fulfill(content_type='application/javascript', body=api)
        elif urlsplit(url)._replace(query='').geturl() == 'https://www.youtube-nocookie.com/embed/' + video:
            embeds.append(url)
            route.fulfill(content_type='text/html', body='<title>Offline fixture</title>')
        else:
            errors.append('Unexpected request: ' + url)
            route.abort()

    page.route('**/*', respond)
    if ignore_gain:
        page.add_init_script('window.ignoreGain = true')
    page.goto(origin)
    if ignore_gain:
        page.locator('#volume-blocked').wait_for(state='visible')
    else:
        page.wait_for_function('window.fake && fake.state === 1')
        page.locator('#toggle').click()
        page.wait_for_function('fake.state === 2')
        page.locator('#toggle').click()
        page.wait_for_function('fake.state === 1')
        page.locator('#seek').fill('500')
        page.wait_for_function('fake.time === 60')
        if percent:
            page.wait_for_function('cap => !fake.muted && fake.volume === cap', arg=percent)
        else:
            assert page.evaluate('fake.muted')
    trace = page.evaluate('fake.trace')
    page.close()
    assert embeds and not errors, (embeds, errors)
    ceiling = 0 if ignore_gain else percent
    assert all(0 <= gain <= ceiling for _, gain in trace), trace
    if percent == 50:
        actions = [action for action, _ in trace]
        assert 'request:50' in actions, trace
        if not ignore_gain:
            audible = next(i for i, (_, gain) in enumerate(trace) if gain > 0)
            assert actions.index('request:50') < actions.index('read:50') < audible, trace
    print(f'LuTube {percent}% (ignored gain: {ignore_gain}) passed')


with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    for level in (100, 0, 50):
        exercise(browser, level)
    exercise(browser, 50, ignore_gain=True)
