"""Exercise the real iOS JavaScript bridge and shared screens with synthetic native replies."""
from pathlib import Path
import os
import re
import struct
import sys
import json
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tests'))
import farm

HOST = """
window.calls = [];
window.prompt = (title, input) => {
  if (title !== 'ancestral-family-store') throw Error(title);
  const [op,...args] = JSON.parse(input);
  const current = localStorage.getItem('family') || '';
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
  if(op==='mail') {
    const [id,action]=args;
    const payload={status:{phone:''},inbox:{threads:[]}}[action];
    queueMicrotask(()=>mailResult(id,!!payload,payload||'fixture rejected request'));
  }
  if(op==='agent'){
    const [type,raw]=args;
    const data=JSON.parse(raw);
    if(type==='voiceLogin')localStorage.connected='1';
    const connected=localStorage.connected==='1';
    const result={type, requestId:data.requestId, label:connected?'ChatGPT handoff':'ChatGPT or OpenAI API',
      manual:connected,selected:connected?0:-1,accounts:connected?[{email:'ChatGPT handoff',connected:true,signedIn:true}]:[]};
    if(type==='generateVoice'){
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
  if(window.denyIcon||!/^[0-9]$/.test(request))return false;
  localStorage.icon=request;
  return true;
}}}};
"""

def check_icons(page):
    config = (ROOT/'ios/Build.xcconfig').read_text()
    settings = dict(re.findall(r'^ASSETCATALOG_COMPILER_(\w+)\s*=\s*(.+)$', config, re.M))
    names = [settings['APPICON_NAME'], *settings['ALTERNATE_APPICON_NAMES'].split()]
    assert names == ['AppIcon', *(f'Alt{i}' for i in range(1, 10))]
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
    # The in-game rotation and even a page reload leave the system choice alone.
    assert page.evaluate('AncestralIconIOS.gameIcon()') == 0
    assert page.evaluate("""async()=>{
      for(const x of [-1, 10, 1.5, NaN, Infinity, true, null, '1', {}])
        if(await AncestralIconIOS.setGameIcon(x)!==false)return false;
      return !calls.some(c=>c.op==='icon');
    }""")
    for index in range(1, len(names)):
        assert page.evaluate('n=>AncestralIconIOS.setGameIcon(n)', index) is True
        assert page.evaluate('AncestralIconIOS.gameIcon()') == index
    page.reload()
    expect(page.locator('#farm-settings')).to_be_visible()
    assert page.evaluate('AncestralIconIOS.gameIcon()') == 9
    assert not page.evaluate("calls.some(c=>c.op==='icon')")
    for flag in ['denyIcon', 'failIcon']:
        page.evaluate('flag=>window[flag]=true', flag)
        assert page.evaluate('AncestralIconIOS.setGameIcon(0)') is False
        assert page.evaluate('AncestralIconIOS.gameIcon()') == 9
        page.evaluate('flag=>window[flag]=false', flag)
    assert page.evaluate('AncestralIconIOS.setGameIcon(0)') is True
    assert page.evaluate('AncestralIconIOS.gameIcon()') == 0

def main():
    # The JS bridge fixture uses file URLs. Also check the separate native
    # URL handler against the actual paths used by bundled CSS.
    swift=(ROOT/'ios/Ancestral/HomesteadViewController.swift').read_text()
    allowed=re.compile(re.search(r'path.range\(of:#"(.*?)"#',swift).group(1))
    assets=ROOT/'app/src/main/assets'
    fonts=[font for css in assets.glob('*.css')
           for font in re.findall(r"""url\(['"]?(fonts/[^'")]+)""",css.read_text())]
    assert fonts and all(allowed.fullmatch(font) and (assets/font).is_file() for font in fonts)
    assert '"ttf":"font/ttf"' in swift and not allowed.fullmatch("fonts/../index.html")
    for index in range(10):
        preview = f'art/icon{index}.png'
        assert allowed.fullmatch(preview) and (assets/preview).is_file()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        page.set_default_timeout(6000)
        page.set_default_navigation_timeout(45000)
        errors=[]
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        bridge=(ROOT/'ios/Ancestral/Bridge.js').read_text()
        page.add_init_script(HOST+'\nif (!localStorage.family) localStorage.family='+json.dumps(json.dumps(farm.FAMILY))+';\n'+bridge)
        page.clock.install()
        page.goto((farm.ASSETS/'index.html').as_uri())
        expect(page.locator('#farm-settings')).to_be_visible()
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
        expect(page.locator('[name=invite]')).to_have_value(__import__('re').compile(r'https://ld0\.org/yhwh/ios/'))
        page.click('#modal [data-act=close-modal]')
        page.locator('[data-act=open-chat][data-id=rowan]').tap()
        page.get_by_role('button',name='Phone text',exact=True).tap()
        expect(page.get_by_role('button',name='Allow SMS history')).to_have_count(0)
        page.fill('#sms-body','Check the peaches')
        page.get_by_role('button',name='Continue to Messages').tap()
        sms=page.evaluate("calls.filter(c=>c.op==='sms').at(-1).args")
        assert sms[0]==farm.ROWAN and sms[1].startswith('Check the peaches\n\nThis message was sent from the Ancestral app')
        page.locator('nav [data-tab=about]').tap()
        page.locator('[data-act=export-backup]').tap()
        export=page.evaluate("calls.filter(c=>c.op==='export').at(-1).args")
        assert export[0]=='family' and len(json.loads(export[1])['members'])==3
        page.locator('[data-act=import-backup]').tap()
        assert page.evaluate("calls.some(c=>c.op==='import' && c.args[0]==='family')")
        assert not errors,errors
        browser.close()
    print('iOS bridge passed for icon catalogs and choices, storage and undo, voice handoff, invite, text composer, backups')

if __name__=='__main__':
    main()
