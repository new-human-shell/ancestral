"""Keep the Grown-ups free response usable above a landscape keyboard."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/lutube/index.html').as_uri()


def check_layout(page):
    # Check geometry before clicking. Playwright would scroll a clipped OK into view.
    page.wait_for_function("""() => {
        const sheet = document.querySelector('dialog[open]');
        const {offsetTop, height} = visualViewport;
        const box = sheet.getBoundingClientRect();
        const field = sheet.querySelector('.adult-answer').getBoundingClientRect();
        const ok = sheet.querySelector('.action').getBoundingClientRect();
        return box.top >= offsetTop && box.bottom <= offsetTop + height &&
            sheet.scrollHeight <= sheet.clientHeight && sheet.scrollWidth <= sheet.clientWidth &&
            ok.height >= 44 && ok.bottom + 6 <= box.bottom && ok.right + 6 <= box.right &&
            field.right < ok.left && Math.abs(field.top - ok.top) <= 2;
    }""")


with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    for proof, answer in [('letters', 'sh'), ('numbers', '13')]:
        page = browser.new_page(viewport={'width': 1180, 'height': 780})
        page.set_default_timeout(4000)
        page.add_init_script(f"""
            localStorage.setItem('lu-preferences', JSON.stringify({{proof:'{proof}', format:'free'}}));
            Math.random=()=>0;
        """)
        page.goto(url)
        page.click('#settings')
        check_layout(page)
        field = page.locator('.adult-answer')
        ok = page.get_by_role('button', name='OK', exact=True)
        # Android can resize the entire WebView when the keyboard opens.
        page.set_viewport_size({'width':1180, 'height':310})
        check_layout(page)
        field.fill('0')
        ok.click()
        assert page.inner_text('.proof-feedback')
        for width, height in [(320, 390), (320, 210), (844, 150), (1180, 780)]:
            page.set_viewport_size({'width':width, 'height':height})
            check_layout(page)
        # Other keyboards leave layout height untouched, then pan the visible area.
        page.evaluate("""() => {
            Object.defineProperty(visualViewport, 'height', {value:215});
            visualViewport.dispatchEvent(new Event('resize'));
        }""")
        check_layout(page)
        page.evaluate("""() => {
            Object.defineProperty(visualViewport, 'offsetTop', {value:150});
            visualViewport.dispatchEvent(new Event('scroll'));
        }""")
        check_layout(page)
        field.fill(answer)
        if proof == 'letters':
            ok.click()
        else:
            field.press('Enter')
        assert page.locator('#max-volume').is_visible()
        page.close()
print('PASS LuTube free response for letters and sums above resized and panned keyboards')
