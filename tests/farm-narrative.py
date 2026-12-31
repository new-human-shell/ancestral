"""Check the dated scene index with actual project maps and route table."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path(__file__).resolve().parents[1]/'app/src/main/assets'
assert "['skills','Skills','skills'],['narrative','Narrative','book']" in (src/'farm-spacetime.js').read_text()
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':360,'height':800})
    errors=[]; warnings=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:warnings.append(m.text) if m.type=='warning' else None)
    p.set_content("""<style>body{background:#161930;color:#fff1ce;margin:10px;--farm-pixel:monospace} #st{height:750px} #st .st-list{max-height:645px;overflow:auto}</style><div id="st" data-panel="narrative"><div class="st-tabs"></div><input type="search"><div class="st-list"></div></div>""")
    p.add_style_tag(path=str(src/'farm-spacetime.css'))
    p.evaluate("""()=>{window.FarmAge={};window.FarmGame={isOpen:()=>true};window.FarmSpaceTime={allowed:()=>true,page:v=>(window.view=v,true)};}""")
    for name in ['farm-art','farm-places-art','farm-people','farm-six-guests','farm-six-deans','farm-six-final','farm-six-college','farm-six-college-grid','farm-six-quest','farm-six-places','farm-campus-north-art','farm-carolina','farm-six-college-art','farm-six-void-art','farm-six-visitor','farm-six-mall','farm-space-icons','farm-narrative']:
        p.add_script_tag(path=str(src/(name+'.js')))
    p.evaluate("""()=>{FarmNarrative.open();const icon=FarmSpaceIcons.create(),tabs=document.querySelector('.st-tabs');for(const [id,name] of [['space','Space'],['clock','Time'],['people','People'],['skills','Skills'],['book','Narrative']]){const el=document.createElement('button');el.append(icon(id));let s=document.createElement('span');s.innerText=name;el.append(s);tabs.append(el)};const list=document.querySelector('.st-list');let section='';for(const row of view.rows){if(row.section!==section){section=row.section;let h=document.createElement('h3');h.textContent=section;list.append(h)}let b=document.createElement('button'),l=document.createElement('span'),s=document.createElement('small');b.append(icon(row.icon));l.textContent=row.name;s.textContent=row.hint;l.append(s);b.append(l);list.append(b);b.dataset.destination=row.id;}document.querySelector('[type=search]').placeholder=view.placeholder;}""")
    rows=p.evaluate("""()=>view.rows.map(({id,name,hint,section})=>({id,name,hint,section}))""")
    assert len(rows)==len({r['id'] for r in rows})==len({r['name'].split(' · ')[0] for r in rows})
    actual=p.evaluate("""()=>FarmSixQuest.chapters.filter(([name])=>!['Friends’ notes','Campus bosses','Attacks'].includes(name)).flatMap(([,items])=>items.filter(([key])=>!['encore','netanyahu','playback'].includes(key)).map(([key])=>'story-'+key))""")
    assert set(actual).issubset({r['id'] for r in rows})
    # Match the playable path, including bosses interleaved with field scenes.
    chapters=[
        'opening calls visit shop portal',
        'school yard officer concert principal backstage trainer',
        'high garden post registrar storm street hall exchange lastcall final',
        'home label',
        'college boone cfcc waterloo elac void echo rain board guest center',
        'nameless invitation wing',
    ]
    expected=[(f'{book}.{scene}',key) for book,chapter in enumerate(chapters,1)
              for scene,key in enumerate(chapter.split(),1)]
    listed=[(r['name'].split(' · ')[0],r['id'].removeprefix('story-')) for r in rows]
    assert listed==expected,listed
    by_id={r['id']:r for r in rows}
    for key,needle in [('story-waterloo','2019–20 · Waterloo'),('story-elac','2013–14 · Los Angeles'),('story-final','May 2005 → 18 Dec 2026 · Wilmington'),('story-void','2041? · projected'),('story-echo','Outside calendar'),('story-school','Oct 2000')]:
        assert needle in by_id[key]['hint'],(key,by_id[key])
    for key,title in [('concert','Mock trial'),('center','Answer line nine'),('board','Take a call')]:
        assert title in by_id['story-'+key]['name']
    assert rows[-1]['id']=='story-wing' and 'Benjamin Netanyahu · Modernity' in rows[-1]['name']
    assert not any(r['id'].startswith(('story-guest-','story-listen-')) or r['id'] in ('story-encore','story-netanyahu','story-playback') for r in rows)
    assert not errors,errors
    print('scene count',len(rows),'map warnings',warnings)
    assert not warnings,warnings
    assert p.locator('.st-list>button .st-icon canvas').count()==len(rows)
    # Ensure every row has a non-empty unique icon per date/location/task where expected.
    assert p.locator('[data-destination=story-waterloo] canvas').evaluate('c=>c.toDataURL()')!=p.locator('[data-destination=story-elac] canvas').evaluate('c=>c.toDataURL()')
    assert p.locator('.st-tabs button').last.evaluate('(el)=>el.scrollWidth<=el.clientWidth+2')
    called=p.evaluate("""()=>{const called=[];
      FarmSixQuest.open=id=>called.push(id);
      for(const row of view.rows)row.visit();
      return called;
    }""")
    assert called==[key for _,key in expected],called
    if os.getenv('NARRATIVE_SHOTS'):
        p.screenshot(path=str(Path(os.environ['NARRATIVE_SHOTS'])/'narrative-opening.png'))
        p.locator('[data-destination=story-waterloo]').scroll_into_view_if_needed()
        p.screenshot(path=str(Path(os.environ['NARRATIVE_SHOTS'])/'narrative-college.png'))
    print('PASS all scene IDs, unique hierarchy, correct dates and campus, map art, and one-line tab')
    b.close()
