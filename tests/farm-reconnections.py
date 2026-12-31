"""Journal uses character IDs, separates players from their avatars, stays private."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name("farm-day.py")))

def run(browser):
    p,errors=farm['household'](browser,12,30)
    p.set_default_timeout(4000)
    p.set_default_navigation_timeout(60000)
    p.context.set_offline(True)
    ev=p.evaluate
    def entries():return ev("FarmReconnections.entries()")
    def close():farm['click'](p,'#modal .close')
    ev("""()=>{
        FarmLife.event("cup","Found a cup.");
        FarmReconnections.meet({person:{id:"unrelated",name:"Bagel"}});
        FarmReconnections.meet({person:{id:"past:we-austin-3",name:"Mei"}});
        FarmReconnections.meet({person:{id:"story:mei",name:"Mei"},asleep:true});
    }""")
    assert not entries(), entries()
    ev("""()=>{
        FarmDay.previewMoment(Date.parse('2016-04-12T12:30Z')/60000);
        FarmLife.open('iv-houses');
    }""")
    p.clock.run_for(170)
    farm['walk'](p,'person','iv:bagel','modal',25000)
    assert entries()[0]['caption']=='Jason talked to a memory of Bagel.',entries()
    close()
    ev("FarmDay.localTime()")
    p.clock.run_for(150)
    ev("""()=>{
        const talk=k=>FarmReconnections.meet({person:FarmRow.person(k)});
        talk('avery');talk('avery');talk('sakura');
        FarmCards.book('potential');
    }""")
    assert len(entries())==3, entries()
    assert entries()[0]['kind']=='avatar'
    # Meeting a character does not create an address-book association.
    assert not p.locator('[data-choice=invite-known-bagel], [data-choice=invite-known-avery]').count()
    assert not p.locator('.directory-batch').is_visible()
    p.tap('[data-shelf=game]')
    assert p.locator('[data-choice=card-avery]').count()==1
    p.tap('[data-choice=card-bagel]')
    assert p.locator('[data-choice=message]').count()==1
    close()
    ev("""()=>{
        FarmTogether.members=()=>['ramya','mei'];
        FarmTogether.peerRole=()=>'ramya';
        FarmReconnections.live('mei');
        FarmReconnections.letters('jason','ramya',[{kind:'ring',who:'ramya',at:Date.now()}]);
        FarmReconnections.letters('jason','mei',[{kind:'note',who:'ramya',to:'jason',at:Date.now()}]);
        FarmReconnections.meet({person:{name:'Mei',id:'story:mei'},role:'mei'});
    }""")
    assert all(x['kind']!='player' for x in entries()),entries()
    assert any('Mei’s avatar' in x['caption'] for x in entries())
    ev("""()=>{
        FarmReconnections.live('ramya');
        FarmReconnections.letters('jason','mei',[{kind:'note',who:'mei',to:'jason',at:Date.now(),line:'PRIVATE BODY'}]);
    }""")
    assert any(x['caption']=='Mei wrote to Jason.' for x in entries())
    assert any(x['caption']=='Jason met Ramya in Ancestral.' for x in entries())
    p.clock.run_for(100)
    ev("""()=>{
      FarmReconnections.letters('jason','mei',[{kind:'wave',who:'jason',to:'mei',at:Date.now()},
        {kind:'note',who:'mei',to:'jason',at:Date.now()}]);
      FarmKit.open('journal');
    }""")
    assert entries()[0]['caption']=='Jason reconnected with Mei.',entries()
    assert 'cup' not in p.locator('#kit-panel').inner_text()
    assert ev("""!JSON.stringify(FarmLife.copy()).includes('private-connections') &&
        !localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.private-connections.v1').includes('PRIVATE BODY')""")
    for w,h in [(320,568),(740,340),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        p.clock.run_for(150)
        assert ev("document.querySelector('#kit-panel').scrollWidth<=document.querySelector('#kit-panel').clientWidth+1")
        if os.getenv('MILE_SHOTS'):p.screenshot(path=os.environ['MILE_SHOTS']+'/reunion-'+str(w)+'.png')
    p.tap('[data-kit-action=switch-journal]')
    assert 'Found a cup' in p.locator('#kit-panel').inner_text()
    close()
    ev("""()=>{
      const key=FarmLife.keyFor(FarmLife.profile);
      localStorage.setItem(key+'.private-cards',JSON.stringify([['local:382',{name:'Sam',email:'sam@example.org'}]]));
      FarmReconnections.meet({person:{name:'Sam',id:'382'}});
      FarmReconnections.meet({person:{name:'Sam',id:'383'}});
    }""")
    assert sum('Sam' in x['caption'] for x in entries())==1,entries()
    p.reload();p.clock.run_for(230)
    assert any('memory of Bagel' in x['caption'] for x in entries())
    ev("FarmLife.start({profile:{name:'Mei',id:'mei'},visiting:false})")
    assert not entries()
    ev("FarmLife.start({profile:{name:'Jason',id:'jason'},visiting:true})")
    assert not entries()
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS private journal, past Bagel, present avatars, real players, same-name contacts, reload and archive')
