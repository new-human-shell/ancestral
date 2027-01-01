"""Native updates must survive loss of the WebView, including its session storage."""
from datetime import datetime, timezone
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()
OLD, NEW = '1.0.0', '1.0.1'
BRIDGE = """
({ios, version, name, seed}) => {
  // Substitute a release stamp at app.js startup, before FarmGame.open restores.
  Object.defineProperty(window, 'AncestralBundleVersion', {
    set(v) { window.bundleStamp=v; }, get() { return version; }
  });
  window.startedWithSession=sessionStorage.length;
  sessionStorage.clear();
  if(seed) localStorage.setItem(seed.key,seed.value);
  localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
  localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
  window.AncestralNative={
    load:()=>JSON.stringify({version:1,profile:{id:'self',name,sex:name==='Mei'?'Female':'Male'},members:[],projects:[]}),
    save:()=>true
  };
  window.traces=[];
  if(!ios)localStorage.setItem('ancestral.updates.wifi-only','1');
  window.slot=()=> 'ancestral.after-update.'+FarmLife.keyFor(FarmLife.profile);
  function handoff(action) {
    traces.push(action);
    // Snapshot what the OS installer could see even if it kills us immediately.
    window.checkpoint=window.FarmLife?JSON.parse(localStorage.getItem(slot())):null;
  }
  if(ios) {
    AncestralNative.platform='ios';
    window.webkit={messageHandlers:{homestead:{postMessage({op,args}){
      if(op==='release')handoff(args[0]);
    }}}};
  } else {
    window.AncestralUpdates={check:metered=>handoff(metered?'metered':'check'),install:()=>handoff('install')};
  }
}
"""


def position(page):
    point = page.evaluate('FarmDay.position()')
    point.pop('label')
    return point


