"""Exercise the catalog and the native message contract without going online."""
import json
import os
from pathlib import Path
import re
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
assets = root/'app/src/main/assets/lutube'
catalog = json.loads((assets/'catalog.json').read_text())
videos = sorted(catalog, key=lambda v:v.get('featured',len(catalog)+1))
assert len(videos) == len(set(row['id'] for row in videos)) == 124
assert len({v.get('group',v['channel']) for v in videos if not v.get('individual')}) == 12
assert [v['featured'] for v in videos if 'featured' in v] == list(range(1,22))
assert videos[0]['id'] == 'IjYfMky2iBQ' and 'Pumpkin Pie' in videos[0]['title']
peppa = 'hWdLhB2okqA xvGawpbfd0c kb8yN6CiDyA Ez0qR3m1G4g sNYNUmMJqUY Sqp0VRyLjBA d6JZiWf-YjM JACPe1Cw8cQ sBe4-UcwTPM HQOQAcHkWiU'.split()
bluey = 'kx8_wF9HOX8 Q-K4TCO7Lp8 zL_vNn06a5M YpI0jgqNJGc e8ULi9CC6os W3GpdLhgHVA h7sBLY6vXLU k2wIVJf-21g FCeGAAo6WbM xmkCmJtK6X8'.split()
assert [v['id'] for v in videos[1:21:2]] == peppa
assert [v['id'] for v in videos[2:21:2]] == bluey
assert all(re.fullmatch(r'[A-Za-z0-9_-]{11}', v['id']) for v in videos)
assert {v['id'] for v in videos if v.get('individual')} == {
    'Glk9piFNBWI', '_Z0ZQT0FttM', 'cxoDauKKicQ', 'pbimbg5DXCw'}
