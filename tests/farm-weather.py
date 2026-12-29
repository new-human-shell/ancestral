"""Watch the actual Riverwalk scene, then follow a seeded sky for several hours."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

# Observe the two different inks in the play surface, not a dialogue or UI.
pixels = """() => {
    const s=FarmGame.inspect(), a=s.actors.find(a=>a.role==='ramya');
    const d=document.querySelector('#farm-canvas').getContext('2d');
    function ink(x,y,w,h,r,g,b){
        const data=d.getImageData(x,y,w,h).data;
        let n=0;
        for(let i=0;i<data.length;i+=4)if(data[i]===r&&data[i+1]===g&&data[i+2]===b)n++;
        return n;
    }
    const face=a=>ink(a.x-s.camera.x-10,a.y-s.camera.y-58,20,16,255,241,205);
    return [ink(0,33,s.width,40,33,29,52),face(a),face(s.player),modal.open];
}"""

sample = """({role,actors,area='london-street',hide=false})=>{
    let age=0,seed=561,draw=false,passing=false,calling=false,laughing=false;
    const sky=FarmWeather.create(()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const player=area==='london-city'?FarmLondon.nodes.find(s=>s.id==='bank'):{x:140,y:185};
    const camera={x:player.x-140,y:player.y-185};
    const d=document.createElement('canvas').getContext('2d');
    d.drawImage=()=>{draw=true};
    let passes=0,ramya=0,jason=0,laughs=0;
    for(let clock=.5;clock<24000;clock+=.5){
        draw=false;
        const cast=hide&&passing&&age>=9&&age<=15?[]:actors;
        const frame=sky.paint({d,p:{rect(){}},area,camera,width:195,height:264,
            clock,time:{minutes:180},day:20261228,player,actors:cast,role});
        if(draw&&!passing){passes++;calling=laughing=false;age=0;}
        if(draw)age+=.5;
        passing=draw;
        if(frame?.call&&!calling){
            calling=true;
            if(frame.call==='ramya')ramya++;
            else if(frame.call==='jason')jason++;
        }
        if(frame?.reaction&&!laughing){
            if(!calling)throw Error('laugh without a call');
            laughing=true; laughs++;
        }
    }
    return [passes,ramya,jason,laughs];
}"""

# Capture the cloud in world coordinates while moving both player and camera.
# Chasing it must leave the same path as standing still.
chase = """({summon,dir,move})=>{
    const sky=FarmWeather.create(()=>dir>0?.9:.1);
    const player={x:600,y:310,face:dir>0?'right':'left'};
    const d=document.createElement('canvas').getContext('2d');
    const path=[];
    d.drawImage=()=>{const {e,f}=d.getTransform();path.push([e,f]);};
    const area=summon?'parents':'food-riverwalk', role=summon?'mei':'ramya';
    const start=summon?2:14;
    if(summon)sky.summon();
    for(let clock=0;clock<=start+1;clock+=.25){
        if(move&&clock>start){player.x+=dir*65/4;player.y+=5;}
        const camera={x:player.x-90,y:player.y-160};
        const frame=sky.paint({d,p:{rect(){}},area,map:{w:2000,h:1200},camera,width:180,height:260,
            clock,time:{minutes:960},day:20261228,player,actors:[],role});
        if(summon&&clock===0&&frame?.call!==role)throw Error('missing call indoors');
    }
    return path;
}"""

def run(browser):
    page, errors = farm['household'](browser, 16, 0, day=28)
    page.context.set_offline(True)
    ev = page.evaluate
    ev("()=>{FarmTowns.walk('wilmington');FarmGame.visitPlace('food-riverwalk')}")
    page.clock.run_for(11000)
    first = ev(pixels)
    page.clock.run_for(3000)
    again = ev(pixels)
    page.clock.run_for(2000)
    reply = ev(pixels)
    print('Ink at 11, 14 and 16 seconds', first, again, reply, flush=True)
    assert 300 < first[0] < again[0] and reply[0] < 50
    assert reply[1] > 100 and reply[2] < 60 and not any(t[3] for t in [first, again, reply])
    page.clock.run_for(3000)
    assert ev(pixels)[1] < 60

    def observe(role, actors=None, **options):
        return ev(sample, dict(role=role, actors=actors or [], **options))

    r = dict(role='ramya', x=76, y=130, id='friend')
    both = observe('jason', [r])
    solo = observe('jason')
    alone = observe('ramya')
    stray = observe('mei', [dict(r, asleep=True), dict(r, x=-1), dict(r, carried=True)])
    print('Passes, calls for Ramya, calls for Jason, replies', both, solo, alone, stray)
    total, ram, jay, answers = both
    assert ram > 2*jay > 0 and ram+jay == answers < total/2
    assert alone[0] > solo[0] > stray[0] > 0 and not any(stray[1:])
    # Count complete cycles including the time in the sky, then check
    # the City against the rest of London with the same player.
    for role,result,old_wait in [('mei',stray,245),('jason',solo,106),('ramya',alone,37)]:
        old_period=old_wait+(195+132)/12.5
        assert 2.8 < result[0]*old_period/24000 < 3.2
        city=observe(role,area='london-city')[0]
        print(role,'ordinary and City passes',result[0],city,flush=True)
        assert 4.1 < city/result[0] < 5.4
    assert solo[1] == alone[2] == 0 and solo[2] == solo[3] > 0 and alone[1] == alone[3] > 0
    assert not any(observe('ramya', area='parents'))
    assert not any(observe('mei', [r], hide=True)[1:])
    assert observe('mei', [dict(x=70, y=100, person=dict(historyId='ramya'))])[1] > 0
    for summoned in (False, True):
        for direction in (-1, 1):
            case = dict(summon=summoned, dir=direction)
            path = ev(chase, dict(case, move=True))
            assert path == ev(chase, dict(case, move=False))
            before, after = path[-5][0], path[-1][0]
            assert direction*(before-600) > 0
            assert 12 <= direction*(after-before) <= 13
            assert direction*(after-600) < 65
    assert not errors, errors
    page.close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
        run(browser)
        browser.close()
    print('Outdoor weather, bystanders, both voices, the Riverwalk and cloud pursuit passed')
