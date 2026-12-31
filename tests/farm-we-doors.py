"""Walk the real street targets to every We hall and back on a phone."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
walk = farm['walk']


def run(browser):
    page, errors = farm['household'](browser, 14, 0, day=28)
    page.context.set_offline(True)
    ev = page.evaluate

    def tap_art(target, offset):
        """Hit painted pixels, including any character labels or road signs over them."""
        page.clock.run_for(180)
        x, y = ev("""([t,dy]) => {
          const s=FarmGame.inspect(), c=s.camera;
          const rect=document.getElementById('farm-canvas').getBoundingClientRect();
          return [rect.x+(t.x-c.x)*rect.width/s.width,rect.y+(t.y-dy-c.y)*rect.height/s.height];
        }""", [target, offset])
        page.touchscreen.tap(x, y)
        # Walk across the driveway before checking the folded page or entrance.
        for _ in range(8):
            page.clock.run_for(500)
            if ev("modal.open || FarmGame.inspect().area.startsWith('we-')"):
                break

    assert ev('FarmTowns.all.filter(c=>!FarmWeDoors.door(c.id)).map(c=>c.id)') == ['pyongyang']
    doors = ev('FarmTowns.all.map(c => FarmWeDoors.door(c.id)).filter(Boolean)')
    assert len(doors) >= 27 and all(doors) and any(q['id'] == 'seoul' for q in doors)
    assert [q['id'] for q in doors if q['style'] == 'church'] == ['austin']
    for q in doors:
        city, street = q['id'], q['area']
        approach = ev("""id => {
          FarmTowns.walk(id);
          FarmGame.visitPlace('town-walk');
          return FarmGame.inspect().targets.filter(t=>t.id==='we-poster');
        }""", city)
        assert len(approach) == 1, city
        walk(page, 'look', 'we-poster', 'modal')
        assert ev("!!modal.querySelector('.we-stamp')"), city
        if city == 'seoul':
            assert 'KST' in page.locator('.we-stamp').inner_text()
        ev('closeModal()')
        # Start just within sight in the two maps many screens across.
        targets = ev("""q => {
          if (q.x > 1000) FarmGame.standWhere({scene:'inside',map:q.area,x:q.x-62,y:q.y+36,face:'right'});
          else FarmGame.visitPlace(q.area);
          return FarmGame.inspect().targets.filter(t=>t.id.startsWith('we-'));
        }""", q)
        assert [t['id'] for t in targets] == ['we-entry', 'we-board' if city == 'austin' else 'we-page'], (city, targets)
        hall = 'we-' + city
        assert targets[0]['to'] == hall
        if city == 'escondido':
            assert q['style']=='planter' and 'stamped stone' in q['detail']
        if city in ('escondido','charlotte'):
            tap_art(targets[1], 15)
            assert ev("!!modal.querySelector('.we-fragment')"), city
        else:
            walk(page, 'look', targets[1]['id'], 'modal')
        if city == 'austin':
            assert 'promise' in ev('modal.innerText')
            farm['click'](page, '[data-choice="we-enter"]')
            page.clock.run_for(2000)
            assert ev('FarmGame.inspect().area') == hall
        else:
            assert page.locator('.we-paper h3').text_content() == 'FUNDAMENTAL TRUTHS', city
            assert page.locator('.we-paper footer').text_content() == 'Radicalize', city
            farm['click'](page, 'article.we-paper button')
            assert q['detail'] in ev("modal.querySelector('.we-fragment').textContent"), city
            ev('closeModal()')
            if city in ('edmonton', 'shanghai', 'escondido'):
                tap_art(targets[0], 13)
                assert ev('FarmGame.inspect().area') == hall, city
            else:
                walk(page, 'portal', 'we-entry', hall)
        assert ev("FarmGame.inspect().targets.find(t=>t.id==='exit').to") == street
        for book, count in [('genesis',31),('samuel',28)]:
            walk(page,'look',book,'modal',limit=22000)
            assert ev("modal.dataset.kind==='we-preview'"), (city,book)
            assert page.locator('.title-book').inner_text().strip()==book.title()
            page.locator('[data-read=chapter]').tap()
            assert page.locator('.wr-verse').count()==count, (city,book)
            if city in ('london','austin') and os.getenv('WE_SHOTS'):
                page.screenshot(path=Path(os.environ['WE_SHOTS'])/(city+'-'+book+'.png'))
            page.locator('.wr select').select_option(label='Title page')
            ev('closeModal()')
        walk(page, 'portal', 'exit', street)
        x, y = ev('[FarmGame.inspect().player.x,FarmGame.inspect().player.y]')
        assert abs(x - q['x']) <= 2 and abs(y - q['y'] - 11) <= 2, (city, x, y, q)
        assert not errors, (city, errors)
    print(f"Passed {len(doors)} walkable doors, pairs of EPUBs and returns, {len(doors)-1} loose pages, Austin sign and LD notices.")


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
        run(browser)
        browser.close()