def run(browser, ios):
    platform = 'iOS' if ios else 'Android'
    context = browser.new_context(viewport={'width':390,'height':844}, is_mobile=True,
                                  has_touch=True, timezone_id='UTC', offline=True)
    context.clock.install(time=datetime(2026,12,14,14,0,tzinfo=timezone.utc))
    context.clock.pause_at(datetime(2026,12,14,14,0,2,tzinfo=timezone.utc))
    errors = []

    def launch(version, name='Jason', seed=None):
        # One browser context per device. A fresh page has no sessionStorage,
        # listeners or in-memory world from the old native process.
        page = context.new_page()
        page.set_default_navigation_timeout(90000)
        page.set_default_timeout(5500)
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        config = dict(ios=ios, version=version, name=name, seed=seed)
        page.add_init_script('('+BRIDGE+')('+json.dumps(config)+')')
        page.goto(URL)
        page.clock.run_for(150)
        assert not errors, errors
        assert page.evaluate("!!bundleStamp && !startedWithSession && FarmGame.isOpen()")
        assert page.evaluate("FarmLife.role") == name.lower()
        return page

    def request(page):
        ev = page.evaluate
        ev("FarmLife.set('update-test',42);FarmTowns.walk('shanghai')")
        if ios:
            # A crossroads is shared between towns and needs the original city.
            # Start on the bank. The former (120, 161) is now in the water.
            point = dict(scene='inside',map='crossroads',x=138,y=143,face='right')
        else:
            ev('FarmDay.previewMoment(Date.UTC(2022,9,31,14,38)/60000)')
            point = dict(scene='inside',map='shanghai-bund',x=273,y=201,face='left')
        assert ev("point=>FarmGame.standWhere({...point,townId:'shanghai'})",point)
        assert ev('FarmTowns.key') == 'shanghai'
        before = position(page)
        assert all(before[k]==v for k,v in point.items()), before
        page.tap('#farm-telephone')
        page.tap('[data-app=updates]')
        assert ev('traces') == ['check']
        assert ev('checkpoint') is None
        if ios:
            ev("FarmUpdates.reply('ready','1.0.0','1.0.1')")
            page.tap('[data-choice=install-update]')
            assert ev('traces') == ['check','install']
        else:
            ev("FarmUpdates.reply('metered','1.0.0','1.0.1')")
            page.tap('[data-choice=download-update]')
            assert ev('checkpoint') is None
            ev("FarmUpdates.reply('ready','1.0.0','1.0.1')")
            page.tap('[data-choice=install-update]')
            assert ev('traces') == ['check','metered','install']
        record = ev("checkpoint")
        assert record['point']==before and record['town']=='shanghai',record
        assert record['release']==OLD and record['key']==ev('FarmLife.keyFor(FarmLife.profile)')
        assert ev("sessionStorage.getItem('ancestral.after-update')===null")
        assert not errors,errors
        return ev('slot()'),record

    page = launch(OLD)
    start = position(page)
    if not ios:
        # The first check runs with no UI. During a rollout the background
        # retries continue after leaving Updates. No check may start an install.
        assert page.evaluate('traces') == ['check']
        page.tap('#farm-telephone')
        icon = page.locator('[data-app=updates]')
        page.evaluate("FarmUpdates.reply('ready','1.0.0','1.0.1')")
        assert 'new activity' in icon.get_attribute('aria-label') and '•' in icon.inner_text()
        page.evaluate("FarmUpdates.reply('current','1.0.0')")
        assert 'new activity' not in icon.get_attribute('aria-label') and '•' not in icon.inner_text()
        page.tap('[data-app=updates]')
        page.evaluate("FarmUpdates.reply('publishing','1.0.0')")
        assert 'going live' in page.locator('#modal [role=status]').inner_text()
        page.clock.fast_forward(10001)
        assert page.evaluate('traces') == ['check','check','check']
        page.evaluate("FarmUpdates.reply('ready','1.0.0','1.0.1')")
        page.tap('[data-choice=later]')
        page.tap('#farm-telephone')
        page.tap('[data-app=updates]')
        assert page.evaluate('traces') == ['check','check','check']
        assert page.locator('[data-choice=install-update]').is_visible()
        page.tap('[data-choice=check-update]')
        page.evaluate("FarmUpdates.reply('publishing','1.0.0')")
        page.tap('[data-choice=later]')
        page.clock.fast_forward(10001)
        assert page.evaluate('traces') == ['check']*5
        assert not page.evaluate('modal.open')
        page.close()
        page = launch(OLD)
    # The story has its own saves. Neither installation nor a different
    # family member launching first may claim or discard a student's call.
    story = page.evaluate("""() => FarmSixProgress.write({
        phase:'adventure',map:5,seen:5,atCollege:true,done:[],wins:[],items:[],wear:{},falls:0,
        college:{lead:'luna',route:'luna',tracks:[],books:{
            luna:{term:3,intro:true,appeal:true,approved:true,rung:[2,0,1],coda:0}}}
      },'manual',null)""")
    assert story and story['id']
    key, record = request(page)
    # Prove the shared junction restores its city from the checkpoint even if
    # the ordinary travel preference was changed in the meantime.
    preference = None
    if ios:
        preference = dict(key=record['key'],value=page.evaluate("JSON.stringify({...FarmLife.copy(),townId:'seattle'})"))
    # Closing the view is deliberately different from reloading an open tab.
    page.close()
    # A native install can outlast the web tab's two-minute reload window.
    context.clock.fast_forward(180000)
    if not ios:
        other = launch(NEW, 'Mei')
        assert other.evaluate("slot()") != key
        assert other.evaluate("k=>JSON.parse(localStorage.getItem(k)).point",key)==record['point']
        assert position(other)['map']!='shanghai-bund'
        assert not other.evaluate("FarmLife.get('update-test')")
        assert other.evaluate('FarmSixProgress.entries()') == []
        other.close()
    fresh = launch(NEW,seed=preference)
    assert position(fresh)==record['point'], (position(fresh),record)
    assert fresh.evaluate("[FarmTowns.key,FarmLife.get('update-test')]")==['shanghai',42]
    assert fresh.evaluate("localStorage.getItem(slot())===null")
    assert fresh.evaluate('FarmSixProgress.entries()') == [story]
    fresh.close()
    print('PASS', platform, 'native restart with story save at', record['point']['map'], flush=True)

    # Replay the actual handoff, varying only the field under test. In particular
    # a cancelled installer leaves the original version running.
    def reopen(version, update):
        raw = dict(record, **update)
        return launch(version, seed={'key':key,'value':json.dumps(raw)})

    same = reopen(OLD,{})
    assert position(same)==start,position(same)
    assert same.evaluate("localStorage.getItem(slot())===null")
    same.close()
    if not ios:
        for invalid in [{'key':'another profile'}, {'point':dict(record['point'],x='273')},
                        {'point':dict(record['point'],map='../invalid')}]:
            page = reopen(NEW,invalid)
            assert position(page)==start,(invalid,position(page))
            assert page.evaluate("localStorage.getItem(slot())===null")
            page.close()
        # A house key can expire while the street itself still exists. Respect
        # the current lock without stranding the player or opening that house.
        locked = dict(record['point'],map='cherokee-up',previewDate='2026-12-14')
        page = reopen(NEW,{'point':locked})
        assert position(page)['map']=='cherokee-lane',position(page)
        assert page.evaluate('FarmTowns.key')=='escondido'
        page.close()
    missing = {'town':'retired-town'} if ios else {'point':dict(record['point'],map='retired-bund')}
    fallback = reopen(NEW,missing)
    assert position(fallback)['map']=='end-of-time',position(fallback)
    assert not fallback.evaluate('FarmDay.time().preview')
    assert fallback.evaluate("FarmGame.inspect().exit.label")== 'Return to the present'
    assert not errors, errors
    context.close()
    print('PASS', platform, 'cancel and End of Time recovery', flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser, True)
            run(browser, False)
