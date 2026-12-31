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
        window.launchFight = (encounter, items=false, roster=null, detourLevel=5, round=0, extraSnack=false) => {
            window.fight?.stop();
            const names = ['jason','ramya','mei','luna','jarrod','gpt','yhwh'];
            const patrol=encounter>=44,squad=encounter>=26&&!patrol,detour=encounter>=38&&squad;
            const chapter=detour?3:squad?1+Math.floor((encounter-26)/3):0;
            const skirmish=encounter>=12&&!squad;
            const middle=skirmish&&(encounter<18||patrol&&encounter<=46);
            const level=detour||encounter===11&&roster?detourLevel:squad?[0,1,3,4,5][chapter]:skirmish?(middle?1:4):[1,1,2,2,2,3,4,4,5,5,5,4][encounter];
            const weapon=squad?Number(chapter>=3):encounter<5||middle?0:encounter===10?2:1;
            const party = (roster || names.slice(0,encounter < 6 || encounter===11 || middle || (squad&&chapter<3) ? 5 : 7)).map((id,i) => ({
                id, level, weapon,
                accessory: items ? ['pick','watch','bell','pin','ribbon','pick'][i] : null
            }));
            window.result = [];window.lastPhase=0;window.fanfares=0;
            const room=squad?chapter:skirmish?(middle?1:3):1+Math.floor(encounter/3);
            window.fight = FarmSixBattle.start({canvas,controls,party,encounter,skirmish,round,extraSnack,
                victory:skirmish?()=>fanfares++:null,
                background:encounter===11?FarmSixStorm.arena:(d,t)=>FarmSixPlaces.arena(d,room,t,6),
                finalPhase:()=>lastPhase++,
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
    def gauges():
        return page.evaluate("""()=>Array.from(modal.querySelectorAll('[data-atb]'),bar=>{
            const at=Number(bar.getAttribute('aria-valuenow'));
            if(bar.firstChild.style.width!==at+'%')throw Error('Bar does not match its value');
            return at;
        })""")
    def preview():
        return page.evaluate("Array.from(modal.querySelectorAll('.sb-team>div'),c=>+c.dataset.incoming)")
    assert preview() == [15]*7  # Rain Check
    initial = gauges()
    assert len(initial)==7 and initial[0]==100>initial[1]>initial[2]
    page.evaluate("fight.input('right');fight.input('ok')")
    assert page.evaluate("fight.inspect().guard && fight.inspect().bond===4")
    page.clock.run_for(470)
    charging = gauges()
    assert 0 < charging[0] < 100 and initial[1] < charging[1] < 100
    page.clock.fast_forward(930)
    assert gauges()[1] == 100
    assert preview() == [6]*7  # Brace
    page.evaluate("fight.input('down');fight.input('right');fight.input('ok')")
    assert page.evaluate("fight.inspect().mode==='pair'")
    check_size()
    assert page.evaluate("fight.input('back') && fight.inspect().mode==='main'")
    page.evaluate('launchFight(10,true)')
    equipped = page.evaluate('fight.inspect()')
    assert preview() == [15,15,15,12,15,15,15]  # Pin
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
    # Input remains in world coordinates after a tall phone opens up the sky.
    page.evaluate("""() => {
        const c=modal.querySelector('canvas'),d=c.getContext('2d');
        c.height=528;d.setTransform(1,0,0,1,0,156);
        for(const t of [2.6,4.2,5,6.4,8.4]){
            FarmSixStorm.entrance(d,t);
            if(!d.getImageData(170,8,1,1).data[3]||!d.getImageData(170,509,1,1).data[3])
                throw Error('Unfilled portrait arena at '+t);
        }
        launchFight(11);
        const s=fight.inspect();
        if(s.enemies[0].y>=s.heroes[0].y||s.heroes[0].y<=100)throw Error('Compressed portrait arrangement');
        launchFight(27);
        const rect=c.getBoundingClientRect(),target=fight.inspect().enemies[2];
        c.dispatchEvent(new MouseEvent('click',{
            clientX:rect.left+rect.width*target.x/c.width,
            clientY:rect.top+rect.height*(target.y-12+156)/c.height
        }));
        if(fight.inspect().target!==2)throw Error('Cannot aim on tall phone');
        c.height=216;
    }""")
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
    assert page.evaluate("""()=>fight.inspect().heroes.every(h=>
      modal.querySelector('[data-ally="'+h.id+'"] .sb-tip').textContent===h.hp+' → '+h.max)""")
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
            // Patrols, solo encounters and every supporting member of a
            // faculty squad must use an adult walking sheet. Keep roster
            // slots stable so existing saves can still fill both pages.
            const duties=['Library Teacher','Gym Teacher','Campus Officer','Music Teacher','Theater Teacher',
                'Vice Principal','Truant Officer','Admissions Clerk','Registrar','Last Call','Modernity','YHWH'];
            for(const [i,job] of duties.entries())
                if(FarmSixBattle.name(i)!==job)throw Error('Wrong patrol '+i);
            for(const map of [1,2,3]){
                const ids=FarmSixBattle.staff(map);
                const expected=map===3?[18,19,20,21,22,23,24,25,47,48,49,50,51]:[12,13,14,15,16,17,44,45,46];
                if(ids.join()!==expected.join())
                    throw Error('Staff slots changed at '+map);
            }
            const staff=/^(?:[A-Za-z ]+ Teacher|(?:Campus|Truant|Dispatch|Attendance) Officer|(?:School|Campus) Police|(?:Admissions|Office|Attendance|Records|Switchboard|Enrollment) Clerk|Bursar|Registrar|Vice Principal|School Secretary|(?:Admissions )?Dean|District (?:Supervisor|Auditor))$/;
            for(let n=0;n<44;n++){
                launchFight(n);
                const team=fight.inspect().enemies;
                if(new Set(team.map(u=>u.name)).size!==team.length)throw Error('Duplicate staff in '+n);
                for(const u of team){
                    if(!u.slot&&((n===10&&u.id==='boss')||(n===11&&u.id==='cloud')))continue;
                    if(!(u.age>=18)||!staff.test(u.name))
                        throw Error('Non-staff opponent '+u.name+' in battle '+n);
                }
            }
            // Keep the phone extension staff on the old save slots, with
            // their original health, damage and initiative.
            for(const [n,expected] of [
                [9,[[1080,29,52],[408,20,51]]],
                [10,[[2330,27,39],[398,22,80]]],
                [35,[[643,26,80],[523,24,80],[237,19,85]]],
                [36,[[622,26,56],[481,23,52],[298,20,73]]],
                [37,[[722,27,52],[518,24,56],[333,22,80]]]
            ]){
                launchFight(n);
                const actual=fight.inspect().enemies.map(u=>[u.hp,u.power,u.interval]);
                if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('Changed phone fight '+n);
            }
            const spells=['Show Your Work','Name the Year','Mitosis','Detention','Read Aloud','Late Slip',
                'Extra Laps','Group Grade','Office Referral','Debate','Flashbulb','Check ID',
                'Waitlisted','Call Home'];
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
                    throw Error('Read Aloud missed Jason and Jarrod');
                if(n===17&&!team.every(u=>u.delayed))throw Error('Late Slip did not delay the group');
                if(n===20&&cast.bond!==2)throw Error('Office Referral should drain two Bond');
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
        function patrols(){
            // Use real controls all the way through the wind-up and impact.
            // The same fight can start on a later spell after a patrol win.
            const spells=[
              ['Shield Bash','Longsword'],['Charge','Lance'],['Heavy Lance','Full Plate'],
              ['Summon Thor','Summon Odin','Summon Loki','Axe Throw'],
              ['Get it out of the air.','PVC Pipe','Boxford Holly','Liriope','Pyracantha'],
              ['Egyptian Accent','Fumer','Blessé'],['Blessé','Fumer','Geler','Dormir'],
              ['Senior Project','Rough Draft']
            ];
            const life=[];
            const now=performance.now;
            performance.now=()=>clock;
            for(const [i,list] of spells.entries()){
                for(let cast=0;cast<(i>=3&&i<=6?list.length:1);cast++){
                    launchFight(i+44,false,['jason','ramya','mei','luna','jarrod','gpt'],4,cast);
                    const start=fight.inspect(),foe=start.enemies[0],move=list[cast];
                    if(!cast)life.push(foe.hp);
                    tap('hit');
                    const strike=fight.inspect();
                    if(i===2&&(!foe.armor||foe.hp-strike.enemies[0].hp>8||foe.power<17))
                        throw Error('Missing plate defense or lance strength');
                    frame(clock+=1200);
                    tap('hit');frame(clock+=1200);
                    const hurt=fight.inspect(),victims=hurt.heroes.filter(h=>h.hp<h.max);
                    if(hurt.move!==move||!victims.length)throw Error('Missing spell '+move);
                    if(move==='Egyptian Accent'&&!modal.innerText.includes('Oh God, what am I learning?'))throw Error(move);
                    if(move==='Fumer'&&hurt.smoke!==3)throw Error('No smoke');
                    if(move==='Senior Project'&&(victims.length!==6||victims[0].max-victims[0].hp<50))throw Error(move);
                    if(move==='Get it out of the air.'&&victims.length!==6)throw Error('Missing vacuum damage');
                    for(let j=0;j<72&&!fight.inspect().done;j++){
                        if(!fight.inspect().action)tap('hit');
                        frame(clock+=350);
                        if(move==='Get it out of the air.'&&j===5&&!modal.innerText.includes('All the air gets sucked out of the room.'))
                            throw Error('Vacuum needs a caption');
                    }
                    const end=fight.inspect();
                    if(!end.done||end.outcome!=='win'||fanfares!==1)throw Error('Cannot clear '+move);
                    tap('continue');
                }
            }
            performance.now=now;
            if(life[5]>=life[6])throw Error('Miss Rawls should be easier');
            // The Hoggard portal leaves an empty place in the group.
            launchFight(9,false,['jason','ramya','mei','luna','gpt','yhwh']);
            const friends=fight.inspect().heroes;
            for(const u of friends)if(friends.some(v=>u!==v&&Math.abs(u.x-v.x)<36&&Math.abs(u.y-v.y)<60))
                throw Error('Overlapping friends after separation');
            fight.stop();
        }
        function classmates(){
            const everyone=['jason','ramya','mei','luna','jarrod','gpt','judy','mandi'];
            const now=performance.now;
            performance.now=()=>clock;
            for(const [action,name] of Object.entries({paint:'Art',cut:'Cut',requiem:'Requiem',love:'I love you, I love you'})){
                launchFight(50,false,everyone);
                const team=fight.inspect().heroes;
                if(team.length!==8||team.some(u=>team.some(v=>u!==v&&Math.abs(u.x-v.x)<36&&Math.abs(u.y-v.y)<60)))
                    throw Error('Guests overlap');
                tap('guard');frame(clock+=1500);
                tap('hit');frame(clock+=1500);
                frame(clock+=1700);
                if(fight.inspect().actor!=='judy')throw Error('Missing Judy');
                tap('solo');
                if(fight.inspect().move!=='Dreidel')throw Error('Missing Dreidel');
                frame(clock+=430);frame(clock+=1300);
                tap('arts');
                if(fight.inspect().mode!=='arts')throw Error('Missing art menu');
                const panel=modal.querySelector('.sb-panel');
                for(const w of [280,320,390]){
                    panel.style.width=w+'px';
                    if(panel.offsetHeight>210||[...panel.querySelectorAll('button,.sb-team>div')].some(b=>b.scrollWidth>b.clientWidth))
                        throw Error('Cramped guest menu at '+w);
                }
                fight.input('back');
                if(fight.inspect().mode!=='main')throw Error('Arts menu stuck');
                if(fight.inspect().bond<3)throw Error('No Bond');
                tap('arts');tap(action);
                if(fight.inspect().move!==name)throw Error('Missing '+name);
                frame(clock+=540);frame(clock+=360);frame(clock+=1500);
                fight.stop();
            }
            performance.now=now;
        }
        function college(){
            const now=performance.now;
            performance.now=()=>clock;
            // Any of the four solo travellers can reach the next scene,
            // even with no lunch, no healing, and no Double partner.
            for(const id of ['jason','ramya','mei','jarrod']){
                for(const n of [...Array.from({length:14},(_,i)=>i+12),52]){
                    launchFight(n,false,[id],4,0,3);
                    if(fight.inspect().snacks!==5)throw Error('Lost packed lunches');
                    let touched=false;
                    for(let j=0;j<50&&!fight.inspect().done;j++){
                        const s=fight.inspect();
                        if(!s.action)tap('hit');
                        else if(s.move==='Needle'&&s.heroes[0].illness)touched=true;
                        frame(clock+=500);
                    }
                    const s=fight.inspect();
                    if(s.outcome!=='win'||s.heroes[0].illness||n===52&&!touched)
                        throw Error('Campus solo failed for '+id+' in '+n);
                    fight.stop();
                }
            }
            for(const [i,id] of ['mei','luna'].entries()){
                launchFight(52,false,['jason','ramya',id],4,i);
                tap('hit');frame(clock+=1200);tap('hit');frame(clock+=1200);
                if(!fight.inspect().heroes.some(u=>u.illness===(i?'HIV':'Hepatitis B')))throw Error('No status');
                frame(clock+=550);frame(clock+=1300);tap('solo');
                if(fight.inspect().heroes.some(u=>u.illness)||fight.inspect().move!=='White Magic')
                    throw Error('No white magic for '+id);
                frame(clock+=1700);
                for(let j=0;j<3&&fight.inspect().action;j++)frame(clock+=2100);
                fight.input('back');
                if(!result.length||result[0]||fight.inspect().heroes.some(u=>u.illness))throw Error('Cannot run from Change');
            }
            performance.now=now;
        }
        function detour(){
            // Allow each opening combination to land without a shield.
            for(const [i,[title,move,count]] of [
                ['Mixed Doubles','Passing Shot',2],['Rain Delay','Lightning Rule',7],
                ['Flood Watch','High Water',7],['Under Glass','Hay Fever',2],
                ['Office Hours','On Speaker',7],['District Appeal','Final Ruling',7]
            ].entries()){
                const n=38+i;
                launchFight(n);
                const first=fight.inspect();
                if(FarmSixBattle.name(n)!==title||!first.next.includes('★ '+move)||first.heroes.length!==7)
                    throw Error('Wrong opening for '+title);
                for(let j=0;j<7&&!fight.inspect().action;j++){
                    tap('hit');frame(clock+=1000);
                }
                const s=fight.inspect(),hit=s.heroes.filter(u=>u.hp<u.max);
                if(s.move!==move||hit.length!==count)throw Error('Wrong targets for '+move);
                if(n===38&&hit.map(u=>u.id).join()!=='jason,jarrod')throw Error('Bad doubles partners');
                if(n===39&&s.bond!==4)throw Error('Expected two lost Bond');
                if(n===40&&!hit.every(u=>u.delayed))throw Error('Missing flood delay');
                if((n===41||n===42)&&!hit.every(u=>u.flustered))throw Error('Missing fluster effect');
                if(n===43&&!hit.every(u=>u.max-u.hp>=35))throw Error('Weak final ruling');
            }
            fight.stop();
        }
        function play(n, smart=true, items=false, level=5, roster=null) {
            launchFight(n,items,roster,level);
            const phases = new Set(), seals = new Set();
            const calls=[], attacks=new Set();
            if(n>=26){
                const first=fight.inspect();
                if(!first.next.includes('★')||first.enemies.length<2||first.skirmish)throw Error('No combination '+n);
            }
            let moves=0, years=0, reflected=0;
            for (let step=0; step<250; step++) {
                const s=fight.inspect(), boss=s.enemies[0];
                phases.add(boss.phase);
                if(boss.sealed)seals.add(boss.phase);
                if(s.bond<0 || s.bond>6)throw Error('Bond outside bounds');
                if(s.done){
                    tap('continue');
                    if(frame || modal.querySelector('.sb-panel') || result.length!==1) throw Error('Stale battle');
                    return {win:result[0], phases:[...phases], seals:[...seals], years, moves, calls, lastPhase, reflected, attacks:[...attacks]};
                }
                if (s.action) {
                    attacks.add(s.move);
                    if(['J-Date','Arranged Marriage','Birthright'].includes(s.move)){
                        const role=s.move==='Birthright'?'chosen':'date',id=s.move==='Arranged Marriage'?'ramya':'judy';
                        const friend=s.heroes.find(u=>u.id===id);
                        if(role==='date'?!friend.held:!friend.chosen)throw Error('Missing '+s.move+' effect');
                        if(!s.enemies.some(u=>u.role===role&&u.child===id&&u.hp))throw Error('No summoned '+role);
                    }
                    if(s.move==='Black Wind'&&boss.exposed)reflected++;
                    if(n===11&&!roster&&modal.innerText.includes('GPT'))throw Error('Postman arrived early');
                    if(n===11 && s.heroes.some(u=>u.sown && !['mei','ramya'].includes(u.id)))
                        throw Error('Unexpected vine target');
                    if(s.court==='vortex'){
                        if(boss.casts!==4)throw Error('Expected stolen call on fourth cast');
                        frame(clock+=1100);
                        const waiting=fight.inspect();
                        if(waiting.court!=='phone'||!modal.innerText.includes('5:59 PM')||
                            !modal.innerText.includes('Jarrod is calling'))throw Error('Missing phone');
                        if(fight.input('back'))throw Error('Phone blocked the leave confirmation');
                        frame(clock+=35000);
                        if(JSON.stringify(waiting)!==JSON.stringify(fight.inspect()))throw Error('Phone timed out');
                        const choice=items?'voicemail':'answer';
                        calls.push(choice);
                        if(items){fight.input('right');fight.input('ok');}
                        else tap(choice);
                        const result=fight.inspect();
                        if(result.court!=='return'||result.bond!==(items?Math.max(0,s.bond-1):Math.min(6,s.bond+2)))
                            throw Error('Wrong call result');
                        const hp=state=>state.heroes.reduce((n,u)=>n+u.hp,0);
                        if(items?hp(result)!==hp(s):hp(result)<=hp(s))throw Error('Wrong heal');
                        frame(clock+=2000);
                        if(fight.inspect().court)throw Error('Did not resume');
                        continue;
                    }
                    if (s.move==='Lost Time' && !modal.innerText.match(/94%|slowed the clock/))throw Error('No warning');
                    if (s.move==='Next Year')years++;
                    frame(clock+=2200);
                    continue;
                }
                if(n===11&&s.heroes.some(u=>u.id===s.actor&&(u.bowed||u.chosen||u.held)))throw Error('Unavailable friend got a turn');
                moves++;
                if (!smart) { tap('hit'); continue; }
                const live=s.enemies.filter(u=>u.hp>0).sort((a,b)=>hp(a)-hp(b));
                if(s.heroes.some(u=>u.chosen||u.held)){
                    const lock=u=>u.role==='chosen'||u.role==='date';
                    live.sort((a,b)=>Number(lock(b))-Number(lock(a)));
                }
                for(let i=0;i<live.length && fight.inspect().target!==live[0].slot;i++)tap('target');
                const order=s.heroes.filter(u=>!u.chosen).sort((a,b)=>hp(a)-hp(b));
                // Two critical friends after Lost Time warrant
                // immediate aid even when the rest of the party is healthy.
                const heal=hp(order[2])<.6||hp(order[1])<.25;
                const canHelp=id=>order.some(u=>u.id===id && u.hp>0 && !u.bowed && !u.held && id!==s.actor);
                const pair=id=>{ tap('pair');click('data-ally',id); };
                if (!s.guard && s.next.startsWith('Next') && s.next.includes('→ All')) tap('guard');
                else if (heal && s.bond>=2 && s.actor==='mei') tap('solo');
                else if (heal && s.bond>=3 && canHelp('mei')) pair('mei');
                else if (s.snacks && !order[0].hp){ tap('snack');click('data-ally',order[0].id); }
                else if (s.bond>=3 && canHelp(live.length>1?'luna':'ramya')) pair(live.length>1?'luna':'ramya');
                else if (s.bond>=3 && canHelp('jason')) pair('jason');
                else tap('hit');
                for(const h of s.heroes.filter(u=>u.chosen||u.held)){
                    const current=fight.inspect(),hero=current.heroes.find(u=>u.id===h.id);
                    const kidnapper=current.enemies.find(u=>u.role===(h.chosen?'chosen':'date')&&u.child===h.id);
                    if(!kidnapper?.hp&&(hero.held||hero.chosen))throw Error('Still captured after rescue');
                }
                if(s.peace&&(fight.inspect().enemies.some((u,i)=>u.hp!==s.enemies[i].hp)||fight.inspect().peace!==s.peace-1))
                    throw Error('Commandment bypassed');
            }
            throw Error('No result for encounter '+n);
        }
        function secondWind() {
            // This party directs every hit at the theater teacher. A teacher gets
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
                    if(s.court==='phone'){tap('answer');continue;}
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
            patrols();
            classmates();
            college();
            detour();
            garden();
            const squads=Array.from({length:18},(_,i)=>play(26+i));
            const detourGeared=Array.from({length:6},(_,i)=>play(38+i,true,true,6));
            const loss=play(10,false);
            const wins=Array.from({length:11},(_,n)=>play(n));
            const older=['jason','ramya','mei','luna','jarrod','gpt'];
            const seniors=[play(11,true,false,4,older),play(11,true,true,6,older),play(11,true,true,6,older.slice(0,5))];
            const guests=[play(11,true,false,5,[...older,'judy']),play(11,true,true,6,[...older,'judy'])];
            return {loss,wins,guests,squads,detourGeared,seniors,cloud:play(11),cloudLoss:play(11,false),cloudGeared:play(11,true,true),geared:play(10,true,true),uses:secondWind()};
        } finally {
            window.requestAnimationFrame=realRAF;
            window.cancelAnimationFrame=realCancel;
        }
    }""")
    assert not results['loss']['win'], results
    assert results['uses']==2, results
    assert not results['cloudLoss']['win']
    for n, fight in enumerate(results['squads'],26):
        assert fight['win'] and 8<=fight['moves']<45, (n,fight)
    for route in [results['squads'][-6:], results['detourGeared']]:
        for n, fight in enumerate(route,38):
            assert fight['win'] and 10<=fight['moves']<=22, (n,fight)
    assert all(f['win'] for f in results['guests']),results['guests']
    guest_moves=set().union(*(f['attacks'] for f in results['guests']))
    assert {'Birthright','J-Date','Expectations','Arranged Marriage'}<=guest_moves,guest_moves
    assert {'Black Wind','Brush Fire'} <= set(results['cloud']['attacks'])
    assert results['cloud']['phases']==[0,1] and results['cloud']['reflected']>=1,results['cloud']
    for cloud in [results['cloud'],results['cloudGeared'],*results['seniors']]:
        assert {'Thou shalt not kill','Thou shalt not make an image','Honor thy father and mother','Jacob'} <= set(cloud['attacks']),cloud
        assert cloud['win'] and {'Plant Seed','April Showers','Thunderhead'} <= set(cloud['attacks']),cloud
        assert 12<=cloud['moves']<=50,cloud
    for encounter, battle in enumerate(results['wins']):
        assert battle['win'], (encounter, battle)
    for final in [results['wins'][-1], results['geared']]:
        assert final['win'] and final['years'] and final['phases'] == [0, 1, 2] and final['seals'] == [1, 2], final
        assert final['lastPhase'] == 1
    assert results['wins'][-1]['calls'] == ['answer']
    assert results['geared']['calls'] == ['voicemail']
    observed=set(results['loss']['attacks']+results['wins'][-1]['attacks'])
    assert {'Lost Time','Missed Call','Stolen Call','On Hold','Snooze','Call Dropped','Rain Check','Next Year','Wrong Group Chat','Masamoon Slash'} <= observed, observed
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS 12 core battles, 22 patrols, 18 squads, 60 campus solos, guest abilities, summons, commandments and both call choices')
