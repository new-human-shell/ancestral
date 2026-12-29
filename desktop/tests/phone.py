"""Move a real Android UI backup through both Linux commands and back through Android's importer."""
from contextlib import closing
import json
import os
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from pty_app import Session, run_cli

desktop = Path(__file__).resolve().parents[1]
with sync_playwright() as pw, tempfile.TemporaryDirectory() as temp:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 390, "height": 810})
    # Exercise the backup UI on a previously verified installation.
    page.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    page.context.set_offline(True)
    page.goto((desktop.parent / "app/src/main/assets/index.html").as_uri())
    page.locator("#farm-settings").click()
    family = page.evaluate("""() => {
      state = FamilyChanges.plan(state, [
        {op:"addPerson",name:"Rowan",sex:"Male",birthday:"1950-05-02",likes:"Café, ＡＰＰＬＥ, 音乐, 𐐀",phone:"+10005550101"},
        {op:"updateAppearance",person:"Rowan",hair:"Bob",skin:"#ba8466"},
        {op:"addProject",title:"Orchard",members:["Rowan"]},
        {op:"addTask",project:"Orchard",title:"Choose a pear",assignee:"Rowan",done:true}
      ]).next;
      state.settings.smsFooter = "From my farm."; state.settings.smsFooterEnabled = false;
      state.members.find(p => p.name === "Rowan").voice = {
        version: 1, guidance: "Quietly observant. Calls me Finch.",
        lines: ["elm","beech","pear","apple","ash","birch","oak","lime"].map(s=>"Finch, the "+s+" has new leaves.")
      };
      state.members.push(person({name:"Clover", relation:"Rabbit", pet:{species:"rabbit",breed:"angora"}, likes:"Hay"}, "clover"));
      delete state.heartStart; return state;
    }""")
    tmp = Path(temp)
    backup = tmp / "from-phone.json"
    backup.write_text(json.dumps(family, ensure_ascii=False))
    env = {**os.environ, "ANCESTRAL_HOME": str(tmp / "family")}
    subprocess.run([desktop / "ancestral", "--import", backup], env=env, check=True)
    output = tmp / "from-linux.json"
    subprocess.run([desktop / "ancestral", "--export", output], env=env, check=True)
    migrated = json.loads(output.read_text())
    member = next(p for p in migrated["members"] if p["name"] == "Rowan")
    expected = page.evaluate("family => normalize(family).heartStart.people", family)
    assert sorted(expected[member["id"]]) == sorted(migrated["heartStart"]["people"][member["id"]])
    page.evaluate("raw => receiveBackup(raw)", output.read_text())
    page.locator('#editor button[type=submit]').click()
    actual = page.evaluate("() => JSON.parse(JSON.stringify(state))")
    restored = next(p for p in actual["members"] if p["name"] == "Rowan")
    idea = next(p for p in actual["projects"] if p["title"] == "Orchard")
    assert restored["voice"] == member["voice"] == family["members"][0]["voice"]
    assert restored["phone"] == "+10005550101" and restored["appearance"] == member["appearance"]
    assert idea["members"] == [restored["id"]] and idea["tasks"][0]["done"]
    assert idea["tasks"][0]["assignee"] == restored["id"]
    assert not actual["settings"]["smsFooterEnabled"] and actual["settings"]["smsFooter"] == "From my farm."
    assert page.evaluate("() => heartPoints(state.members.find(p=>p.name==='Rowan'))") == 0
    clover = next(p for p in actual["members"] if p["id"] == "clover")
    assert clover["pet"] == {"species":"rabbit","breed":"angora"} and clover["likes"] == "Hay"
    # Browse the native picker without changing a profile, then compare each applied
    # look to its mobile counterpart. Only appearance should differ in the backup.
    presets = page.evaluate("""() => {
        const p = state.members.find(m=>m.name==='Rowan');
        return AvatarMaker.namedPresets.map(({id,label})=>[label, AvatarMaker.namedPreset(id,p.sex,ageStage(p))]);
    }""")
    looks = dict(presets)
    assert looks["Nash"]["stature"] == "tall" and looks["Nash"]["facial"] == 9
    assert all(looks["Nash"][k] == looks["Gage"][k] for k in ("hair","eyeShape","faceShape","noseShape"))
    assert looks["Nash"]["skin"] == "#ecb38e"
    assert looks["Taylor"]["stature"] == "short" and looks["Scott"]["cane"]
    assert looks["Gage"]["hair"] == 26 and looks["Gage"]["facial"] == 14
    assert looks["Campbell"]["hat"] == 17 and not looks["Campbell"]["facial"]
    assert (looks["Campbell"]["faceShape"], looks["Campbell"]["noseShape"], looks["Campbell"]["shirt"]) == (5, 5, 15)
    for label in ("Gage", "Campbell"):
        assert not looks[label]["ageLook"] and "visualAge" not in looks[label]
    with closing(Session(env, "xterm-256color")) as app:
        app.expect("Farm lane")
        app.press("m", "The homestead")
        app.press("1", "Open a profile")
        app.press("jjj\r", "Open conversation")
        app.press("\r", "Appearance…")
        app.press("j" * 10 + "\r", "Presets…")
        app.press("\r", "Appearance presets")
        app.press("jq", "Presets…")
        run_cli(env, "--export", output)
        assert json.loads(output.read_text()) == migrated
        for i, (label, look) in enumerate(presets):
            app.press("\r", label)
            app.press("j\r" if i else "\x1b[<0;8;6M", "Presets…")
            run_cli(env, "--export", output)
            member["appearance"] = look
            exported = json.loads(output.read_text())
            assert exported == migrated, label
            assert page.evaluate("data => normalize(data).members[0].appearance", exported) == look, label
        # The chosen expression can still be edited like any other feature.
        app.press("j" * 6 + "\r", "Enter  Choose")
        app.press("k\r" if look["expression"] else "j\r", "Presets…")
        run_cli(env, "--export", output)
        member["appearance"]["expression"] += -1 if look["expression"] else 1
        assert json.loads(output.read_text()) == migrated
    assert page.evaluate("data => normalize(data).members[0].appearance", migrated) == member["appearance"]
    browser.close()
    print("Android → C family import → C export → Android restore passed, including Unicode hearts, portrait presets and task links.")
