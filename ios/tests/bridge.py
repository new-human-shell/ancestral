"""Exercise the real iOS JavaScript bridge and shared screens with synthetic native replies."""
from pathlib import Path
import os
import re
import struct
import sys
import json
import plistlib
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tests'))
import farm

HOST = """
window.calls = [];
window.prompt = (title, input) => {
  if (title !== 'ancestral-family-store') throw Error(title);
  const [op,...args] = JSON.parse(input);
  if (op === 'wobotVoices') return JSON.stringify({
    voices:[{id:'test.voice',name:'Robin',lang:'en-US'}], interruptible:true});
  if (op === 'foosballEnabled') return JSON.stringify(window.foosballOptedIn===true);
  if (op === 'mailEnabled') return JSON.stringify(window.mailOptedIn===true);
  if (op === 'whatEnabled') return JSON.stringify(!!args[0] && window.whatView===args[0]);
  if (op === 'spaceReceipt') return JSON.stringify(window.verifyReceipt?.(...args)===true);
  const current = localStorage.getItem('family') || '';
  if (op === 'playerRead') return JSON.stringify(sessionStorage[args[0]]||'');
  if (op === 'playerWrite') {sessionStorage[args[0]]=args[1];return 'true';}
  if (op === 'load') return JSON.stringify(current);
  if (op === 'canUndo') return JSON.stringify(!!localStorage.undo);
  if (op === 'save') {localStorage.family=args[0];return 'true';}
  if (op === 'saveAgent' && args[0] === current) {
    localStorage.undo=current;localStorage.family=args[1];return 'true';
  }
  if (op === 'undo' && args[0] === current && localStorage.undo) {
    localStorage.family=localStorage.undo;localStorage.removeItem('undo');return 'true';
  }
  return 'false';
};
window.webkit = {messageHandlers:{homestead:{postMessage(packet){
  const {op,args}=packet;calls.push(packet);
  if(op==='porchRequest'){
    const [id,raw]=args, msg=JSON.parse(raw);
    if(msg.op==='mail-sync')queueMicrotask(()=>porchResult(id,200,{entries:[],seq:0,code:'4'.repeat(16)}));
    if(msg.op==='space-access')queueMicrotask(()=>porchResult(id,200,{grant:null}));
    if(msg.op==='trust-me')queueMicrotask(()=>porchResult(id,200,{linked:true,owner:true,as:'jason',invites:[]}));
    if(msg.op==='identity-list')queueMicrotask(()=>porchResult(id,200,{assignments:window.assigned?[window.assigned]:[]}));
    if(msg.op==='identity-request')queueMicrotask(()=>porchResult(id,200,{waiting:true,delivery:'sms'}));
    if(msg.op==='identity-check')queueMicrotask(()=>porchResult(id,200,{waiting:true,done:false}));
    if(msg.op==='identity-assign')window.assigned={name:msg.profile.name,role:'p123456789abc',email:msg.email,
      phone:msg.phone};
    if(msg.op==='identity-assign')queueMicrotask(()=>porchResult(id,200,{
      role:'p123456789abc',name:msg.profile.name,host:'jason',group:'home'
    }));
  }
  if(op==='foosballConfigure'){
    window.foosballOptedIn=args[1]==='1';
    window.dispatchEvent(new Event('ancestral-foosball-change'));
  }
  if(op==='mailConfigure'){
    window.mailOptedIn=args[2]==='1'&&!window.rejectMail;
    window.dispatchEvent(new Event('ancestral-mail-change'));
  }
  if(op==='whatConfigure'){
    window.whatView=args[0];
    window.dispatchEvent(new Event('ancestral-what-alerts'));
  }
  if(op==='mail') {
    const [id,action]=args;
    const payload={status:{phone:''},inbox:{threads:[]}}[action];
    queueMicrotask(()=>mailResult(id,!!payload,payload||'fixture rejected request'));
  }
  if(op==='agent'){
    const [type,raw]=args;
    const data=JSON.parse(raw);
    if(type==='voiceLogin')localStorage.connected='1';
    const connected=localStorage.connected==='1'||!!window.wobotAccount;
    const result={type, requestId:data.requestId, label:connected?'ChatGPT handoff':'ChatGPT or OpenAI API',
      manual:connected,selected:connected?0:-1,accounts:connected?[{email:'ChatGPT handoff',connected:true,signedIn:true}]:[]};
    if(window.wobotAccount){
      Object.assign(result,{label:'ChatGPT plan',manual:false,accounts:[{email:'wobot@example.com',connected:true}]});
      if(type==='generateVoice')result.result='Look at the ducks.';
    }else if(type==='generateVoice'){
      const {personName,personId}=JSON.parse(data.input);
      result.result=JSON.stringify({version:1,personName,personId,
        lines:Array.from({length:12},(_,n)=>'Finch, there are '+(n+1)+' peaches in the bowl.')});
    }
    queueMicrotask(()=>window.dispatchEvent(new CustomEvent('plan-result',{detail:result})));
  }
}},gameIcon:{async postMessage(request) {
  if(request==='current')return Number(localStorage.icon||0);
  calls.push({op:'icon',args:[request]});
  if(window.failIcon)throw Error('unavailable');
  if(window.denyIcon||!/^(?:[0-9]|1[01])$/.test(request))return false;
  localStorage.icon=request;
  return true;
}}}};
"""

