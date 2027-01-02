"""Use only bundled documentation, right down to the agent prompts."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def exercise(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.context.set_offline(True)
    page.set_default_timeout(4000)
    page.evaluate("window.copies=[];window.AncestralGPT={copy:(text,open)=>copies.push([text,open])}")
    def tap(selector):
        page.locator(selector).tap()
        page.clock.run_for(60)
        assert not errors, errors
    def fit():
        assert page.evaluate("""[modal, ...modal.querySelectorAll('.cf-scroll,.cf-tools')].every(
            e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().bottom<=innerHeight)""")
    tap('#farm-telephone')
    tap('[data-app=cloudflare]')
    assert page.is_checked('#cf-grug')
    assert page.inner_text('.cf-mode').strip()=='Grug · Talk simple'
    assert 'Who gets the last carrot?' in page.inner_text('#cf-guide')
    assert 'One computer and one database already do this job.' in page.inner_text('#cf-guide')
    assert page.evaluate("""() => {
      const {guide,terms}=FarmCloudflareBook();
      const simple=guide.flatMap(s=>[s.title,...s.body].map(pair=>pair[1]||pair[0]))
        .concat(terms.flatMap(t=>[...t[4],t[5]]));
      return !simple.some(s=>s.includes('Grug'))&&terms.every(t=>t[4][0]!==t[2][0]);
    }""")
    assert page.evaluate("!JSON.stringify(FarmCloudflareBook()).toLowerCase().includes('grog')")
    assert page.locator('#cf-guide section').count()==10
    assert page.locator('#cf-guide .cf-case').count()==79
    assert page.locator('#cf-guide pre').count()==3
    assert page.evaluate('''() => {
      const {guide,terms}=FarmCloudflareBook(),ids=guide.flatMap(section=>section.ids);
      return ids.length===79&&new Set(ids).size===79&&terms.length===79&&terms.every((r,i)=>
        ids.includes(i)&&[2,4].every(k=>r[k].length===4&&r[k].every(s=>s.trim())&&r[k+1].trim())&&r[6].endsWith('/'));
    }''')
    fit()
    tap('[data-race=split]')
    assert 'Luna +1' in page.inner_text('[data-cf-race] p') and 'Mei +1' in page.inner_text('[data-cf-race] p')
    tap('[data-race=shared]')
    assert 'Mei +0' in page.inner_text('[data-cf-race] p')
    assert 'Luna had already picked it' in page.inner_text('[data-cf-race] p')
    if os.getenv('CF_SHOT'):page.screenshot(path=os.getenv('CF_SHOT'))
    tap('#cf-guide [data-term="19"] summary')
    tap('#cf-grug')
    assert page.locator('#cf-guide [data-term="19"][open] .cf-step').count()==3
    assert 'Mei +0' in page.inner_text('[data-cf-race] p')
    tap('#cf-grug')
    page.select_option('#cf-chapter','3')
    page.clock.run_for(50)
    tap('#cf-grug')
    assert page.input_value('#cf-chapter')=='3'
    assert 'How can Mei see you walk?' in page.inner_text('#cf-guide')
    assert 'epoll_wait()' in page.inner_text('#cf-guide')
    assert page.locator('#cf-guide .cf-case').count()==79
    assert not page.is_checked('#cf-grug')
    tap('.cf-tools [data-cf-index]')
    assert page.locator('#cf-list details').count()==79
    page.fill('#cf-query','epoll')
    tap('#cf-list details:first-child summary')
    assert page.locator('#cf-list details:first-child .cf-step').count()==4
    normal = page.inner_text('#cf-list details:first-child p')
    tap('#cf-grug')
    assert page.input_value('#cf-query')=='epoll'
    assert normal!=page.inner_text('#cf-list details:first-child p')
    tap('#cf-list details:first-child [data-cf-copy]')
    assert page.evaluate('copies[0]')==[page.inner_text('#cf-list details:first-child blockquote'),False]
    if os.getenv('CF_DICT'):page.screenshot(path=os.getenv('CF_DICT'))
    page.fill('#cf-query','<b>no matches</b>')
    assert not page.locator('#cf-list details,#cf-list b').count()
    page.fill('#cf-query','inotify')
    assert 'R2 event' in page.inner_text('#cf-list')
    assert page.evaluate('handleBack()')
    assert page.input_value('#cf-chapter')=='3'
    for w,h in [(320,568),(740,360),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        fit()
    tap('#cf-grug')
    page.select_option('#cf-chapter','9')
    tap('#cf-guide section:last-child [data-cf-copy]')
    assert page.evaluate('copies.at(-1)[0].startsWith("Start with the simplest solution")')
    tap('.game-return')
    assert page.evaluate("document.activeElement.dataset.app==='cloudflare'")
    tap('[data-app=cloudflare]')
    assert not page.is_checked('#cf-grug')
    tap('#cf-guide [data-cf-index]')
    tap('[data-cf-guide]')
    tap('.game-return')
    tap('[data-app=wobot]')
    assert not page.is_checked('#wb-grug')
    tap('.game-return')
    # Upgrading preserves an explicit choice. The new key takes precedence.
    page.evaluate('''localStorage.removeItem('ancestral.grug')
                     localStorage.removeItem('ancestral.cloudflare.grug')
                     localStorage.setItem('ancestral.cloudflare.grog','0')''')
    tap('[data-app=cloudflare]')
    assert not page.is_checked('#cf-grug')
    tap('#cf-grug')
    tap('.game-return')
    tap('[data-app=cloudflare]')
    assert page.is_checked('#cf-grug')
    tap('.game-return')
    tap('[data-app=wobot]')
    assert page.is_checked('#wb-grug')
    assert not errors,errors
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        exercise(browser)
    print('PASS Cloudflare reader, Grug, offline dictionary, prompt copy and Back')
