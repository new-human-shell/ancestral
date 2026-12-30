"""Exercise the house, pinch/drag, nested inspections and the phone index offline."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p, errors = farm["household"](browser, 14, 0, vacation=True)
    p.set_default_timeout(5000)
    p.context.set_offline(True)
    ev = p.evaluate
    stage = p.locator(".detail-stage:not([aria-busy])")
    scale = p.locator('[aria-label="Fit view"]')

    def ready():
        p.clock.run_for(70)
        stage.wait_for()
        assert "unavailable" not in p.locator(".detail-location").inner_text()
        assert not errors, errors

    def goto(key):
        assert ev("k=>FarmScarborough.open(k)", key), key
        ready()

    def link(key):
        p.locator(f'[data-detail="{key}"]').tap()
        ready()

    cdp = p.context.new_cdp_session(p)
    def touch(kind, xs):
        cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind,
                 "touchPoints": [dict(x=x+dx, y=y, id=i) for i,dx in enumerate(xs)]})
        p.clock.run_for(60)

    x, y = 182, 270
    start = farm["data"](p)
    touch("Start", [-25, 25])
    touch("Move", [-85, 85])
    zoomed = farm["data"](p)
    assert zoomed["camera"]["w"] < start["camera"]["w"]/3, zoomed["camera"]
    touch("Move", [-115, 55])
    touch("End", [])
    assert farm["data"](p)["camera"]["x"] > zoomed["camera"]["x"]
    assert not ev("modal.open") and farm["data"](p)["player"] == start["player"]
    p.locator("#farm-zoom").tap()
    assert farm["data"](p)["camera"] == start["camera"]
    p.keyboard.press("+")
    assert p.locator("#farm-zoom").inner_text() == "125%"
    p.keyboard.press("0")
    assert ev("FarmYard.selected") == "phone"
    assert farm["data"](p)["camera"] == start["camera"]
    farm["walk"](p, "look", "scar-foyer", "modal", 22000)
    ready()
    link("stairs")
    link("step")
    assert "Season" in p.locator(".detail-items").inner_text()
    ev("handleBack()")
    ready()
    assert p.locator("#modal-title").inner_text() == "Main staircase"
    ev("closeModal()")
    p.clock.run_for(200)
    farm["walk"](p, "portal", "loft", "parents-loft", 23000)
    farm["walk"](p, "look", "scar-tv", "modal", 22000)
    ready()
    link("tv-n64")
    assert p.locator(".detail-items button").count() == 7
    faces = set()
    for i in range(7):
        p.locator(".detail-items button").nth(i).tap()
        faces.add(stage.screenshot())
    assert len(faces) == 7
    link("tv-stack")
    assert "Dixie Kong" in p.locator(".detail-items").inner_text()

    goto("tent")
    stage.tap()
    ready()
    stage.tap()
    ready()
    assert "Bluey" in p.locator(".detail-items").inner_text()
    for case in ("hay", "stable"):
        goto("barn")
        link(case)
        assert ("Upper" if case == "hay" else "Lower") in p.locator(".detail-location").inner_text()

    for view,key,px,py in (("upper","waffle",897,831),("branches","darts",519,378),
                           ("ornaments","heart",623,991)):
        goto(view)
        box = stage.bounding_box()
        unit = min(box["width"]/1152,box["height"]/1536)
        stage.tap(position={"x": box["width"]/2+(px-576)*unit,
                            "y": box["height"]/2+(py-768)*unit})
        ready()
        assert p.locator("#modal-title").inner_text() == ev("id=>FarmScarborough.spot(id).name", key)
        ev("handleBack()")
        ready()
        assert p.locator("#modal-title").inner_text() == ev("id=>FarmScarborough.spot(id).name", view)

    goto("right-top")
    box = stage.bounding_box()
    x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
    touch("Start", [-30,30])
    touch("Move", [-100,100])
    touch("End", [])
    assert float(scale.inner_text()[:-1]) > 3, scale.inner_text()
    before = stage.screenshot()
    touch("Start", [0])
    touch("Move", [-70])
    touch("End", [])
    assert stage.screenshot() != before
    for _ in range(3):
        if scale.inner_text() != "8×":
            p.locator('.detail-controls [aria-label="Zoom in"]').tap()
    assert scale.inner_text() == "8×"
    scale.tap()
    assert scale.inner_text() == "1×"
    p.locator('.detail-controls [aria-label="Read labels"]').tap()
    assert not p.locator(".detail-links").is_visible()
    p.locator(".detail-items button").nth(2).tap()
    assert scale.inner_text() != "1×"

    for w,h in ((320,568),(640,320),(390,844)):
        p.set_viewport_size({"width":w, "height":h})
        for key in ("tv", "tv-ps2", "right-2", "tv-stack", "tv-n64", "fridge"):
            goto(key)
            assert ev("""() => modal.scrollHeight <= modal.clientHeight+1 &&
              modal.scrollWidth <= modal.clientWidth+1 &&
              modal.querySelector('.detail-stage').clientHeight > 100"""), (key,w,h)

    # Opening a remote result must neither teleport the player nor lose their query.
    ev("closeModal()")
    p.clock.run_for(150)
    p.locator("#farm-telephone").tap()
    p.clock.run_for(180)
    p.locator("[data-app=grep]").tap()
    field = p.locator(".grep-tools input")
    field.fill("goldeneye")
    assert p.locator(".grep-file code").inner_text().endswith("/Nintendo 64/04 - GoldenEye 007.txt")
    p.locator(".grep-file").tap()
    ready()
    assert "GoldenEye" in p.locator(".detail-items [aria-current=true]").inner_text()
    ev("handleBack()")
    assert field.input_value() == "goldeneye"
    assert farm["data"](p)["area"] == "parents-loft"

    # Walk the photo links and validate every single curated spine, not just
    # the ones selected by this fixture's walk through the room.
    count = ev("""async () => {
      const all=FarmWorldText.search('',{path:'/us/nc/ilm/3102-Scarborough'})
        .filter(hit=>!hit.path.includes('/upstairs bookcase/'));
      const wait=async()=>{
        const s=modal.querySelector('.detail-stage');
        if(s.hasAttribute('aria-busy'))await new Promise(resolve=>{
          const observer=new MutationObserver(()=>{observer.disconnect();resolve()});
          observer.observe(s,{attributes:true,attributeFilter:['aria-busy']});
        });
        if(modal.querySelector('.detail-location').textContent.includes('unavailable'))
          throw Error(modal.querySelector('.detail-location').textContent);
      };
      const pending=new Set();
      for(const room of ['parents','parents-loft']){
        for(const item of FarmHouses.make(room,FarmDay.time()).targets)
          if(item.id?.startsWith('scar-'))pending.add(item.id.slice(5));
      }
      for(const key of pending){
        if(!FarmScarborough.open(key))throw Error(key);
        await wait();
        for(const b of modal.querySelectorAll('[data-detail]'))pending.add(b.dataset.detail);
      }
      for(const hit of all){
        hit.open(()=>{});
        await wait();
        const text=modal.querySelector('.detail-items [aria-current=true]')?.textContent;
        if(!text?.endsWith(hit.line))throw Error(hit.path+' '+text);
      }
      return [pending.size, all.length];
    }""")
    assert count[0] >= 149 and count[1] >= 184, count
    assert not errors, errors
    p.context.close()
    print("Passed offline walk, pinch, pan, return to grep,", count[0], "views and", count[1], "indexed labels.")


if __name__ == "__main__":
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