def check_icons(page):
    config = (ROOT/'ios/Build.xcconfig').read_text()
    settings = dict(re.findall(r'^ASSETCATALOG_COMPILER_(\w+)\s*=\s*(.+)$', config, re.M))
    names = [settings['APPICON_NAME'], *settings['ALTERNATE_APPICON_NAMES'].split()]
    assert names == ['AppIcon', *(f'Alt{i}' for i in range(1, 12))]
    icons = set()
    for name in names:
        folder = ROOT / 'ios/Ancestral/Assets.xcassets' / (name + '.appiconset')
        image = json.loads((folder/'Contents.json').read_text())['images'][0]
        assert image['idiom'] == 'universal' and image['size'] == '1024x1024'
        data = (folder/image['filename']).read_bytes()
        assert data.startswith(b'\x89PNG\r\n\x1a\n')
        assert struct.unpack_from('>IIBB', data, 16) == (1024, 1024, 8, 2), name
        icons.add(data)
    assert len(icons) == len(names)
    # Reloading the game must leave the system choice alone.
    assert page.evaluate('AncestralIconIOS.gameIcon()') == 0
    assert page.evaluate("""async()=>{
      for(const x of [-1, 12, 1.5, NaN, Infinity, true, null, '1', {}])
        if(await AncestralIconIOS.setGameIcon(x)!==false)return false;
      return !calls.some(c=>c.op==='icon');
    }""")
    for index in range(1, len(names)):
        assert page.evaluate('n=>AncestralIconIOS.setGameIcon(n)', index) is True
        assert page.evaluate('AncestralIconIOS.gameIcon()') == index
    page.reload()
    expect(page.locator('#farm-settings')).to_be_visible()
    assert page.evaluate('AncestralIconIOS.gameIcon()') == 11
    assert not page.evaluate("calls.some(c=>c.op==='icon')")
    for flag in ['denyIcon', 'failIcon']:
        page.evaluate('flag=>window[flag]=true', flag)
        assert page.evaluate('AncestralIconIOS.setGameIcon(0)') is False
        assert page.evaluate('AncestralIconIOS.gameIcon()') == 11
        page.evaluate('flag=>window[flag]=false', flag)
    assert page.evaluate('AncestralIconIOS.setGameIcon(0)') is True
    assert page.evaluate('AncestralIconIOS.gameIcon()') == 0

