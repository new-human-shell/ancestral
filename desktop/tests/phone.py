"""Move a real Android UI backup through both Linux commands and back through Android's importer."""
import json
import os
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

desktop = Path(__file__).resolve().parents[1]
with sync_playwright() as pw, tempfile.TemporaryDirectory() as temp:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 390, "height": 810})
    page.goto((desktop.parent / "app/src/main/assets/index.html").as_uri())
    page.locator("#farm-settings").click()
    family = page.evaluate("""() => {
      state = FamilyChanges.plan(state, [
        {op:"addPerson",name:"Rowan",likes:"Café, ＡＰＰＬＥ, 音乐, 𐐀",phone:"+10005550101"},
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
    browser.close()
    print("Android → C family import → C export → Android restore passed, including Unicode hearts, portrait and task links.")
