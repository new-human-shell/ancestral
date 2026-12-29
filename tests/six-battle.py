"""Offline playthrough. Use real choices and advance only the animation frames."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 14, 15, vacation=True)
    page.context.set_offline(True)
    page.evaluate("""() => {
        if (modal.open) closeModal();
        showModal('Friday at Six', 'six', '<div class="six-game"><canvas width="352" height="216"></canvas><div class="six-controls"></div></div>', () => {});
        const canvas = modal.querySelector('canvas'), controls = modal.querySelector('.six-controls');
        window.launchFight = (encounter, items=false, roster=null) => {
            window.fight?.stop();
            const names = ['jason','ramya','mei','luna','jarrod','gpt','yhwh'];
            const skirmish=encounter>=12;
            const middle=skirmish&&encounter<18;
            const level=skirmish?(middle?1:4):[1,1,2,2,2,3,4,4,5,5,5,4][encounter];
            const weapon=encounter<5||middle?0:encounter===10?2:1;
            const party = (roster || names.slice(0,encounter < 6 || encounter===11 || middle ? 5 : 7)).map((id,i) => ({
                id, level, weapon,
                accessory: items ? ['pick','watch','bell','pin','ribbon','pick'][i] : null
            }));
            window.result = [];window.courtMusic=[];window.clerkLines=[];window.fanfares=0;
            const room=skirmish?(middle?1:3):1+Math.floor(encounter/3);
            window.fight = FarmSixBattle.start({canvas,controls,party,encounter,skirmish,
                victory:skirmish?()=>fanfares++:null,
                background:(d,t)=>FarmSixPlaces.arena(d,room,t,6),
                court:playing=>courtMusic.push(playing),
                clerk:line=>clerkLines.push(line),
                finish:({win})=>result.push(win)});
        };
        launchFight(10);
    }""")
    before = page.evaluate('fight.inspect()')
    page.clock.fast_forward(120000)
    assert before == page.evaluate('fight.inspect()'), 'ATB must pause for a player decision'
    assert len(before['heroes'])==7 and before['heroes'][6]['id']=='yhwh'

    def check_size():
        for width in [280, 320, 390, 540]:
            assert page.evaluate("""w => {
                const panel = modal.querySelector('.sb-panel');
                panel.style.width = w + 'px';
                return panel.scrollWidth <= w && panel.offsetHeight <= 210 &&
                    [...panel.querySelectorAll('.sb-team>div, [data-act-six]')].every(b =>
                        (!b.matches('button') || b.offsetHeight >= 44) && b.scrollWidth <= b.clientWidth);
            }""", width), width
    check_size()
    page.evaluate("fight.input('right');fight.input('ok')")
    assert page.evaluate("fight.inspect().guard && fight.inspect().bond===4")
    page.clock.fast_forward(1400)
    page.evaluate("fight.input('down');fight.input('right');fight.input('ok')")
    assert page.evaluate("fight.inspect().mode==='pair'")
    check_size()
    assert page.evaluate("fight.input('back') && fight.inspect().mode==='main'")
    page.evaluate('launchFight(10,true)')
    equipped = page.evaluate('fight.inspect()')
    assert equipped['heroes'][0]['power'] > before['heroes'][0]['power']
    assert equipped['heroes'][1]['interval'] < before['heroes'][1]['interval']
    assert equipped['heroes'][4]['x'] < min(u['x'] for u in equipped['heroes'] if u['id'] != 'jarrod') - 40
    # The storm comes before the postman. An older save may have the reverse order.
    for companion in ('yhwh','gpt'):
        page.evaluate("id=>launchFight(6,false,['jason','ramya','mei','luna','jarrod',id])",companion)
        group=page.evaluate('fight.inspect().heroes')
        assert group[-1]['id']==companion
        for i,a in enumerate(group):
            assert 18<=a['x']<180 and 88<=a['y']<=185
            for b in group[i+1:]:
                assert abs(a['x']-b['x'])>=36 or abs(a['y']-b['y'])>=60,(a,b)
        check_size()
    # Plant Seed on the fourth initiative slot leaves just two planters.
    page.evaluate('launchFight(11)')
    assert [h['id'] for h in page.evaluate('fight.inspect().heroes')]==['jason','ramya','mei','luna','jarrod']
    for _ in range(3):
        page.evaluate("fight.input('ok')")
        page.clock.fast_forward(1400)
    assert page.evaluate("fight.inspect().move==='Plant Seed'")
    page.clock.fast_forward(1400)
    page.evaluate("modal.querySelector('[data-act-six=guard]').click()")
    assert not any(hero.get('sown') for hero in page.evaluate('fight.inspect().heroes'))

    # A seven-person snack menu is four columns wide instead of three.
    page.evaluate('launchFight(10)')
    for _ in range(3):
        page.evaluate("fight.input('ok')")
        page.clock.fast_forward(1400)
    page.evaluate("for(let n=0;n<4;n++)fight.input('ok')")
    page.clock.fast_forward(1400)
    page.evaluate("modal.querySelector('[data-act-six=snack]').click()")
    assert page.evaluate("fight.inspect().mode==='snack' && modal.querySelectorAll('[data-ally]').length===7")
    check_size()
    page.evaluate("fight.input('down')")
    assert page.evaluate("modal.querySelector('.sb-focus').dataset.ally==='jarrod'")
    page.evaluate('fight.stop()')

    # Drive the controls with a simple strategy using visible attack forecasts.
    # The frame shim lives only for this synchronous evaluation in the fixture.
    results = page.evaluate("""() => {
        const realRAF = window.requestAnimationFrame, realCancel = window.cancelAnimationFrame;
        let frame, clock=performance.now();
        window.requestAnimationFrame = draw => { frame=draw; return 1; };
        window.cancelAnimationFrame = () => { frame=null; };
        const click = (name,value) => {
            const el = modal.querySelector('['+name+'="'+value+'"]');
            if (!el || el.disabled) throw Error('Unavailable '+value+' in '+modal.innerText);
            el.click();
        };
        const tap = value => click('data-act-six',value);
        const hp = u => u.hp/u.max;
        function schools(){
            const spells=['Show Your Work','Name the Year','Mitosis','Detention','Hormones','Puberty',
                'Extra Laps','Group Grade','We Need to Talk','Just Friends','Bad Hair Day','Stood Up',
                'Waitlisted','Long Distance'];
            for(const [i,name] of spells.entries()){
                const n=12+i;
                launchFight(n);
                const start=fight.inspect();
                if(!start.skirmish||!start.next.includes(name)||start.enemies.length!==1)
                    throw Error('Missing tell for '+name);
                tap('hit');frame(clock+=1000);
                tap('hit');frame(clock+=1000);
                const cast=fight.inspect(),team=cast.heroes;
                if(cast.move!==name)throw Error('Unexpected spell '+name);
                if(n===14&&team.filter(u=>u.hp<u.max).length!==2)throw Error('Mitosis needs two targets');
                if(n===16&&team.filter(u=>u.flustered).map(u=>u.id).join()!=='jason,jarrod')
                    throw Error('Hormones missed Jason and Jarrod');
                if(n===17&&!team.every(u=>u.delayed))throw Error('Puberty did not delay the group');
                if(n===20&&cast.bond!==2)throw Error('Ex should drain two Bond');
                for(let j=0;j<24&&!fight.inspect().done;j++){
                    if(!fight.inspect().action)tap('hit');
                    frame(clock+=1000);
                }
                const end=fight.inspect();
                frame(clock+=1200);
                if(!end.done||end.outcome!=='win'||end.turns>8||fanfares!==1)throw Error('Bad finish '+name);
                tap('continue');
            }
            // Brace prevents the whole party from being slowed.
            launchFight(17);
            tap('guard');frame(clock+=1000);tap('hit');frame(clock+=1000);
            if(fight.inspect().heroes.some(h=>h.delayed))throw Error('Shield failed');
            // The friends can cover everyone and clear the awkwardness together.
            launchFight(16);
            for(let i=0;i<4;i++){
                tap('hit');frame(clock+=1000);
                if(fight.inspect().action)frame(clock+=1000);
            }
            if(fight.inspect().actor!=='jarrod')throw Error('Expected Jarrod');
            tap('pair');click('data-ally','jason');
            const bros=fight.inspect();
            if(bros.move!=='Bros'||!bros.guard||bros.heroes.some(h=>h.flustered))throw Error('Bros failed');
            fight.stop();
        }
        function play(n, smart=true, items=false) {
            launchFight(n,items);
            const phases = new Set(), seals = new Set();
            const summons=[], attacks=new Set();
            let moves=0, years=0;
            for (let step=0; step<250; step++) {
                const s=fight.inspect(), boss=s.enemies[0];
                phases.add(boss.phase);
                if(boss.sealed)seals.add(boss.phase);
                if(s.bond<0 || s.bond>6)throw Error('Bond outside bounds');
                if(s.done){
                    tap('continue');
                    if(frame || modal.querySelector('.sb-panel') || result.length!==1) throw Error('Stale battle');
                    return {win:result[0], phases:[...phases], seals:[...seals], years, moves, summons, courtMusic, attacks:[...attacks]};
                }
                if(s.forgery!=null){
                    summons.push(modal.querySelector('.sb-story').textContent);
                    if(s.forgery%2)fight.input('ok');else tap('next');
                    continue;
                }
                if (s.action) {
                    attacks.add(s.move);
                    if(n===11&&modal.innerText.includes('GPT'))throw Error('Postman arrived early');
                    if(n===11 && s.heroes.some(u=>u.sown && !['mei','ramya'].includes(u.id)))
                        throw Error('Unexpected vine target');
                    if(s.court==='vortex'){
                        if(boss.casts!==4)throw Error('Expected Title IX on fourth cast');
                        frame(clock+=1700);
                        const passage=()=>modal.querySelector('.sb-passage').textContent;
                        if(passage()!==FarmSixCourt.page(0))throw Error('No first court page');
                        if(clerkLines.length!==1||clerkLines[0]!==FarmSixCourt.remaining(0))throw Error('Clerk did not begin');
                        tap('pause');frame(clock+=35000);
                        if(fight.inspect().turns!==s.turns||passage()!==FarmSixCourt.page(0)||clerkLines.at(-1)!=='')throw Error('Pause failed');
                        tap('pause');
                        if(clerkLines.at(-1)!==FarmSixCourt.remaining(0))throw Error('Clerk did not resume');
                        let landed;
                        if(items){
                            tap('skip');landed=performance.now();
                        }else{
                            frame(clock+=16000);
                            if(passage()!==FarmSixCourt.page(16))throw Error('Court time drifted');
                            tap('pause');tap('pause');
                            if(clerkLines.at(-1)!==FarmSixCourt.remaining(16))throw Error('Clerk restarted');
                            frame(clock+=14000);landed=clock;
                        }
                        if(fight.inspect().court!=='return')throw Error('Missing return');
                        if(clerkLines.at(-1)!=='')throw Error('Clerk did not stop');
                        frame(landed+750);
                        if(fight.inspect().heroes[0].hp!==1)throw Error('Missing impact');
                        frame(landed+3400);
                        if(fight.inspect().heroes[0].hp!==1+Math.round(s.heroes[0].max*.1)||!modal.innerText.includes('I object!'))throw Error('Missing Contrarian');
                        frame(clock+=5000);
                        continue;
                    }
                    if (s.move==='LAWD' && !modal.innerText.includes('LAWDY, LAWDY!'))throw Error('No warning');
                    if (s.move==='Next Year')years++;
                    frame(clock+=2200);
                    continue;
                }
                moves++;
                if (!smart) { tap('hit'); continue; }
                const live=s.enemies.filter(u=>u.hp>0).sort((a,b)=>hp(a)-hp(b));
                for(let i=0;i<live.length && fight.inspect().target!==live[0].slot;i++)tap('target');
                const order=[...s.heroes].sort((a,b)=>hp(a)-hp(b));
                // Two critical friends after LAWD and Title IX warrant
                // immediate aid even when the rest of the party is healthy.
                const heal=hp(order[2])<.6||hp(order[1])<.25;
                const canHelp=id=>order.some(u=>u.id===id && u.hp>0 && id!==s.actor);
                const pair=id=>{ tap('pair');click('data-ally',id); };
                if (!s.guard && s.next.startsWith('Next') && s.next.includes('→ All')) tap('guard');
                else if (heal && s.bond>=2 && s.actor==='mei') tap('solo');
                else if (heal && s.bond>=3 && canHelp('mei')) pair('mei');
                else if (s.snacks && !order[0].hp){ tap('snack');click('data-ally',order[0].id); }
                else if (s.bond>=3 && canHelp(live.length>1?'luna':'ramya')) pair(live.length>1?'luna':'ramya');
                else if (s.bond>=3 && canHelp('jason')) pair('jason');
                else tap('hit');
            }
            throw Error('No result for encounter '+n);
        }
        function secondWind() {
            // This party directs every hit at the first spool. Red Tape gets
            // to Jarrod, and Ramya can use her signature more than once.
            launchFight(4);
            let uses=0, turns=0;
            for(let i=0;i<150;i++){
                const state=fight.inspect();
                const friend=id=>state.heroes.find(h=>h.id===id);
                if(state.done)break;
                if(state.action){frame(clock+=4000);continue;}
                if(state.actor==='ramya' && !friend('jarrod').hp && state.bond){
                    if(uses && turns!==2)throw Error('Expected two Jarrod turns before relapse');
                    tap('ipa');
                    if(!modal.innerText.includes('Hey!'))throw Error('Jason missed the swipe');
                    frame(performance.now()+1600);
                    if(!modal.innerText.includes('Damn, I’d stopped drinking. This is good.'))throw Error('Missing reply');
                    if(fight.inspect().heroes[4].ipaTurns!==2)throw Error('Missing second wind');
                    if(++uses===2)break;
                    turns=0;
                }else{
                    if(uses && state.actor==='jarrod')turns++;
                    if(uses && state.snacks && friend('ramya').hp<30){
                        tap('snack');click('data-ally','ramya');
                    }else tap('hit');
                }
            }
            fight.stop();
            return uses;
        }
        function garden() {
            const vegetables=s=>s.heroes.filter(u=>u.sown).map(u=>u.id).sort().join(',');
            const health=s=>s.heroes.reduce((n,u)=>n+u.hp,0);
            for(const defend of [false,true]){
                launchFight(11);
                let seen=false,harvest=false;
                for(let step=0;step<35;step++){
                    const s=fight.inspect();
                    if(s.move==='Plant Seed'){
                        if(vegetables(s)!=='mei,ramya')throw Error('Wrong garden');
                        seen=true;
                    }
                    if(s.move==='Harvest'||s.move==='Dry Spell'){
                        if(!seen||s.move!==(defend?'Dry Spell':'Harvest')||vegetables(s))throw Error('Unexpected harvest');
                        harvest=true;break;
                    }
                    if(s.action){frame(clock+=2400);continue;}
                    if(seen&&defend&&vegetables(s)){
                        tap('pair');click('data-ally','jason');
                        if(vegetables(fight.inspect()))throw Error('Double did not uproot vines');
                    }else tap('hit');
                }
                if(!harvest)throw Error('Skipped harvest');
            }
            // Exercise both ways to collect a friendly crop against Modernity.
            for(const double of [false,true]){
                launchFight(10);
                let planted=false,collected=false;
                for(let step=0;step<120;step++){
                    const s=fight.inspect();
                    if(s.done)break;
                    if(s.forgery!=null){tap('next');continue;}
                    if(s.court==='hearing'){tap('skip');continue;}
                    if(s.action){frame(clock+=5100);continue;}
                    if(s.actor==='yhwh'&&!planted){
                        tap('hit');planted=fight.inspect().enemies[0].sown;
                        if(!planted)throw Error('No friendly seed');
                    }else if(planted&&s.bond>=3&&(double?s.actor!=='yhwh':s.actor==='yhwh')){
                        if(double){tap('pair');click('data-ally','yhwh');}else tap('solo');
                        const after=fight.inspect();
                        if(after.enemies[0].sown||after.enemies[0].hp>=s.enemies[0].hp||
                          after.move!==(double?'Bumper Crop':'Harvest')||health(after)<=health(s))
                            throw Error('Crop did not restore the party');
                        collected=true;break;
                    }else if(planted&&!s.guard)tap('guard');
                    else tap('hit');
                }
                if(!collected)throw Error('No YHWH harvest');
            }
            fight.stop();
        }
        try {
            schools();
            garden();
            const loss=play(10,false);
            const wins=Array.from({length:11},(_,n)=>play(n));
            return {loss,wins,cloud:play(11),cloudLoss:play(11,false),cloudGeared:play(11,true,true),geared:play(10,true,true),uses:secondWind()};
        } finally {
            window.requestAnimationFrame=realRAF;
            window.cancelAnimationFrame=realCancel;
        }
    }""")
    assert not results['loss']['win'], results
    assert results['uses']==2, results
    assert not results['cloudLoss']['win']
    for cloud in [results['cloud'],results['cloudGeared']]:
        assert cloud['win'] and {'Plant Seed','April Showers','Thunderhead'} <= set(cloud['attacks']),cloud
        assert 12<=cloud['moves']<=50,cloud
    for encounter, battle in enumerate(results['wins']):
        assert battle['win'], (encounter, battle)
    for final in [results['wins'][-1], results['geared']]:
        assert final['win'] and final['years'] and final['phases'] == [0, 1, 2] and final['seals'] == [1, 2], final
        assert final['courtMusic'] == [True,False], final
        assert len(final['summons']) == 4
        for name, line in zip(['Roopa','Satish','Mark','Susie'],final['summons']):
            assert 'Fake '+name in line, line
    observed=set(results['loss']['attacks']+results['wins'][-1]['attacks'])
    assert {'LAWD','Gaslight','Title IX','Suicidal Ideation','Opiates','Cancel Culture','Next Year','Wrong Group Chat','Masamoon Slash'} <= observed, observed
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS twelve battles, seven allies, real loss, second try, boss phases and cleanup')