def check_invitation_scheme(page):
    plist=plistlib.loads((ROOT/'ios/Ancestral/Info.plist').read_bytes())
    assert all('ancestral-invite' not in item['CFBundleURLSchemes'] for item in plist.get('CFBundleURLTypes', []))
    assert any('ancestral-home' in item['CFBundleURLSchemes'] for item in plist['CFBundleURLTypes'])
    delegate=(ROOT/'ios/Ancestral/AppDelegate.swift').read_text()
    assert 'ancestral-invite://' not in delegate
    assert 'absoluteString == "ancestral-home://return/"' in delegate
    assert page.evaluate("typeof PorchNative.openInvitationPaste === 'undefined'")

def check_signed_out_startup(browser, swift):
    # Exercise the native launch probe verbatim against the real first-run
    # and waiting screens. Checking only the signed-in farm missed both.
    probe=re.search(r'let startupCheck = "([^"]+)"', swift)[1]
    resume=re.search(r'func resumeSignIn\(\).*?call\("([^"]+)"', swift, re.S)[1]
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.add_init_script(HOST+'\n'+(ROOT/'ios/Ancestral/Bridge.js').read_text())
    page.goto((farm.ASSETS/'index.html').as_uri())
    expect(page.locator('.invite-entry')).to_be_visible()
    assert page.evaluate(probe) and not page.evaluate('FarmFamilyKeys.authorized()')
    page.fill('.invite-entry','202-555-0123')
    page.tap('[data-choice=keys-read]')
    expect(page.locator('.sign-in-delivery')).to_be_visible()
    assert page.evaluate(probe)
    page.reload()
    expect(page.locator('.sign-in-delivery')).to_be_visible()
    assert page.evaluate(probe)
    page.wait_for_function("!document.querySelector('[data-checking]') && FarmJoin.waiting()")
    page.evaluate('()=>{calls.length=0;'+resume+'}')
    assert page.evaluate("""calls.some(c=>c.op==='porchRequest' &&
        JSON.parse(c.args[1]).op==='identity-check' &&
        JSON.parse(c.args[1]).key===JSON.parse(sessionStorage.pending).key)""")
    assert not page.evaluate('FarmFamilyKeys.authorized()')
    page.evaluate("document.body.innerHTML=''")
    assert not page.evaluate(probe)
    page.close()

def check_wobot(page):
    assert 'WobotReader.swift in Sources' in (ROOT/'ios/Ancestral.xcodeproj/project.pbxproj').read_text()
    assert page.evaluate("Plan.cancelVoiceByID===true")
    page.evaluate("window.wobotAccount=true")
    page.locator('#wb-pick').set_input_files(str(farm.ASSETS / 'art/icon0.png'))
    expect(page.locator('#wb-preview')).to_be_visible()
    asks = "calls.filter(c=>c.op==='agent'&&c.args[0]==='generateVoice')"
    assert not page.evaluate(asks)
    page.tap('#wb-ask')
    expect(page.locator('#wb-reply')).to_have_text('Look at the ducks.')
    request = page.evaluate("JSON.parse(" + asks + ".at(-1).args[1])")
    assert request['jpeg'].startswith('/9j/') and len(request['jpeg']) <= 2796204
    assert request['input'] == 'Find #3 & 門' and request['email'] == 'wobot@example.com'
    page.select_option('#wb-voice', 'test.voice')
    page.check('#wb-interrupt')
    page.tap('#wb-read')
    page.uncheck('#wb-interrupt')
    page.select_option('#wb-voice', '')
    page.tap('#wb-read')
    # A delayed callback from the first session must not stop the second.
    page.evaluate("""() => {
      const id = calls.filter(c=>c.op==='wobotRead')[0].args[0];
      dispatchEvent(new CustomEvent('wobot-speech',{detail:{id,speaking:false}}));
    }""")
    expect(page.locator('#wb-read')).to_have_text('Stop')
    page.tap('#wb-draft')
    expect(page.locator('#wb-read')).to_have_text('Read aloud')
    readings=page.evaluate("calls.filter(c=>c.op==='wobotRead'||c.op==='wobotStop')")
    first, second = readings[0]['args'][0], readings[2]['args'][0]
    assert first and second and first != second
    assert readings == [
        {'op':'wobotRead','args':[first,'Look at the ducks.','test.voice','1']},
        {'op':'wobotStop','args':[first]},
        {'op':'wobotRead','args':[second,'Look at the ducks.','','0']},
        {'op':'wobotStop','args':[second]}]
    page.evaluate("window.wobotAccount=false")


