"""Offline ticket purchases, replay, age saves and extra-time approval."""
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()
HANDOFF = 'Take this to your mommy and daddy and ask them if they approve the purchase.'


def run(browser):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    p.set_default_timeout(8000)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        window.clips=[];
        const play=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
          if(this.buffer && this.buffer.getChannelData(0).some(v=>Math.abs(v)>.03))clips.push(this.buffer.duration);
          return play.apply(this,args);
        };""")
    p.context.set_offline(True)
    p.goto(URL, timeout=90000)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')
    shop = p.locator('#abc-shop')
    total = p.locator('#abc-total')
    timer = p.locator('#abc-exit')

    def saved():
        return p.evaluate('FarmLife.get("abcHouse",{})')

    def check_controls():
        # Every button and input must be reachable without a scroll, even in landscape.
        bad = shop.locator('button,input').evaluate_all("""controls=>controls.filter(b=>{
           const r=b.getBoundingClientRect();
           return r.width<39||r.height<39||r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
             !b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
        }).map(b=>b.outerHTML.slice(0,80))""")
        assert not bad, (p.viewport_size, bad)

    def answer():
        operands = re.findall(r'\d+', shop.locator('label span').inner_text())
        assert len(operands) == 2
        shop.locator('input').fill(str(sum(map(int, operands))))

    def buy_once(item):
        shop.locator(f'[data-buy={item}]').evaluate('b=>{b.click();b.click()}')

    # Start with an empty bank. Earn and spend the first three tickets for real.
    p.tap('#abc-shop-open')
    p.tap('[data-item=bunny]')
    expect(shop.locator('p')).to_have_text('Earn 3 more tickets!')
    expect(shop.locator('[data-buy]')).to_have_count(0)
    p.evaluate('ABCHouse.back()')
    expect(shop.locator('[data-item]')).to_have_count(8)
    p.evaluate('ABCHouse.back()')
    expect(shop).to_be_hidden()
    p.tap('[data-visit=count]')
    expect(p.locator('#abc-math .an-eq [data-unit]')).to_have_count(2)
    expect(total).to_have_text('0')
    p.tap('#abc-math [data-choice="2"]')
    expect(total).to_have_text('3')
    p.tap('#abc-math [aria-label=Back]')
    p.tap('#abc-shop-open')
    p.tap('[data-item=bunny]')
    buy_once('bunny')
    expect(total).to_have_text('0')
    p.tap('[data-play=bunny]')
    p.tap('[data-item=bunny]')
    assert saved()['shop']['owned'] == ['bunny']
    assert saved()['tickets'] == 0

    # A restored balance retains purchases and the two ages keep separate books.
    p.tap('.ts-close')
    p.tap('#abc-exit')
    p.evaluate('FarmLife.set("abcHouse",{...FarmLife.get("abcHouse",{}),tickets:51})')
    p.tap('#abc-shortcut')
    p.tap('#abc-ages [data-age="4"]')
    expect(total).to_have_text('0')
    p.tap('#abc-shop-open')
    expect(shop.locator('[data-play]')).to_have_count(0)
    p.tap('.ts-close')
    p.tap('#abc-ages [data-age="3"]')
    expect(total).to_have_text('51')
    p.tap('#abc-shop-open')
    for item in ['ball', 'kitten', 'bird', 'kite', 'puppy']:
        p.tap(f'[data-item={item}]')
        buy_once(item)
    expect(shop.locator('[data-play]')).to_have_count(6)
    expect(total).to_have_text('18')
    p.wait_for_timeout(700)
    for width, height in ((320, 480), (480, 320), (568, 320), (1024, 768), (820, 1180), (390, 844)):
        p.set_viewport_size({'width': width, 'height': height})
        check_controls()
        p.tap('[data-item=ten]')
        check_controls()
        expect(shop.locator('p')).to_have_text(HANDOFF)
        p.tap('.ts-actions button')
        assert saved()['tickets'] == 18

    # The child's spoken request uses the bundled recording offline.
    p.evaluate('clips.length=0')
    p.tap('[data-item=five]')
    for _ in range(80):
        if p.evaluate('clips.some(d=>d>2)'):
            break
        p.wait_for_timeout(50)
    assert p.evaluate('s=>!!ABCSounds.directions?.[s]&&clips.some(d=>d>2)', HANDOFF), errors
    approve = shop.locator('[data-buy=five]')
    expect(approve).to_be_disabled()
    shop.locator('input').fill('0')
    expect(approve).to_be_disabled()
    answer()
    expect(approve).to_be_enabled()
    assert saved()['tickets'] == 18 and saved()['shop']['until'] == 0
    buy_once('five')
    expect(shop).to_be_hidden()
    expect(total).to_have_text('12')
    expect(timer).to_have_attribute('data-remaining', re.compile(r'[45]:\d\d'))
    until = saved()['shop']['until']
    p.reload(timeout=90000)
    p.tap('#abc-shortcut')
    assert saved()['shop']['until'] == until
    assert len(saved()['shop']['owned']) == 6
    p.tap('#abc-ages [data-age="4"]')
    expect(timer).to_have_attribute('data-remaining', re.compile(r'[45]:\d\d'))
    p.tap('#abc-ages [data-age="3"]')
    p.tap('#abc-shop-open')
    expect(shop.locator('[data-item=ten]')).to_be_disabled()

    # The clock continues through reloads, forbids stacking and expires in the app.
    p.evaluate('()=>{const now=Date.now;Date.now=()=>now()+301000}')
    expect(shop.locator('.ts-tip')).to_contain_text('Time’s up!')
    p.tap('[data-item=ten]')
    answer()
    buy_once('ten')
    expect(total).to_have_text('0')
    expect(timer).to_have_attribute('data-remaining', re.compile(r'(9|10):\d\d'))
    p.evaluate('()=>{const now=Date.now;Date.now=()=>now()+601000}')
    expect(p.locator('#abc-time-up')).to_be_visible()
    assert timer.get_attribute('data-remaining') is None
    assert not errors, errors
    print('PASS earned tickets, purchases, replay, age saves, audio, approval, countdown and expiry')


with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    run(browser)
