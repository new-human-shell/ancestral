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
      window.FarmSixAscension={stage:()=>({arena(){},stop(){}})};
      window.FarmSixInvocations={duration:()=>2000};
    }""")
    for script in ("farm-six-battle.js", "farm-six-final.js"):
        p.add_script_tag(path=assets / script)
    ev("""()=>{
      const controls=document.createElement('section');
      document.body.append(controls);
      const party=['jason','mei','ramya','jarrod','yhwh','luna','gpt','judy','mandi','susie','brian','mark'];
      const wear={jason:'pick',mei:'watch',ramya:'ribbon',jarrod:'pin'};
      let game,time;
      window.tick=n=>{while(n--)game.draw(null,time+=.2)};
      window.start=resume=>{
        game?.stop();
        game=FarmSixFinal.start({controls,party,wear,resume,heading(){},fx(){},
          button(host,label,fn){
            const b=document.createElement('button');
            b.textContent=label;b.onclick=fn;host.append(b);return b;
          }});
        time=0;tick(1);
      };
      window.state=()=>({...game.inspect(),gauges:[...controls.querySelectorAll('[data-atb]')]
        .map(b=>[b.dataset.atb,b.getAttribute('aria-valuenow')])});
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
    reload(both)  # Compare the entire roster, including bench HP, MP, turns and deadlines.

    # Run past enemy impact, save mid-animation, and compare replay with uninterrupted play.
    ev("tap('strike'); tick(9)")
    hit = ev("state()")
    assert hit["stage"] == "action" and hit["hp"] < both["hp"]
    interrupted = ev("save()")
    assert interrupted["v"] == 2
    ev("finish()")
    uninterrupted = ev("state()")
    ev("file=>start(file)", interrupted)
    assert ev("state()") == both
    ev("play('strike')")
    assert ev("state()") == uninterrupted

    ev("""start({v:1,phase:2,stage:'choice',hp:228,enemy:851,bond:4,turn:21,rounds:5,
      coins:80,fee:20,previous:'strike',saved:1,played:false,adds:{bailiff:1,typesetter:1},
      seen:['typesetter','bailiff'],served:['jason','mei'],music:null})""")
    legacy = ev("state()")
    assert legacy["phase"] == 2 and legacy["stage"] == "choice" and legacy["enemy"] == 851
    assert legacy["adds"] == {"bailiff": epstein["adds"]["bailiff"],
                              "typesetter": maxwell["adds"]["typesetter"]}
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
        ev("key=>play(key)", command)
        result = ev("state()")
        life = {h["id"]: h["hp"] for h in result["heroes"]}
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
