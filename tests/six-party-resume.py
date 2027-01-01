"""Exercise the finale's party journal in isolation, including old shared-HP saves."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def run(browser):
    assets = Path(__file__).resolve().parents[1] / "app/src/main/assets"
    p = browser.new_page(reduced_motion="no-preference")
    ev = p.evaluate
    # Use the real scheduler, action handlers and DOM. Skip the wider app, art and sound.
    ev("""()=>{
      window.FarmPeople={profile:()=>({first:'Kite'})};
      window.FarmSixGuests={names:{},moves:{}};
      window.FarmSixDeans={install(){}};
      window.FarmSixAscension={stage:()=>({arena(d,scene){window.scene=scene},stop(){}})};
      window.FarmSixInvocations={duration:()=>2000};
    }""")
    for script in ("farm-six-battle.js", "farm-six-final.js"):
        p.add_script_tag(path=assets / script)
    ev("""()=>{
      const controls=document.createElement('section');
      document.body.append(controls);
      const party=['jason','mei','ramya','jarrod','yhwh','luna','gpt','judy','mandi','susie','brian','mark'];
      const wear={jason:'pick',mei:'watch',ramya:'ribbon',jarrod:'pin',mark:'bell'};
      let game,time;
      window.tick=n=>{while(n--)game.draw(null,time+=.2)};
      window.start=(resume,preview)=>{
        game?.stop();
        window.lines=[];
        game=FarmSixFinal.start({controls,party,wear,resume,preview,heading(){},fx(){},
          rememberLine:(...line)=>lines.push(line),
          button(host,label,fn){
            const b=document.createElement('button');
            b.textContent=label;b.onclick=fn;host.append(b);return b;
          }});
        time=0;tick(1);
      };
      window.state=()=>({...game.inspect(),gauges:[...controls.querySelectorAll('[data-atb]')]
        .map(b=>[b.dataset.atb,b.getAttribute('aria-valuenow')])});
      window.losses=()=>Object.fromEntries([...controls.querySelectorAll('[data-incoming]')].map(c=>{
        const hero=game.inspect().heroes[c.querySelector('[data-atb]').dataset.atb];
        if(!c.getAttribute('aria-label').includes('Incoming'))throw Error('Missing damage label');
        return [hero.id,Number(c.dataset.incoming)];
      }));
      window.save=()=>JSON.parse(JSON.stringify(game.snapshot()));
      window.tap=key=>{
        const b=controls.querySelector('[data-final="'+key+'"]:enabled');
        if(!b)throw Error('Missing '+key+' in '+controls.innerText);
        b.click();
      };
      window.finish=()=>{
        const before=game.inspect().turn;
        for(let n=0;n<40&&game.inspect().stage==='action';n++)tick(1);
        if(game.inspect().turn!==before+1||game.inspect().stage!=='choice')throw Error('Turn failed');
      };
      window.play=(...keys)=>{keys.forEach(tap);finish()};
      start();
    }""")

    def reload(expected):
        file = ev("save()")
        assert file["v"] == 2
        ev("file=>start(file)", file)
        assert ev("state()") == expected

    opening = ev("state()")
    assert ev("losses()") == {"mei": 29}
    # Without a new decision, moving to a different target or reloading
    # must never change who is about to be hit.
    fresh = ev("save()")
    ev("file=>{file.hp-=file.heroes[1].hp-5;file.heroes[1].hp=5;start(file)}", fresh)
    assert ev("losses()") == {"mei": 5}
    assert p.locator(".sb-lethal").count() == 1
    ev("play('strike')")
    assert not ev("state().heroes[1].hp")
    # Killing Epstein during the windup removes the +5 from Curfew.
    ev("""file=>{
      file.turn=file.rounds=6;file.adds.bailiff=1;file.target='bailiff';start(file)
    }""", fresh)
    assert ev("losses()") == {"mei": 13, "ramya": 13}
    ev("tap('target')")
    assert ev("losses()") == {"mei": 13, "ramya": 13}
    ev("tap('target');tap('strike');tick(6)")
    assert ev("losses()") == {"mei": 8, "ramya": 8}
    ev("finish()")
    for i in (1,2):
        assert ev("state().heroes[%d].hp" % i) == opening["heroes"][i]["hp"] - 8
    # A full roster should never waste a Double on a restorative partner.
    ev("file=>{file.bond=3;start(file);tap('double')}",fresh)
    assert p.locator('[data-final="pair-mei"]').is_disabled()
    assert p.locator(".sb-focus").get_attribute("data-final")=="pair-ramya"
    # A delayed, fallen bench member wearing the Bell can recover to full.
    # Reload both before and after the reply to catch duplicate item costs.
    ev("""file=>{
      const h=file.heroes.find(h=>h.id==='mark');
      file.hp-=h.hp;h.hp=0;h.delayed=true;start(file)
    }""",fresh)
    down=ev("state()")
    mark=next(h for h in down["heroes"] if h["id"]=="mark")
    assert "mark" not in down["line"]
    ev("tap('snack')")
    assert p.locator('[data-final="snack-mark"] .sb-tip').inner_text()==f"Revive +{mark['max']}"
    ev("tap('snack-mark');tick(3)")
    assert p.locator(".sb-threat").inner_text()==f"Revive Mark +{mark['max']} HP"
    reload(down)
    ev("play('snack','snack-mark')")
    revived=ev("state()")
    active=next(h for h in revived["heroes"] if h["id"]=="mark")
    assert active["hp"]==mark["max"] and not active["delayed"]
    assert active["at"]==down["now"]+int(active["interval"]*.55+.5)
    assert revived["snacks"]==down["snacks"]-1
    reload(revived)
    # Healing can top up injured friends and revive exactly one KO.
    ev("""file=>{
      file.bond=3;
      for(const h of file.heroes.slice(-2)){file.hp-=h.hp;h.hp=0;}
      file.heroes[0].hp-=7;file.hp-=7;start(file);
      tap('double');tap('pair-mei');tick(4)
    }""",fresh)
    assert "Party +50 HP" in p.locator(".sb-threat").inner_text()
    assert ev("state().heroes.slice(-2).map(h=>h.hp)")==[43,0]
    assert ev("state().heroes[0].hp===state().heroes[0].max")
    # A KO is the only injury. Ordinary healing cannot spend a turn on it.
    for caster in ("mei","gpt"):
        ev("""([file,id])=>{
          for(const h of file.heroes)h.at=h.id===id?0:30;
          file.hp-=file.heroes[0].hp;file.heroes[0].hp=0;start(file)
        }""", [fresh,caster])
        assert p.locator('[data-final="solo"]').is_enabled() == (caster=="gpt")
    ev("play('solo')")
    assert ev("state().heroes[0].hp") > 0
    ev("start()")
    ev("tap('solo'); tick(3)")
    assert ev("state().heroes[0].mp") < opening["heroes"][0]["mp"]
    reload(opening)
    ev("play('solo')")
    before = ev("state()")
    assert before["heroes"][0]["mp"] < before["heroes"][0]["maxMP"]
    ev("tap('snack'); tap('snack-mei'); tick(3)")
    assert ev("state().snacks") == before["snacks"] - 1
    reload(before)  # Cancels the interrupted heal and refunds its cost.
    ev("play('snack','snack-mei'); play('brace'); play('strike'); play('strike'); tap('target')")
    epstein = ev("state()")
    assert epstein["target"] == "bailiff" and epstein["adds"]["bailiff"] > 1
    reload(epstein)  # Targeting is free, but must still update the save.
    ev("play('strike'); tap('target'); play('strike'); play('strike'); tap('target'); tap('target')")
    maxwell = ev("state()")
    assert maxwell["target"] == "typesetter" and maxwell["adds"]["typesetter"] > 1
    ev("tap('strike'); tick(6)")  # Damage has landed, the invocation is still playing.
    hit = ev("state()")
    assert hit["stage"] == "action" and hit["adds"]["typesetter"] < maxwell["adds"]["typesetter"]
    reload(maxwell)
    ev("play('strike')")
    both = ev("state()")
    assert 0 < both["adds"]["bailiff"] < epstein["adds"]["bailiff"]
    assert 0 < both["adds"]["typesetter"] < maxwell["adds"]["typesetter"]
    assert both["snacks"] == before["snacks"] - 1 and both["target"] == "typesetter"
    assert both["now"] > 0 and len(both["gauges"]) == len(both["line"]) == 7
    assert len(both["heroes"]) > len(both["line"]) and both["lead"] == both["line"][0]
    assert any(h.get("delayed") for h in both["heroes"])
    assert sum(h["turns"] for h in both["heroes"]) == both["turn"]
    assert any(h["hp"] < h["max"] and h["mp"] < h["maxMP"] for h in both["heroes"])
    assert both["threat"]["key"] == "elsevier" and both["threat"]["caster"] == "typesetter"
    assert "Maxwell · Elsevier" in p.locator(".sb-threat").inner_text()
    reload(both)  # Compare the entire roster, including bench HP, MP, turns and deadlines.

    # Run past enemy impact, save mid-animation, and compare replay with uninterrupted play.
    ev("""()=>{
      const hp=state().hp;
      tap('strike');
      for(let i=0;i<30&&state().hp===hp;i++)tick(1);
    }""")
    hit = ev("state()")
    assert hit["stage"] == "action" and hit["hp"] < both["hp"]
    assert ev("lines.length===1 && lines[0][0]==='Jason'")
    interrupted = ev("save()")
    assert interrupted["v"] == 2
    ev("finish()")
    uninterrupted = ev("state()")
    ev("file=>start(file)", interrupted)
    assert ev("state()") == both
    ev("play('strike')")
    assert ev("state()") == uninterrupted

    # Maxwell's second-phase turn needs a live caster too. A knockout
    # during windup cancels his reply, including its dialogue and damage.
    second = dict(fresh, phase=2, saved=1, turn=19, rounds=2, bond=4,
                  target="typesetter", adds={"bailiff":0, "typesetter":1})
    ev("file=>start(file)", second)
    assert ev("state().threat.caster==='typesetter' && state().threat.key==='elsevier'")
    assert "4 Bond" in p.locator('[data-final="double"]').inner_text()
    ev("play('strike')")
    assert ev("state().hp") == second["hp"]
    assert not ev("state().adds.typesetter || save().seen.includes('elsevier') || lines.length")
    second.update(target="boss", adds={"bailiff":0, "typesetter":0})
    ev("file=>start(file)", second)
    assert ev("state().threat.caster==='boss' && state().threat.key==='claw'")
    assert "3 Bond" in p.locator('[data-final="double"]').inner_text()
    ev("start(null,'elsevier')")
    assert ev("state().threat.caster==='typesetter' && !state().adds.typesetter")
    assert "Maxwell · Elsevier" in p.locator(".sb-threat").inner_text()

    # Previewing a spell in isolation must not grant a defeated caster
    # any turns in a real battle. Try a knockout during every windup.
    for key, caster, rounds in (
        ("academic", "typesetter", 1), ("paywall", "typesetter", 3),
        ("association", "bailiff", 6), ("blew", "bailiff", 7), ("dentistry", "bailiff", 8),
    ):
        ev("key=>start(null,key)", key)
        preview = ev("state().threat")
        assert preview["key"] == key and preview["caster"] == caster
        assert not ev("state().adds")[caster]
        no_caster = dict(second, rounds=rounds)
        ev("file=>start(file)", no_caster)
        assert ev("state().threat.key==='claw'")
        live = dict(no_caster, target=caster, adds={**no_caster["adds"], caster: 1})
        ev("file=>start(file)", live)
        assert ev("state().threat.key") == key and ev("state().threat.caster") == caster
        ev("play('strike')")
        assert ev("state().hp") == live["hp"]
        assert not ev("lines.length || state().fee || Object.keys(state().ailments).length")
        assert ev("state().bond") == live["bond"] + 1
        assert key not in ev("save().seen")

    # A solo hit follows its chosen adult across the turn boundary.
    # Both the costume and the loss of commands last until that hero acts.
    for key, rounds in (("association", 6), ("blew", 7), ("dentistry", 8)):
        file = dict(second, rounds=rounds, adds={"bailiff": 62, "typesetter": 0})
        ev("file=>start(file)", file)
        threat = ev("state().threat")
        assert threat["victims"] == ["mei"] and threat["victimName"] == "Mei"
        assert ev("losses()") == {"mei": threat["damage"]}
        ev("play('brace')")
        assert ev("state().ailments") == {} and ev("state().heroes[1].mp") == 6
        ev("file=>{start(file);play('strike')}", file)
        result = ev("state()")
        assert result["hp"] == file["hp"] - threat["damage"]
        assert result["ailments"] == ev("scene.ailments") == {"mei": key}
        assert p.locator("[data-ailment]").get_attribute("data-ailment") == key
        reload(result)
        if key == "dentistry":
            assert result["heroes"][1]["delayed"] and result["heroes"][1]["mp"] == 3
        else:
            assert result["lead"] == "mei"
            action = "double" if key == "association" else "solo"
            assert p.locator('[data-final="'+action+'"]').is_disabled()
            ev("play('brace')")
            assert not ev("'mei' in state().ailments")

    # Ineligible sprites still cannot draw these spells if all the
    # adults fell. Reject tampered costumes on a child during validation.
    ev("""file=>{
        for(const h of file.heroes)if(!['luna','brian','judy','gpt'].includes(h.id)){
          file.hp-=h.hp;h.hp=0;
        }
        start(file);
        if(state().threat.key!=='claw')throw Error('Eligible adult missing');
        file.heroes.find(h=>h.id==='luna').ailment='blew';
        if(FarmSixFinal.valid(file))throw Error('Unsafe saved target');
    }""", file)

    # Ben-Gurion has his own HP and takes a real turn. A hit against
    # him cannot damage either suit or advance another revival.
    summons = dict(second, rounds=9, adds={"typesetter": 76, "bailiff": 62})
    ev("file=>start(file)", summons)
    assert ev("state().threat.caster==='boss' && state().threat.key==='necromancy'")
    ev("play('brace');tap('target');tap('target');tap('target')")
    revived = ev("state()")
    assert revived["target"] == "gurion" and revived["adds"]["gurion"] > 0
    assert revived["threat"]["caster"] == "gurion" and revived["threat"]["key"] == "objection"
    assert ev("scene.gurionLine") and ev("lines[0][0]") == "David Ben-Gurion"
    reload(revived)
    ev("play('strike')")
    hit = ev("state()")
    assert 0 < hit["adds"]["gurion"] < revived["adds"]["gurion"] and hit["hp"] < revived["hp"]
    assert all(hit["adds"][key] == n for key, n in summons["adds"].items())
    assert ev("lines[0][1]") == "I object!"
    ev("play('brace')")
    assert not any(ev("state().adds").values())

    ev("""start({v:1,phase:2,stage:'choice',hp:228,enemy:851,bond:4,turn:21,rounds:5,
      coins:80,fee:20,previous:'strike',saved:1,played:false,adds:{bailiff:1,typesetter:1},
      seen:['typesetter','bailiff'],served:['jason','mei'],music:null})""")
    legacy = ev("state()")
    assert legacy["phase"] == 2 and legacy["stage"] == "choice" and legacy["enemy"] == 851
    assert legacy["adds"] == {"bailiff": epstein["adds"]["bailiff"],
                              "typesetter": maxwell["adds"]["typesetter"], "gurion": 0}
    reload(legacy)

    # On a migrated phase-two save, the last resort must neither finish a
    # weakened party nor revive a downed hero. Test each mitigation from
    # the same save, with the Pin on Jarrod and a wounded bench as well.
    near_end = ev("save()")
    near_end.update(rounds=11, target="typesetter")
    for h in near_end["heroes"]:
        h["hp"] = {"jason": 1, "ramya": 0, "mark": 2}.get(h["id"], 16)
    near_end["hp"] = sum(h["hp"] for h in near_end["heroes"])
    for command in ("strike", "brace"):
        ev("file=>start(file)", near_end)
        initial = ev("state()")
        assert initial["threat"]["key"] == "samson" and initial["target"] == "typesetter"
        assert "ramya" not in initial["line"]
        preview = ev("losses()")
        assert not preview.get("jason")
        ev("key=>play(key)", command)
        result = ev("state()")
        life = {h["id"]: h["hp"] for h in result["heroes"]}
        if command == "strike":
            for h in initial["heroes"]:
                if h["id"] in initial["line"]:
                    assert preview.get(h["id"],0) == h["hp"]-life[h["id"]]
        assert life["jason"] == life["mark"] == 1 and life["ramya"] == 0, life
        assert life["mei"] == (4 if command == "strike" else 14), life
        assert life["jarrod"] == (7 if command == "strike" else 14), life
        assert result["target"] == "boss" and not any(result["adds"].values())
        assert not result["fee"] and result["enemy"] == initial["enemy"]
        assert result["turn"] == initial["turn"] + 1
        assert result["gauges"][0][1] == "100" and result["threat"]["key"] != "samson"
        reload(result)
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
        run(browser)
    print("PASS per-hero initiative, summons, targeting, turn replay, legacy saves and phase-two survival at 1 HP")
