"""Catalog completeness, stability, and search before meeting any NPC."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p = browser.new_page()
    p.context.set_offline(True)
    p.goto(farm['URL'])
    # Before sign-in there is no farm world to inspect, and querying the cast
    # should neither open a new story nor read or write any address book.
    before = p.evaluate("""() => {
        const snapshot=JSON.stringify(localStorage);
        const forbidden=()=>{throw Error('The catalogue tried to access private or live state')};
        FarmCards.privateContacts=FarmGame.inspect=forbidden;
        const rows=FarmCast.roster();
        if(snapshot!==JSON.stringify(localStorage))throw Error('Cast changed saved state');
        return rows.map(({id,name})=>[id,name]);
    }""")
    p.close()
    p, errors = farm['household'](browser, 14, 0)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(9000)
    ev = p.evaluate
    cast = ev("""() => {
        const rows=FarmCast.roster(), ids=new Set(), names=new Set(), keys=new Set();
        for(const r of rows){
            if(!/^[a-z][a-z0-9_-]{0,47}$/.test(r.id)||!r.name||ids.has(r.id)||names.has(r.name))
                throw Error('Invalid or duplicate character '+r.id+' '+r.name);
            ids.add(r.id); names.add(r.name);
            if(r.pet||r.phone||r.email||r.photo||r.id==='solomon'||r.id==='susie-older'||r.name.includes(' & '))
                throw Error('Not an individual character '+r.id);
            for(const key of r.sceneIds){
                if(keys.has(key))throw Error('Ambiguous scene ID '+key);
                keys.add(key);
            }
        }
        for(const id of FarmPeople.facesIds)if(!ids.has(id))throw Error('Missing face '+id);
        for(const key of FarmDayOffData.keys)if(!keys.has('dayoff:'+key))throw Error('Missing street resident '+key);
        for(const key in FarmMidnightNights.cast)if(!keys.has('midnight:'+key))throw Error('Missing night worker '+key);
        for(const p of FarmRiverPeople.list)if(!ids.has('river-'+p.id))throw Error('Missing river resident '+p.name);
        for(const [name] of FarmHillLives.rolls.flat())if(!names.has(name))throw Error('Missing Hill resident '+name);
        for(const city of FarmTowns.all){
            const school=rows.filter(c=>c.id.startsWith('we-'+city.id+'-'));
            if(city.id==='pyongyang'){
                if(school.length)throw Error('Phantom We class in Pyongyang');
                continue;
            }
            if(school.length!==11||!school.every(c=>c.name.includes(city.name)&&c.appearance))
                throw Error('Missing local class '+city.name);
        }
        for(const p of FarmSixBattle.faculty()){
            if(!p.id.endsWith('Parents')&&!rows.some(c=>c.id==='faculty-'+p.id.toLowerCase()))
                throw Error('Missing faculty or boss '+p.id);
        }
        return rows.map(({id,name})=>[id,name]);
    }""")
    assert cast == before, 'Directory changed after the world loaded'
    assert len(cast) > 800
    assert ev("""() => {
        const get=id=>FarmCast.roster().find(c=>c.id===id);
        return get('avery').sceneIds.includes('local:walk:Avery') &&
            get('avery').sceneIds.includes('row:avery') &&
            get('june').sceneIds.includes('walk:June') &&
            get('june').searchTerms.includes('Panera') && !get('june').aliases.includes('Panera') &&
            get('netanyahu').name==='Benjamin Netanyahu' &&
            get('netanyahu').searchTerms.includes('Modernity') && !get('netanyahu').aliases.includes('Modernity') &&
            get('je').searchTerms.includes('Modernity') && !get('je').aliases.includes('Modernity') &&
            get('robert-maxwell').name==='Robert Maxwell' && !get('social-distance') &&
            get('elsa').name==='Elsa' && get('kara').name==='Kara';
    }""")
    p.tap('#farm-telephone')
    p.tap('[data-app=invite]')
    assert not p.locator('.invite-list button').count()
    assert ev("""() => {
      const contacts=FarmInvites.directoryRoster(), invite=FarmInvites.roster();
      return contacts.length>800 && invite.length<contacts.length &&
        invite.every(c=>FarmInvites.knownPerson(c)||c.localPerson);
    }""")
    # Neither an old game card nor a stale assignment puts an NPC in search.
    ev("""()=>{
        FarmLife.set('exchanges',[{key:'conductor',name:'Conductor'},{key:'old-shop',name:'Old vendor'}]);
        FarmTogether.transport=async()=>({code:200,body:{assignments:[
          {role:'p123456789abc',name:'Conductor',castId:'conductor',requests:[]},
          {role:'p123456789abd',name:'Real Friend',requests:[]}
        ]}});
        FarmInvites.picker();
    }""")
    for query in ('A bookseller','A grandfather','A mover','Modernity','Conductor','Old vendor',
                  'Mathematics','Yahweh','GPT','Panera','Abigail · Charlotte'):
        p.fill('#invite-name',query)
        assert not p.locator('.invite-list button').count(), (query,p.inner_text('#modal')[:500])
    for query, label in [('Drobot','Jarrod Drobot'),('梅玫','Mei'),('Real Friend','Real Friend'),
                         ('Kottapalli','Ramya'),('Leda Cosmides','Leda')]:
        p.fill('#invite-name',query)
        assert p.locator(f'.invite-list [aria-label="Invite {label}"]').count() == 1, (query,p.inner_text('#modal')[:500])
    assert not errors, errors
    print(f'PASS {len(cast)} named cast members kept separate from personal invite search')


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(b)
        b.close()
