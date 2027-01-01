"""Drive the last HP, the two conversations and both films on the battle clock."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def run(browser):
    assets = Path(__file__).resolve().parents[1] / "app/src/main/assets"
    p = browser.new_page(reduced_motion="no-preference")
    ev = p.evaluate
    ev("""()=>{
      window.FarmPeople={profile:()=>({first:'Kite'})};
      window.FarmSixGuests={names:{},moves:{}};
      window.FarmSixDeans={install(){}};
      window.FarmSixAscension={stage:()=>({arena(d,s){window.scene=s},stop(){}})};
    }""")
    for script in ("battle", "invocations", "celebration", "gift", "final"):
        p.add_script_tag(path=assets / ("farm-six-"+script+".js"))
    ev("""()=>{
      const controls=document.createElement('section');
      document.body.append(controls);
      window.party=['jason','mei','ramya','jarrod','luna','gpt','judy','mandi'];
      window.tick=(n=1,play=true)=>{while(n--)game.draw(null,time+=.25,play)};
      window.start=(resume,preview,team=party)=>{
        window.game?.stop();
        window.lines=[];window.autos=[];window.cues=[];window.time=0;
        window.game=FarmSixFinal.start({controls,party:team,resume,preview,heading(){},fx(){},
          portrait(){},drawHero(){},getLook(){},win(){cues.push('won')},
          score:{cue:key=>cues.push(key),coda:(...args)=>cues.push(args)},
          checkpoint:file=>autos.push(file.stage),rememberLine:(...args)=>lines.push(args),
          button(host,label,fn){
            const b=document.createElement('button');
            b.textContent=label;b.onclick=fn;host.append(b);return b;
          }});
        tick();
      };
      window.state=()=>game.inspect();
      window.save=()=>structuredClone(game.snapshot());
      window.enabled=k=>controls.querySelector('[data-final="'+k+'"]:enabled');
      window.tap=k=>{
        if(!enabled(k))throw Error('Missing '+k+' in '+controls.innerText);
        enabled(k).click();
      };
      window.turn=(...keys)=>{
        keys.forEach(tap);
        for(let i=0;i<20&&state().stage==='action';i++){game.skipShot();tick()}
        if(state().stage==='action')throw Error('Stuck in attack');
      };
      window.readLines=post=>{
        const words=[];
        while(state().stage==='giftTalk'){
          tick();
          const s=scene.giftTalk;
          const pair=controls.querySelectorAll('.sb-testimony button');
          if(pair[0].dataset.final!=='skip-talk'||pair[1].dataset.final!=='next'||!pair[1].classList.contains('sb-focus'))
            throw Error('Next should be the primary action on the right');
          if(s.post!==post||s.index!==words.length||words.length>=20)throw Error('Dialogue order');
          if(s.reaction){
            const transcript=()=>controls.querySelector('.sf-transcript').textContent;
            const replies=()=>lines.filter(l=>l[1]==='Apparently no one.').length;
            if(s.line!=='…'||!transcript().endsWith('…')||replies())throw Error('Spoiler');
            tick(4);
            if(cues.at(-1)[0]==='sigh')throw Error('Early sigh');
            tick();tick(8,false);
            const [key,age,live,span]=cues.at(-1);
            if(key!=='sigh'||Math.abs(age-.15)>.01||live||span!==1.5)throw Error('Pause during breath');
            game.tap(20,40);tick(5);
            if(replies()||scene.giftTalk.line!=='…'||!cues.at(-1)[2])throw Error('Early punchline');
            tick();
            if(replies()!==1||!transcript().endsWith('Apparently no one.')||cues.at(-1)[0]!==null)
              throw Error('Missed punchline');
            while(scene.giftTalk.age<4.21){
              if(enabled('next')||enabled('skip-talk'))throw Error('Skipped reply');
              game.input('ok');tick();
            }
            if(replies()!==1)throw Error('Repeated reply');
          }
          words.push([s.name,scene.giftTalk.line]);
          if(post&&s.index<2){
            const hold=[2.6,1][s.index];
            while(scene.giftTalk.age<hold){
              if(enabled('next')||enabled('skip-talk'))throw Error('Early advance');
              game.tap(20,40);game.input('down');tick();
            }
          }
          if(s.index%2)game.tap(20,40);else game.input('ok');
        }
        return words;
      };
      start();
      window.base={...save(),enemy:4,phase:2,saved:3,bond:3};
    }""")
    # The post-shot ring shifts up to clear dialogue. Sample the red face
    # of the parcel relative to the actors, independent of the camera offset.
    ev("""()=>{
      for(const [w,h] of [[355,460],[510,216]]){
        const a=document.createElement('canvas'),u=Math.min(w,h),feet=[];
        a.width=w;a.height=h;
        const c=a.getContext('2d');
        const giftTalk={id:'jarrod',name:'Jarrod',line:'Dude, who’s the gift for?',
          post:true,index:3,party:[...party,'yhwh'],age:1};
        FarmSixGift.draw(c,w,h,{scene:{giftTalk},drawActor:(c,id,x,y)=>feet.push(y)});
        const cy=(Math.min(...feet)+Math.max(...feet))/2;
        const [r,g,b]=c.getImageData(w/2-.04*u,cy-.023*u,1,1).data;
        if(feet.length!==party.length||r<110||r<2*g||r<2*b)throw Error('Parcel outside ring '+w);
      }
    }""")
    # Only the second form has a protected last HP. Normal attacks,
    # counterattacks and All Eight all encounter the same floor.
    ev("start({...base,phase:1,saved:0});turn('strike')")
    assert ev("state().stage==='offer'&&state().enemy===1012")
    for initial, command in [("base", "double"), ("{...base,turn:11,rounds:11}", "brace"),
                             ("base", "strike")]:
        ev(f"start({initial});turn('{command}')")
        assert ev("state().stage==='memory'&&state().enemy===1&&scene.memory")
        assert ev("autos") == ["memory"]
    ev("tick(8);game.input('down');game.tap(2,2);tick(20,false)")
    assert ev("state().stage==='memory'&&scene.memory.age===2&&!enabled('continue')")
    ev("start(save());tick(10);tap('continue')")
    assert ev("state().canGive&&enabled('strike')&&enabled('gift').dataset.caster==='yhwh'")
    assert ev("enabled('gift').textContent.includes('Gift of Yahweh')")
    ev("tick(7);tick(20,false)")
    assert ev("state().enemy") == 1
    ev("tick()")
    assert ev("state().enemy") == 2
    ev("tick(80);start(save())")
    assert ev("state().enemy===8&&state().canGive")
    ev("turn('strike')")
    assert ev("state().stage==='choice'&&state().enemy===1&&state().canGive")
    assert ev("!FarmSixFinal.valid({...save(),enemy:9})&&!FarmSixFinal.valid({...base,giftReady:'yes'})")

    ev("start(save());tap('gift');tick(20)")
    assert ev("scene.giftTalk.index===0&&save().stage==='choice'")
    before = ev("readLines(false)")
    assert before == ev("lines") and len(before) == 15
    assert before[0] == ["YHWH", "Hey. Hey, Abe."]
    assert before[-1] == ["YHWH", "I’ll show you Gift of Yahweh."]
    assert ev("state().stage==='gift'&&cues.at(-1)==='silence'&&!enabled('skip-gift')")
    ev("tick(20);tick(10,false)")
    assert ev("scene.gift.party.includes('yhwh')")
    assert ev("scene.gift.caster==='yhwh'&&scene.attacker==='yhwh'")
    assert ev("cues.at(-1)") == ["gift", 5, False, 28]
    ev("tick(36)")
    assert ev("scene.gift.age===14&&state().enemy===1&&save().stage==='choice'")
    ev("tick()")
    assert ev("state().enemy===0&&save().stage==='won'&&FarmSixFinal.valid(save())")
    ev("tick(55)")
    assert ev("scene.giftTalk.post&&scene.giftTalk.index===0&&cues.at(-1)[0]===null")
    assert ev("readLines(true)") == [
        ["YHWH", "Benjamin."], ["", "…"],
        ["YHWH", "Anyone?"], ["Jarrod", "Dude, who’s the gift for?"],
        ["YHWH", "Ben… Yamin."], ["YHWH", "Son of the right hand."],
        ["YHWH", "Y’all read the Bible, right?"], ["Jason", "The gift. Who gets it?"], ["YHWH", "Apparently no one."]]
    assert ev("scene.giftTalk.party.includes('yhwh')")
    ev("tick();tick(12,false)")
    assert ev("scene.celebration.party.join()===party.join()&&!scene.celebration.party.includes('yhwh')")
    assert ev("['portrait','drawHero','getLook'].every(k=>typeof scene.celebration[k]==='function')")
    assert ev("cues.at(-1)") == ["celebrate", .25, False, 22]
    ev("tick(87)")
    assert ev("state().stage==='won'&&!cues.includes('wing')")
    assert ev("autos") == ["won"]
    ev("start(save());tap('finish')")
    assert ev("cues.at(-1)") == "won"

    # A fallen YHWH can still finish. A rehearsal can be repeated, skipped,
    # or turned into a clean fight without inheriting any kills or saves.
    p.emulate_media(reduced_motion="reduce")
    ev("""()=>{
      const team=[...party,'yhwh'];
      start(null,null,team);
      const file=save(),hero=file.heroes.at(-1);
      file.hp-=hero.hp;hero.hp=0;
      start({...file,phase:2,saved:3,enemy:1},null,team);
      tick(11);tap('continue');tap('gift');tap('skip-talk');tick(3);
    }""")
    assert ev("scene.gift.still&&!state().heroes.at(-1).hp")
    ev("tap('skip-gift');tick(11);tap('skip-talk');tick(3);tap('skip-celebration')")
    assert ev("state().stage==='won'&&state().enemy===0")
    # Use the scene menu's track order. Jarrod steps into the cloud's
    # place. Even a repeated caller must not duplicate the robot.
    ev("start(null,'gift',['jason','ramya','mei','luna','gpt','yhwh','jarrod','judy','gpt']);tap('skip-talk');tick(3);tap('skip-gift');tick(11);tap('skip-talk');tick(3)")
    assert ev("scene.celebration.still&&scene.celebration.preview&&!scene.celebration.party.includes('yhwh')")
    assert ev("scene.celebration.party") == ["jason", "ramya", "mei", "luna", "gpt", "jarrod", "judy"]
    ev("tap('skip-celebration');tap('again');tick()")
    assert ev("!scene.giftTalk.post&&state().enemy===855&&!save()&&!autos.length")
    ev("tap('skip-talk');tick(3);tap('skip-gift');tick(11);tap('skip-talk');tick(3);tap('skip-celebration');tap('battle')")
    assert ev("state().phase===1&&state().stage==='choice'&&!state().giftReady&&cues.at(-1)==='wing'")

    p.emulate_media(reduced_motion="no-preference")
    ev("start({...base,turn:4,rounds:4,enemy:500})")
    assert ev("state().threat.name") == "Mowing the Lawn"
    ev("start(null,'mowing');tick(31)")
    assert ev("cues.at(-1)") == ["mowing", 7.75, True, 8]
    ev("tick();tap('again');tick(4);tick(5,false)")
    assert ev("cues.at(-1)") == ["mowing", 1, False, 8]
    ev("tick();game.skipShot();tick()")
    assert ev("state().stage==='preview'&&state().enemy===855&&!autos.length&&cues.at(-1)[0]===null")
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
        run(browser)
    print("PASS Gift of Yahweh, 1 HP floor, recovery, conversations, victory and rehearsals")
