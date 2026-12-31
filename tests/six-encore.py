"""Run the reunion in real time, including the pause and the second What?"""
from pathlib import Path
import runpy
import time
import os
from playwright.sync_api import sync_playwright
day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(6000)
    p.evaluate("FarmSixQuest.open('encore')")
    tray=p.locator('.six-controls')
    step=tray.locator('button').first
    seen=[]
    for i in range(42):
        if tray.locator('.six-speech').count():tray.locator('.six-speech').wait_for(state='visible')
        for _ in range(180):
            if not p.evaluate("CSS.highlights.has('farm-unread')"):break
            p.wait_for_timeout(40)
        else:raise AssertionError('Line failed to finish')
        line=tray.inner_text()
        seen.append(line)
        if 'Put the sticker on' in line:break
        if 'sort of in charge' in line:
            assert p.evaluate("modal.querySelector('audio').dataset.track")=='friends'
            start=time.monotonic()
            step.click()
            assert not tray.locator('.six-speech').is_visible()
            tray.locator('.six-speech').wait_for(state='visible')
            assert time.monotonic()-start>=1
            continue
        if 'Oh, YHWH.' in line:
            p.wait_for_timeout(270)
            p.evaluate("window.beforeLaugh=modal.querySelector('.six-display canvas').toDataURL()")
            p.wait_for_timeout(260)
            assert p.evaluate("beforeLaugh!==modal.querySelector('.six-display canvas').toDataURL()")
        step.click()
    words=[' '.join(x.split()) for x in seen]
    first=next(i for i,row in enumerate(words) if 'sort of in charge' in row)
    assert words[first+1:first+3]==['YHWH What? Next','Ramya What? Next'],words
    assert 'I wasn’t listening. Can you say that again?' in words[first+3]
    assert 'Oh, YHWH.' in words[first+4]
    assert 'Put the sticker on' in words[-1]
    p.wait_for_timeout(350)
    step.click()
    tray.get_by_text('A good Wednesday',exact=True).wait_for()
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--allow-file-access-from-files']) as browser:
        run(browser)
    print('PASS reunion, pacing, timing and dialogue')
