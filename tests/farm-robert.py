"""Robert's office handoff, Faces directions and automatic device suggestions."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright
from space_access import linked

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 8, 59)
    linked(p)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate
    # Keep the extra row above Robert's brows, including at the peak of a step.
    assert ev("""()=>{
        const look=FarmRobert.actor(FarmDay.time()).appearance;
        const usual={...look,highCrown:false};
        const pixels=c=>new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer);
        // Each side gains one pixel on four rows. Keep the crown height and the entire face.
        const head=AvatarMaker.worldSprite(look),w=head.width,rounded=pixels(head);
        const original=pixels(AvatarMaker.worldSprite({...look,roundedCrown:false}));
        if(!rounded.every((p,i)=>p===original[i] || (i>=8*w && i<12*w && p!==0)))return false;
        for(let y=8;y<12;y++){
            const row=original.subarray(y*w,(y+1)*w);
            const left=row.findIndex(Boolean)-1,right=row.findLastIndex(Boolean)+1;
            const added=rounded.subarray(y*w,(y+1)*w).filter((p,x)=>p&&!row[x]);
            if(added.length!==2 || !rounded[y*w+left] || !rounded[y*w+right])return false;
        }
        function taller(a,b,extra,from){
            const raised=pixels(a),base=pixels(b),top=data=>Math.floor(data.findIndex(p=>p>>>24)/a.width);
            return top(raised)===top(base)-extra &&
                raised.every((p,i)=>i<from*a.width || p===base[i]);
        }
        const actor=FarmSprites.create(look),base=FarmSprites.create(usual);
        return taller(head,AvatarMaker.worldSprite(usual),2,19) &&
          ['up','down','left','right'].every(face=>[0,1,2,3,4].every(step=>
            taller(actor.frame(face,step),base.frame(face,step),1,5)));
    }""")
    home, west, north = 'carlsbad-home', 'la-jolla-aventine', 'la-jolla-aicadium'
    schedule = ev("""rooms=>[0,1,2,3,4,5,6].map(dayOfWeek=>[539,540,1019,1020].map(minutes=>{
        const time={...FarmDay.time(),day:13+dayOfWeek,dayOfWeek,minutes};
        return rooms.filter(id=>FarmElsewhere.locals(id,time).some(a=>a.cardKey==='robert-young'));
    }))""", [home, west, north])
    assert schedule == [[[home], [room], [room], [home]] for room in
                        [home, north, west, north, west, north, home]], schedule
    ev("FarmGame.visitPlace('carlsbad-home')")
    p.clock.run_for(200)
    assert 'past:robert-young' in farm['actors'](p)
    farm['preview'](p, 540)
    assert 'past:robert-young' not in farm['actors'](p)
    ev("FarmFaces.open('robert-young')")
    assert p.locator('.faces-position').count() == 8
    p.tap('[data-visit-to=robert-young]')
    p.clock.run_for(150)
    assert ev('!modal.open && !FarmSixChurch.form()')
    assert farm['data'](p)['area'] == north
    assert 'past:robert-young' in farm['actors'](p)
    farm['preview'](p, 1020)
    assert 'past:robert-young' not in farm['actors'](p)
    ev("FarmFaces.open()")
    assert ev("FarmFaces.pages()[0].slice(-4)") == ['robert-young','jason-2017','gpt','yhwh']
    ev("""()=>{window.requestLog=[];window.AncestralNative.inviteContacts=(...args)=>requestLog.push(args)}""")
    p.fill('.faces-search input', 'Robert Young')
    p.tap('[data-person=robert-young]')
    assert not p.locator('[data-import-card]').count()
    assert 'Bobby' not in p.inner_text('#modal')
    assert ev('requestLog[0].slice(1)') == ['phone','Robert Young','search']
    phone = '+12025550117'
    ev("""n=>FarmInvites.contactResults(requestLog.at(-1)[0],[
        {name:'Robert Young Jr',value:'+12025550111'},{name:'Robert Young',value:n}],'ok')""", phone)
    assert phone in p.inner_text('#modal')
    assert not ev("FarmCards.privateContacts().length")
    assert 'LinkedIn profile' not in p.text_content('#modal')
    assert not p.locator('.faces-intro :is(details,summary,img)').count()
    p.tap('.game-return')
    assert p.input_value('.faces-search input') == 'Robert Young'
    p.tap('[data-person=robert-young]')
    ev("""n=>FarmInvites.contactResults(requestLog.at(-1)[0],[
        {name:'Robert Young',value:'+12025550111'},{name:'Robert Young',value:n}],'limited')""", phone)
    assert phone not in p.inner_text('#modal') and 'In your contacts' not in p.inner_text('#modal')
    assert phone not in ev("JSON.stringify([FarmLife.copy(),FarmCards.identities(),state,localStorage])")
    p.tap('.game-return')
    p.tap('[data-person=robert-young]')
    ev("FarmLife.profile.story=true; FarmFaces.open('robert-young')")
    ev("n=>FarmInvites.contactResults(requestLog.at(-1)[0],[{name:'Robert Young',value:n}],'ok')", phone)
    assert phone not in p.inner_text('#modal')
    assert ev('requestLog.length') == 3
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Robert, office hours, directions, built-in profile and isolation')