def check_foosball(page):
    native=ROOT/'ios/Ancestral'
    assert 'FoosballNotifications.swift in Sources' in (ROOT/'ios/Ancestral.xcodeproj/project.pbxproj').read_text()
    assert 'home.openFoosball(invite)' in (native/'AppDelegate.swift').read_text()
    controller=(native/'HomesteadViewController.swift').read_text()
    assert 'window.FarmFoosball?.openInvite(invite)' in controller
    assert 'pendingFoosball = id' in controller
    assert 'await FoosballNotifications.refresh()' in (native/'MailNotifications.swift').read_text()
    alerts=(native/'FoosballNotifications.swift').read_text()
    assert 'game:alert["game"] as? String' in alerts
    assert 'game == "abc"' in alerts
    assert 'You’ve been invited to play ABC House.' in alerts
    assert 'That ABC House invitation ended. Maybe next time.' in alerts
    assert 'game == "tilt"' in alerts
    assert 'You’ve been invited to dance at Tilt.' in alerts
    assert 'That Tilt dance invitation ended. Maybe next time.' in alerts
    assert not page.evaluate('AncestralFoosball.enabled()')
    for room in ['family','b'*32]:
        page.evaluate("room=>AncestralFoosball.configure('a'.repeat(64),true,room)", room)
        assert page.evaluate('AncestralFoosball.enabled() && !AncestralMail.enabled()')
        assert page.evaluate("calls.filter(x=>x.op==='foosballConfigure').at(-1).args")==['a'*64,'1',room]
    page.evaluate("""() => {
      const invite='f'.repeat(32);
      for(const kind of ['invite','cancel','abc-invite','abc-cancel','tilt-invite','tilt-cancel','clear',
                         'abc-clear','tilt-clear','untrusted'])AncestralFoosball.notify(invite,kind);
      for(const kind of ['invite','abc-invite','tilt-invite','tilt-cancel']){
        for(const id of ['invalid',invite+'f',invite.toUpperCase(),null])AncestralFoosball.notify(id,kind);
      }
    }""")
    assert page.evaluate("calls.filter(x=>x.op==='foosballNotify').map(x=>x.args)")==[
        ['f'*32,kind] for kind in ['invite','cancel','abc-invite','abc-cancel','tilt-invite','tilt-cancel','clear']]
    page.evaluate("AncestralFoosball.configure('',false,'family')")
    assert not page.evaluate('AncestralFoosball.enabled()')
    page.evaluate("AncestralFoosball.configure('b'.repeat(64),true,'not a room')")
    assert not page.evaluate('AncestralFoosball.enabled()')


