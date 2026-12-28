"""Listen to the real Web Audio output from the game, including lifecycle changes."""
from pathlib import Path
import os
import importlib.util
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 14, 0)
    p.clock.resume()
    # Branch an analyser off the last audio node before the real speaker.
    # The game's own signal path and audio clock continue to run unchanged.
    def probe():
        p.evaluate("""() => {
          const wire=AudioNode.prototype.connect;
          AudioNode.prototype.connect=function(out,...rest) {
            if(out===this.context.destination) {
              const analyser=this.context.createAnalyser();
              wire.call(this,analyser);
              window.level=()=>{
                const values=new Float32Array(analyser.fftSize);
                analyser.getFloatTimeDomainData(values);
                return Math.max(...values.map(Math.abs));
              };
            }
            return wire.call(this,out,...rest);
          };
        }""")

    def score():
        return p.evaluate("FarmScore.inspect()")

    def tap(key):
        p.locator(f'[data-choice="{key}"]').tap(timeout=3500)
        assert not errors, errors

    def audible(track):
        p.wait_for_function("id=>FarmScore.inspect().track===id && FarmScore.inspect().state==='running' && window.level?.()>.001",
                            arg=track, timeout=3500)
        assert score()['state'] == 'running', score()

    def silent():
        p.wait_for_function("FarmScore.inspect().state==='suspended'", timeout=3500)
        assert score()['track'] is None, score()

    probe()
    assert score()['state'] == 'idle' and not score()['enabled']
    p.locator('#farm-clock').tap()
    p.locator('#life-score').tap()
    tap('score-switch')
    audible('road')
    start = score()['played']
    p.wait_for_function("n=>FarmScore.inspect().played>n", arg=start)
    tap('score-quiet')
    assert score()['quiet']
    tap('score-list')
    tracks = p.locator('[data-choice^="cue-"]')
    assert tracks.count() == score()['tracks'] >= 17
    tap('cue-trial')
    audible('trial')
    tap('score-list')
    tap('cue-brass')
    audible('brass')
    tap('score-list')
    tap('cue-sparks')
    audible('sparks')
    for track in ('secondCup','blueGlass','forest','chalk','orange','lamps','afterhours','platform','paperback','bottles','reach','shuttle','mornings','greenway','tideline','lanterns','ladle','noon','imprint','edges','receiver','spool','outlet','crossing','paws','wheel','papertrain','thursdays','ferryride','supperbell','dawnwatch','silt','shards','torrent','swaptable','backroad','signalhill','signs','windowlight','sleepwalker','updraft','starfish','columns','brasswater','minutehand','teacup','daywater','stairlight','cushion','windowsill','calipers','waterwheel','busfare','picnic','aisles','porchlight','till','nightwire','elevenseconds','outofframe','yardbell','turnstile','bankholiday','moontide','pawprints','tealeaves','upright','hoist','castors','fourhands','handrail','puddles','sparrows'):
        tap('score-list')
        tap('cue-'+track)
        audible(track)
    assert p.evaluate('''() => {
        const before=FarmScore.inspect().played;
        FarmScore.phrase([0,1,4,2],true);
        return FarmScore.inspect().played-before;
    }''')==8
    tap('score-auto')
    audible('road')
    p.evaluate("FarmBooks.open('workshop')")
    audible('gear')
    p.evaluate("FarmLife.open('mark')")
    silent()
    p.evaluate("closeModal()")
    audible('road')
    p.evaluate("FarmGame.walkTo({kind:'door',id:'home'})")
    audible('hook')
    p.evaluate("FarmLife.open('years')")
    tap('age28')
    audible('chair')
    tap('letters')
    tap('letter0')
    audible('letter')
    p.evaluate("closeModal()")
    p.evaluate("FarmScore.update('rabbit',{lightsOut:true},true)")
    silent()
    p.evaluate("FarmScore.update('rabbit',FarmDay.time(),true)")
    audible('chair')
    p.evaluate("""() => {
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    silent()
    p.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
    audible('chair')
    p.evaluate("FarmGame.close()")
    silent()
    p.reload()
    assert score()['enabled'] and score()['quiet']
    p.locator('#farm-clock').tap()
    p.locator('#life-score').tap()
    tap('score-switch')
    p.reload()
    assert not score()['enabled'] and score()['quiet'] and score()['state'] == 'idle'
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(b)
        b.close()
        print('Score playback, scenes, saves and audio lifecycle passed')
