"""Run the packaged WebView UI with a synthetic connected model. No account needed."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
request="Can you add a person named Susie to my family inside this app to prove that the AI connection has the ability to modify the app by sending json or whatever the app's internals for updating itself post install are?"
url=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
 p=b.new_page(viewport={'width':360,'height':795},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(3500)
 # Same synthetic returning player as the other WebView tests. The family
 # itself starts empty, so Undo must restore an empty save.
 p.add_init_script("""
 localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
 localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
 window.calls=[]; window.Plan={command(type,data){
   const args=JSON.parse(data);window.calls.push(args);
   const reply={type,selected:0,accounts:[{connected:true,signedIn:true}],textModels:[{slug:'fixture'}],result:JSON.stringify(window.answer)};
   setTimeout(()=>window.dispatchEvent(new CustomEvent('plan-result',{detail:reply})),15);
 }}""")
 def ask(text,reply):
  p.evaluate('(x)=>window.answer=x',reply)
  p.fill('#ws-ask',text)
  p.click('#ws-send')
  p.wait_for_selector("#ws-ask:enabled")
 def data():
  return p.evaluate('JSON.parse(localStorage.getItem("ancestral.v1"))')
 try:
  p.context.set_offline(True)
  p.goto(url)
  p.click('#farm-settings')
  p.click('#kit-family')
  p.click('#agent-connect')
  ask(request,{'changes':[{'op':'addPerson','name':'Susie'}]})
  rules=p.evaluate('calls.at(-1).instructions')
  assert 'addPerson' in rules and 'changes' in rules and len(rules)<32000
  assert not p.locator('#ws-local').count() and p.text_content('#ws-install')=='Add Susie to Family'
  assert 'ChatGPT' in p.text_content('#ws-preview') and not data()
  p.screenshot(path='build/preview-susie.png')
  p.click('#ws-install')
  assert p.text_content('#main h1')=='Susie' and len(data()['members'])==1
  assert not p.locator('[data-workshop] .ws-card').count()
  p.reload()
  p.click('#farm-settings')
  p.click('#kit-family')
  assert p.inner_text('.family-strip').find('Susie')!=-1
  p.click('#agent-connect')
  ask(request,{'changes':[{'op':'addPerson','name':'susie'}]})
  assert 'already exists' in p.inner_text('#ws-message') and not p.is_visible('#ws-install')
  p.click('#ws-undo-edit')
  assert not data()
  p.reload()
  p.click('#farm-settings')
  p.click('#kit-family')
  p.click('#agent-connect')
  ask(request,{'explanation':'The model supplied no edit.'})
  assert not p.is_visible('#ws-install') and not data()
  ask(request,{'changes':[{'op':'addPerson','name':'Susie'}]})
  p.click('#ws-install')
  assert len(data()['members'])==1
  p.click('#agent-connect')
  ask('Set skills, add an idea and a task',{'changes':[
   {'op':'updatePerson','person':'Susie','skills':'private123'},
   {'op':'addProject','title':'Orchard','members':['Susie','self']},
   {'op':'addTask','title':'Order seeds','project':'Orchard','assignee':'Susie'}]})
  assert p.text_content('#ws-install')=='Apply 3 changes'
  p.click('#ws-install')
  original=data()
  assert original['members'][0]['id']==original['projects'][0]['tasks'][0]['assignee']
  p.reload()
  p.click('#farm-settings')
  p.click('#kit-family')
  p.click('#agent-connect')
  ask('Add someone and complete a task',{'changes':[{'op':'addPerson','name':'Jessie'},{'op':'completeTask','project':'Missing','task':'Task'}]})
  assert 'Missing' in p.text_content('#ws-message') and original==data()
  assert 'private123' not in p.evaluate('JSON.stringify(calls)')
  p.click('#ws-undo-edit')
  assert data()['projects']==[] and data()['members'][0]['skills']==''
  p.click('#agent-connect')
  tool=json.loads((Path(__file__).parent/'workshop-fixtures.json').read_text())['Quick add']
  ask('Design a family member form', tool)
  p.click('#ws-install')
  p.click('nav [data-tab=family]')
  p.fill('.ws-card textarea','Jenny')
  p.click('.ws-mutation button')
  assert 'Jenny' in p.text_content('#ws-preview') and len(data()['members'])==1
  assert not p.input_value('#ws-json')
  p.click('#ws-install')
  p.reload()
  p.click('#farm-settings')
  p.click('#kit-family')
  p.click('nav [data-tab=family]')
  assert p.locator('.ws-records button').count()==2
  assert not p.is_visible('#ws-proposal')
  assert [m['name'] for m in data()['members']]==['Susie','Jenny']
  p.click('.ws-records button:first-of-type')
  assert p.text_content('#main h1')=='Susie'
  p.click('#agent-connect')
  ask('Edit',{'changes':[{'op':'updatePerson','person':'Susie','likes':'Drawing'}]})
  p.evaluate("localStorage.setItem('ancestral.v1',localStorage.getItem('ancestral.v1')+' ')")
  p.click('#ws-install')
  assert 'changed' in p.text_content('#ws-message') and not data()['members'][0]['likes']
  assert not errors,errors
  print('PASS: Susie prompt, preview, native app data, persistence, duplicate and conflict handling, undo, no offline guessing, atomic batches, live lists, reusable forms and privacy')
 except:
  print('Errors',errors,'UI',p.locator('body').inner_text()[:720],flush=True)
  raise
 finally:b.close()