def check_what(page):
    native=ROOT/'ios/Ancestral'
    assert 'WhatNotifications.swift in Sources' in (ROOT/'ios/Ancestral.xcodeproj/project.pbxproj').read_text()
    delegate=(native/'AppDelegate.swift').read_text()
    assert 'WhatNotifications.tap(tap.identifier)' in delegate
    assert 'UIApplication.backgroundRefreshStatusDidChangeNotification' in delegate
    assert 'WhatNotifications.refresh()' in (native/'MailNotifications.swift').read_text()
    source=(native/'WhatNotifications.swift').read_text()
    # Submission can fail temporarily. It must not revoke the account grant.
    for method in ['configure', 'reconcile']:
        body=source.split('static func '+method+'(',1)[1].split('\n    }',1)[0]
        assert 'MailNotifications.schedule()' in (line.strip() for line in body.splitlines())
    assert '"what-list"' in source and '"what-ack"' not in source
    assert 'UNNotificationAttachment(' in source
    assert page.evaluate("""()=>{
      const view='family.'+'a'.repeat(32)+'.jason.jason.'+'b'.repeat(64), player='c'.repeat(32);
      const api=window.AncestralMail, start=calls.length;
      api.whatConfigure(view,player,19);
      if(!api.whatEnabled(view)||api.whatEnabled(view+'x')||api.enabled())return false;
      api.whatRefresh(view,player,20,true,false);
      api.whatRefresh(view,player,20,false);
      api.whatRefresh(view,player,23,true,true,'[21,23]');
      for(const seq of [-1, 1.5, '20', Infinity, Number.MAX_SAFE_INTEGER + 1])
        api.whatRefresh(view,player,seq,true,false);
      api.whatConfigure('','');
      const events=calls.slice(start).filter(c=>c.op.startsWith('what')).map(c=>[c.op,...c.args]);
      return !api.whatEnabled(view) && JSON.stringify(events)===JSON.stringify([
        ['whatConfigure',view,player,'19'],['whatRefresh',view,player,'20','1','0'],
        ['whatRefresh',view,player,'20','0','1'],['whatRefresh',view,player,'23','1','1','[21,23]'],
        ['whatConfigure','','','0']
      ]);
    }""")

def check_mail(page):
    plist=plistlib.loads((ROOT/'ios/Ancestral/Info.plist').read_bytes())
    assert 'fetch' in plist['UIBackgroundModes']
    assert 'org.rootenterprise.ancestral.mail' in plist['BGTaskSchedulerPermittedIdentifiers']
    assert 'MailNotifications.swift in Sources' in (ROOT/'ios/Ancestral.xcodeproj/project.pbxproj').read_text()
    assert not page.evaluate('AncestralMail.enabled()')
    page.evaluate("""() => {
      window.mailChanged=0;
      window.addEventListener('ancestral-mail-change',()=>window.mailChanged++);
      window.rejectMail=true;
      AncestralMail.configure('c'.repeat(64),17,true);
    }""")
    assert not page.evaluate('AncestralMail.enabled()')
    page.evaluate("window.rejectMail=false;AncestralMail.configure('c'.repeat(64),18,true)")
    assert page.evaluate('AncestralMail.enabled()')
    assert page.evaluate("calls.filter(x=>x.op==='mailConfigure').at(-1).args")==['c'*64,'18','1']
    page.evaluate("AncestralMail.configure('c'.repeat(64),18,false)")
    assert not page.evaluate('AncestralMail.enabled()')
    assert page.evaluate("calls.filter(x=>x.op==='mailConfigure').at(-1).args")==['','0','0']
    page.evaluate("AncestralMail.configure('untrusted',0,true)")
    assert not page.evaluate('AncestralMail.enabled()')
    assert page.evaluate('window.mailChanged')==4
    page.evaluate('FarmMail.open()')
    page.locator('.postbox summary').tap()
    bell=page.locator('[data-post="bell"]')
    expect(bell).to_have_text('Notify my phone')
    bell.tap()
    expect(bell).to_have_text('Turn off alerts')
    assert page.evaluate("calls.filter(x=>x.op==='mailConfigure').at(-1).args[0]===localStorage.getItem('ancestral.family-device.v1')")
    bell.tap()
    expect(bell).to_have_text('Notify my phone')
    page.evaluate('closeModal()')

