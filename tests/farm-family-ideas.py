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
    p.fill('#idea-search','ramya')
    assert shelf.locator('article').count()==1
    assert not p.locator('#idea-list .empty').is_visible()
    p.tap('[data-act=family-guide]')
    assert p.locator('#bts-ideas-reader').is_visible() and ev('FarmBtsIdeas.installed()')
    ev('window.handleBack()')
    assert p.locator('[data-act=family-guide]').inner_text()=='Open BTS Ideas'
    assert not p.locator('#bts-ideas-reader').count()
    p.fill('#idea-search','nonexistent')
    assert p.locator('#idea-list .empty').is_visible()
    p.fill('#idea-search','')
    ev('FarmFamilyIdeas.sync()')
    assert 'Music <b>album</b>' in shelf.inner_text()
    assert not shelf.locator('b').count()
    assert ev('shares.every(s=>!s.items)')
    p.select_option('#stage-filter','Paused')
    assert shelf.locator('article').count()==1
    p.select_option('#stage-filter','All')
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
    assert shelf.is_visible()
    ev('FarmFamilyIdeas.sync()')
    assert ev('!shares.at(-1).items')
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
