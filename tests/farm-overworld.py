"""Town, roads and years using only the illustrated map, place list and search."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,10,0,day=14)
    p.set_default_timeout(3500)
    def check():
        assert not errors,errors
        if p.locator('.little-life').count():
            assert p.locator('.little-life').evaluate('n=>n.scrollWidth<=n.clientWidth+2')
    def open_page(id):
        p.evaluate('id=>FarmLife.open(id)',id)
        p.clock.run_for(250)
        check()
    def screen():return p.locator('#modal').inner_text()
    def tap(key,selector='data-choice'):
        button=p.locator(f'#modal [{selector}="{key}"]')
        assert button.count()==1,(key,screen())
        reveal(p, button)
        button.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
        rect=button.bounding_box()
        p.touchscreen.tap(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        p.clock.run_for(150)
        check()
    def save():return p.evaluate("FarmLife.get('mapRibbons',[])")
    def close():farm.click(p,'#modal .close')
    def reload():
        p.reload(timeout=30000)
        p.clock.run_for(300)
        check()

    p.context.set_offline(True)
    def area(k):return farm.data(p)['area']==k
    def waiting(k):
        for _ in range(36):
            if area(k):return
            p.clock.run_for(350)
            check()
        raise AssertionError((k,farm.data(p)['area'],farm.data(p)['near']))
    def sheet(k):tap(k,'data-sheet')
    def district(k):
        for leaf in p.locator('.ow-pages [data-leaf]').evaluate_all('items=>items.map(b=>b.dataset.leaf)'):
            if count('[data-district="'+k+'"]'):break
            if p.locator('[data-leaf="'+leaf+'"]').is_enabled():tap(leaf,'data-leaf')
        tap(k,'data-district')
    def place(k):
        tap(k,'data-place')
        if count('[data-choice=local-visit]'):tap('local-visit')
    def remote(k,city):
        before=farm.data(p)['area']
        place(k)
        assert p.locator('.geo select').input_value()==city
        tap('guide')
        assert area(before) and p.evaluate('FarmTowns.guiding')==city
        # Exercise actual footpaths separately in farm-footpaths.py.
        p.evaluate('id=>FarmTowns.walk(id)',city)
        p.clock.run_for(180)
        map()
    def tool(k):tap(k,'data-map')
    def query(q):
        p.locator('.ow-tools input').fill(q)
        p.clock.run_for(150)
        check()
    def map():
        open_page('overworld')
        tool('archive')
    def count(k):return p.locator(k).count()
    def on_map(k):return count('.ow-door[aria-current=location][data-place="'+k+'"]')==1
    def search_result(q,k):
        query(q)
        assert count('[data-person="'+k+'"]')>0,(q,k,screen())
    def home():
        p.evaluate('FarmGame.goHome()')
        p.clock.run_for(200)
        assert area('rabbit')
        map()

    open_page('phone')
    tap('roads','data-app')
    assert count('[data-map=local][aria-current=page]')==1
    tool('archive')
    assert count('[data-district]')>=4 and not count('[data-district=green]') and count('.ow-plate canvas')==1
    district('lane')
    assert on_map('outside')
    place('rabbit')
    assert area('rabbit')
    map()
    district('lane')
    assert on_map('rabbit')
    place('upstairs')
    waiting('upstairs')
    map()
    district('lane')
    assert on_map('upstairs')
    tool('up')
    district('street-east')
    remote('parents','wilmington')
    district('street-east')
    place('parents')
    assert area('parents')
    map()
    district('street')
    remote('bbq','austin')
    district('street')
    place('bbq')
    assert area('bbq')
    for place_id in ['town','panera','school','heb','ihop','town']:
        map()
        district('street')
        place(place_id)
        assert area(place_id)
    map()
    sheet('roads')
    district('sea')
    remote('campus-class','santabarbara')
    sheet('roads')
    district('sea')
    place('campus-class')
    assert area('campus-class')
    map()
    district('sea')
    assert on_map('campus-class')
    tool('up')
    assert not count('[data-district=drive]')
    district('iv')
    place('iv-houses')
    assert area('iv-houses')
    map()
    district('iv')
    assert on_map('iv-houses')
    place('iv-street')
    assert area('iv-street')
    map()
    tool('list')
    for k in ['years','home-song','blue-plate','ride-people','station-lot','walk-with-me',
              'math','still-up','on-call','capsule','seasons','two-mornings','coast-drive']:
        assert not count('[data-place="'+k+'"]'), (k,screen())
    query('Breezy')
    assert not count('[data-person]')
    query('laptop outlet')
    remote('laptop-outlet','austin')
    query('laptop outlet')
    place('laptop-outlet')
    waiting('panera')
    for _ in range(28):
        if farm.data(p)['sitting']=='work':
            break
        p.clock.run_for(350)
    assert farm.data(p)['sitting']=='work'
    assert not p.evaluate('FarmDay.time().preview')
    home()
    sheet('roads')
    district('drive')
    place('coast-breakfast')
    assert not area('coast-breakfast') and 'Four Hours' in screen()
    close()

    map()
    query('Observatory')
    assert count('[data-place=losangeles-street]')==1
    query('Missing expedition')
    assert 'No matches' in screen()
    query('hospital')
    assert count('[data-place=call-hall]')==1
    query('SANTA BARBARA')
    assert count('[data-place=campus-office]')==1
    for q,name in [('mei','Mei'),('林静','Jing'),('Cal','Hudson'),('hudson','Hudson'),
                   ('Randy','Randy'),('Isha','Isha'),('Rachel','Rachel'),('Karima','Karima'),
                   ('Roxy','Roxy'),('breezy','Breezy'),('nazanin','Nazanin')]:
        search_result(q,name)
    if p.evaluate('!!window.FarmNoon'):search_result('tadeg','Tadeg')
    if p.evaluate('!!window.FarmBinderyCast'):
        for name in p.evaluate('Object.values(FarmBinderyCast.people).map(p=>p.name)'):
            search_result(name.lower(),name)
    query('Breezy')
    assert count('[data-place=thursday-car]')==1
    tap('Breezy','data-person')
    assert count('[data-choice=work]')==1 and not p.evaluate('FarmDay.time().preview')
    close()
    map()
    query('Pear Tree Court')
    place('jing-flat')
    # The bell brings us straight inside. The note carries the old choices.
    waiting('jing-flat')
    assert not p.evaluate('modal.open')
    map()
    query('IHOP')
    star=p.locator('[data-place=ihop] + .ow-point + .ow-pin')
    star.click()
    assert 'ihop' in save()
    reload()
    map()
    tool('pins')
    assert count('[data-place=ihop]')==1
    p.locator('.ow-item .ow-point').click()
    assert count('[data-place=ihop].ow-found')==1
    place('ihop')
    assert area('ihop')
    map()
    tool('pins')
    p.locator('.ow-pin').click()
    assert not save()

    # A world may register a district without editing the atlas.
    p.evaluate("""() => {
        FarmOverworld.register('lane-end',()=>({sheet:'town',label:'End',title:'End of the lane',icon:'cottage',
            places:[{id:'apartment',title:'An apartment',label:'Flat',icon:'flat'},{id:'oakhurst',title:'Oakhurst',label:'Oaks',icon:'garden'}]}));
        FarmLife.set('reach',{homes:['dock','loft','press','tram','song']});
        FarmLife.set('atlasPages',[{title:'<b>On the beach</b>',where:'coast',id:'clean',stored:false},
          {title:'A hidden room',where:'garden',id:'hidden',stored:true}]);
    }""")
    p.emulate_media(reduced_motion='reduce')
    home()
    district('lane-end')
    assert count('[data-place=apartment]')==1
    sheet('years')
    district('reach')
    assert count('[data-place=reach-summit]')==1 and count('[data-place=reach-isle]')==1
    sheet('years')
    district('atlas')
    assert count('[data-place=remember-clean]')==1
    query('hidden room')
    assert 'No matches' in screen()
    query('the beach')
    assert count('[data-place=remember-clean] b b')==0
    assert '<b>On the beach</b>' in screen()
    query('')
    sheet('years')
    district('snow')
    place('last-tram')
    assert count('[data-choice=wait]')==1
    close()
    assert not p.evaluate('FarmDay.time().preview')
    for width,height in [(320,610),(691,350)]:
        p.set_viewport_size({'width':width,'height':height})
        map()
        for item in ['town','roads','drawn','years']:
            sheet(item)
            assert p.locator('.ow-door').evaluate_all('rows=>rows.every(b=>b.offsetHeight>=43&&b.offsetWidth>=43)')
            assert p.locator('.ow-tools').evaluate('n=>n.scrollWidth<=n.clientWidth+2')
        sheet('drawn')
        district('green')
        assert count('.ow-door')==12
        place('loop-quay')
        assert area('loop-quay')
    # The ring of cities should not appear before the family finds it in We.
    map()
    sheet('years')
    assert count('[data-district=river]')==0
    query('the lower river')
    assert 'No matches' in screen()
    query('spool')
    assert count('[data-place=bits]')==1
    query('one room')
    assert count('[data-place=one-room]')==0
    close()
    if p.evaluate('!!window.FarmRiverCity'):
        # Isolate the map from progression, which has its own playthrough.
        # Emulate a different generation and verify the exact active roster.
        p.evaluate("""()=>{
          FarmRiverCity.summary=()=>({entered:true});
          FarmRiver.ready=()=>({generation:6});
          FarmRiverPeople.live=s=>s.generation===6?[7,14]:[];
          FarmRiverPeople.place=(s,k)=>k===7?'reed':'road';
          FarmRiverPeople.name=k=>k===7?'Sailmaker':'Lampseller';
        }""")
        home()
        sheet('years')
        district('river')
        assert count('.ow-door')==12 and count('[data-place=rivercity-ford]')==1
        tap(1,'data-leaf')
        assert count('.ow-door')==12 and count('[data-place=rivercity-gate]')==1
        search_result('sailmaker','Sailmaker')
        search_result('lampseller','Lampseller')
        assert count('[data-person]')==1
        assert not errors,errors
        close()
    # Visitor profiles have no private places or household-only shortcuts,
    # and the map uses the front door and its regular closing hours.
    p.close()
    p,errors=farm.household(browser,23,40)
    p.context.set_offline(True)
    p.evaluate('FarmDay.visit()')
    p.clock.run_for(300)
    map()
    tool('list')
    for k in ['upstairs','yard','years','atlas','two-mornings','blue-plate']:
        assert count('[data-place="'+k+'"]')==0
    place('rabbit')
    assert farm.data(p)['scene']=='outside'
    assert not errors,errors
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(browser)
    browser.close()
print('PASS illustrated map, travel, zoom, gated places, search, saved pins, names, custom district and both orientations')
