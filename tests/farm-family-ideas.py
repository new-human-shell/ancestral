"""Check the original Ideas editor, the family shelf and installation from Ramya's card."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p, errors = farm['household'](browser,14,0)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(8000)
    ev=p.evaluate
    ev("""() => {
      window.shares=[];
      FarmJoin.identity=async(op,fields)=>{
        if(op!=='family-ideas') throw Error(op);
        shares.push(fields);
        // The initial background refresh can run before the local shelf renders.
        if(!window.includeRemote)return {items:[]};
        return {items:[{id:'older',title:'Music <b>album</b>',partner:'Susie',description:'From the other phone',stage:'Paused'}]};
      };
    }""")
    p.tap('#farm-telephone')
    p.locator('[data-shortcut=ideas]').first.tap()
    shelf=p.locator('#family-ideas')
    assert shelf.count(), (ev('[FarmLife.role,FarmFamilyKeys.seat(),FarmSpaceTime.allowed(),FarmSixChurch.admin(),FarmFamilyIdeas.allowed()]'),errors)
    assert all(name in shelf.inner_text() for name in ['Jason + Ramya','Jason + Mei','Jason + Mark','Jason + Luna','Optimal','Tabulate','ABC House'])
    assert ev('state.projects.length===0')
    if os.getenv('SHELF_SCREENSHOT'):p.screenshot(path=os.getenv('SHELF_SCREENSHOT'))
    assert shelf.locator('.pair-idea').count()==5
    assert shelf.locator('.pair-idea').first.locator('.idea-name').all_text_contents()==['BTS House','BTS Ideas']
    assert shelf.locator('.idea-name').all_text_contents()==['BTS House','BTS Ideas','Optimal','Tabulate','ABC House','Wobot']
    assert shelf.locator('h3').last.inner_text()=='Jason + GPT'
    assert ev("""async()=>{const imgs=[...document.querySelectorAll('#family-ideas .idea-logo')];
        await Promise.all(imgs.map(i=>i.decode()));
        return imgs.length===6&&imgs.every(i=>i.naturalWidth>=160&&getComputedStyle(i).imageRendering==='auto')}""")
    for app,edition in [('abc-house','abcHouse'),('bts-house','btsHouse')]:
        p.tap(f'[data-idea="{app}"] summary')
        p.tap(f'[data-act="family-house"][data-id="{app}"]')
        p.locator('#abc-house[open]').wait_for()
        assert ev("document.querySelector('#abc-house').dataset.edition")==edition
        ev('window.handleBack()')
        assert not p.locator('#abc-house[open]').count() and shelf.is_visible()
        p.tap(f'[data-idea="{app}"] summary')
    p.fill('#idea-search','ramya')
    assert shelf.locator('article').count()==1
    assert not p.locator('#idea-list .empty').is_visible()
    p.tap('[data-idea=bts-ideas] [data-act=family-download]')
    assert p.locator('[data-choice=gift-android]').is_visible() and not ev('FarmBtsIdeas.installed()')
    p.tap('[data-choice=gift-back]')
    p.tap('[data-act=family-guide]')
    assert p.locator('#bts-ideas-reader').is_visible() and ev('FarmBtsIdeas.installed()')
    ev('window.handleBack()')
    assert p.locator('[data-act=family-guide]').inner_text()=='Open BTS Ideas'
    assert not p.locator('#bts-ideas-reader').count()
    p.fill('#idea-search','nonexistent')
    assert p.locator('#idea-list .empty').is_visible()
    p.fill('#idea-search','')
    ev('window.includeRemote=true;FarmFamilyIdeas.sync()')
    assert 'Music <b>album</b>' in shelf.inner_text()
    assert not shelf.locator('b').count()
    assert ev('shares.every(s=>!s.items)')
    p.select_option('#stage-filter','Paused')
    assert shelf.locator('article').count()==1
    p.select_option('#stage-filter','All')
    # Real projects survive renaming, grouping and reload. Nothing is moved
    # into another record, even when a second idea has the same partner.
    ev("""() => {
       const make=(id,title,other)=>({id,title,members:['self',other],stage:'Building',notes:'My own note',
         description:'Keep my wording',target:'500',tasks:[],resources:[]});
       const projects=[make('a','Super Advanced Kindergarten','luna'),make('b','Sound 2 Sheet Music','mark'),
         make('c','Baby Wraps','mei'),make('d','Sheet music stand','mark'),make('e','BTS Ideas','ramya'),
         make('f','BTS House','ramya'),make('g','Education','susie')];
       projects[0].tasks.push({id:'t',title:'Count turtles',done:false});
       projects[3].stage='Idea';
       state=normalize({...state,projects});
       save();render();
    }""")
    assert ev('state.projects.map(p=>p.title)')==['ABC House','Tabulate','Optimal','Sheet music stand','BTS Ideas','BTS House','Education']
    assert shelf.locator('.idea-logo').count()==6
    assert p.locator('#idea-list [data-act=open-project][data-id=a]').count()==2 # task and linked idea
    assert p.locator('#idea-list .click-card').count()==2
    assert 'On the shelf' in p.inner_text('#idea-list') and 'In progress' in p.inner_text('#idea-list')
    assert 'Count turtles' in p.inner_text('#open-tasks')
    p.fill('#idea-search','Super Advanced Kindergarten')
    assert shelf.locator('.family-idea').count()==1
    assert shelf.locator('.idea-name').inner_text()=='ABC House'
    p.tap('[data-idea=abc-house] [data-act=open-project]')
    assert 'My own note' in p.inner_text('main') and '500' in p.inner_text('main')
    assert p.locator('main .idea-logo').get_attribute('src')=='art/project-abc-house.png'
    p.tap('[data-act=all-ideas]')
    p.tap('#open-tasks [data-task=t]')
    assert ev("JSON.parse(localStorage.family).projects[0].tasks[0].done")
    assert not p.locator('#open-tasks').count()
    ev("""() => {
       const row={id:'x',title:'Orchard',stage:'Idea',description:'Call 212-555-0101 or test@example.com',
         members:['mei','self'],notes:'do not share',tasks:[],target:'123456',resources:['secret']};
       state.projects=[row,{...row,id:'y',members:['self']},{...row,id:'z',members:['ramya','mei']}];
       return FarmFamilyIdeas.sync();
    }""")
    items=ev('shares.at(-1).items')
    assert items==[dict(id='x',title='Orchard',stage='Idea',description='Call [phone] or [email]',partner='Mei')],items
    ev("""() => {
       state.projects=Array.from({length:22},(_,i)=>({...state.projects[0],id:'id-'+i,title:'Project '+i,description:'가'.repeat(400)}));
       shares.length=0;
       return FarmFamilyIdeas.sync();
    }""")
    assert ev('shares.length>1&&shares.every((s,i)=>s.total===shares.length&&s.part===i&&s.batch===shares[0].batch&&new TextEncoder().encode(JSON.stringify(s.items)).length<=5000)')
    ev("state.projects=[]; FarmFamilyKeys.seat=()=> 'ramya'; FarmAdmin.open('projects')")
    assert shelf.is_visible() and p.inner_text('main h1')=='Ideas'
    ev('FarmFamilyIdeas.sync()')
    assert ev('!shares.at(-1).items')
    p.tap('[data-idea=older] summary')
    assert 'From the other phone' in shelf.inner_text()
    ev("FarmTogether.playOnly=()=>true;render()")
    assert not shelf.count()
    ev("FarmTogether.playOnly=()=>false;FarmFamilyKeys.seat=()=> 'luna';render()")
    assert not shelf.count()
    ev("FarmFamilyKeys.seat=()=> 'mei';FarmSpaceTime.allowed=()=>false;render()")
    assert not shelf.count()
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS family ideas, search, install, back, summary privacy, batching and admin visibility')
