"""Compare invitation images with the real actors and saved calling cards."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 22, 6, day=28)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    p.clock.resume()
    ev = p.evaluate

    def capture(label):
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/('invite-'+label+'.png'))

    def picker():
        ev('FarmInvites.picker({linked:true,owner:true,invites:[]})')

    def button(name):
        return p.get_by_role('button', name='Invite '+name, exact=True)

    def image(selector):
        return p.locator(selector+' img').first.get_attribute('src')

    def inspect(name, expected, sex):
        picker()
        assert button(name).locator('img').get_attribute('src') == expected, name
        button(name).tap()
        assert image('.porch-pair') == expected, name
        p.tap('summary')
        p.tap('[data-choice=invite-profile]')
        assert image('.trust-identity') == expected, name
        assert p.input_value('[name=sex]') == sex, name
        assert p.input_value('[name=display]') == name, name
        assert not errors, errors

    ev("""() => {
        window.toPicture = p => AvatarMaker.image(appearanceFor(p), 'portrait', avatarNum(p.avatar), currentAge(p));
        window.actual = () => {
          const t = {...FarmDay.time(), minutes:720};
          return [...FarmFamilyHistory.people('beijing-home', t),
                  ...FarmFamilyHistory.people('hyderabad-home', t),
                  ...['neighbor-nash','neighbor-scott','neighbor-gage','grandma'].flatMap(place=>FarmElsewhere.locals(place,t))]
            .filter(p=>!p.pet&&!p.sideRide)
            .filter(p=>FarmKin.roster().some(c=>c.name===p.name))
            .map(p=>[p.name,toPicture(p),p.sex]);
        };
    }""")
    people = ev('actual()')
    assert {'梅松林','钟立民','Roopa','Satish','Nash','Taylor','Baby Hayes','Grandma','Scott','Sheila'} <= {v[0] for v in people}
    picker()
    p.set_viewport_size({'width':354,'height':768})
    for name, label in [('钟立民','parents'),('Satish','neighbors')]:
        button(name).scroll_into_view_if_needed()
        capture(label)
    for name, expected, sex in people:
        inspect(name, expected, sex)
    assert len({src for _,src,_ in people}) == len(people)

    # Old cards and paired devices should agree with the new faces. Only replace
    # original features, never a custom beard, complexion or shirt.
    assert ev("""() => {
        const old={Nash:{skin:'#d69773',faceShape:3,eyes:'#573d2d',eyeShape:10,noseShape:4,
                         brows:3,hair:27,hairColor:'#352821',facial:4},
                   Roopa:{skin:'#bd7956'},Satish:{skin:'#af6946'}};
        const actors=[...FarmFamilyHistory.people('hyderabad-home',{...FarmDay.time(),minutes:720}),
                      ...FarmElsewhere.locals('neighbor-nash',FarmDay.time())];
        return Object.entries(old).every(([name,features])=>{
          const {appearance:a,sex}=actors.find(p=>p.name===name);
          const card={name,sex,key:name.toLowerCase(),appearance:{...a,...features,shirtColor:'#fa3322'}};
          FarmLife.set('exchanges',[card]);
          const key='p123456789abc';
          FarmJoin.portraits({[key]:card});
          const copies=[FarmJoin.actor(key),FarmCards.identities()[0],person(card,'sample')];
          const customized={...card.appearance,skin:'#cd8775',facial:7};
          return copies.every(p=>p.appearance.shirtColor==='#fa3322' &&
                   Object.keys(features).every(k=>p.appearance[k]===a[k])) &&
                 FarmFamilyHistory.refreshLook(name,customized)===customized;
        });
    }""")

    # Preserve saved customizations and the actual resident at a player-built house.
    ev("""() => {
        const mei=getPerson('mei');
        mei.appearance={...mei.appearance,hair:1,shirtColor:'#ff2300',glasses:9};
        FarmLife.set('kinBook',[{id:'kin-abc',name:'Rowan',created:true,sex:'Male'}]);
        window.legacyPhoto=toPicture(FarmCEPPeople.actor('john',2016));
        FarmLife.set('exchanges',[{name:'John',key:'john',face:legacyPhoto,year:2016}]);
        save();
    }""")
    inspect('Mei',ev("toPicture(getPerson('mei'))"),'Female')
    inspect('Rowan',ev('toPicture(FarmKin.customHouses([])[0].residents[0])'),'Male')
    picker()
    legacy = ev('legacyPhoto')
    assert button('John').locator('img').get_attribute('src') == legacy
    button('John').tap()
    assert image('.porch-pair') == legacy
    p.tap('summary')
    p.tap('[data-choice=invite-profile]')
    assert image('.trust-identity') == legacy
    ev("FarmCards.exchange(FarmCEPPeople.actor('sangin',2016),'cep-room',FarmDay.time())")
    p.tap('[data-choice=exchange]')
    inspect('Sangin',ev("toPicture(FarmCEPPeople.actor('sangin',2016))"),'Male')
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS picker, details and Keys match family, neighbors, saved edits and game cards')
