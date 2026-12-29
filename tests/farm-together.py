"""Two browser installs, using an in-memory instance of the actual Worker.
Set ANCESTRAL_PORCH to an absolute checkout path for ancestral/porch.mjs.
No invitations, push messages or network requests leave this process.
"""
import sys,os,subprocess,tempfile,runpy,json,traceback
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
assert os.environ.get('ANCESTRAL_PORCH'), 'Set ANCESTRAL_PORCH to the hub module path'
td=tempfile.TemporaryDirectory()
out=Path(td.name)
runpy.run_path('ios-web/build.py')['build'](out)
server=subprocess.Popen(['node','tests/porch-test.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,
 env={**os.environ,'TEST_SOCKETS':'1','TEST_FAMILY_PIN':'a'*64,'ANCESTRAL_TEST_CLOCK':'2026-12-28T17:30:00Z'})
sockets=[]
moves=[]
def attach(ws):
 assert '?motion=' in ws.url and 'key=' not in ws.url
 key=len(sockets)
 sockets.append(ws)
 def feed(raw):
  if 'position' in json.loads(raw):moves.append(key)
  server.stdin.write('socket '+json.dumps([key,raw])+'\n')
  server.stdin.flush()
  for peer,value in json.loads(server.stdout.readline()):
   if value is not None:sockets[peer].send(value)
   else:sockets[peer].close()
 ws.on_message(feed)
def respond(route):
 req=route.request
 path=urlparse(req.url).path.split('/ancestral/')[1]
 if req.method=='POST':
  assert path=='api/together'
  if req.post_data_json.get('op')=='trust-me':
   return route.fulfill(status=200,json={'linked':True,'as':'b'*32,'invites':[]})
  server.stdin.write(req.post_data+'\n');server.stdin.flush()
  status,result=json.loads(server.stdout.readline())
  if status!=200:print(status,result)
  return route.fulfill(status=status,json=result)
 f=out/(path or 'index.html')
 if f.is_file():return route.fulfill(path=f)
 return route.fulfill(status=404,body="")
def until(p,expr):
 for _ in range(130):
  if p.evaluate(expr):return
  p.wait_for_timeout(130)
 raise AssertionError(expr)
def tap(p,c):
 el=p.locator(c if c.startswith('#') else '[data-choice="'+c+'"]').first
 el.tap(timeout=10000)
 p.wait_for_timeout(230)
def snap(p,f):
 if os.getenv('SNAPS'):p.screenshot(path=os.getenv('SNAPS')+'/pair-'+f+'.png')
def joined(p):return p.evaluate('FarmGame.inspect().actors.filter(a=>a.id.startsWith("porch:"))')
def run(pw):
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 errors=[]
 def new(context):
  page=context.new_page()
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/*',respond)
  page.route_web_socket('**/*',attach)
  page.set_default_navigation_timeout(60000);page.set_default_timeout(12000)
  # Existing authorized installations can continue older shared stories.
  page.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
    localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
  page.add_init_script('window.shared=null;Object.defineProperty(navigator,"share",{value:async data=>{window.shared=data}})')
  return page
 contexts=[browser.new_context(viewport={'width':360,'height':760},is_mobile=True,has_touch=True,timezone_id=tz,service_workers='block')
           for tz in ('America/New_York','Asia/Tokyo')]
 a,b=map(new,contexts)
 url_home='https://ld0.org/yhwh/ios/ancestral/'
 invite_base='https://ld0.org/ancestral/invite/'
 try:
  a.goto('https://ld0.org/yhwh/ios/ancestral/')
  a.evaluate("FarmTogether.inviteStory('ramya','jason')");tap(a,'porch-share')
  snap(a,'invite')
  url=a.evaluate('shared.url')
  assert url.startswith(invite_base+'#porch=') and url.endswith('.jason.ramya')
  b.goto(url_home+'#'+urlparse(url).fragment)
  snap(b,'knock');tap(b,'porch-knock')
  b.wait_for_selector('.porch-code');a.wait_for_selector('.porch-code');snap(b,'check')
  assert a.locator('.porch-code').inner_text()==b.locator('.porch-code').inner_text()
  tap(a,'porch-accept');tap(a,'porch-go');tap(b,'porch-go')
  until(a,"FarmGame.inspect().actors.some(a=>a.id==='porch:ramya')")
  until(b,"FarmGame.inspect().actors.some(a=>a.id==='porch:jason')")
  print('paired',a.evaluate('FarmLife.role'),b.evaluate('FarmLife.role'),flush=True)
  # One service worker subscription is shared between Mail and the porch.
  # Exercise both directions with a stub manager, without contacting a push provider.
  a.evaluate("""async () => {
    const scope='https://ld0.org/yhwh/ios/ancestral/';
    window.bellTest={unsub:0,cache:await caches.open('ancestral-mail-push'),marker:scope+'mail-bell'};
    const f=bellTest;
    f.make=key=>({options:{applicationServerKey:key.buffer},endpoint:'https://fcm.googleapis.com/fcm/send/test-device',
      unsubscribe:async()=>{f.sub=null;f.unsub++;return true}});
    f.sub=f.make(new Uint8Array([2,3]));
    await f.cache.put(f.marker,new Response('on'));
    Object.defineProperty(navigator.serviceWorker,'ready',{value:Promise.resolve({scope,pushManager:{
      getSubscription:async()=>f.sub, subscribe:async opts=>f.sub=f.make(opts.applicationServerKey)}})});
    window.PushManager??=class {};
    window.Notification=class { static requestPermission(){return Promise.resolve('granted')} };
    FarmTogether.menu();
  }""")
  tap(a,'porch-key');tap(a,'porch-alerts');tap(a,'porch-subscribe')
  until(a,"document.querySelector('.porch-hint').textContent.includes('mailbox first')")
  assert a.evaluate("bellTest.unsub===0")
  a.evaluate("bellTest.sub=null")
  tap(a,'porch-subscribe')
  until(a,"document.querySelector('.porch-hint').textContent.includes('bell is on')")
  assert not a.evaluate("async()=>!!(await bellTest.cache.match(bellTest.marker))")
  a.evaluate("bellTest.sub=bellTest.make(new Uint8Array([4,5]))")
  tap(a,'porch-alerts')
  until(a,"document.querySelector('.porch-hint').textContent.includes('quiet')")
  assert a.evaluate("bellTest.unsub===0&&!!bellTest.sub")
  a.evaluate("closeModal()")
  print('Porch and mailbox alerts never silently replace each other',flush=True)
  until(a,"FarmMotion.delay(['ramya'],true)>1000")
  until(b,"FarmMotion.delay(['jason'],true)>1000")
  moves.clear()
  b.keyboard.down('ArrowRight');b.wait_for_timeout(470);b.keyboard.up('ArrowRight')
  until(a,"FarmGame.inspect().actors.some(a=>a.id==='porch:ramya'&&a.x>19)")
  assert len(moves)>=3, moves
  print('Live motion packets',len(moves),flush=True)
  assert joined(a)[0]["label"]=="Ramya" and joined(b)[0]["label"]=="Jason";snap(a,'movement')
  a.evaluate("FarmGame.walkTo({kind:'person',id:'porch:ramya'})")
  at=a.evaluate('FarmGame.presence()')
  assert at['day']==20261228 and at['place'],at
  tap(a,'porch-memory');a.locator('.porch-box').fill('Our afternoon at home. <3 & <>')
  tap(a,'porch-send')
  b.evaluate("FarmTogether.menu()");tap(b,'porch-letters');tap(b,'porch-yes')
  until(a,'document.querySelector("#modal").innerText.includes("★")')
  assert a.evaluate("FarmReconnections.entries().some(e=>e.kind==='player' && e.caption.includes('Ramya'))")
  assert b.evaluate("FarmReconnections.entries().some(e=>e.kind==='player' && e.caption.includes('Jason'))")
  snap(a,'letters')
  print('double consent',flush=True)
  a.evaluate("closeModal()")
  star=a.evaluate("""() => {
    const rect=document.querySelector('#farm-canvas').getBoundingClientRect();
    const {width,height}=FarmGame.inspect();
    return [rect.left+12*rect.width/width,rect.top+30*rect.height/height];
  }""")
  a.touchscreen.tap(*star)
  a.wait_for_selector('[data-choice=shared-letters]')
  assert 'Our afternoon at home. <3 & <>' in a.locator('#modal').text_content()
  a.evaluate("closeModal(); FarmKin.mirror()")
  assert a.locator('[data-choice=mirror-together]').count()==1
  assert a.locator('[data-choice=mirror-switch]').count()==0
  a.evaluate("closeModal();FarmGame.goHome()");b.evaluate("FarmGame.goHome()")
  until(a,"FarmGame.inspect().actors.some(a=>a.id==='porch:ramya')")
  for page,key in [(a,'ramya'),(b,'jason')]:
   until(page,"FarmGame.inspect().actors.filter(a=>a.role==='"+key+"').length===1")
  a.evaluate("FarmTogether.menu()")
  assert not a.locator('[data-choice=porch-walk]').count()
  b.evaluate("FarmGame.visitPlace('panera')")
  a.wait_for_selector('[data-choice=porch-walk]')
  assert 'Panera' in a.locator('.porch-status').inner_text()
  tap(a,'porch-walk')
  assert a.evaluate("FarmGame.presence().place==='rabbit' && FarmTowns.guiding==='austin'")
  b.evaluate("FarmGame.goHome()")
  until(a,"FarmGame.inspect().actors.some(a=>a.id==='porch:ramya')")
  a.evaluate("FarmDay.previewMoment(Date.UTC(2016,3,3,12)/60000)")
  until(a,"!FarmGame.inspect().actors.some(a=>a.id==='porch:ramya')")
  a.evaluate("{const n=FarmWorld.now();FarmDay.previewMoment(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate(),12)/60000)}")
  until(a,"FarmGame.inspect().actors.some(a=>a.id==='porch:ramya')")
  # Same holiday room on two devices many time zones apart. A clean hide
  # immediately returns control to the routine. A lost tab falls back to it too.
  for p in (a,b):
   p.evaluate('FarmGame.visitParents()')
   assert p.evaluate('FarmWorld.now().getHours()')==11
  until(a,"FarmTogether.peerRole()==='ramya'&&FarmGame.inspect().actors.some(a=>a.id==='porch:ramya')")
  auto="!FarmTogether.peerRole()&&FarmGame.inspect().actors.filter(x=>x.role==='ramya'&&!x.id.startsWith('porch:')).length===1"
  b.evaluate("window.dispatchEvent(new Event('pagehide'))")
  until(a,auto)
  a.evaluate('FarmTogether.menu()')
  assert 'Wilmington' in a.locator('.porch-status').inner_text()
  a.evaluate('closeModal()')
  b.evaluate("window.dispatchEvent(new Event('pageshow'))")
  until(a,"FarmTogether.peerRole()==='ramya'&&FarmGame.inspect().actors.filter(a=>a.role==='ramya').length===1")
  b.close()
  until(a,auto)
  print('handoff after hide, resume and actual tab close',flush=True)
  a.close()
  server.stdin.write('restart\n');server.stdin.flush();assert server.stdout.readline().strip()=='ok'
  for context in contexts:
   context.add_init_script("""const room=JSON.parse(localStorage.getItem('ancestral.porch.v1'));
     if(room)localStorage.setItem('ancestral.lastWalk.'+room.id, String(Date.now()-90000));""")
  a,b=map(new,contexts)
  for p in (a,b):
   p.goto(url_home)
   until(p,"FarmTogether.active()&&FarmWorld.now().getHours()===11")
   until(p,"FarmTogether.remembered("+json.dumps(at['place'])+",20261228)?.agreed")
  until(a,"FarmTogether.peerRole()==='ramya'")
  until(b,"FarmTogether.peerRole()==='jason'")
  assert a.evaluate('FarmTogether.worldId()')==b.evaluate('FarmTogether.worldId()')
  print('both devices returned, same world after server restart',flush=True)
  b.reload()
  until(b,"FarmGame.inspect().role==='ramya'");b.evaluate("FarmTogether.menu()");tap(b,'porch-key');tap(b,'porch-pause')
  until(a,"!FarmGame.inspect().actors.some(a=>a.id==='porch:ramya')")
  print('away',a.evaluate('FarmGame.inspect().actors.map(a=>a.role)'),flush=True)
  a.evaluate("FarmTogether.menu()");tap(a,'porch-key');tap(a,'porch-end');tap(a,'porch-close')
  until(a,'!localStorage.getItem("ancestral.porch.v1")')
  # The other role can start the invitation from inside the house.
  # Both should appear in Wilmington without standing on top of each other.
  for ctx in contexts:ctx.close()
  for host,guest in (('ramya','jason'),('mei','ramya'),('jason','mei'),('jason','ramya'),('jason','luna')):
   a,b=[new(browser.new_context(viewport={'width':360,'height':760},is_mobile=True,has_touch=True,
               timezone_id='America/New_York',service_workers='block')) for _ in range(2)]
   b.goto(url_home)
   b.locator('[data-player='+host+']').tap()
   b.evaluate('FarmGame.visitParents()')
   b.evaluate('([guest,host])=>FarmTogether.inviteStory(guest,host)',[guest,host])
   tap(b,'porch-share')
   message=b.evaluate('shared.text+"\\n"+shared.url')
   assert invite_base+'#porch=' in message and message.endswith('.'+host+'.'+guest)
   assert url_home not in message
   a.goto(url_home)
   tap(a,'welcome-invite')
   a.fill('[aria-label="Invitation or reply"]',message)
   tap(a,'keys-read')
   assert 'Play as '+guest.title() in a.locator('[data-choice=porch-knock]').inner_text()
   tap(a,'porch-knock')
   b.wait_for_selector('.porch-code')
   assert b.locator('.porch-code').inner_text()==a.locator('.porch-code').inner_text()
   tap(b,'porch-accept');tap(a,'porch-go');tap(b,'porch-go')
   for p,key in ((a,host),(b,guest)):
    until(p,"FarmGame.inspect().actors.some(x=>x.id==='porch:"+key+"')")
    assert p.evaluate("FarmGame.presence().place==='parents'")
    assert p.locator('.kin-first').count()==0
    assert p.evaluate('FarmTogether.members()')==[key]
    assert p.evaluate("k=>!FarmGame.inspect().actors.some(x=>x.id==='story:'+k)",key)
   assert a.evaluate('FarmLife.role')==guest and b.evaluate('FarmLife.role')==host
   assert a.evaluate('FarmGame.presence().x')!=b.evaluate('FarmGame.presence().x')
   a.close()
   until(b,"!FarmTogether.peerRole()")
   b.evaluate("FarmTogether.menu()");tap(b,'porch-key');tap(b,'porch-end');tap(b,'porch-close')
   until(b,'!localStorage.getItem("ancestral.porch.v1")')
   b.close()
   print(host,'hosted,',guest,'joined and left',flush=True)
  assert not errors,errors
  print('SUCCESS',flush=True)
 except Exception:
  print(errors,flush=True)
  for name,page in [('a',a),('b',b)]:
   try:
    snap(page,'failed'+name)
   except:pass
  traceback.print_exc()
  raise
 finally:browser.close()
try:
 with sync_playwright() as pw:run(pw)
finally:server.terminate()