def check_native_receipt(browser):
    # Simulate a WKWebView custom URL scheme with no WebCrypto. Only a
    # positive response from the bundled native verifier may restore a grant.
    page=browser.new_page()
    page.route('https://ios.invalid/',lambda r:r.fulfill(status=200,content_type='text/html',body='<body>'))
    page.goto('https://ios.invalid/')
    page.add_script_tag(content=HOST+(ROOT/'ios/Ancestral/Bridge.js').read_text())
    request = json.dumps({'id':'fixture', 'op':'folders'})
    assert page.evaluate("""raw=>{
      TubeFiles.request(raw)
      return calls.at(-1)
    }""", request)=={'op':'tubes','args':[request]}
    plist=plistlib.loads((ROOT/'ios/Ancestral/Info.plist').read_bytes())
    assert plist['UIFileSharingEnabled'] and plist['LSSupportsOpeningDocumentsInPlace']
    assert 'audio' in plist['UIBackgroundModes']
    assert 'LocalSoundtrack.swift in Sources' in (ROOT/'ios/Ancestral.xcodeproj/project.pbxproj').read_text()
    assert page.evaluate("""() => {
      for (const url of ['file:///tmp/video.mov','http://example.com/','https://me:pass@example.com/',
        'https://example.com:8443/','https://example.com/'+'x'.repeat(2048),'https://example.com:443/clip'])
        PorchNative.openWhatLink(url);
      return calls.filter(c=>c.op==='openWhatLink');
    }""")==[{'op':'openWhatLink','args':['https://example.com/clip']}]
    page.evaluate("""() => {
      Object.defineProperty(window.crypto,'subtle',{value:undefined});
      window.FarmTogether={familyActive:()=>false,transport:async()=>({code:0})};
      window.FarmLife={role:'ramya'};
      const key='7'.repeat(64),slot='ancestral.space-access.v1',issued=Date.now();
      const grant=JSON.stringify({scope:'space-time/v1',kind:'developer',type:'device',
        subject:'fixture',issued,until:issued+60000});
      localStorage.setItem(slot+'.public',JSON.stringify({x:'coordX',y:'coordY'}));
      localStorage.setItem(slot,JSON.stringify({grant,signature:'signature'}));
      localStorage.setItem('ancestral.family-device.v1',key);
      window.verifyReceipt=(s,sig,x,y,k)=>s===grant && sig==='signature' && x==='coordX' &&
        y==='coordY' && k===key && window.acceptReceipt===true;
    }""")
    page.add_script_tag(content=(ROOT/'app/src/main/assets/farm-access.js').read_text())
    assert page.evaluate('FarmAccess.refresh()')=='offline'
    assert not page.evaluate('FarmAccess.allowed()')
    assert page.evaluate('window.acceptReceipt=true;FarmAccess.refresh()')=='developer'
    assert page.evaluate('FarmAccess.allowed()')
    page.close()

def check_local_media(browser,swift):
    page=browser.new_page()
    page.add_script_tag(content=HOST+(ROOT/'ios/Ancestral/Bridge.js').read_text())
    for script in ('farm-tubes.js','farm-soundtrack.js'):
        page.add_script_tag(content=(farm.ASSETS/script).read_text())
    page.evaluate("""async () => {
      const url='/tube-movies/01234567-89ab-4567-89ab-0123456789ab.mov';
      const selected=FarmTubes.pickVideos(), request=JSON.parse(calls.pop().args[0]);
      if(request.op!=='pickVideos')throw Error('Expected the native video chooser');
      window.dispatchEvent(new CustomEvent('tubes-reply',{detail:{id:request.id,files:[{name:'Garden',url}]}}));
      const [file]=(await selected).files;
      const video=Object.assign(new EventTarget(),{currentTime:12,readyState:4,paused:false,
        duration:80,playbackRate:1.25,pause(){this.paused=true;this.dispatchEvent(new Event('pause'));}});
      const binding=FarmSoundtrack.bind({video},{url:file.url,title:file.name,play:()=>video.paused=false,volume:()=>0.7});
      video.dispatchEvent(new Event('playing'));
      window.track=JSON.parse(calls.at(-1).args[0]);
      Object.assign(window,{video,binding});
    }""")
    assert page.evaluate("track.op==='soundtrack'&&track.position===12&&track.playing&&track.rate===1.25&&track.volume===0.7")
    pause,state=[re.search(r'call\("([^"]+soundtrack-'+event+'[^"]+)"',swift)[1] for event in ('pause','state')]
    page.evaluate('detail=>{'+pause+'}',page.evaluate('track'))
    assert page.evaluate('video.paused && calls.length===1')
    page.evaluate('detail=>{'+state+'}',page.evaluate("({...track,token:'stale',position:24})"))
    assert page.evaluate('video.paused && video.currentTime===12')
    page.evaluate('detail=>{'+state+'}',page.evaluate('({...track,playing:false,position:24})'))
    assert page.evaluate('video.paused && video.currentTime===24')
    page.evaluate('detail=>{'+state+'}',page.evaluate('({...track,playing:true,position:42})'))
    assert page.evaluate('!video.paused && video.currentTime===42')
    assert page.evaluate("binding.dispose(); JSON.parse(calls.at(-1).args[0]).op==='soundtrackStop'")
    page.close()

