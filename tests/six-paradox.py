"""Approach Hoggard classmates and younger selves. See the heavy horse at Roland Grise."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 14, 15, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(4500)
    ev = p.evaluate

    def shot(name):
        if os.getenv('PARADOX_SHOTS'):
            p.screenshot(path=f'/tmp/paradox-{name}.png')

    ev("""() => {
      FarmLife.set('sixMusic','silent');
      FarmLife.set('sixOpeningCalls',true);
      const initWalk=FarmSixWalk.create,draw=FarmSixArt.draw,sprite=FarmSprites.create;
      const drawText=CanvasRenderingContext2D.prototype.fillText,foe=FarmSixBattle.foe,start=FarmSixBattle.start;
      window.people={};window.warnings=[];window.lanes={};window.gear=[];
      FarmSixWalk.create=options=>window.walk=initWalk(options);
      FarmSixBattle.start=options=>window.fight=start(options);
      FarmSixBattle.foe=(d,n,x,y,...etc)=>{
        if(n===46)gear.push([x,y]);
        return foe(d,n,x,y,...etc);
      };
      FarmSixArt.draw=(d,id,x,y,t,opt)=>{
        if(opt?.look==='high'){
          const map=FarmSixPlaces.get(3);
          if(!map.walk(x,y))throw Error(id+' stepped into scenery at '+[x,y]);
          people[id]={x,y,pose:opt.pose};
          if(opt.pose==='walk'){
            const lane=lanes[id]??={min:x,max:x,y};
            lane.min=Math.min(lane.min,x);lane.max=Math.max(lane.max,x);
          }
        }
        return draw(d,id,x,y,t,opt);
      };
      CanvasRenderingContext2D.prototype.fillText=function(msg,...args){
        if(typeof msg==='string'&&msg.startsWith('Causality'))warnings.push(msg);
        return drawText.call(this,msg,...args);
      };
      window.school=(map,xy,express=false)=>{
        if(modal.open)closeModal();
        const file=FarmSixProgress.write({phase:'adventure',map,seen:map,done:express?[30,31,32,33]:[],wins:[],items:[],
          wear:{},falls:0,express,xy},'manual',null);
        FarmSixQuest.open({intent:'load',id:file.id});
        window.warnings=[];window.people={};window.gear=[];
      };
      // Check the live avatar definitions, including the unshaven high-school
      // portrait and the unchanged middle-school portrait in the same visit.
      const records=[];
      FarmSprites.create=(style,legacy,age,...rest)=>{
        records.push([age,style.facial]);return sprite(style,legacy,age,...rest);
      };
      const cast=FarmSixRoomCast.create(),d=document.createElement('canvas').getContext('2d');
      cast.draw(d,'brian',20,40,0,{look:'teen'});
      cast.draw(d,'brian',60,40,0,{look:'high'});
      FarmSprites.create=sprite;
      if(JSON.stringify(records)!=='[[13,0],[17,1]]')throw Error('Bryan '+JSON.stringify(records));
      for(const map of [1,3]){
        const field=FarmSixPlaces.get(map);
        for(const pupil of field.classmates){
          if(!field.walk(pupil.x,pupil.y)||!field.walk(...field.points[pupil.i]))
            throw Error('Blocked schoolmate: '+pupil.id);
        }
      }
      school(3);
    }""")
    p.clock.run_for(250)
    assert set(ev("Object.keys(people)")) >= {'mandi', 'judy', 'jason', 'jarrod', 'brian'}
    ev("""() => {
        // Follow each student through a full turn and verify every pixel between frames.
        const room=FarmSixPlaces.get(3);
        const d=document.createElement('canvas').getContext('2d');
        d.canvas.width=352;d.canvas.height=216;
        for(let i=0;i<155;i++)walk.draw(d,i*.1,.1,true);
        for(const [id,lane] of Object.entries(lanes)){
            if(lane.max-lane.min<30)throw Error(id+' is not walking');
            for(let u=Math.floor(lane.min);u<=Math.ceil(lane.max);u++)
                if(!room.walk(u,lane.y)||Math.hypot(u-room.points[8][0],lane.y-room.points[8][1])<28)
                    throw Error(id+' walks into terrain or the registrar');
        }
    }""")
    for name in ('mandi', 'judy'):
        ev("""id=>{
            const m=FarmSixPlaces.get(3),q=m.classmates.find(q=>q.id===id);
            school(3,m.points[q.i]);
        }""", name)
        p.clock.run_for(220)
        p.locator('#farm-action').tap()
        p.clock.run_for(120)
        assert p.locator('.six-speech h3').inner_text() == name.title(), p.locator('.six-controls').inner_text()
        shot(name)
    for who in ('jason', 'jarrod', 'brian'):
        ev('school(3)')
        p.clock.run_for(100)
        ev("""id=>{
            const m=FarmSixPlaces.get(3),q=people[id],x=Math.round(q.x);
            for(const dir of [-1,1]){
                if(Array.from({length:37},(_,i)=>m.walk(x+i*dir,q.y)).every(Boolean)){
                  window.towards=dir===-1?'ArrowRight':'ArrowLeft';
                  school(3,[x+dir*36,q.y],true);return;
                }
            }
            throw Error('No approach to '+id);
        }""", who)
        key=ev("towards")
        p.keyboard.down(key)
        p.clock.run_for(600)
        p.keyboard.up(key)
        assert ('Bryan' if who=='brian' else who.title()) in ev("warnings.at(-1)||''"), (who,ev('[people,walk.position(),warnings]'))
        assert ev("id=>Math.hypot(walk.position()[0]-people[id].x,walk.position()[1]-people[id].y)>=15",who)
        assert p.locator('.six-game').get_attribute('data-six') == 'field'
        assert ev('!window.fight')
        shot(who)
        # Wait at the boundary through a complete lap. A returning double
        # must turn back, not pass through or displace a stationary player.
        ev("""id=>{
            const d=document.createElement('canvas').getContext('2d');
            d.canvas.width=352;d.canvas.height=216;
            const [x,y]=walk.position(),n=warnings.length;
            for(let i=0;i<125;i++){
                walk.draw(d,i*.1,.1,true);
                const [u,v]=walk.position();
                if(u!==x||v!==y||Math.hypot(x-people[id].x,y-people[id].y)<15)
                    throw Error(id+' walked through a stopped player');
            }
            if(warnings.length===n||warnings.length>n+16)throw Error('Stuck causality warning');
        }""",who)
        p.keyboard.down('ArrowRight' if key=='ArrowLeft' else 'ArrowLeft')
        p.clock.run_for(100)
        p.keyboard.up('ArrowRight' if key=='ArrowLeft' else 'ArrowLeft')
        assert ev("id=>Math.hypot(walk.position()[0]-people[id].x,walk.position()[1]-people[id].y)>=20",who)
    ev("""()=>{
      const {lane}=FarmSixWalk.routes(1).find(p=>p.encounter===46);
      school(1,[lane.left-39,lane.y]);
    }""")
    p.clock.run_for(1500)
    assert ev("gear.length>1&&Math.abs(gear.at(-1)[0]-gear[0][0])<2&&gear.at(-1)[0]!==gear[0][0]"),ev("gear.slice(-3)")
    shot('horse')
    p.keyboard.down('ArrowRight')
    p.clock.run_for(500)
    p.keyboard.up('ArrowRight')
    assert ev("fight.inspect().encounter===46&&fight.inspect().enemies[0].armor>=.5")
    shot('full-plate')
    assert not errors,errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Mandi, Judy, teen stubble, moving doubles, causality and full plate')
