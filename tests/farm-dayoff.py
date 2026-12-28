"""Number Zero's real street signs, plans and two full paths for every friend."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

family = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = family["Howse"], family["day"]


def first_bus(browser):
    h = Howse(browser, 11, 15)
    p = h.page
    p.emulate_media(reduced_motion="no-preference")
    for area in ["loop-market", "noon-arcade", "bindery-yard", "row-square"]:
        p.evaluate("k=>FarmGame.visitPlace(k)", area)
        p.clock.run_for(230)
        assert day.data(p)["area"] == area
        assert [t["id"] for t in day.data(p)["targets"]].count("dayoff-pole") == 1
    h.walk("dayoff-pole")
    h.pick("answer", "later", "calls", "contacts", "row", "call-debbie", "guest", "ride")
    h.pick("back", "next", "bell", "look", "resume", "help", "getoff")
    assert day.data(p)["area"] == "dayoff-fields"
    assert h.value("dayOff")["plans"]["debbie"]["sight"] == "chairs"
    assert {"dayoff:debbie", "dayoff:breezy"} <= set(day.actors(p))
    h.walk("work")
    h.pick("among", "guide", "play", "assist", "send", "send", "finish", "pause")
    # The walk is still there after leaving and taking another call.
    h.pick("calls", "contacts", "row", "call-erin", "yes", "pause", "calls", "saved", "call-debbie")
    h.pick("answer0", "long-way", "wave", "street")
    assert h.value("dayOff")["book"]["debbie"]["waved"]
    assert "trace-debbie" in [t["id"] for t in day.data(p)["targets"]]
    h.walk("trace-debbie")
    h.pick("memory", "off-leave")
    p.evaluate("FarmDay.previewDay('2027-01-15')")
    p.clock.run_for(250)
    p.evaluate("FarmLife.open('phone')")
    h.pick("answer", "yes")
    assert day.data(p)["area"] == "dayoff-extra"
    h.walk("work")
    h.pick("beside", "guest", "play", "assist", "pause", "calls", "saved", "call-debbie", "play")
    for _ in range(6):
        if p.locator('[data-choice="finish"]').count():
            break
        h.pick("assist")
    h.pick("finish", "outcome1")
    assert h.value("dayOff")["book"]["debbie"]["after"]["i"] == 1
    h.pick("lawn")
    p.evaluate("FarmDay.previewDay('2027-02-18')")
    p.clock.run_for(250)
    p.evaluate("FarmLife.open('dayoff-call','debbie')")
    h.pick("shared", "color", "seat1", "prev", "settle")
    assert h.value("dayOff")["picnic"]["b"] == "vanessa"
    h.pick("off-present")
    assert day.data(p)["area"] == "rabbit"
    p.evaluate("FarmLife.open('day-off')")
    h.pick("saved", "call-erin", "direct")
    assert day.data(p)["area"] == "dayoff-hall"
    p.evaluate("FarmDay.visit()")
    p.clock.run_for(300)
    p.evaluate("FarmLife.open('day-off')")
    assert p.evaluate("!modal.open&&!FarmLife.household&&!FarmDayOff.entry()")
    assert not h.value("dayOff") and not h.errors, h.errors
    p.close()


def everyone(browser):
    h = Howse(browser, 9, 40)
    p = h.page
    p.emulate_media(reduced_motion="reduce")
    members = p.evaluate("""() => {
      const D=FarmDayOffData;
      return D.keys.map(k=>[k,D.friends[k].game,D.seven.includes(k)]);
    }""")
    assert len(members) == 40 and len({v[1] for v in members}) == 12
    assert len([v for v in members if v[2]]) == 7
    # Each gesture here uses the mobile controls. The scripted clock remains
    # still so the tests also cover the no-animation and silent versions.
    for side in (0, 1):
        for k, game, featured in members:
            p.evaluate("""([k,side,featured])=>{
              const data=FarmDayOffData,f=data.friends[k],get=()=>FarmLife.get('dayOff',{}),
                record=()=>get().book?.[k],read=id=>modal.querySelector('[data-choice="'+id+'"]'),
                click=(...ids)=>{for(const id of ids){
                  const b=read(id);
                  if(!b)throw Error(k+' missing '+id+' · '+modal.innerText);
                  b.click();
                }};
              const help=()=>{
                for(let n=0;n<30&&!read('finish');n++){
                  if(read('glaze'))click('glaze');
                  else if(read('water'))click('water');
                  else if(read('send')&&read('assist'))click('assist','send');
                  else click('assist');
                }
                click('finish');
              };
              FarmLife.open('dayoff-call',k);
              if(side)click('again');
              click(!side&&f.guest?'guest':'yes','direct');
              if(FarmGame.inspect().area!=='dayoff-'+f.where)throw Error(k+' missed a stop');
              FarmLife.open('day-off');click('answer','play');help();
              click('answer'+side,'week','yes');
              if(record().i!==side||record().first.i!==0)throw Error('Changed a memory · '+k);
              if(featured){
                FarmLife.open('day-off');click('answer','play');help();
                click('outcome'+side);
              }else{
                click(side?'quiet':'shared','color','next','settle');
              }
              if(!record().after?.echo||get().lead||get().plans?.[k])throw Error(k+' unfinished');
              click('next','shared','seat1','prev','settle','off-leave');
            }""", [k, side, featured])
            assert not h.errors, (k, side, game, h.errors)
            p.clock.run_for(120)
    state = h.value("dayOff")
    assert len(state["book"]) == 40
    assert all(v["visits"] == 2 and v["after"] for v in state["book"].values())
    assert 8 <= len(state["book"]["kara"]["doodle"]) <= 90
    p.evaluate("FarmLife.open('day-off')")
    h.pick("long-way", "forward", "wave", "previous", "wave", "home-now")
    assert day.data(p)["area"] == "rabbit"
    assert not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        first_bus(browser)
        everyone(browser)
        browser.close()
    print("A Day Off passed.")