def main():
    # The JS bridge fixture uses file URLs. Also check the separate native
    # URL handler against the actual paths used by bundled CSS.
    swift=(ROOT/'ios/Ancestral/HomesteadViewController.swift').read_text()
    allowed=re.compile(re.search(r'path.range\(of:#"(.*?)"#',swift).group(1).replace(r'\z',r'\Z'))
    assets=ROOT/'app/src/main/assets'
    fonts=[font for css in assets.glob('*.css')
           for font in re.findall(r"""url\(['"]?(fonts/[^'")]+)""",css.read_text())]
    assert fonts and all(allowed.fullmatch(font) and (assets/font).is_file() for font in fonts)
    assert '"ttf":"font/ttf"' in swift and not allowed.fullmatch("fonts/../index.html")
    for index in range(12):
        preview = f'art/icon{index}.png'
        assert allowed.fullmatch(preview) and (assets/preview).is_file()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        check_native_receipt(browser)
        check_local_media(browser,swift)
        check_signed_out_startup(browser,swift)
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        page.set_default_timeout(6000)
        page.set_default_navigation_timeout(45000)
        errors=[]
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        bridge=(ROOT/'ios/Ancestral/Bridge.js').read_text()
        page.add_init_script(HOST+'\nif (!localStorage.family) localStorage.family='+json.dumps(json.dumps(farm.FAMILY))+';\n'+bridge)
        # Existing device with the synthetic family profile, already admitted.
        page.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
            localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
        page.clock.install()
        page.goto((farm.ASSETS/'index.html').as_uri())
        expect(page.locator('#farm-settings')).to_be_visible()
        assert page.evaluate(re.search(r'let startupCheck = "([^"]+)"', swift)[1])
        check_invitation_scheme(page)
        page.tap('#farm-telephone')
        page.tap('[data-app=wobot]')
        assert 'Open Wobot' in page.inner_text('#wb-open')
        page.fill('#wb-draft','Find #3 & 門')
        check_wobot(page)
        page.tap('#wb-open')
        assert page.evaluate("calls.filter(c=>c.op==='wobot')")==[{'op':'wobot','args':['Find #3 & 門']}]
        page.tap('#modal .close')
        check_foosball(page)
        check_what(page)
        check_mail(page)
        check_icons(page)
        farm.interact(page,'door','home')
        farm.interact(page,'person','piper')
        page.locator('#farm-teach').tap()
        expect(page.locator('#farm-voice-connect')).to_have_text('Connect agent')
        page.fill('[name=guidance]','Calls me Finch.')
        page.locator('#farm-voice-add').tap()
        expect(page.locator('[name=guidance]')).to_have_value('')
        page.locator('#farm-voice-connect').tap()
        page.fill('[name=guidance]','Counts peaches.')
        expect(page.locator('#farm-voice-generate')).to_have_text('Prepare ChatGPT request')
        page.locator('#farm-voice-generate').tap()
        expect(page.locator('#farm-speech')).to_contain_text('Finch, there are')
        assert page.evaluate('AncestralNative.canUndoAgent()')
        raw=page.evaluate('AncestralNative.load()')
        piper=next(p for p in json.loads(raw)['members'] if p['id']=='piper')
        assert len(piper['voice']['lines'])==12
        assert [n['text'] for n in piper['voiceNotes']]==['Calls me Finch.','Counts peaches.']
        assert piper['voice']['guidance']=='Counts peaches.'
        assert not page.evaluate("AncestralNative.saveAgent('stale','{}')")
        page.click('#modal [data-act=close-modal]')
        farm.show_settings(page)
        page.locator('nav [data-tab=family]').tap()
        page.locator('[data-act=open-person][data-id=rowan]').first.tap()
        page.locator('[data-act=invite-person][data-id=rowan]').tap()
        expect(page.locator('#modal [name=phone]')).to_have_value(farm.ROWAN)
        page.fill('#modal [name=email]', 'rowan@example.test')
        page.locator('[data-choice=keys-prepare]').tap()
        expect(page.locator('[data-choice=share-email]')).to_be_visible()
        packets=page.evaluate("""calls.filter(c=>c.op==='porchRequest').map(c=>JSON.parse(c.args[1]))
            .filter(p=>p.op.startsWith('identity-'))""")
        assert [p['op'] for p in packets] == ['identity-list', 'identity-assign']
        for msg in packets:
            assert msg['family'] is True and msg['id']=='0'*32 and msg['key']=='a'*64
        assert packets[1]['phone']==farm.ROWAN and packets[1]['email']=='rowan@example.test'
        assert packets[1]['profile']['name']=='Rowan'
        assert not page.evaluate("calls.some(c=>c.op==='porchDraft'||c.op==='porchEmail')")
        page.locator('[data-choice=share-email]').tap()
        address,message=page.evaluate("calls.filter(c=>c.op==='porchEmail').at(-1).args")
        assert address=='rowan@example.test'
        assert 'https://ld0.org/ancestral/download' in message
        assert '/verify/' not in message
        assert page.evaluate("JSON.parse(PorchNative.playerRead('legacy')).as")== 'jason'
        page.click('#modal [data-act=close-modal]')
        page.locator('[data-act=open-chat][data-id=rowan]').tap()
        page.get_by_role('button',name='Phone text',exact=True).tap()
        expect(page.get_by_role('button',name='Allow SMS history')).to_have_count(0)
        page.fill('#sms-body','Check the peaches')
        page.get_by_role('button',name='Continue to Messages').tap()
        sms=page.evaluate("calls.filter(c=>c.op==='sms').at(-1).args")
        assert sms[0]==farm.ROWAN and sms[1].startswith('Check the peaches\n\nThis message was sent from the Ancestral app')
        page.locator('nav [data-tab=about]').tap()
        page.locator('#admin-settings').tap()
        page.locator('[data-act=export-backup]').tap()
        export=page.evaluate("calls.filter(c=>c.op==='export').at(-1).args")
        assert export[0]=='family' and len(json.loads(export[1])['members'])==3
        page.locator('[data-act=import-backup]').tap()
        assert page.evaluate("calls.some(c=>c.op==='import' && c.args[0]==='family')")
        # Only the synthetic message handler receives these requests.
        page.evaluate("""() => {
            const button=document.createElement('button');
            button.id='test-native-actions';
            button.onclick=()=>{
              AncestralGPT.compose('work','Add a hat & keep the scarf.');
              AncestralGPT.playRecord('PVjiKRfKpPI',140);
              AncestralNative.openMaury();
              AncestralNative.catHaptic();
            };
            document.body.prepend(button);
            button.style='position:fixed;top:20px;left:20px;z-index:99999;width:100px;height:50px';
        }""")
        page.locator('#test-native-actions').tap()
        assert page.evaluate("calls.filter(c=>['gptCompose','playRecord','maury','gptCopy','catHaptic'].includes(c.op))")==[
            {'op':'gptCompose','args':['work','Add a hat & keep the scarf.','']},
            {'op':'playRecord','args':['PVjiKRfKpPI','140']},
            {'op':'maury','args':[]},
            {'op':'catHaptic','args':[]}]
        assert not errors,errors
        browser.close()
    print('iOS bridge passed for mail, grants, icons, storage and undo, voices, invites, text, backups, GPT drafts, recordings and show link')

if __name__=='__main__':
    main()
