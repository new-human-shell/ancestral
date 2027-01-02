"""Exercise the catalog and the native message contract without going online."""
import json
import os
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
assets = root/'app/src/main/assets/lutube'
videos = json.loads((assets/'catalog.json').read_text())
assert len(videos) == len(set(row['id'] for row in videos)) == 104
assert len({v['channel'] for v in videos if not v.get('individual')}) == 12
assert all(re.fullmatch(r'[A-Za-z0-9_-]{11}', v['id']) for v in videos)
assert {v['id'] for v in videos if v.get('individual')} == {
    'Glk9piFNBWI', '_Z0ZQT0FttM', 'cxoDauKKicQ', 'pbimbg5DXCw'}
assert all((assets/f'posters-{i}.webp').is_file() for i in range(4))
with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    p = browser.new_page(viewport={'width':1180,'height':780})
    p.set_default_timeout(5000)
    errors, external = [], []
    p.on('pageerror', lambda e:errors.append(str(e)))
    p.on('request', lambda r: external.append(r.url) if r.url.startswith('http') else None)
    p.add_init_script("window.calls=[];window.LuTubeNative={postMessage:m=>calls.push(JSON.parse(m))}")
    p.goto((assets/'index.html').as_uri())
    assert p.evaluate('window.LU_VIDEOS') == videos
    assert p.locator('article').count() == len(videos)
    assert p.locator('#friends button').first.inner_text() == 'Luna'
    first=p.locator('#friends button').first.bounding_box()
    second=p.locator('#friends button').nth(1).bounding_box()
    p.mouse.move(first['x']+first['width']/2,first['y']+first['height']/2)
    p.mouse.down();p.wait_for_timeout(500)
    p.mouse.move(second['x']+second['width']/2,second['y']+second['height']/2)
    p.mouse.up()
    p.wait_for_function("document.querySelector('#friends button').textContent==='Daddy'")
    p.reload()
    assert p.locator('#friends button').first.inner_text() == 'Daddy'
    p.click('#pack')
    assert p.evaluate("calls.filter(c=>c.action==='download').map(c=>c.id)") == [v['id'] for v in videos[:10]]
    p.click('[data-tab=queue]')
    assert p.locator('article').count() == 10
    p.evaluate("""luState({items:Object.fromEntries(LU_VIDEOS.slice(0,10).map((v,i)=>
      [v.id,{status:['ready','failed','downloading'][i]||'queued', progress:i==2?55:0, eta:i==2?43:-1}]))})""")
    assert '55% · 43s left' in p.locator('[data-status=downloading] p').inner_text()
    assert p.locator('[data-status=queued] .meter').first.is_visible()
    assert p.inner_text('#pending') == '9' and p.inner_text('#saved') == '1'
    p.click('#pack')
    assert p.evaluate("calls.at(-1).id") == videos[1]['id']
    p.click('[data-tab=all]')
    p.click('#channels')
    assert p.locator('.choices button').count() == 14
    p.locator('.choices button').last.click()
    assert p.locator('article').count() == 4
    p.locator('.watch').first.click()
    assert p.evaluate("calls.at(-1).action") == 'stream'
    p.context.set_offline(True)
    p.wait_for_selector('[data-tab=ready][aria-pressed=true]')
    assert p.locator('article').count() == 1
    p.click('.watch')
    assert p.evaluate("calls.at(-1).action") == 'play'
    p.evaluate("luEnd()")
    assert p.locator('dialog').is_visible()
    p.click('#dismiss')
    p.click('#settings')
    lookup=dict(zip('бвгдзилнпрсуфэ','BVGDZILNPRSUFE'))
    letter=p.inner_text('.adult-letter')
    p.fill('.adult-answer',lookup[letter].lower())
    p.get_by_role('button',name='OK',exact=True).click()
    p.get_by_role('button',name='I know numbers').click()
    p.click('#dismiss')
    p.click('#settings')
    a,b = map(int,re.findall(r'\d+',p.inner_text('#content p')))
    p.get_by_role('button', name=str(a+b),exact=True).click()
    assert 'share saved videos automatically' in p.inner_text('#content')
    p.get_by_text('Add an MP4',exact=True).click()
    p.locator('.choices button').first.click()
    p.get_by_text('Choose my copy',exact=True).click()
    assert p.evaluate("calls.at(-1).action") == 'import'
    for width in (320,390,720,1024,1280):
        p.set_viewport_size({'width':width,'height':740})
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
    # A successful scan may arrive after the initial offline render.
    p.reload()
    p.evaluate('luState({items:{},embedded:true})')
    p.evaluate("""luState({items:{[LU_VIDEOS[0].id]:{status:'ready',shared:true},
      [LU_VIDEOS[1].id]:{status:'ready'}}})""")
    assert p.inner_text('#saved') == '2'
    assert p.locator('article').count() == 2
    p.locator('article .watch').first.click()
    assert p.evaluate("calls.at(-1).action==='play'&&calls.at(-1).id===LU_VIDEOS[0].id")
    def settings():
        p.click('#settings')
        a,b = map(int,re.findall(r'\d+',p.inner_text('#content p')))
        p.get_by_role('button', name=str(a+b),exact=True).click()
        return p.inner_text('#content')
    assert '1 video from standalone LuTube' in settings()
    p.click('#dismiss')
    p.context.set_offline(False)
    p.click('[data-tab=all]')
    p.click('#pack')
    assert p.evaluate("calls.filter(c=>c.action==='download').map(c=>c.id)") == [v['id'] for v in videos[2:12]]
    p.evaluate("luState({items:{[LU_VIDEOS[1].id]:{status:'ready'}},platform:'ios'})")
    assert p.inner_text('#saved') == '1'
    assert 'LuTube → Movies → LuTube' in settings()
    p.get_by_text('Choose folder',exact=True).click()
    assert p.evaluate("calls.at(-1).action==='folder'")
    p.evaluate("luState({customFolder:true})")
    assert 'same folder' in settings()
    assert p.locator('#clean-names').is_hidden()
    p.evaluate("luState({legacyNames:20})")
    assert p.get_by_text('Clean up filenames (20)',exact=True).is_visible()
    assert p.evaluate("!calls.some(c=>c.action==='cleanNames')")
    p.click('#clean-names')
    assert p.evaluate("calls.at(-1).action==='cleanNames' && !calls.at(-1).id")
    assert not p.locator('dialog').is_visible()
    p.evaluate("luState({legacyNames:0})")
    settings()
    assert p.locator('#clean-names').is_hidden()
    assert p.evaluate("calls.filter(c=>c.action==='cleanNames').length") == 1
    p.click('#dismiss')
    p.evaluate("luState({platform:'android',searchAvailable:true})")
    p.click('#settings')
    a,b=map(int,re.findall(r'\d+',p.inner_text('#content p')))
    p.get_by_role('button',name=str(a+b),exact=True).click()
    p.get_by_role('button',name='Search YouTube').click()
    p.fill('.search-input','sample')
    p.get_by_role('button',name='Search',exact=True).click()
    assert p.evaluate("calls.at(-1).action")=='search'
    p.evaluate("""luSearchResults([{id:'abcdefghijk',title:'Sample video',channel:'Sample channel',channelId:'UCabcdefghijklmnopqrstuv'}],false,'')""")
    assert p.get_by_text('Sample video').first.is_visible()
    p.get_by_role('button',name='Channels',exact=True).click()
    p.get_by_role('button',name='Review channel').click()
    assert p.evaluate("calls.at(-1).action")=='channel'
    p.evaluate("""luSearchResults([{id:'abcdefghijk',title:'Sample video',channel:'Sample channel'}],true,'')""")
    p.get_by_role('button',name='Add channel',exact=True).click()
    p.evaluate("""luState({additions:[{id:'abcdefghijk',title:'Sample video',channel:'Sample channel'}]})""")
    assert p.get_by_text('Sample video').first.is_visible()
    assert not errors and not external,(errors,external)
print('PASS LuTube catalog, queue, retry, offline, import, return and responsive layouts')
