"""Run against packaged browser assets with synthetic records and model replies only."""
from pathlib import Path
import json
import os
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / "app/src/main/assets/index.html").as_uri()
question = ("Make the Susie family member in this app look slightly less old without changing her birthday. "
            "If you can't do that using the app's current options and abilities then add that ability.")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page(viewport={"width":360,"height":790},is_mobile=True,has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)
    page.add_init_script("""window.calls=[];window.Plan={command(type,data){
      calls.push(JSON.parse(data));
      const reply={type,selected:0,accounts:[{connected:true,signedIn:true}],textModels:[{slug:'fixture'}],result:JSON.stringify(window.answer)};
      setTimeout(()=>window.dispatchEvent(new CustomEvent('plan-result',{detail:reply})),10);
    }}""")
    page.goto(url)
    page.click('#farm-settings')
    page.click('#kit-family')
    page.evaluate("""()=>{
      state=FamilyChanges.plan(state,[
       {op:'addPerson',name:'Susie',birthday:'1951-01-02',relation:'Family',notes:'local-only-note',
        appearance:{hair:'Long waves',shirt:'Blouse',eyes:'#333399'}},
       {op:'addPerson',name:'Rae',age:38,appearance:{visualAge:39}},
       {op:'addProject',title:'Test project',members:['Susie','Rae']}
      ]).next;
      state.drafts[state.members[0].id]='local-only-draft';
      save();render();
    }""")

    def data():
        return page.evaluate("JSON.parse(localStorage.getItem('ancestral.v1'))")

    def ask(text, reply):
        page.evaluate("(r)=>window.answer=r", reply)
        page.fill("#ws-ask",text)
        page.click("#ws-send")
        page.wait_for_selector("#ws-ask:enabled")

    def preview(text, change):
        ask(text, {"changes":[change]})
        return json.loads(page.input_value("#ws-json"))["changes"][0]

    def pixels():
        return page.evaluate("""async()=>{
          const person=state.members[0],images=[];
          for(const kind of ['portrait','full']){
            const img=new Image();img.src=AvatarMaker.image(appearanceFor(person),kind,person.avatar,currentAge(person));
            await img.decode();
            const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
            const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
            images.push(Array.from(new Uint32Array(ctx.getImageData(0,0,img.width,img.height).data.buffer)));
          }
          return images;
        }""")

    original = data()
    before = pixels()
    actual = page.evaluate("currentAge(state.members[0])")
    page.click("#agent-connect")
    ask(question,{"explanation":"Cannot modify the birthday."})
    assert not page.is_visible("#ws-install") and data() == original
    assert "ageDelta" in page.evaluate("calls.at(-1).instructions")
    assert len(page.evaluate("calls.at(-1).instructions")) < 32000
    edit = {"op":"updateAppearance","person":"Susie","ageDelta":-5}
    assert preview(question, edit) == edit
    assert data() == original
    page.click("#ws-install")
    edited = data()
    look = edited["members"][0]["appearance"]
    assert look["visualAge"] == actual - 5
    del look["visualAge"]
    assert edited == original
    after = pixels()
    delta = [sum(x!=y for x,y in zip(a,b)) for a,b in zip(before,after)]
    assert min(delta) > 15, delta
    page.reload()
    page.click('#farm-settings')
    page.click('#kit-family')
    assert pixels() == after
    page.click("#agent-connect")
    page.click("#ws-undo-edit")
    assert original == data() and pixels() == before
    page.click("#agent-connect")
    assert preview("Make Rae look 3 years older", {"op":"updateAppearance","person":"Rae","ageDelta":3})["ageDelta"] == 3
    assert preview("Make Rae look exactly 33", {"op":"updateAppearance","person":"Rae","visualAge":33})["visualAge"] == 33
    assert preview("Reset Rae’s visual age", {"op":"updateAppearance","person":"Rae","visualAge":"auto"})["visualAge"] == "auto"
    page.fill("#ws-ask","Change Rae’s birthday and make her look older")
    assert not page.is_visible("#ws-local")
    ask("Give Susie a blue hat and make the avatar look 46",{"changes":[
        {"op":"updateAppearance","person":"Susie","visualAge":46,"hat":"Beret","hatColor":"#1248BE",
         "glasses":"Round","faceShape":"Oval","brows":"Arched"}]})
    assert data() == original
    page.click("#ws-install")
    person = data()["members"][0]
    look = person["appearance"]
    assert person["birthday"] == "1951-01-02" and person["age"] is None
    assert (look["visualAge"],look["hat"],look["hatColor"],look["glasses"],look["faceShape"],look["brows"]) == (46,4,"#1248be",1,2,2)
    page.click('[data-act=edit-person]')
    page.click('.appearance-disclosure summary')
    assert page.input_value('#visual-age') == '46'
    page.click('[data-visual-step="-5"]')
    assert page.input_value('#visual-age') == '41'
    page.click('[data-visual-step="5"]')
    page.fill('#visual-age','27')
    page.click('#editor button[type=submit]')
    page.reload()
    page.click('#farm-settings')
    page.click('#kit-family')
    assert data()["members"][0]["appearance"]["visualAge"] == 27
    page.evaluate("navigate('family',state.members[0].id)")
    page.click('[data-act=edit-person]')
    page.click('.appearance-disclosure summary')
    page.click('[data-visual-reset]')
    page.click('#editor button[type=submit]')
    restored = data()["members"][0]
    assert "visualAge" not in restored["appearance"]
    assert restored["appearance"]["hat"] == 4 and restored["birthday"] == person["birthday"]
    assert page.evaluate("""()=>{
       const p=state.members[1], plan=FamilyChanges.plan(state,[{op:'updateAppearance',person:'@profile',ageDelta:3}],p.id);
       return plan.next.members[1].appearance.visualAge===42 && p.age===38 &&
         FamilyChanges.plan(state,[{op:'updatePerson',person:'self',appearance:{visualAge:0}}]).next.profile.appearance.visualAge===0;
    }""")
    assert page.evaluate("""()=>{
      const prior=JSON.stringify(state);
      for(const bad of [{ageDelta:0},{ageDelta:1.1},{ageDelta:-200},{visualAge:-1},{visualAge:131},
         {visualAge:'42'},{visualAge:3,ageDelta:2},{ageLook:'Baby',visualAge:'auto'},{ageLook:8},
         {hat:'Not a hat'},{hairColor:'url(x)'},{birthday:'2001-01-01'},{stage:4},{age:42},{sex:'Male'},
         {person:'Unknown',ageDelta:3},{person:'@profile',ageDelta:2}]){
        let rejected=false;
        try {FamilyChanges.plan(state,[{op:'updatePerson',person:'Rae',likes:'Changed'},
          {op:'updateAppearance',person:'Susie',...bad}])}catch{rejected=true}
        if(!rejected||JSON.stringify(state)!==prior)return false;
      }
      return true;
    }""")
    sent = page.evaluate("JSON.stringify(calls)")
    assert all(s not in sent for s in ('1951-01-02','local-only-note','local-only-draft'))
    assert not errors, errors
    browser.close()
    print('PASS visual age, reviewed edits, exact and relative ages, reset, profiles, rejected invalid edits, persistence and undo, changed portrait/full pixels',delta)
