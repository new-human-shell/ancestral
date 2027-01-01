"""Reach the 2017 archive through Faces and read it entirely offline."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']


def run(browser):
    page, errors = household(browser, 11, 0)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    find = page.locator
    app = find('.faces-app')
    archive = find('[data-profile="jason-2017"]')

    def snap(name):
        directory = os.getenv('SUNRISE_SHOTS')
        if directory:
            page.screenshot(path=str(Path(directory) / ('sunrise-' + name + '.png')))

    def tap(target):
        if isinstance(target, str):
            target = find(target)
        # Keep the sticky Back row off the post, even near the bottom of the feed.
        target.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        target.tap()
        page.clock.run_for(32)
        assert not errors, errors

    def calendar():
        stamp = find('[data-calendar]')
        before = page.evaluate('FarmDay.time().year')
        assert stamp.inner_text() == 'Sunrise, 0x00 P.A.'
        tap(stamp)
        assert stamp.inner_text() == 'Monday, August 21, 2017 (old calendar)'
        assert stamp.get_attribute('aria-pressed') == 'true'
        assert page.evaluate('FarmDay.time().year') == before == 2026
        tap(stamp)
        assert stamp.inner_text() == 'Sunrise, 0x00 P.A.'

    tap('#farm-telephone')
    tap('[data-app=faces]')
    records = find('.faces-list [data-person]').evaluate_all('els=>els.map(el=>el.dataset.person)')
    people = page.evaluate('FarmPeople.ids')
    assert 'jason-2017' not in people
    assert records == page.evaluate('FarmFaces.pages()[0]')
    page.get_by_role('searchbox').fill('Jason Wilkes')
    assert find('.faces-list [data-person=jason]').count() == 1
    snap('search')
    tap('[data-person="jason-2017"]')
    assert archive.is_visible()
    snap('archive')
    tap('.faces-banner [data-person=jason]')
    assert find('article[data-profile=jason]').is_visible()
    calendar()
    snap('current')
    tap('[data-person="jason-2017"]')

    feed = archive.locator('.folio-feed')
    order = archive.get_by_label('Post order')
    assert order.input_value() == 'newest'
    assert feed.locator(':scope > :first-child').get_attribute('data-august') == '21'
    assert feed.locator(':scope > :last-child').get_attribute('data-post') == '0'
    sunday = feed.locator('[data-august="20"]')
    clip = sunday.locator('.folio-preview')
    assert sunday.locator('.folio-text').inner_text() == 'Sia’s a good egg.'
    assert 'P.S.' not in sunday.inner_text() and 'CIA' not in sunday.inner_text()
    assert clip.locator('strong').inner_text() == 'I’m Alive'
    assert 'Sia · This Is Acting' in clip.inner_text()
    monday = feed.locator('[data-august="21"]')
    assert 'Daily Maybe' not in monday.inner_text()
    assert monday.locator('.folio-caption strong').inner_text() == 'Solar eclipse of August 21, 2017'
    assert monday.locator('small').text_content() == 'en.wikipedia.org'
    assert page.evaluate("""async()=>{const images=[...document.querySelectorAll('.folio-preview img')];
        await Promise.all(images.map(img=>img.decode()));return images.length===2&&images.every(img=>img.naturalWidth>180)}""")
    assert not find('.folio-player').count()
    for post, name in [(monday,'eclipse'),(sunday,'sia')]:
        post.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        snap(name)
    clip.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    offset = app.evaluate("el=>el.scrollTop")
    clip.locator('img').tap()
    player = find('.folio-player')
    assert player.is_visible() and not archive.is_visible()
    assert player.locator('iframe').get_attribute('src') == 'https://www.youtube-nocookie.com/embed/-xJrcWtM6jQ?playsinline=1&autoplay=1&start=0'
    assert player.locator('a').get_attribute('href') == 'https://www.youtube.com/watch?v=-xJrcWtM6jQ&t=0s'
    tap('[data-faces-back]')
    assert not player.count() and archive.is_visible()
    assert abs(offset-app.evaluate("el=>el.scrollTop"))<2
    page.evaluate("""()=>{window.bridgeBefore=window.AncestralGPT;window.sent=[];
      window.AncestralGPT={playRecord:(id,t)=>sent.push([id,t]),recordFrame:(...rect)=>sent.push(rect),
        openRecord:()=>{},stopRecord:()=>sent.push('stop')}}""")
    tap(clip.locator('strong'))
    calls=page.evaluate("sent")
    assert calls[0]==['-xJrcWtM6jQ',0] and calls[1][2]>0 and calls[1][3]>0,calls
    assert not player.locator('iframe').count()
    tap(player.locator('button'))
    assert not player.count() and page.evaluate("sent.at(-1)==='stop'")
    page.evaluate("window.AncestralGPT=bridgeBefore")
    tap(monday.locator('.folio-preview img'))
    assert find('.folio-wiki a').get_attribute('href') == 'https://en.wikipedia.org/wiki/Solar_eclipse_of_August_21,_2017'
    tap('[data-faces-back]')
    assert feed.locator('.faces-script').all_text_contents() == page.evaluate('FarmPalimpsest.map(p=>p[0])')
    items = "el=>Array.from(el.children,p=>p.dataset.august?'aug-'+p.dataset.august:p.dataset.post)"
    newest = feed.evaluate(items)
    assert newest == ['aug-21','aug-20','aug-18','aug-17'] + [str(i) for i in reversed(range(50))]
    tap('.folio-contents .folio-shortcuts button:last-child')
    snap('newest')
    pairs = page.evaluate('[...FarmPalimpsest].reverse()')
    assert len(pairs) == archive.locator('[data-post]').count() == 50
    assert pairs[-1] == ['愛 爾 enemy.', 'Love your enemy.']
    page.evaluate('document.fonts.ready.then(()=>true)')
    for i, (original, plain) in enumerate(pairs):
        post = find(f'[data-post="{i}"]')
        stamp = post.locator('[data-cycle]')
        date = stamp.inner_text()
        translate = post.locator('.folio-translate')
        text = post.locator('.faces-script')
        assert original != plain and text.text_content() == original, i
        tap(translate)
        assert text.text_content() == plain, i
        assert translate.get_attribute('aria-pressed') == 'true'
        assert translate.inner_text() == 'Show original'
        if i == 0:
            snap('translation')
        tap(translate)
        assert text.text_content() == original, i
        assert translate.inner_text() == 'Translate with AI'
        assert stamp.inner_text() == date, i

    # A second card can be translated mid-morph, without changing the first.
    last = find('[data-post="49"]')
    assert last.locator('[data-cycle]').inner_text() == 'July 4, 2017?'
    tap(last.locator('[data-cycle]'))
    assert last.locator('canvas').count() == 1
    tap(last.locator('.folio-translate'))
    assert last.locator('.faces-script').text_content() == pairs[-1][1]
    assert last.locator('[data-cycle]').inner_text() == 'January 14, 2017?'

    tap('.folio-contents .folio-shortcuts button:first-child')
    first = find('[data-post="0"]')
    stamp = first.locator('[data-cycle]')
    assert stamp.inner_text() == 'January 4, 2017?'
    for date in ('January 14', 'February 22', 'March 15', 'March 22', 'April 11',
                 'May 22', 'June 23', 'July 4', 'August 21'):
        tap(stamp)
        assert stamp.inner_text() == f'{date}, 2017?', date
        assert first.locator('canvas').count() == int(date == 'August 21')
    assert find('[data-post="1"] [data-cycle]').inner_text() == 'January 4, 2017?'
    sun = first.get_by_role('img', name='A total solar eclipse')
    caption = first.get_by_text('self-explanatory.', exact=True)
    assert sun.is_visible() and caption.evaluate('el=>+getComputedStyle(el).opacity') == 0
    page.clock.run_for(2350)
    snap('orbit')
    assert caption.evaluate('el=>+getComputedStyle(el).opacity') == 0
    page.clock.run_for(2750)
    assert caption.evaluate('el=>+getComputedStyle(el).opacity') == 1
    # Check for an actual dark disk flanked by bright corona, not a blank canvas.
    assert sun.evaluate("""c=>{
      const ctx=c.getContext('2d'), w=c.width;
      const row=ctx.getImageData(0, Math.floor(c.height*.45), w, 1).data;
      const light=Array.from({length:w}, (_,x)=>row[x*4+1]);
      return light[w>>1]<35 && Math.max(...light.slice(0,w>>1))>200 &&
        Math.max(...light.slice(w>>1))>200;
    }""")
    snap('totality')
    tap(stamp)
    assert stamp.inner_text() == 'January 14, 2017?'
    assert not sun.count() and first.locator('.faces-script').text_content() == pairs[0][0]

    order.select_option('oldest')
    assert feed.evaluate(items) == newest[::-1]
    assert first.locator('[data-cycle]').inner_text() == 'January 14, 2017?'
    assert last.locator('.faces-script').text_content() == pairs[-1][1]
    tap('.folio-contents .folio-shortcuts button:last-child')
    assert archive.locator('[data-august]').evaluate_all(
        'els=>els.map(el=>+el.dataset.august)') == [17, 18, 20, 21]
    assert 'August 17, 2017' in find('[data-august="17"]').inner_text()
    assert find('[data-august="18"] .folio-reply').count() >= 1
    assert find('[data-august="20"] .folio-preview img').is_visible()
    assert find('[data-august="21"] .folio-preview').is_visible()
    assert archive.locator('.folio-feed > :last-child').get_attribute('data-august') == '21'
    snap('august')
    wiki = find('.folio-wiki')
    back = find('[data-faces-back]')
    keys = ['friday', 'friday', 'easter', 'easter', 'resurrection', 'moon', 'sun']
    plan = find('[data-august="17"] .folio-plan')
    assert plan.locator('li').count() == 7 and 'Easter eggs, that is.' not in plan.inner_text()
    links = plan.locator('li sup > [data-wiki]')
    assert links.all_text_contents() == ['[1]', '[1]', '[2]', '[2]', '[3]', '[4]', '[5]']
    assert links.evaluate_all('els=>els.map(el=>el.dataset.wiki)') == keys
    for i, key in enumerate(keys):
        tap(links.nth(i))
        assert wiki.is_visible() and wiki.get_attribute('data-entry') == key
        assert wiki.locator('h3').inner_text() and wiki.locator('p').count() >= 2
        assert wiki.locator('h3').inner_text() in links.nth(i).get_attribute('aria-label')
        if i == 0:
            tap(wiki.locator('[data-entry=easter]'))
            assert wiki.get_attribute('data-entry') == 'easter'
            snap('encyclopedia')
            tap(back)
            assert wiki.get_attribute('data-entry') == 'friday'
        tap(back)
        assert not wiki.count() and archive.is_visible()
        assert links.nth(i).evaluate('el=>el===document.activeElement')
    calendar()
    snap('calendar')
    tap('[data-august="21"] [data-wiki=sun]')
    assert wiki.get_attribute('data-entry') == 'sun'
    tap(wiki.get_by_role('button', name='Back to post'))
    assert stamp.inner_text() == 'January 14, 2017?'
    assert app.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    tap('.folio-shortcuts [data-person=jason]')
    assert find('article[data-profile=jason]').is_visible()
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)

