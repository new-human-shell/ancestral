"""A private story survives independent trips, visits, years and a failed agent."""
from pathlib import Path
import importlib.util
import os
from ways import reveal
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 9, 15)
    p.set_default_timeout(3000)
    p.context.set_offline(True)

    def view():
        return p.locator('#modal-content').inner_text()

    def hit(selector):
        item = p.locator(selector).first
        assert item.count(), (selector, view(), errors)
        reveal(p, item)
        item.scroll_into_view_if_needed()
        box = item.bounding_box()
        p.touchscreen.tap(box['x']+box['width']/2, box['y']+box['height']/2)
        p.clock.run_for(150)
        assert not errors, errors

    def choose(name):
        hit(f'[data-choice="{name}"]')

    def pages():
        return p.evaluate("FarmLife.get('atlasPages',[])")

    def walk(key,kind='look'):
        farm.walk(p,kind,key,'modal',25000)
        assert not errors, errors

    def close():
        hit('#modal .close')

    def shot(id):
        if os.environ.get('ATLAS_SHOTS'):
            p.screenshot(path='/tmp/atlas-'+id+'.png')

    hit('#farm-clock')
    hit('#life-atlas')
    choose('new-place')
    line='On Monday morning in 1987, I sat with Ellen in the snow. Every morning she left a mug outside. She said “Not yet.”'
    p.locator('#atlas-input').fill(line)
    choose('offline')
    assert p.locator('[data-at="who"]').input_value() == 'Ellen'
    assert p.locator('[data-at="where"]').input_value() == 'winter'
    assert p.locator('[data-at="line"]').input_value() == 'Not yet.'
    assert p.locator('[data-at="year"]').input_value() == '1987'
    assert not pages()
    shot('proof')
    p.locator('[data-at="title"]').fill('Our winter <i>here</i>')
    choose('keep')
    first = pages()[0]
    key = first['id']
    assert first['source'] == line and first['day'] == 2 and first['time'] == 1
    assert farm.data(p)['area'] == 'remember-'+key
    assert p.locator('#farm-place').inner_text() == first['title']
    assert p.locator('#farm-place i').count() == 0
    shot('winter')
    guy = farm.data(p)['actors'][0]
    walk(guy['id'],'person')
    assert 'Not yet.' in view()
    choose('ritual')
    assert 'It’s time' in view()
    choose('stay')
    close()
    walk('thing')
    choose('pick')
    choose('turn')
    choose('note')
    p.locator('.little-life textarea').fill('We waited. It melted.')
    choose('leave')
    assert 'It melted' in view()
    close()
    walk('ticket')
    choose('another')
    p.locator('[data-at="where"]').select_option('coast')
    p.locator('[data-at="year"]').fill('2009')
    choose('keep')
    assert len(pages()) == 2
    shot('shore')
    walk(farm.data(p)['actors'][0]['id'],'person')
    choose('year-'+key)
    assert farm.data(p)['area'] == 'remember-'+key
    farm.back(p)
    assert farm.data(p)['area'] == 'elsewhen'
    p.reload()
    p.clock.run_for(400)
    assert len(pages()) == 2
    assert 'It melted' in pages()[1]['notes'][0]['line']
    assert pages()[1]['visits'] == 2
    p.evaluate("FarmLife.open('atlas')")
    choose('place-'+key)
    choose('store')
    assert not p.evaluate('id=>FarmElsewhere.isArea(id)', 'remember-'+key)
    choose('drawer')
    choose('place-'+key)
    choose('restore')
    choose('go')
    assert farm.data(p)['area'] == 'remember-'+key
    assert not errors, errors

    # Transfer an actual place without exposing other years, personal source,
    # notes or visits. Foreign links are always regenerated from safe data.
    p.evaluate("""()=>{
      window.saveNative=window.AncestralNative;
      window.AncestralNative={exportBackup(json){window.dataOut=JSON.parse(json)}};
      FarmLife.open('letterbox');
    }""")
    hit('input[data-list="atlasPages"][value="1"]')
    choose('export')
    item = p.evaluate('window.dataOut.atlasPages[0]')
    assert 'notes' not in item and 'visits' not in item and 'source' not in item and 'id' not in item
    assert item['who'] == 'Ellen' and item['year'] == '1987'
    p.evaluate("""()=>{
      window.AncestralNative=window.saveNative;
      Object.assign(dataOut.atlasPages[0],{year:'2044',source:'hidden',id:'../../../',notes:[{}]});
      window.receiveBackup(JSON.stringify(dataOut));
    }""")
    choose('add')
    assert len(pages()) == 3
    new = pages()[0]
    assert new['year']=='2044' and not new['source'] and not new.get('notes')
    assert new['id'] != key and '/' not in new['id']
    choose('places')
    choose('place-'+new['id'])
    choose('go')
    assert farm.data(p)['area'] == 'remember-'+new['id']
    p.evaluate("window.receiveBackup(JSON.stringify(dataOut))")
    assert len(pages()) == 3
    assert p.evaluate("FarmLife.restore('undo')")
    assert len(pages()) == 2

    # Only the one piece of text can go to the agent. Other scene names, phone
    # contents and local notes are never included. Invalid replies add no place.
    p.evaluate("""()=>{
        window.sent=[];window.response='{"title":"No","where":"unknown"}';
        window.Plan={label:'fixture',command(type,json){
          const args=JSON.parse(json);sent.push([type,args]);
          queueMicrotask(()=>window.dispatchEvent(new CustomEvent('plan-result',{detail:{
            requestId:args.requestId,type,accounts:[{connected:true,email:'fixture'}],
            selected:0,result:window.response
          }})));
        }};
        FarmLife.open('atlas');
    }""")
    choose('new-place')
    p.locator('#atlas-input').fill('The rabbit and a lamp on the pier.')
    choose('ask')
    assert 'offline' in view(), view()
    assert len(pages()) == 2
    p.evaluate("""()=>{window.response=JSON.stringify({title:'Cloud',who:'Puff',where:'coast',kind:'rabbit',
        prop:'lamp',line:'This invented line must not be saved.',command:'script'})}""")
    choose('ask')
    sent = p.evaluate('window.sent')
    assert sent[-1][1]['input'] == 'The rabbit and a lamp on the pier.'
    assert 'Ellen' not in str(sent) and len(pages()) == 2
    choose('keep')
    assert len(pages()) == 3
    assert not pages()[0]['line'] and 'command' not in pages()[0]
    walk(farm.data(p)['actors'][0]['id'],'person')
    choose('sit')
    shot('sit')
    close()
    assert p.evaluate("""()=>{
      const c=document.createElement('canvas');c.width=338;c.height=232;
      const d=c.getContext('2d');
      for(const where of ['kitchen','garden','cafe','coast','study','city','winter'])
      for(const prop of ['lamp','clock','bag','music','letter','flower','photo','book','mug','toy'])
        FarmAtlasArt.paint(c,{where,prop},'evening')(d,FarmArt.brush(d),1);
      return true;
    }""")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('Place maker, walks, notes, return trips, privacy and agent preview passed.')