assert all((assets/f'posters-{i}.webp').is_file() for i in range(5))
with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    p = browser.new_page(viewport={'width':1180,'height':780})
    p.set_default_timeout(5000)
    errors, external = [], []
    p.on('pageerror', lambda e:errors.append(str(e)))
    p.on('request', lambda r: external.append(r.url) if r.url.startswith('http') else None)
    p.add_init_script("window.calls=[];window.LuTubeNative={postMessage:m=>calls.push(JSON.parse(m))}")
    p.goto((assets/'index.html').as_uri())
    assert p.evaluate('window.LU_VIDEOS') == catalog
    dimensions = p.evaluate("""() => Promise.all([0,1,2,3,4].map(async i=>{
      const sheet = new Image();
      sheet.src = 'posters-'+i+'.webp';
      await sheet.decode();
      return [sheet.naturalWidth,sheet.naturalHeight];
    }))""")
    assert dimensions == [[4*512,rows*288] for rows in (7,7,7,5,5)], dimensions
    def shelf():
        return p.locator('article').evaluate_all('nodes=>nodes.map(n=>n.dataset.id)')
    assert shelf() == [v['id'] for v in videos]
    # A promoted video must retain its original thumbnail.
    posters = p.locator('.watch').evaluate_all('nodes=>nodes.map(n=>n.style.backgroundImage + n.style.backgroundPosition)')
    assert len(set(posters)) == len(catalog)
    assert 'posters-4.webp' in posters[0] and 'posters-0.webp' in posters[16]
    for group, picks in [('Peppa Pig',peppa), ('Bluey',bluey), ('All channels',shelf()[:10])]:
        p.click('#channels')
        p.locator('.choices').get_by_role('button',name=group,exact=True).click()
        assert shelf()[:10] == picks
    assert p.locator('#friends button').first.inner_text() == 'Luna'
    first=p.locator('#friends button').first.bounding_box()
    second=p.locator('#friends button').nth(1).bounding_box()
    p.mouse.move(first['x']+first['width']/2,first['y']+first['height']/2)
    p.mouse.down();p.wait_for_timeout(500)
    p.mouse.move(second['x']+second['width']/2,second['y']+second['height']/2)
    p.mouse.up()
    expect(p.locator("#friends button").first).to_have_text("Daddy")
    p.reload()
    assert p.locator('#friends button').first.inner_text() == 'Daddy'
    p.click('#pack')
    assert p.evaluate("calls.filter(c=>c.action==='download').map(c=>c.id)") == [v['id'] for v in videos[:10]]
    p.click('[data-tab=queue]')
    assert p.locator('#library-search').is_hidden()
    assert p.locator('article').count() == 10
    p.evaluate("""ids=>luState({items:Object.fromEntries(ids.map((id,i)=>
      [id,{status:['ready','failed','downloading'][i]||'queued', progress:i==2?55:0, eta:i==2?43:-1}]))})""", shelf())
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
    def button(name):
        return p.get_by_role('button', name=name, exact=True)

    def ask(draw=0):
        # Reuse the same random draw to catch an accidental repeated question.
        p.evaluate('n=>{window.realRandom=Math.random; Math.random=()=>n}', draw)
        try:
            p.click('#settings')
        finally:
            p.evaluate('Math.random=window.realRandom')

    def choices(count, correct):
        options = p.locator('.answer-choices button').all_text_contents()
        assert len(options) == len(set(options)) == count and correct in options, options
        return options

    def question():
        match = re.search(r'(\d+)\s*\+\s*(\d+)', p.inner_text('#content'))
        assert match, p.inner_text('#content')
        return tuple(map(int, match.groups()))

    def type_answer(value):
        p.fill('.adult-answer', str(value))
        button('OK').click()

    def settings():
        p.click('#settings')
        type_answer(sum(question()))
        return p.inner_text('#content')

    # Force the first glyph to exercise the two-character transliteration.
    ask()
    assert p.inner_text('.adult-letter') == 'ш'
    assert not p.locator('.app-update').count()
    letters = choices(5, 'SH')
    button(next(s for s in letters if s != 'SH')).click()
    assert p.inner_text('.adult-letter') == 'ш' and p.inner_text('.proof-feedback').strip()
    assert button('Close').is_visible()
    button('SH').click()
    button('Update LuTube').click()
    assert 'Connect to the internet' in p.inner_text('.app-update')
    assert not p.evaluate("calls.some(c=>c.action==='update')")
    controls = p.locator('#content button').all_text_contents()
    assert controls.index('I know letters') < controls.index('I know numbers')
    for name in ('I know letters', 'Multiple choice'):
        assert button(name).get_attribute('aria-pressed') == 'true'
    for name in ('I know numbers', 'Free response'):
        assert button(name).get_attribute('aria-pressed') == 'false'
    lookalikes = p.locator('#lookalikes')
    assert lookalikes.is_visible() and not lookalikes.is_checked()
    assert p.locator('#choice-count option').all_text_contents() == [str(n) for n in range(2, 11)]
    assert p.locator('#choice-count').input_value() == '5'
    slider = p.locator('#max-volume')
    assert [slider.get_attribute(k) for k in ('min', 'max')] == ['0', '100']
    assert slider.input_value() == '100'
    normalize = p.locator('#normalize-volume')
    assert normalize.is_visible() and not normalize.is_checked()
    normalize.check()
    assert p.evaluate("JSON.parse(calls.filter(c=>c.action==='preferences').at(-1).text).normalizeVolume")
    for value in ('50', '0', '100'):
        slider.fill(value)
        assert p.evaluate("calls.filter(c=>c.action==='maxVolume').at(-1)?.text") == value

    # Both the question type and number of options survive closing and reloading.
    button('I know numbers').click()
    assert lookalikes.is_hidden()
    p.select_option('#choice-count', '2')
    p.click('#dismiss')
    p.reload()
    ask()
    answer = str(sum(question()))
    choices(2, answer)
    button(answer).click()
    assert button('I know numbers').get_attribute('aria-pressed') == 'true'
    assert normalize.is_checked()
    normalize.uncheck()
    assert p.evaluate("JSON.parse(calls.filter(c=>c.action==='preferences').at(-1).text).normalizeVolume===false")
    p.select_option('#choice-count', '10')
    p.click('#dismiss')
    ask()
    previous = question()
    choices(10, str(sum(previous)))
    button('Close').click()
    ask()
    assert question() != previous and sum(question()) != sum(previous)
    button(str(sum(question()))).click()
    button('I know letters').click()
    alphabet = dict(zip('шжДфЭЧЦЮЯПбгдзилэ', 'SH ZH D F E CH TS YU YA P B G D Z I L E'.split()))
    extra = dict(zip('внпрсу','V N P R S U'.split()))
    def walk(bank, prompts, previous=None):
        for glyph, correct in prompts.items():
            pool = [g for g,key in bank.items() if key!=previous]
            p.click('#dismiss')
            ask((pool.index(glyph)+0.5)/len(pool))
            assert p.inner_text('.adult-letter') == glyph
            assert set(choices(10, correct)) <= set(bank.values())
            button(correct).click()
            assert button('I know letters').get_attribute('aria-pressed') == 'true'
            previous = correct
    walk(alphabet,alphabet)
    lookalikes.check()
    assert p.evaluate("JSON.parse(calls.filter(c=>c.action==='preferences').at(-1).text).lookalikes")
    p.reload()
    ask(0.999)
    assert p.inner_text('.adult-letter') == 'у'
    button('U').click()
    assert lookalikes.is_checked()
    walk(alphabet | extra,extra,previous='U')
    p.select_option('#choice-count', '5')
    assert p.locator('#choice-count').input_value() == '5'
    button('Free response').click()
    assert p.locator('#choice-count').is_hidden()
    p.click('#dismiss')
    p.reload()
    ask(21.5/23)
    assert p.inner_text('.adult-letter') == 'с'
    type_answer('C')
    assert p.inner_text('.proof-feedback').strip()
    type_answer('s')
    lookalikes.uncheck()
    p.click('#dismiss')
    p.reload()
    ask(0.999)
    assert p.inner_text('.adult-letter') == 'э'
    type_answer('E')
    assert not lookalikes.is_checked()
    p.click('#dismiss')
    ask()
    assert p.inner_text('.adult-letter') == 'ш'
    assert p.locator('.answer-choices button').count() == 0
    type_answer('SH')
    assert button('Free response').get_attribute('aria-pressed') == 'true'
    p.click('#dismiss')
    ask()
    assert p.inner_text('.adult-letter') == 'ж'
    type_answer('zh')
    button('I know numbers').click()
    p.click('#dismiss')
    p.click('#settings')
    previous = question()
    type_answer(sum(previous)+1)
    assert question() == previous and p.inner_text('.proof-feedback').strip()
    assert button('Close').is_visible()
    type_answer(sum(previous))
    assert button('I know numbers').get_attribute('aria-pressed') == 'true'
    assert button('Free response').get_attribute('aria-pressed') == 'true'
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
    assert p.evaluate("calls.filter(c=>c.action==='play'||c.action==='stream').map(c=>[c.action,c.id])") == [['play', catalog[0]['id']]]
    # Both front-page tabs search saved videos locally, even while online.
    find=p.get_by_role('searchbox', name='Search saved videos')
    find.fill('  SEEsa  blu  ')
    assert shelf()==[catalog[0]['id']] and p.inner_text('#total')=='1 video'
    p.evaluate("luState({maxVolume:37})")
    assert find.input_value().strip()=='SEEsa  blu' and shelf()==[catalog[0]['id']]
    find.press('Enter')
    assert find.evaluate("e=>e!==document.activeElement")
    p.click('[data-tab=all]')
    find.fill('peppa')
    assert shelf()==[catalog[1]['id']]
    p.click('#channels')
    p.locator('.choices').get_by_role('button',name='Bluey',exact=True).click()
    assert not shelf() and p.locator('#empty').is_visible()
    p.click('#empty button')
    assert find.input_value()=='' and p.inner_text('#channels')=='Bluey'
    assert p.evaluate('luBack()')
    find.fill('pumpkin pie')
    assert not shelf() and p.inner_text('#empty h2')=='No saved videos found'
    p.click('#clear-search')
    assert len(shelf())==len(catalog)
    find.fill('bluey’s BEST')
    assert shelf()==[catalog[0]['id']]
    assert p.evaluate('luBack()') and find.input_value()==''
    assert not p.evaluate("calls.some(c=>['search','stream','download','channel'].includes(c.action))")
    assert '1 video from standalone LuTube' in settings()
    assert button('Update Ancestral').is_visible() and button('Update LuTube').is_hidden()
    button('Update Ancestral').click()
    assert p.evaluate("calls.at(-1)") == dict(action='update', id='', text='')
    p.click('#dismiss')
    p.context.set_offline(False)
    p.click('[data-tab=all]')
    p.click('#pack')
    ready_ids = {v['id'] for v in catalog[:2]}
    assert p.evaluate("calls.filter(c=>c.action==='download').map(c=>c.id)") == [v['id'] for v in videos if v['id'] not in ready_ids][:10]
    p.evaluate("luState({items:{[LU_VIDEOS[1].id]:{status:'ready'}},platform:'ios'})")
    assert p.inner_text('#saved') == '1'
    assert 'LuTube → Movies → LuTube' in settings()
    assert button('Update Ancestral').is_visible()
    p.get_by_text('Choose folder',exact=True).click()
    assert p.evaluate("calls.at(-1).action==='folder'")
    p.evaluate("luState({customFolder:true,embedded:false})")
    assert 'same folder' in settings()
    assert button('Download LuTube for iOS').is_visible() and 'signing' in p.inner_text('.app-update')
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
    p.evaluate("luState({platform:'android',appVersion:'1.7.0',searchAvailable:true})")
    p.set_viewport_size({'width':320,'height':320})
    settings()
    assert 'v1.7.0' in p.inner_text('.app-update')
    assert p.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
    button('Update LuTube').click()
    assert p.evaluate("calls.at(-1)") == dict(action='update', id='', text='')
    p.set_viewport_size({'width':1280,'height':740})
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
    find.fill('sample')
    assert not shelf()
    p.evaluate("""luState({items:{abcdefghijk:{status:'ready'}}})""")
    assert shelf()==['abcdefghijk']
    p.click('article .watch')
    assert p.evaluate("calls.filter(c=>c.action==='play').at(-1).id")=='abcdefghijk'
    assert p.evaluate("calls.filter(c=>c.action==='search').length")==1
    find.press('Escape')
    assert len(shelf())==len(catalog)+1
    assert not errors and not external,(errors,external)
print('PASS LuTube catalog, queue, retry, adult questions, volume, offline, import, return and responsive layouts')
