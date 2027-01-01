"""Faces follows game IDs and only renders deliberately linked phone numbers."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 11, 0)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate

    def step():
        p.clock.run_for(130)
        assert not errors, errors

    def tap(selector):
        p.locator(selector).tap()
        step()

    def snap(name):
        if os.getenv('FACES_SHOTS'):
            p.screenshot(path=str(Path(os.environ['FACES_SHOTS']) / ('faces-' + name + '.png')))

    def body():
        return p.locator('.faces-app').inner_text()

    def family(who, expected):
        article = p.locator(f'[data-profile="{who}"]')
        assert article.locator('h4').first.inner_text() == 'Family'
        rows = article.locator('section [data-person]').evaluate_all("""els => els.map(b=>[
            b.dataset.person,b.querySelector('b').innerText,
            b.querySelector('span').firstChild.textContent,b.querySelector('small')?.innerText||''
        ])""")
        assert [r for r in rows if r[1]!='Parent'] == expected, rows
        assert not article.locator('[data-marital]').count()

    def reveal(selector):
        p.locator(selector).evaluate("el=>el.scrollIntoView({block:'center'})")
        tap(selector)

    def inline_toggle(target, label):
        button = p.locator(f'[aria-controls="{target}"]')
        assert button.inner_text() == label
        assert button.get_attribute('aria-expanded') == str(label == 'Less').lower()
        assert button.evaluate("""b=>{
          const style=getComputedStyle(b),text=getComputedStyle(b.parentElement);
          return style.font===text.font && style.color!==text.color &&
            style.backgroundColor==='rgba(0, 0, 0, 0)' && style.boxShadow==='none' &&
            style.verticalAlign==='baseline' &&
            Math.abs(b.getBoundingClientRect().height-parseFloat(text.lineHeight))<0.1;
        }""")

    # The unrelated entry has the same first name. No name/number guessing.
    ev("""()=>{
      const key=FarmLife.keyFor(FarmLife.profile)+'.private-cards';
      localStorage.setItem(key,JSON.stringify([
        ['mullis',{name:'Jason',phone:'+19195550127'}],
        ['unknown-person',{name:'Jason',phone:'+19195550128'}]
      ]));
    }""")
    old = ev('JSON.stringify(FarmCards.privateContacts())')
    tap('#farm-telephone')
    snap('launcher')
    assert p.locator('[data-app=faces]').count() == 1
    assert p.locator('[data-app=contacts]').count() == 1
    tap('[data-app=faces]')
    ids = ev('FarmPeople.ids')
    assert set(ids)==set(ev("[...FarmSixCollegeGrid.core,...FarmSixCollegeGrid.guests]"))
    pages = ev('FarmFaces.pages()')
    assert pages[0] == ['jason','mei','ramya','luna','susie','mark','scott','sheila','helen',
        'cynthia-clegg','beth','gage','campbell','nash','brian','janelle-keller','jeff-keller','jarrod',
        'hudson-cooper','dimitry-fisher','yury-kiselev','homa-karimabadi','robert-young','jason-2017','gpt','yhwh']
    assert len(set(sum(pages, []))) == len(sum(pages, []))
    assert set(sum(pages, [])) == (set(ev('FarmPeople.facesIds')) - {'joseph-ledoux','amy-silvers'}) | {'jason-2017'}
    assert {'jim','jerry','abbey','chris','hayes','taylor','satish','roopa'} <= set(pages[1])
    # Recovered acquaintances are album-only; no travel or gameplay permissions.
    recovered = {'joel-thurston','yoni-nazarathy','leslie-zebrasky','mick-schubert',
        'jenni-meyer','lauren-kinsley','monique-sullivan','chris-topher',
        'michael-snyder','yury-kiselev','cleo-german','jeff-canady','breezy-meyer','jeffery-camalick'}
    assert recovered.intersection(pages[0]) == {'yury-kiselev'}
    assert not {'hudson-cooper','homa-karimabadi','dimitry-fisher'}.intersection(ids)
    assert not recovered.intersection(ids)
    for person in recovered:
        p0 = ev(f"FarmPeople.profile('{person}')")
        assert not any(key in p0 for key in ['from','home','study'])
    assert {'judy','mandi','mullis','pearson','katharine','rob','jeff-canady'} <= set(pages[1])
    for n, group in enumerate(pages):
        tap(f'[data-face-page="{n}"]')
        assert ev("Array.from(modal.querySelectorAll('.faces-list button'),b=>b.dataset.person)") == group
    tap('[data-face-page="0"]')
    assert {'jason','ramya','mei','luna','gpt','yhwh','jarrod'} <= set(ids)
    assert ev("Array.from(modal.querySelectorAll('.faces-list img')).every(i=>i.naturalWidth>=40)")
    assert p.locator('[data-person=gpt] img').get_attribute('src') == 'art/project-wobot.png'
    for width,height in [(320,568),(844,390),(390,844)]:
        p.set_viewport_size({'width':width,'height':height})
        step()
        rows, widths, lefts = ev("""()=>{
          const rows=new Map(), widths=[], lefts=[];
          for(const b of modal.querySelectorAll('.faces-list button')){
            const {top:y,width,left}=b.getBoundingClientRect();
            widths.push(width);
            lefts.push(left);
            if(!rows.has(y))rows.set(y,[]);
            rows.get(y).push(b.dataset.person);
          }
          return [[...rows.values()],widths,lefts];
        }""")
        assert rows[0] == ['jason','mei','ramya'] and rows[1][0]=='luna'
        assert rows == [pages[0][i:i+3] for i in range(0,len(pages[0]),3)]
        assert max(widths)-min(widths) < 1
        assert all(abs(x-lefts[i%3]) < 1 for i,x in enumerate(lefts))
    snap('list')
    # The album used to bypass three character presets with photo thumbnails.
    # Check the actual tiles and profile headers against the game renderer.
    sprites = ev("""()=>{
      const actor=FarmFaces.castForInvites();
      return Object.fromEntries(['hudson-cooper','dimitry-fisher','yury-kiselev'].map(id=>
        [id,AvatarMaker.image(actor(id).appearance,'portrait')]));
    }""")
    assert len(set(sprites.values())) == 3
    for who, sprite in sprites.items():
        tile = p.locator(f'.faces-list [data-person="{who}"] img')
        assert tile.get_attribute('src') == sprite
        assert tile.evaluate('i=>i.naturalWidth===40 && i.naturalHeight===40')
    p.locator('.faces-app').evaluate('el=>el.scrollTop=el.scrollHeight')
    snap('portraits')
    reveal('[data-person=robert-young]')
    assert p.is_checked('#faces-grug')
    assert 'I try to' in body() and 'Many Skills University' in body()
    assert 'I endeavor to' not in body() and 'LinkedIn profile' not in body()
    tap('#faces-grug')
    assert not ev('FarmGrug.enabled()')
    assert 'I endeavor to' in body() and 'Polytechnic University' in body()
    assert 'I try to' not in body() and 'LinkedIn profile' not in body()
    tap('[data-faces-back]')
    for query,who,details in [
        ('Dimitri Fisher','dimitry-fisher',['Dimitry Fisher','Aicadium','Dynam.AI','Goldman Lab','Weizmann Institute of Science']),
        ('Yuri Kisilev','yury-kiselev',['Yury Kiselev','UC San Diego','October 28']),
        ('Yuri Kissel','yury-kiselev',['Senior Applied Scientist','485 connections','Vancouver','Digital creator',
            'Feb 2020 – Jan 2026','5 of 8 shown','iCloud back-end development','Udacity 730','CSE 253',
            'Full professional proficiency','Native or bilingual proficiency']),
        ('graphene superlattices','yury-kiselev',['Yury Kiselev','Physical Review B']),
        ('HybridMind','homa-karimabadi',['Del Mar','Analytics Ventures','CureMetrix','Plasma Astrophysics','University of Maryland']),
        ('Hudson Cooper','hudson-cooper',['Microsoft Research','Guidance','AV Lab, Inc.',"King's College London",'Bus Driver','Cum Laude Honors'])
    ]:
        p.get_by_role('searchbox').fill(query)
        assert p.locator('.faces-list button').count()==1
        tap('[data-person="'+who+'"]')
        assert all(detail in body() for detail in details)
        assert 'Highlights' not in body() and 'Mutual connections with Jason' not in body()
        if who in sprites:
            assert p.locator('.faces-banner img').get_attribute('src') == sprites[who]
        if query=='Yuri Kissel':
            assert 'undefined' not in body() and 'Endorse' not in body()
            assert body().count('Monte Carlo algorithms')==1 and 'numerical modeling' not in body()
            reveal('[aria-controls=faces-text-0]')
            assert 'numerical modeling' in body()
            for label,detail in [('5 schools','Pascal programming'),('21 skills','Recurrent Neural Networks'),
                                 ('4 publications','High-power single mode (>1 W)'),('3 honors & awards','3rd diploma in 2007')]:
                selector=f'.faces-extra summary:has-text("Show all {label}")'
                assert detail not in body()
                reveal(selector)
                assert detail in body()
            assert 'OriginC' not in body()
            reveal('[aria-controls=faces-text-1]')
            assert 'OriginC' in body() and 'LabVIEW' in body()
            assert ev("modal.querySelector('.faces-app').scrollWidth <= modal.querySelector('.faces-app').clientWidth+1")
        if who=='dimitry-fisher':
            assert p.locator('.faces-more').count()==5
            assert 'Key Achievements' not in body() and 'Soreq NRC' not in body()
            assert 'creating novel ML' not in body() and 'Show all 10 positions' in body()
            inline_toggle('faces-bio', 'More')
            reveal('[aria-controls=faces-bio]')
            inline_toggle('faces-bio', 'Less')
            assert 'creating novel ML' in body() and 'Key Achievements' not in body()
            inline_toggle('faces-text-0', 'More')
            reveal('[aria-controls=faces-text-0]')
            inline_toggle('faces-text-0', 'Less')
            assert 'User Acceptance' in body() and 'BrainOS' not in body()
            reveal('[aria-controls=faces-text-0]')
            assert 'Key Achievements' not in body() and 'creating novel ML' in body()
            reveal('.faces-extra summary')
            assert 'Soreq NRC' in body() and 'Faculty of Physics' in body()
            reveal('.faces-extra summary')
            assert 'Soreq NRC' not in body()
            for i,text in [(1,'optimized results'),(2,'skunkwork'),(3,'FA8750-15-C-0178')]:
                reveal(f'[aria-controls=faces-text-{i}]')
                assert text in body()
        snap(who)
        tap('[data-faces-all]')
    assert ev("FarmAlbumPortraits.appearance('beth').glasses===11 && FarmAlbumPortraits.appearance('beth').hair===9")
    for who in ['beth','mandi','satish','brian','janelle-keller','nash','chris','eileen']:
        if who in pages[1]:
            tap('[data-face-page="1"]')
        tap('[data-person="'+who+'"]')
        snap(who)
        tap('[data-faces-all]')
    tap('[data-person="jason-2017"]')
    assert 'CEO of LD' not in body() and 'Vincent Grato' not in body()
    interests = p.locator('.faces-fact').filter(has_text='Interests').locator('span').inner_text()
    assert interests == 'Physics, Mathematics, Philosophy'
    tap('[data-faces-all]')
    assert ev("""()=>{
      const actor=FarmFaces.castForInvites(), faces=FarmFaces.portraits();
      const t={...FarmDay.time(),month:11,day:28,minutes:720};
      const family=[['mei-mother','mother','beijing'],['mei-father','father','beijing'],
                    ['satish','satish','hyderabad'],['roopa','roopa','hyderabad']];
      return family.every(([id,key,city])=>{
        const person=FarmFamilyHistory.people(city+'-home',t).find(p=>p.historyId===key);
        return actor(id).id===person.id && faces(id).includes(AvatarMaker.image(person.appearance));
      }) && actor('satish').appearance.hat===0 && actor('satish').appearance.hair===2 &&
           actor('satish').appearance.glasses===2 && actor('janelle-keller').appearance.glasses===0 &&
           actor('chris').appearance.hair===2 && actor('mandi').appearance.faceShape===5;
    }""")
    tap('[data-person=yhwh]')
    assert p.locator('[data-profile=yhwh] section').all_inner_texts() == ['Education\nWhat?']
    snap('yahweh')
    tap('[data-faces-all]')
    for key,school in [('gpt','Self-educated'),('luna','The End of Education')]:
        tap(f'[data-person="{key}"]')
        assert school in body() and '· story' not in body()
        if key=='gpt':
            portrait=p.locator('.faces-banner img')
            assert portrait.get_attribute('src') == 'art/project-wobot.png'
            assert portrait.evaluate("async img=>{await img.decode();return getComputedStyle(img).imageRendering}") == 'auto'
            snap('gpt')
        tap('[data-faces-all]')
    field=p.get_by_role('searchbox')
    for query in ['Joseph LeDoux','Amy Steinkraus Silvers']:
        field.fill(query)
        assert p.locator('.faces-list button').count() == 0
    field.fill('钟立民')
    tap('[data-person=mei-mother]')
    assert 'Beijing, China' in body()
    snap('beijing')
    tap('[data-faces-all]')
    for query in ['Kite','Yuzheng Sun','孙语筝']:
        field.fill(query)
        assert p.locator('.faces-list [data-person=kite] span').inner_text() == 'Yuzheng Sun'
    tap('[data-person=kite]')
    assert p.locator('.faces-banner h3').inner_text() == 'Yuzheng Sun'
    assert 'Kite Sun' not in body() and '555' not in body()
    tap('[data-faces-all]')
    field.fill('Baby Hayes')
    tap('[data-person=hayes]')
    assert p.locator('.faces-banner h3').inner_text() == 'Baby Hayes'
    assert p.locator('.faces-banner img').get_attribute('src') == ev(
        "AvatarMaker.image({...AvatarMaker.namedPreset('hayes','Male'),swaddled:true})")
    snap('hayes')
    tap('[data-person=nash]')
    assert p.locator('[data-person=hayes] span').inner_text() == 'Baby Hayes'
    tap('[data-faces-all]')
    field.fill('Jason')
    assert p.locator('.faces-list button').count() >= 2
    tap('[data-person=jason]')
    assert '555' not in body() and 'Hoggard' in body() and 'Appalachian State' in body()
    assert 'University of Alberta' in body() and 'UC Santa Barbara' in body()
    anniversary = 'Since January 4, 2021'
    family('jason', [
        ['mei','Married to','Mei Mei Wilkes',''],
        ['ramya','Married to','Ramya Kottapalli',''],
        ['luna','Father of','Luna Wilkes','']
    ])
    assert ev("""()=>{
      const faces = modal.querySelector('.faces-app');
      return ['mei','ramya'].every(id => faces.querySelector('[data-person="'+id+'"]').getBoundingClientRect().bottom
        <= faces.getBoundingClientRect().bottom);
    }""")
    snap('jason')
    tap('[data-person=mei]')
    family('mei', [
        ['jason','Married to','Jason Wilkes',anniversary],
        ['ramya','Lives with','Ramya Kottapalli',''],
        ['luna','Mother of','Luna Wilkes','']
    ])
    assert 'whom to trust' not in body() and 'who to trust' not in body()
    assert all(s in body() for s in ['April 11, 1995','Isla Vista, CA','Beijing, China','Female',
        'UC Santa Barbara','September 2015 – June 2017','East Los Angeles College','Psychology',
        'Beijing Chaoyang Foreign Language School','PhD student','September 24, 2018'])
    snap('mei')
    tap('[data-person=jason]')
    assert p.locator('[data-profile=jason]').count()==1
    tap('[data-faces-back]')
    tap('[data-faces-back]')
    assert p.locator('.faces-banner img').get_attribute('src')==ev("FarmAlbumPortraits.image('jason-now')")
    assert p.locator('[data-face-link=github]').get_attribute('href')=='https://github.com/notarealdeveloper'
    assert p.locator('[data-face-link=root]').get_attribute('href')=='https://ld0.org/'
    assert body().count('Sign-in request')==4 and '80 impressions' in body()
    assert 'Voted worst LinkedIn profile' not in body() and 'building community' not in body()
    assert 'Vincent Grato' in body() and '3.98' not in body() and '6 of 9 shown' in body()
    reveal('[aria-controls=faces-bio]')
    assert '49 66 20 79 6F' in body() and '79 6F 75 2E' in body()
    assert 'building community' not in body()
    for i,text in enumerate(['A subsidiary of','outperform benchmarks','game-changing','geospatial datasets','building community']):
        assert text not in body()
        reveal(f'[aria-controls=faces-text-{i}]')
        assert text in body()
    reveal('.faces-extra summary')
    assert '3.98' in body() and '4.00' in body()
    reveal('.faces-extra summary')
    assert '3.98' not in body()
    tap('[data-person=ramya]')
    assert 'University of Waterloo' in body() and 'Computer science' in body()
    family('ramya', [
        ['jason','Married to','Jason Wilkes',''],
        ['mei','Lives with','Mei Mei Wilkes',''],
        ['luna','Lives with','Luna Wilkes','']
    ])
    assert 'Aicadium' in body() and 'Seattle' in body()
    assert p.locator('[data-profile=ramya] h4').all_text_contents()==[
        'Family','About','Activity','Experience','Education','Skills','Honors & awards','Personal']
    assert 'Mutual connections with Jason' not in body() and '161 connections' in body()
    assert p.locator('[data-profile=ramya] .faces-position strong').all_text_contents()[:7]==[
        'COO','Senior Generative AI Engineer','Generative AI Engineer','Data Scientist',
        'Deep Learning Developer Co-op','Deep Learning Developer','Data Analyst']
    assert all(s in body() for s in ['COO of LD','The embedding of the empty string.','I like computer.',
        'Sep 2018 – Oct 2022','Bioinformatics Specialization','Aug 2020','Apr 2020'])
    assert p.locator('[data-profile=ramya] [data-person=luna]').count()==1
    snap('ramya')
    tap('[data-person=mei]')
    assert p.locator('[data-profile=mei]').count()==1
    tap('[data-person=luna]')
    assert p.locator('[data-profile=luna]').count()==1
    tap('[data-faces-back]')
    tap('[data-faces-back]')
    ev('handleBack()')
    step()
    assert p.locator('[data-profile=jason]').count()
    assert 'building community' in body() and '3.98' not in body()
    tap('[data-faces-back]')
    assert field.input_value() == 'Jason'
    tap('[data-person=mullis]')
    assert 'Khan' in body() and 'Tilt' in body()
    snap('mullis')
    digits = ''.join(c for c in body() if c.isdigit())
    assert '9195550127' in digits and '9195550128' not in digits
    tap('[data-faces-all]')
    # A story flash-forward to Luna may use the same installation.
    ev("FarmLife.set('age',28)")
    field.fill('Jason Mullis')
    tap('[data-person=mullis]')
    assert '555' not in body()
    ev("FarmLife.set('age',3)")
    tap('[data-faces-all]')
    field.fill('raven lin')
    tap('[data-person=jing]')
    assert '林静' in body()
    tap('[data-faces-all]')
    field.fill('Abbey')
    tap('[data-person=abbey]')
    assert '1985 or 1986' in body() and 'August 6, 2011' in body()
    snap('abbey')
    assert 'Stephen Spiro' in body()
    tap('[data-faces-all]')
    images = ev("['abbey','samia','rob','pearson','katharine'].map(FarmAlbumPortraits.image)")
    assert len(set(images)) == 5 and images == ev("['abbey','samia','rob','pearson','katharine'].map(FarmAlbumPortraits.image)")
    assert ev("['rob','pearson','katharine'].every(id=>FarmSixCollegeGrid.guests.includes(id))")
    field.fill('Johns Hopkins University')
    tap('[data-person=jim]')
    assert 'Profile affiliation' in body() and 'Johns Hopkins University' in body()
    assert ev("!FarmPeople.profile('jim').study && !FarmPeople.profile('jim').school")
    assert ev("FarmPeople.profile('jim').affiliation.includes('Johns Hopkins University')")
    assert ev("!!FarmAlbumPortraits.image('eileen') && FarmAlbumPortraits.appearance('eileen').glasses===5")
    assert ev("FarmAlumni.has('alumni-hopkins') && FarmSixCollegeArt.build('hopkins','jim',2026).w===440")
    tap('[data-faces-all]')
    field.fill('Samia')
    tap('[data-person=samia]')
    assert 'Rob Wilkes' in body() and 'Woodstock' in body()
    snap('samia')
    tap('[data-person=rob]')
    assert 'Samia Wilkes' in body() and 'Unidentified' not in body()
    snap('rob')
    tap('[data-person=samia]')
    assert p.locator('[data-profile=samia]').count()==1
    tap('[data-faces-all]')
    field.fill('Catherine')
    tap('[data-person=katharine]')
    assert 'Katharine Cheshire' in body() and 'January 10, 1989 or 1990?' in body()
    assert 'Novant Health Coastal Region' in body() and 'American English' in body()
    snap('katharine')
    tap('[data-faces-all]')
    field.fill('Jason Pearson')
    tap('[data-person=pearson]')
    assert 'Cello Zhang' in body() and 'UNC Chapel Hill' in body() and 'Mathematics and physics' in body()
    assert 'Appalachian State' in body() and 'Same school year' in body()
    assert 'Birthday' not in body() and '555' not in body()
    snap('pearson')
    tap('[data-faces-all]')
    for width,height in [(320,568),(390,844),(844,390)]:
        p.set_viewport_size({'width':width,'height':height})
        step()
        bad = ev(r"""()=>{
            const app=modal.querySelector('.faces-app');
            const errors=[];
            for(let n=0;n<3;n++){
              app.querySelector('[data-face-page="'+n+'"]').click();
              for(const id of FarmFaces.pages()[n]){
              app.querySelector('[data-person="'+id+'"]').click();
              const toggle=app.querySelector('#faces-grug');
              const before=app.querySelector('article').textContent;
              if(!toggle || toggle.checked)errors.push([id,'Grug state']);
              toggle.click();
              const same=before===app.querySelector('article').textContent;
              if(same===Object.hasOwn(FarmFaceGrug,id) ||
                (!same&&['jason','jason-2017'].includes(id)))errors.push([id,'reading copy']);
              if(app.scrollWidth>app.clientWidth+1)errors.push([id,'Grug width']);
              toggle.click();
              if(app.querySelector('article').textContent!==before)errors.push([id,'original']);
              if(!app.querySelector('article img') || app.innerText.includes('· story') || app.scrollWidth>app.clientWidth+1 ||
                modal.scrollHeight>modal.clientHeight+1 || modal.scrollWidth>modal.clientWidth+1 ||
                /undefined|\[object Object\]|NaN/.test(app.innerText)) errors.push([id,app.scrollWidth,app.clientWidth, modal.scrollWidth, modal.clientWidth,modal.scrollHeight,modal.clientHeight]);
              app.querySelector('[data-faces-back]').click();
              }
            }
            return errors;
        }""")
        assert not bad, (width,bad[:2],errors)
    # The page loop above left us on Page 3. Retrace the last tab change.
    tap('.pocket-return')
    assert p.locator('[data-face-page="1"]').get_attribute('aria-pressed')=='true'
    tap('#modal .close')
    tap('#farm-telephone')
    assert ev("modal.dataset.kind==='life-phone'")
    assert old == ev('JSON.stringify(FarmCards.privateContacts())')
    tap('[data-app=contacts]')
    assert ev("modal.dataset.kind==='life-cards'")
    ev('closeModal()')
    # A borrowed handset cannot get to another player's Faces or contacts.
    farm['walk'](p, 'door', 'home', 'rabbit')
    ev("FarmDevices.home('mei')")
    assert p.locator('[data-app=loom]').count()
    assert not p.locator('[data-app=faces],[data-app=contacts]').count()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
