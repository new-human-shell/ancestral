"""Listen to the real Web Audio output from the game, including lifecycle changes."""
from pathlib import Path
import os
import importlib.util
from ways import reveal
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
        reveal(p, p.locator(f'[data-choice="{key}"]'))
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
    reveal(p, p.locator("#life-score"))
    p.locator('#life-score').tap()
    tap('score-switch')
    audible('road')
    start = score()['played']
    p.wait_for_function("n=>FarmScore.inspect().played>n", arg=start)
    tap('score-quiet')
    assert score()['quiet']
    tap('score-list')
    tracks = p.locator('[data-choice^="cue-"]')
    assert tracks.count() == 0 and p.locator('[data-choice^="record-"]').count() == 28
    assert p.locator('#modal .life-actions > button:visible').count() <= 4
    query = p.get_by_label('Find music by title or place')
    query.fill('the two mail boats')
    assert p.locator('[data-choice=cue-bottles]').is_visible()
    query.fill('THERE YOU ARE')
    assert p.locator('[data-choice=cue-road]').is_visible()
    query.fill('zzzz')
    p.get_by_text('No matches · Clear search').tap()
    assert not query.input_value() and tracks.count() == 0
    assert p.locator('[data-choice^="record-"]').count() == 28

    # Find each game cue through the same title search the player uses.
    # Broad searches collect the titles without depending on a debug API.
    titles = {}
    for letter in 'eaiou':
        query.fill(letter)
        titles.update(tracks.evaluate_all("""rows => rows.map(row =>
          [row.dataset.choice.slice(4), row.querySelector('b').textContent])"""))
        if len(titles) == score()['tracks']:
            break
    assert len(titles) == score()['tracks'] >= 17
    for track in ('trial','brass','sparks','secondCup','blueGlass','forest','chalk','orange','lamps','afterhours','platform','paperback','bottles','reach','shuttle','mornings','greenway','tideline','lanterns','ladle','noon','imprint','edges','receiver','spool','outlet','crossing','paws','wheel','papertrain','thursdays','ferryride','supperbell','dawnwatch','silt','shards','torrent','swaptable','backroad','signalhill','signs','windowlight','sleepwalker','updraft','starfish','columns','brasswater','minutehand','teacup','daywater','stairlight','cushion','windowsill','calipers','waterwheel','busfare','picnic','aisles','porchlight','till','nightwire','elevenseconds','outofframe','yardbell','turnstile','bankholiday','moontide','pawprints','tealeaves','upright','hoist','castors','fourhands','handrail','puddles','sparrows'):
        query.fill(titles[track])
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
    # Set up the future directly. The former clock menu now points to Terminal.
    p.evaluate("FarmLife.set('age',28);FarmGame.recast();FarmYears.growing()")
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
    p.wait_for_function("FarmLife.role === 'jason'")
    assert score()['enabled'] and score()['quiet']
    p.locator('#farm-clock').tap()
    reveal(p, p.locator("#life-score"))
    p.locator('#life-score').tap()
    tap('score-switch')
    p.reload()
    p.wait_for_function("FarmLife.role === 'jason'")
    assert not score()['enabled'] and score()['quiet'] and score()['state'] == 'idle'
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(b)
        b.close()
        print('Score playback, scenes, saves and audio lifecycle passed')
