"""Play the spoken puppy quiz offline by touch, including a mid-game restart."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()
ANSWERS = ('Cow|Red heeler|Baby puppy|Dalmatian|Three sheep|Border collie|Jumping kelpie|'
           'Dachshund|Small poodle|Tall poodle|Swimming Labrador|Pomeranian|Jack Russell|'
           'Two puppies|Four paw prints|Duck|Sleeping puppy').split('|')
TRAIL = ('Three sheep|Two puppies|Cow and sheep|Small poodle|Four paw prints|Red heeler|'
         'Jumping kelpie|Duck and sheep|Dachshund|Tall poodle|Jack Russell|Sleeping puppy').split('|')


def run(browser, width, height):
    p = browser.new_page(viewport={'width': width, 'height': height},
                         is_mobile=True, has_touch=True)
    p.set_default_timeout(8000)
    p.set_default_navigation_timeout(90000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.context.set_offline(True)
    # Tap a parallel analyser into each voice. A decoded but silent or suspended
    # clip must not count. FarmScore schedules its instruments with start(at).
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
      localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
      window.voices=[];
      // Opening ABC House also starts Everly’s greeting. Ignore any sound
      // started before the actual tap, including while Playwright waits.
      window.addEventListener('click',()=>window.atTap=voices.length,true);
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(args[0] || !this.buffer || this.buffer.duration<.35) return start.apply(this,args);
        const analyser=this.context.createAnalyser(), samples=new Float32Array(2048);
        this.connect(analyser);
        const data=this.buffer.getChannelData(0), id=voices.length;
        let hash=data.length;
        for(let i=0;i<data.length;i+=97) hash=(Math.imul(hash,31)+(data[i]*32768|0))|0;
        voices.push(null);
        start.apply(this,args);
        const until=performance.now()+4000;
        function check(){
          analyser.getFloatTimeDomainData(samples);
          if(samples.some(x=>Math.abs(x)>.003)) voices[id]=hash;
          else if(performance.now()<until) requestAnimationFrame(check);
        }
        requestAnimationFrame(check);
      };""")
    game = p.locator('[data-game=puppies]')
    buttons = game.locator('.pup-choices > button')

    def total():
        return int(p.inner_text('#abc-total'))

    def hear(control):
        control.tap()
        before = p.evaluate('atTap')
        for _ in range(80):
            clip = p.evaluate('i=>voices[i]', before)
            if clip is not None:
                return clip
            p.wait_for_timeout(60)
        raise AssertionError(('No audible prompt', before, p.evaluate('voices'), errors))

    def layout():
        clipped = p.locator('[data-room=puppies], [data-game=puppies] button, '
                            '[data-game=puppies] .abc-finish').evaluate_all("""nodes=>nodes.filter(b=>{
          const r=b.getBoundingClientRect();
          return r.left < -1 || r.top < -1 || r.right>innerWidth+1 || r.bottom>innerHeight+1 ||
            b.clientHeight+2<b.scrollHeight || b.clientWidth+2<b.scrollWidth ||
            (b.matches('button:enabled') && (!b.contains(document.elementFromPoint(
              r.x+r.width/2,r.y+r.height/2)) || (!b.dataset.room && (r.width<40 || r.height<40))));
        }).map(b=>b.getAttribute('aria-label') || b.innerText)""")
        assert not clipped, (p.viewport_size, clipped)

    def enter():
        p.tap('#abc-shortcut')
        return hear(p.locator('[data-visit=puppies]'))

    p.goto(URL)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    prompt = enter()
    first = prompt
    heard = set()
    for i, name in enumerate(ANSWERS + TRAIL):
        if i:
            prompt = hear(game.locator('.abc-finish button'))
        if i == 4:
            p.tap('#abc-exit')
            p.reload()
            assert enter() == prompt
        assert total() == 3*i
        assert hear(game.locator('button.pup-question')) == prompt, name
        labels = buttons.evaluate_all('bs=>bs.map(b=>b.getAttribute("aria-label"))')
        assert name in labels and all(labels) and len(set(labels)) == len(labels) >= 2, labels
        assert buttons.evaluate_all("""async bs=>Promise.all(bs.map(async b=>{
          const images=[...b.querySelectorAll('img')];
          await Promise.all(images.map(im=>im.decode()));
          return images.length>0 && images.every(im=>im.naturalWidth && im.width && im.height);
        })).then(results=>results.every(Boolean))"""), name
        layout()
        if i == len(ANSWERS):
            p.tap('#abc-helper')
            p.tap('[data-family=turns]')
            p.tap('#abc-helper')
            p.tap('[data-family=hint]')
            assert game.locator('.pup-tally [data-count]').count() == 3
            assert not game.locator('.pup-guide').count()
            p.tap('#abc-helper')
            p.tap('[data-family=hint]')
            assert game.locator('.pup-guide').get_attribute('aria-label') == name
            layout()
        buttons.nth(next(k for k, label in enumerate(labels) if label != name)).tap()
        assert total() == 3*i and not game.locator('.abc-match').count()
        if i >= len(ANSWERS):
            assert len(labels) == 3
            assert p.locator('#abc-helper.af-child').count() == i%2
        correct = game.locator(f'.pup-choices > button[aria-label="{name}"]')
        fact = hear(correct)
        assert fact != prompt, name
        if i < len(ANSWERS):
            assert not heard.intersection((prompt, fact)), name
        else:
            assert prompt in heard and fact in heard, name
            assert p.locator('#abc-helper.af-child').count() == (i+1)%2
        heard.update((prompt, fact))
        assert p.locator('[data-game=puppies].abc-happy').is_visible()
        assert game.locator('.abc-match').get_attribute('aria-label') == name
        assert total() == 3*(i+1)
        assert hear(correct) == fact
        assert total() == 3*(i+1)
        layout()
    assert hear(game.locator('.abc-finish button')) == first
    p.tap('#abc-exit')
    p.tap('#abc-exit')
    p.evaluate("FarmKin.start('jason'); ABCHouse.open()")
    assert hear(p.locator('[data-visit=puppies]')) == first
    assert total() == 0
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            for dims in ((320, 480), (568, 320), (1024, 768)):
                run(browser, *dims)
                print('PASS offline puppy quiz, replay, pictures, taps, tickets and saves', dims)
