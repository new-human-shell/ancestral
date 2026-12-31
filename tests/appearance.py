from pathlib import Path
import os
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()

def check_portrait_presets(page):
    page.locator('[data-act=add-person]').first.click()
    page.fill('[name=name]', 'Cousin')
    assert page.is_checked('[name=sex][value=Female]')
    page.click('.appearance-disclosure summary')
    page.click('[data-avatar-section=presets]')
    expected = [('mark','Mark'), ('susie-older','Susie'), ('ramya','Ramya'),
                ('mei','Mei'), ('luna','Luna'), ('jason','Jason'),
                ('gage','Gage'), ('campbell','Campbell'), ('nash','Nash'),
                ('taylor','Taylor'), ('hayes','Baby Hayes'), ('kite','Yucheng'), ('scott','Scott'), ('sheila','Sheila')]
    assert page.locator('[data-named-preset]').count() == len(expected)
    assert page.locator('.sprite-option small').all_text_contents()[:len(expected)] == [name for _, name in expected]
    assert page.locator('[data-avatar-preset]').count() == 16
    preview = page.locator('.portrait-preview img')
    portraits = set()
    editable = {
        'mei': [('hair','hair',20), ('glasses','glasses',10), ('features','eyeShape',10),
                ('features','brows',6), ('features','expression',0), ('features','noseShape',1)],
        'ramya': [('hair','hair',25), ('glasses','glasses',8), ('face','detail',5), ('shirts','shirt',14),
                  ('features','eyeShape',9), ('features','brows',7), ('features','expression',1)],
        'gage': [('hair','hair',26), ('face','facial',14), ('features','expression',1),
                 ('features','faceShape',2), ('features','noseShape',2)],
        'campbell': [('hair','hair',2), ('face','facial',0), ('hats','hat',17), ('pants','pants',2),
                     ('features','faceShape',5), ('features','noseShape',5), ('shirts','shirt',15)],
        'nash': [('hair','hair',26), ('face','facial',9), ('features','eyeShape',8),
                 ('features','faceShape',2), ('features','noseShape',2), ('shirts','shirt',14),
                 ('pants','pants',8), ('pants','shoes',6)],
        'taylor': [('hair','hair',20), ('shirts','shirt',11), ('pants','shoes',6)],
        'hayes': [('hair','hair',0), ('face','detail',3), ('shirts','shirt',4)],
        'kite': [('hair','hair',8), ('shirts','shirt',6)],
    }
    alternatives = {
        'mei': {'glasses':0, 'hair':25, 'eyeShape':9, 'expression':1, 'brows':2, 'noseShape':3},
        'campbell': {'faceShape':3, 'noseShape':4, 'shirt':3},
        'ramya': {'glasses':0, 'hair':20, 'shirt':0, 'eyeShape':8, 'brows':2, 'expression':0},
    }
    for key, label in expected:
        button = page.locator(f'[data-named-preset="{key}"]')
        assert button.get_attribute('aria-label') == label
        thumbnail = button.locator('img').get_attribute('src')
        button.click()
        assert button.get_attribute('aria-pressed') == 'true', key
        assert preview.get_attribute('src') == thumbnail, key
        portraits.add(thumbnail)
        if key in editable:
            for section, part, value in editable[key]:
                page.click(f'[data-avatar-section={section}]')
                selected = page.locator(f'[data-style-key={part}][aria-pressed=true]')
                assert selected.get_attribute('data-style-value') == str(value), (key,part)
                if part in alternatives.get(key, {}):
                    # Each feature can be changed and restored independently.
                    view = page.locator('.full-preview img') if part == 'shirt' else preview
                    current = view.get_attribute('src')
                    page.click(f'[data-style-key={part}][data-style-value="{alternatives[key][part]}"]')
                    assert view.get_attribute('src') != current, part
                    page.click(f'[data-style-key={part}][data-style-value="{value}"]')
                    assert view.get_attribute('src') == current, part
            page.click('[data-avatar-section=presets]')
    assert len(portraits) == len(expected)
    # Presets supply appearance choices while the profile keeps its own sex.
    page.click('[data-named-preset=jason]')
    assert preview.get_attribute('src') == page.evaluate("AvatarMaker.image(AvatarMaker.namedPreset('jason','Female'))")
    assert page.is_checked('[name=sex][value=Female]')
    # At the same foot anchor a child's head sits lower than an adult's.
    assert page.evaluate("""() => {
      const luna=AvatarMaker.namedPreset('luna');
      function top(a){
        const c=FarmSprites.create(a).frame('down',0);
        const rgba=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        return Math.floor(rgba.findIndex((v,i)=>i%4===3 && v>0)/(4*c.width));
      }
      return luna.visualAge<13 && top(luna)>top({...luna,visualAge:32});
    }""")
    # A birthday entered after picking a look should not change its outfit or visual age.
    outfit = page.get_attribute('.full-preview img','src')
    page.fill('[name=birthday]', '1950-05-02')
    assert page.get_attribute('.full-preview img','src') == outfit
    # Check Jason's editable features and take off the glasses.
    for section, key, value, name in [('hair','hair',23,'Shaved'), ('face','facial',13,'Salt and pepper'),
                                      ('glasses','glasses',9,'Readers')]:
        page.click(f'[data-avatar-section={section}]')
        choice = page.locator(f'[data-style-key={key}][data-style-value="{value}"]')
        assert choice.get_attribute('aria-pressed') == 'true' and choice.text_content() == name
    page.click('[data-style-key=glasses][data-style-value="0"]')
    saved = preview.get_attribute('src')
    assert saved not in portraits
    page.click('#editor button[type=submit]')
    page.reload()
    page.click('#farm-settings')
    page.click('#kit-family')
    page.click('nav [data-tab=family]')
    page.locator('[data-act=open-person]').filter(has_text='Cousin').click()
    page.click('[data-act=edit-person]')
    assert page.input_value('[name=birthday]') == '1950-05-02'
    assert page.is_checked('[name=sex][value=Female]')
    page.click('.appearance-disclosure summary')
    assert preview.get_attribute('src') == saved
    page.click('[data-avatar-section=presets]')
    page.click('[data-named-preset=mark]')
    page.click('#editor [data-act=close-modal]')
    page.click('[data-act=edit-person]')
    assert page.get_attribute('.appearance-disclosure summary img','src') == saved
    page.click('#editor [data-act=close-modal]')

    # Apply each new look to an existing profile. Removing a feature must
    # change the preview, and reselecting the preset must restore it.
    for key, section, part in [('gage','face','facial'), ('campbell','hats','hat')]:
        expected_family = page.evaluate('state.members')
        cousin = next(m for m in expected_family if m['name'] == 'Cousin')
        cousin['appearance'] = page.evaluate("""([key,p])=>
            AvatarMaker.namedPreset(key,p.sex,ageStage(p))""", [key,cousin])
        assert 'visualAge' not in cousin['appearance'] and cousin['appearance']['ageLook'] == 0
        page.click('[data-act=edit-person]')
        page.click('.appearance-disclosure summary')
        preset = page.locator(f'[data-named-preset="{key}"]')
        preset.click()
        portrait = preview.get_attribute('src')
        page.click(f'[data-avatar-section={section}]')
        page.click(f'[data-style-key={part}][data-style-value="0"]')
        assert preview.get_attribute('src') != portrait, key
        page.click('[data-avatar-section=presets]')
        preset.click()
        assert preview.get_attribute('src') == portrait, key
        page.click('#editor button[type=submit]')
        page.reload()
        page.click('#farm-settings')
        page.click('#kit-family')
        page.click('nav [data-tab=family]')
        assert page.evaluate('state.members') == expected_family, f'{key} must change only the selected appearance'
        page.locator('[data-act=open-person]').filter(has_text='Cousin').click()

    # Switch from Campbell's embroidered cap to Santa, take it off and restore the cap.
    for hat, label in [(18, 'Santa hat'), (0, 'None'), (17, 'Embroidered cap')]:
        page.click('[data-act=edit-person]')
        page.click('.appearance-disclosure summary')
        page.click('[data-avatar-section=hats]')
        tile = page.locator(f'[data-style-key=hat][data-style-value="{hat}"]')
        assert tile.text_content() == label
        thumbnail = tile.locator('img').get_attribute('src')
        tile.click()
        assert preview.get_attribute('src') == thumbnail
        assert page.locator('[data-custom-color=hatColor]').is_visible() == (hat != 18)
        page.click('#editor button[type=submit]')
        page.reload()
        page.click('#farm-settings')
        page.click('#kit-family')
        page.click('nav [data-tab=family]')
        cousin['appearance']['hat'] = hat
        assert page.evaluate('state.members') == expected_family, 'Must only change the selected hat'
        page.locator('[data-act=open-person]').filter(has_text='Cousin').click()

    assert page.evaluate("""() => {
      const a = {...AvatarMaker.namedPreset('campbell'), hat:18};
      const sheet = FarmSprites.create(a);
      return AvatarMaker.image(a) === AvatarMaker.image({...a,hatColor:'#00ff00'}) &&
        ['down','up','left','right'].every(face => {
          const frame = sheet.frame(face,2);
          const px = frame.getContext('2d').getImageData(0,0,24,10).data;
          const has = (r,g,b) => px.some((v,i)=>i%4===0 && v===r && px[i+1]===g && px[i+2]===b);
          return has(227,36,50) && has(255,253,243);
        });
    }""")

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':393,'height':852},device_scale_factor=1,is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    page.context.set_offline(True)
    page.goto(url)
    page.click('#farm-settings')
    page.click('#kit-family')
    assert page.evaluate('state.members') == [], 'Presets must not create family members'
    # All feature options render distinct sprites with an otherwise identical face.
    counts=page.evaluate("""() => {const a={...AvatarMaker.preset(0,'Female',3),hair:0,hat:0,glasses:0};return Object.fromEntries(['faceShape','eyeShape','noseShape','brows','expression','facial','hat','glasses','hair'].map(k=>[k,[new Set(AvatarMaker.styles[k].map((_,i)=>AvatarMaker.image({...a,[k]:i}))).size,AvatarMaker.styles[k].length]]))}""")
    for k,(actual,total) in counts.items():
        # Natural / Round can deliberately render identically for the female default.
        assert actual>=total-(1 if k=='faceShape' else 0),(k,actual,total)
    page.locator('nav [data-tab=family]').click()
    page.locator('[data-act=add-person]').first.click()
    page.locator('[name=name]').fill('A custom person')
    page.locator('[name=relation]').select_option('Other')
    assert page.locator('#relation-custom').is_visible() and not page.locator('[name=relation]').is_visible()
    page.locator('[name=customRelation]').fill('Co-parent')
    page.locator('[name=customRelation]').press('Enter')
    assert page.locator('[name=relation]').is_visible() and not page.locator('#relation-custom').is_visible()
    assert page.locator('[name=relation]').input_value()=='Co-parent'
    page.locator('.appearance-disclosure summary').click()
    page.locator('[data-avatar-section=features]').click()
    page.locator('[data-style-key=faceShape][data-style-value="2"]').click()
    page.locator('[data-style-key=eyeShape][data-style-value="4"]').click()
    page.locator('[data-style-key=noseShape][data-style-value="3"]').click()
    page.locator('[data-style-key=brows][data-style-value="2"]').click()
    page.locator('.character-preview').scroll_into_view_if_needed()
    page.screenshot(path='/tmp/ancestral-features-v5.png')
    page.locator('[data-avatar-section=hair]').click()
    page.locator('[data-style-key=hair][data-style-value="9"]').click()
    page.locator('[data-avatar-section=glasses]').click()
    page.locator('[data-style-key=glasses][data-style-value="1"]').click()
    page.locator('[data-avatar-section=hats]').click()
    page.locator('[data-style-key=hat][data-style-value="13"]').click()
    page.locator('#editor button[type=submit]').click()
    assert 'Co-parent' in page.locator('main').inner_text()
    page.locator('[data-act=edit-person]').click()
    assert page.locator('[name=relation]').input_value()=='Co-parent'
    assert not page.locator('#relation-custom').is_visible()
    page.locator('[name=relation]').select_option('Friend')
    assert page.locator('[name=relation] option[value="Co-parent"]').count()==0
    page.locator('[name=relation]').select_option('Other')
    page.locator('[name=customRelation]').fill('Co-parent')
    page.locator('[name=age]').fill('35') # blur must commit custom relationship
    assert page.locator('[name=relation]').input_value()=='Co-parent'
    page.locator('#editor button[type=submit]').click()
    page.locator('[data-act=all-family]').click()
    page.locator('[data-act=add-person]').first.click()
    assert page.locator('[name=relation] option[value="Co-parent"]').count()==0
    page.locator('[name=name]').fill('Bearded relative')
    page.locator('[name=sex][value=Male]').check()
    page.locator('.appearance-disclosure summary').click()
    page.locator('[data-avatar-section=face]').click()
    page.locator('[data-style-key=facial][data-style-value="8"]').click()
    page.locator('#editor button[type=submit]').click()
    st=page.evaluate('JSON.parse(localStorage.getItem("ancestral.v1"))')
    a=st['members'][0]['appearance']
    assert (a['faceShape'],a['eyeShape'],a['noseShape'],a['brows'],a['hat'],a['glasses'],a['hair'])==(2,4,3,2,13,1,9)
    assert st['members'][0]['relation']=='Co-parent'
    assert st['members'][1]['appearance']['facial']==8
    page.reload()
    page.click('#farm-settings')
    page.click('#kit-family')
    page.locator('nav [data-tab=family]').click()
    assert 'Co-parent' in page.locator('main').inner_text()
    check_portrait_presets(page)
    assert not errors,errors
    # Inspect actual render output in a compact contact sheet at native pixel resolution.
    page.evaluate("""() => {
      const a={...AvatarMaker.preset(0,'Female',3),skin:'#dca874',hairColor:'#34313e',hat:0,glasses:0};
      const b={...AvatarMaker.preset(2,'Male',3),skin:'#a46a4d',hairColor:'#49352d',hat:0,glasses:0};
      const samples=[['Straight',{...a,hair:8,eyeShape:2,faceShape:2}],['Waves',{...a,hair:9,eyeShape:4,glasses:1}],['Bob',{...a,hair:7,eyeShape:3}],['Braids',{...a,hair:12,eyeShape:5}],['Almond',{...b,eyeShape:2,noseShape:3}],['Short boxed',{...b,facial:7}],['Neat trimmed',{...b,facial:8}],['Medium',{...b,facial:9}],['Straw',{...a,hat:1}],['Flat cap',{...b,hat:13,glasses:2}],['Bonnet',{...a,hat:16}],['Rounded beard',{...b,facial:12}]];
      samples.unshift(...AvatarMaker.namedPresets.map(({id,label})=>[label,AvatarMaker.namedPreset(id)]));
      const grid=document.createElement('div');
      Object.assign(grid.style,{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'4px',textAlign:'center',font:'12px Georgia'});
      for(const [label,look] of samples){
        const item=document.createElement('div'), sprite=new Image(96,128);
        sprite.src=AvatarMaker.image(look,'full');
        Object.assign(sprite.style,{display:'block',margin:'auto',imageRendering:'pixelated'});
        item.append(sprite,label); grid.append(item);
      }
      document.body.replaceChildren(grid);
    }""")
    page.screenshot(path='/tmp/ancestral-appearance-v5.png',full_page=True)
    browser.close()
print('PASS: named presets, customization, persistence and cancel, feature variants, beard options and custom relationships')
