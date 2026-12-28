"""Walk both cities offline, travel by lift and meet each family in its own year."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

elsewhere = runpy.run_path(str(Path(__file__).with_name('farm-elsewhere.py')))
farm = elsewhere['farm']
areas = ['beijing-square', 'beijing-park', 'beijing-palace', 'beijing-lobby', 'beijing-home',
         'hyderabad-street', 'hyderabad-fish', 'hyderabad-home']


def run(browser):
    p, errors = farm.household(browser, 10, 15)
    p.context.set_offline(True)
    p.set_default_timeout(2500)
    p.set_viewport_size({'width': 360, 'height': 740})
    farm.preview_date(p, '2012-04-14')
    elsewhere['AREAS'][:] = areas
    elsewhere['check_maps'](p)

    def snap(name):
        if os.getenv('ASIA_SHOTS'):
            p.screenshot(path=os.environ['ASIA_SHOTS'] + '/asia-' + name + '.png')

    def body():
        return p.locator('#modal').inner_text()

    def walk(key, kind='look', result='modal'):
        farm.walk(p, kind, key, result, 24000)
        assert not errors, errors

    def choose(*keys):
        for key in keys:
            selector = f'#modal [data-choice="{key}"]'
            assert p.locator(selector).count(), (key, body(), errors)
            farm.click(p, selector)
            assert not errors, errors

    def close():
        farm.click(p, '#modal .close')

    def cast(*keys):
        assert set(farm.actors(p)) == set(keys), farm.actors(p)

    def area(key):
        assert farm.data(p)['area'] == key, farm.data(p)['area']

    def postcard(place):
        choose('photo', 'keep')
        snap(place + '-card')
        assert p.evaluate("FarmLife.get('abroadCards')[0].id") == place
        choose('back', 'front')
        close()

    p.evaluate("FarmTowns.walk('beijing')")
    walk('beijing-square', 'portal', 'beijing-square')
    snap('gate')
    walk('kites')
    postcard('beijing-square')
    walk('palace', 'portal', 'beijing-palace')
    walk('steps')
    assert '太和殿' in body()
    postcard('beijing-palace')
    walk('exit', 'portal', 'beijing-square')
    walk('park', 'portal', 'beijing-park')
    walk('temple')
    postcard('beijing-park')
    walk('past:asia-jianzi', 'person')
    choose('join', 'right', 'again', 'left', 'right', 'left')
    assert 'Three passes' in body()
    snap('jianzi')
    close()
    walk('exit', 'portal', 'beijing-square')
    walk('lobby', 'portal', 'beijing-lobby')
    walk('lift-up')
    choose('ride')
    p.clock.run_for(700)
    area('beijing-lobby')
    snap('lift')
    p.clock.run_for(850)
    area('beijing-home')
    cast('history:father', 'history:mother', 'history:mei', 'past:peter')
    walk('album')
    snap('beijing-album')
    choose('print')
    assert '梅玫' in body() and '17' in body()
    close()
    walk('history:mei', 'person')
    assert '梅玫' in body()
    snap('mei')
    close()
    walk('past:peter', 'person')
    choose('roll')
    p.clock.run_for(1800)
    snap('peter')
    close()
    walk('lift-down')
    choose('ride')
    p.clock.run_for(1550)
    area('beijing-lobby')
    walk('stairs', 'portal', 'beijing-home')
    farm.preview_date(p, '1995-04-10')
    cast('history:father', 'history:mother')
    farm.preview_date(p, '1995-04-11')
    cast('history:father', 'history:mother', 'history:mei', 'past:peter')
    snap('newborn')
    walk('album')
    choose('print')
    assert 'handprint' in body()
    close()
    walk('history:mother', 'person')
    assert '梅玫' in body()
    close()
    farm.preview_date(p, '2013-04-11')
    cast('history:father', 'history:mother')
    farm.back(p)
    area('beijing-lobby')
    walk('roads', 'portal', 'crossroads')
    p.evaluate("FarmTowns.walk('hyderabad')")
    walk('hyderabad-street', 'portal', 'hyderabad-street')
    snap('arch')
    walk('minarets')
    postcard('hyderabad-street')
    walk('minarets')
    choose('time')
    assert 'సమయం' in body() and '10:15 AM' in body()
    close()
    walk('past:asia-tea', 'person')
    assert 'చాయ్' in body()
    snap('chai')
    choose('tea', 'dip')
    close()
    walk('flat', 'portal', 'hyderabad-home')
    cast('history:satish', 'history:roopa', 'history:ramya', 'past:simba')
    walk('history:roopa', 'person')
    choose('share')
    close()
    walk('history:satish', 'person')
    assert not p.locator('#modal [data-choice="share"]').count()
    close()
    walk('computer')
    choose('run')
    close()
    walk('photo')
    snap('hyderabad-album')
    choose('print')
    assert 'Ramya' in body() and '11' in body()
    close()
    walk('history:ramya', 'person')
    snap('ramya')
    assert 'Ramya' in body()
    close()
    walk('past:simba', 'person')
    choose('roll')
    p.clock.run_for(1800)
    snap('simba')
    close()
    farm.preview_date(p, '2012-02-28')
    cast('history:satish', 'history:roopa', 'history:ramya')
    walk('flat', 'portal', 'hyderabad-street')
    walk('past:asia-auto', 'person')
    choose('ride')
    area('hyderabad-fish')
    walk('nfdb')
    assert 'empty patch' in body()
    postcard('hyderabad-fish')
    farm.preview_date(p, '2012-05-01')
    snap('fish')
    walk('nfdb')
    assert 'National Fisheries Development Board' in body()
    postcard('hyderabad-fish')
    walk('nfdb')
    choose('tin', 'next-card')
    assert 'Feb' in body(), body()
    close()
    walk('nfdb')
    choose('windows')
    close()
    walk('exit', 'portal', 'hyderabad-street')
    walk('exit', 'portal', 'crossroads')
    assert p.evaluate("FarmTowns.here().id") == 'hyderabad'
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(browser)
        browser.close()
    print('PASS Beijing, Hyderabad, lift, streets, homes, family, pets and Fish Building')
